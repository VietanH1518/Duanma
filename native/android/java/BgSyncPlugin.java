package com.duanma.app;

import android.Manifest;
import android.app.NotificationManager;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.hardware.biometrics.BiometricManager;
import android.hardware.biometrics.BiometricPrompt;
import android.net.Uri;
import android.os.CancellationSignal;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import java.io.OutputStream;
import android.os.PowerManager;
import android.provider.Settings;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "BgSync")
public class BgSyncPlugin extends Plugin {

    private static volatile BgSyncPlugin self;
    private volatile boolean updating;

    static void apply(Context ctx) {
        String mode = BgPoller.prefs(ctx).getString("mode", "off");
        if ("off".equals(mode)) {
            BgService.stop(ctx);
            BgJob.cancel(ctx);
            return;
        }
        BgJob.schedule(ctx);
        if ("fast".equals(mode)) BgService.start(ctx);
        else BgService.stop(ctx);
    }

    @Override
    public void load() {
        self = this;
        markForeground(true);
    }

    @Override
    protected void handleOnResume() {
        markForeground(true);
        BgPoller.clearPending(getContext());
    }

    @Override
    protected void handleOnPause() {
        markForeground(false);
    }

    private void markForeground(boolean fg) {
        BgPoller.prefs(getContext()).edit().putBoolean("fg", fg).putLong("fgAt", System.currentTimeMillis()).apply();
    }

    @PluginMethod
    public void configure(PluginCall call) {
        Context ctx = getContext();
        SharedPreferences.Editor ed = BgPoller.prefs(ctx).edit();
        String mode = call.getString("mode", "off");
        ed.putString("mode", mode);
        boolean wipe = call.getBoolean("wipe", false);
        if (wipe || ("off".equals(mode) && !MoodWidget.any(ctx))) {
            ed.remove("token").remove("live");
            if (wipe) ed.remove("mood").remove("otherName");
        } else {
            String[] keys = { "owner", "repo", "branch", "token", "me", "other", "meName", "otherName", "live" };
            for (String k : keys) {
                String v = call.getString(k);
                if (v != null) ed.putString(k, v);
            }
            String head = call.getString("head");
            if (head != null && !head.isEmpty()) ed.putString("head", head);
            long ts = parseTs(call.getString("ts"));
            if (ts > BgPoller.prefs(ctx).getLong("lastTs", 0)) ed.putLong("lastTs", ts);
        }
        ed.apply();
        BgPoller.ensureChannels(ctx);
        apply(ctx);
        MoodWidget.render(ctx);
        call.resolve(status(ctx));
    }

    @PluginMethod
    public void setMood(PluginCall call) {
        Context ctx = getContext();
        SharedPreferences.Editor ed = BgPoller.prefs(ctx).edit();
        for (String k : new String[] { "other", "otherName" }) {
            String v = call.getString(k);
            if (v != null) ed.putString(k, v);
        }
        ed.apply();
        MoodWidget.save(ctx, call.getString("json", "{}"));
        call.resolve();
    }

    @PluginMethod
    public void pinWidget(PluginCall call) {
        JSObject r = new JSObject();
        r.put("ok", MoodWidget.pin(getContext()));
        r.put("count", MoodWidget.ids(getContext()).length);
        call.resolve(r);
    }

    @PluginMethod
    public void setHead(PluginCall call) {
        Context ctx = getContext();
        SharedPreferences p = BgPoller.prefs(ctx);
        SharedPreferences.Editor ed = p.edit();
        String head = call.getString("head");
        if (head != null && !head.isEmpty()) ed.putString("head", head);
        long ts = parseTs(call.getString("ts"));
        if (ts > p.getLong("lastTs", 0)) ed.putLong("lastTs", ts);
        ed.apply();
        call.resolve();
    }

    @PluginMethod
    public void getStatus(PluginCall call) {
        call.resolve(status(getContext()));
    }

