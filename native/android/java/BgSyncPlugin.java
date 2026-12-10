package com.duanma.app;

import android.Manifest;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.hardware.biometrics.BiometricManager;
import android.hardware.biometrics.BiometricPrompt;
import android.net.Uri;
import android.os.CancellationSignal;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "BgSync")
public class BgSyncPlugin extends Plugin {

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
        if ("off".equals(mode)) {
            ed.remove("token");
        } else {
            String[] keys = { "owner", "repo", "branch", "token", "me", "other", "meName", "otherName" };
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
        call.resolve(status(ctx));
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
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        r.put("notifications", Build.VERSION.SDK_INT < 24 || nm.areNotificationsEnabled());
        PowerManager pm = (PowerManager) ctx.getSystemService(Context.POWER_SERVICE);
        r.put("unrestricted", pm.isIgnoringBatteryOptimizations(ctx.getPackageName()));
        return r;
    }
}