    @PluginMethod
    public void requestNotifications(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33 && getActivity() != null
            && getContext().checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            getActivity().requestPermissions(new String[] { Manifest.permission.POST_NOTIFICATIONS }, 7301);
        }
        call.resolve(status(getContext()));
    }

    @PluginMethod
    public void openBatterySettings(PluginCall call) {
        Context ctx = getContext();
        try {
            Intent i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + ctx.getPackageName()));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            ctx.startActivity(i);
        } catch (Exception e) {
            try {
                Intent i = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                ctx.startActivity(i);
            } catch (Exception ignored) {
            }
        }
        call.resolve(status(ctx));
    }

    @PluginMethod
    public void openNotificationSettings(PluginCall call) {
        Context ctx = getContext();
        try {
            Intent i = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS);
            i.putExtra(Settings.EXTRA_APP_PACKAGE, ctx.getPackageName());
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            ctx.startActivity(i);
        } catch (Exception ignored) {
        }
        call.resolve(status(ctx));
    }

    @PluginMethod
    public void setReminders(PluginCall call) {
        Context ctx = getContext();
        String items = call.getString("items", "[]");
        BgPoller.prefs(ctx).edit().putString("reminders", items).apply();
        ReminderReceiver.schedule(ctx);
        call.resolve();
    }

    @PluginMethod
    public void canBiometric(PluginCall call) {
        JSObject r = new JSObject();
        boolean ok = false;
        Context ctx = getContext();
        if (Build.VERSION.SDK_INT >= 29) {
            BiometricManager bm = ctx.getSystemService(BiometricManager.class);
            ok = bm != null && bm.canAuthenticate() == BiometricManager.BIOMETRIC_SUCCESS;
        } else if (Build.VERSION.SDK_INT == 28) {
            PackageManager pm = ctx.getPackageManager();
            ok = pm.hasSystemFeature(PackageManager.FEATURE_FINGERPRINT);
        }
        r.put("available", ok);
        call.resolve(r);
    }

    @PluginMethod
    public void biometric(final PluginCall call) {
        if (Build.VERSION.SDK_INT < 28 || getActivity() == null) {
            JSObject r = new JSObject();
            r.put("ok", false);
            call.resolve(r);
            return;
        }
        final String title = call.getString("title", "Mở khoá");
        getActivity().runOnUiThread(() -> {
            final boolean[] done = { false };
            final java.util.concurrent.Executor ex = getContext().getMainExecutor();
            final java.util.function.Consumer<Boolean> finish = (ok) -> {
                if (done[0]) return;
                done[0] = true;
                JSObject r = new JSObject();
                r.put("ok", ok.booleanValue());
                call.resolve(r);
            };
            try {
                BiometricPrompt bp = new BiometricPrompt.Builder(getActivity())
                    .setTitle(title)
                    .setNegativeButton("Dùng mã PIN", ex, (d, w) -> finish.accept(false))
                    .build();
                bp.authenticate(new CancellationSignal(), ex, new BiometricPrompt.AuthenticationCallback() {
                    @Override
                    public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult result) {
                        finish.accept(true);
                    }

                    @Override
                    public void onAuthenticationError(int code, CharSequence msg) {
                        finish.accept(false);
                    }
                });
            } catch (Exception e) {
                finish.accept(false);
            }
        });
    }

    static long parseTs(String s) {
        try {
            return s == null ? 0 : Long.parseLong(s);
        } catch (Exception e) {
            return 0;
        }
    }

    static JSObject status(Context ctx) {
        JSObject r = new JSObject();
        r.put("mode", BgPoller.prefs(ctx).getString("mode", "off"));
        r.put("widgets", MoodWidget.ids(ctx).length);
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        r.put("notifications", Build.VERSION.SDK_INT < 24 || nm.areNotificationsEnabled());
        PowerManager pm = (PowerManager) ctx.getSystemService(Context.POWER_SERVICE);
        r.put("unrestricted", pm.isIgnoringBatteryOptimizations(ctx.getPackageName()));
        return r;
    }

    static void tell(String step, int percent, String text) {
        BgSyncPlugin p = self;
        if (p == null) return;
        if ("fail".equals(step)) p.updating = false;
        JSObject o = new JSObject();
        o.put("step", step);
        o.put("p", percent);
        o.put("text", text);
        p.notifyListeners("update", o);
    }

    @PluginMethod
    public void updateInfo(PluginCall call) {
        JSObject r = new JSObject();
        try {
            android.content.pm.PackageInfo p = Updater.own(getContext());
            r.put("version", p.versionName);
            r.put("code", Updater.code(p));
            r.put("cert", Updater.cert(p));
            r.put("may", Updater.mayInstall(getContext()));
            call.resolve(r);
        } catch (Exception e) {
            call.reject("Không đọc được phiên bản");
        }
    }

    @PluginMethod
    public void updateAllow(PluginCall call) {
        try {
            Updater.askPermission(getContext());
            call.resolve();
        } catch (Exception e) {
            call.reject("Không mở được cài đặt");
        }
    }

    @PluginMethod
    public void updateStart(PluginCall call) {
        final String url = call.getString("url", "");
        if (!Updater.allowed(url)) {
            call.reject("Địa chỉ tải không hợp lệ");
            return;
        }
        if (updating) {
            call.resolve();
            return;
        }
        updating = true;
        final Context ctx = getContext().getApplicationContext();
        new Thread(() -> {
            try {
                java.io.File apk = Updater.fetch(ctx, url, (p) -> tell("load", p, ""));
                Updater.check(ctx, apk);
                tell("install", 100, "");
                Updater.install(ctx, apk);
                updating = false;
            } catch (Exception e) {
                tell("fail", 0, e instanceof java.io.IOException || e.getMessage() == null ? "Mạng bị ngắt, thử lại nhé" : e.getMessage());
            }
        }, "duanma-update").start();
        call.resolve();
    }

    static boolean pushHost(String url) {
        try {
            java.net.URL u = new java.net.URL(url);
            String h = u.getHost().toLowerCase(java.util.Locale.US);
            return "https".equals(u.getProtocol()) && (h.endsWith(".push.apple.com") || h.equals("fcm.googleapis.com") || h.endsWith(".push.services.mozilla.com") || h.endsWith(".notify.windows.com"));
        } catch (Exception e) {
            return false;
        }
    }

    static JSObject post(String url, JSObject headers, byte[] body) throws Exception {
        java.net.HttpURLConnection c = (java.net.HttpURLConnection) new java.net.URL(url).openConnection();
        JSObject r = new JSObject();
        try {
            c.setRequestMethod("POST");
            c.setConnectTimeout(12000);
            c.setReadTimeout(15000);
            c.setInstanceFollowRedirects(false);
            c.setDoOutput(true);
            c.setFixedLengthStreamingMode(body.length);
            java.util.Iterator<String> it = headers.keys();
            while (it.hasNext()) {
                String k = it.next();
                c.setRequestProperty(k, headers.getString(k));
            }
            try (OutputStream o = c.getOutputStream()) {
                o.write(body);
            }
            int code = c.getResponseCode();
            r.put("status", code);
            java.io.InputStream in = code >= 400 ? c.getErrorStream() : null;
            if (in != null) {
                byte[] buf = new byte[600];
                int n = in.read(buf);
                in.close();
                r.put("body", n > 0 ? new String(buf, 0, n, "UTF-8") : "");
            }
        } finally {
            c.disconnect();
        }
        return r;
    }

    @PluginMethod
    public void pushSend(final PluginCall call) {
        final String url = call.getString("url", "");
        final JSObject headers = call.getObject("headers", new JSObject());
        final String data = call.getString("body", "");
        if (!pushHost(url)) {
            call.reject("Địa chỉ nhận thông báo không hợp lệ");
            return;
        }
        new Thread(() -> {
            try {
                call.resolve(post(url, headers, Base64.decode(data, Base64.DEFAULT)));
            } catch (Exception e) {
                call.reject(e.getMessage() == null ? "Lỗi mạng" : e.getMessage());
            }
        }, "duanma-push").start();
    }

    @PluginMethod
    public void saveBegin(PluginCall call) {
        if (Build.VERSION.SDK_INT < 29) {
            call.reject("Cần Android 10 trở lên");
            return;
        }
        String name = call.getString("name", "duanma-" + System.currentTimeMillis() + ".jpg");
        String mime = call.getString("mime", "image/jpeg");
        boolean video = mime.startsWith("video/");
        try {
            ContentValues v = new ContentValues();
            v.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
            v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
            v.put(MediaStore.MediaColumns.RELATIVE_PATH, (video ? Environment.DIRECTORY_MOVIES : Environment.DIRECTORY_PICTURES) + "/Duanma");
            v.put(MediaStore.MediaColumns.IS_PENDING, 1);
            Uri col = video
                ? MediaStore.Video.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY)
                : MediaStore.Images.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY);
            Uri uri = getContext().getContentResolver().insert(col, v);
            if (uri == null) {
                call.reject("Không tạo được tệp");
                return;
            }
            JSObject r = new JSObject();
            r.put("id", uri.toString());
            call.resolve(r);
        } catch (Exception e) {
            call.reject(e.getMessage() == null ? "Lỗi lưu tệp" : e.getMessage());
        }
    }

    @PluginMethod
    public void saveChunk(final PluginCall call) {
        final String id = call.getString("id");
        final String data = call.getString("data");
        if (id == null || data == null) {
            call.reject("Thiếu dữ liệu");
            return;
        }
        new Thread(() -> {
            try {
                byte[] bytes = Base64.decode(data, Base64.DEFAULT);
                ContentResolver cr = getContext().getContentResolver();
                try (OutputStream os = cr.openOutputStream(Uri.parse(id), "wa")) {
                    if (os == null) throw new Exception("Không mở được tệp");
                    os.write(bytes);
                }
                call.resolve();
            } catch (Exception e) {
                try { getContext().getContentResolver().delete(Uri.parse(id), null, null); } catch (Exception ignored) { }
                call.reject(e.getMessage() == null ? "Lỗi ghi tệp" : e.getMessage());
            }
        }).start();
    }

    @PluginMethod
    public void saveEnd(PluginCall call) {
        String id = call.getString("id");
        if (id == null || Build.VERSION.SDK_INT < 29) {
            call.reject("Thiếu dữ liệu");
            return;
        }
        try {
            ContentValues v = new ContentValues();
            v.put(MediaStore.MediaColumns.IS_PENDING, 0);
            getContext().getContentResolver().update(Uri.parse(id), v, null, null);
            call.resolve();
        } catch (Exception e) {
            call.reject(e.getMessage() == null ? "Lỗi lưu tệp" : e.getMessage());
        }
    }
}
