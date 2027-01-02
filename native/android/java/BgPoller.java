package com.duanma.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONObject;

public final class BgPoller {

    static final String PREFS = "duanma_bg";
    static final String CH_MSG = "messages";
    static final String CH_ACT = "activity";
    static final String CH_SVC = "service";
    static final int ID_MSG = 1001;
    static final int ID_ACT = 1002;
    static final int ID_SVC = 1003;

    private BgPoller() {}

    static SharedPreferences prefs(Context ctx) {
        return ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    static final class Resp {
        int code;
        String body = "";
        String etag;
    }

    static Resp get(String url, String token, String accept, String etag) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(20000);
        c.setUseCaches(false);
        c.setRequestProperty("Authorization", "Bearer " + token);
        c.setRequestProperty("Accept", accept);
        c.setRequestProperty("X-GitHub-Api-Version", "2022-11-28");
        if (etag != null && !etag.isEmpty()) c.setRequestProperty("If-None-Match", etag);
        Resp r = new Resp();
        try {
            r.code = c.getResponseCode();
            r.etag = c.getHeaderField("ETag");
            if (r.code == 200) {
                InputStream in = c.getInputStream();
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                byte[] buf = new byte[16384];
                int n;
                while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                in.close();
                r.body = out.toString("UTF-8");
            }
        } finally {
            c.disconnect();
        }
        return r;
    }

    static boolean appInForeground(SharedPreferences p) {
        return p.getBoolean("fg", false) && System.currentTimeMillis() - p.getLong("fgAt", 0) < 6 * 3600 * 1000L;
    }

    static synchronized void poll(Context ctx) {
        SharedPreferences p = prefs(ctx);
        String mode = p.getString("mode", "off");
        String token = p.getString("token", "");
        if ("off".equals(mode) || token.isEmpty()) return;
        if (appInForeground(p)) return;
        String owner = p.getString("owner", "");
        String repo = p.getString("repo", "");
        String branch = p.getString("branch", "main");
        String other = p.getString("other", "u2");
        String otherName = p.getString("otherName", "");
        try {
            String base = "https://api.github.com/repos/" + enc(owner) + "/" + enc(repo);
            String last = p.getString("head", "");
            Resp ref = get(base + "/git/ref/heads/" + enc(branch), token, "application/vnd.github+json", last.isEmpty() ? null : p.getString("etag", null));
            if (ref.code == 304 || ref.code != 200) return;
            String head = new JSONObject(ref.body).getJSONObject("object").getString("sha");
            SharedPreferences.Editor ed = p.edit();
            ed.putString("etag", ref.etag);
            if (last.isEmpty() || head.equals(last)) {
                ed.putString("head", head).apply();
                return;
            }
            Resp cmp = get(base + "/compare/" + last + "..." + head, token, "application/vnd.github+json", null);
            if (cmp.code != 200) {
                ed.putString("head", head).apply();
                return;
            }
            JSONObject j = new JSONObject(cmp.body);
            JSONArray files = j.optJSONArray("files");
            JSONArray commits = j.optJSONArray("commits");
            long lastTs = p.getLong("lastTs", 0);
            long maxTs = lastTs;
            List<String> lines = new ArrayList<>();
            Pattern chat = Pattern.compile("^chat/\\d{4}/\\d{2}/\\d{2}/" + Pattern.quote(other) + "\\.json$");
            if (files != null) {
                for (int i = 0; i < files.length(); i++) {
                    JSONObject f = files.getJSONObject(i);
                    String name = f.optString("filename");
                    if (MoodWidget.FILE.equals(name)) {
                        Resp raw = get(base + "/contents/" + name + "?ref=" + head, token, "application/vnd.github.raw+json", null);
                        if (raw.code == 200) MoodWidget.save(ctx, raw.body);
                        continue;
                    }
                    if (!chat.matcher(name).matches() || "removed".equals(f.optString("status"))) continue;
                    Resp raw = get(base + "/contents/" + name + "?ref=" + head, token, "application/vnd.github.raw+json", null);
                    if (raw.code != 200) continue;
                    JSONArray arr = new JSONArray(raw.body);
                    for (int k = 0; k < arr.length(); k++) {
                        JSONObject m = arr.getJSONObject(k);
                        long ts = m.optLong("ts", 0);
                        if (ts <= lastTs || !other.equals(m.optString("from"))) continue;
                        String line = preview(m);
                        if (line == null) continue;
                        lines.add(line);
                        if (ts > maxTs) maxTs = ts;
                    }
                }
            }
            List<String> acts = new ArrayList<>();
            String moodTag = otherName + " gửi trạng thái: ", mood = null;
            if (commits != null && !otherName.isEmpty()) {
                for (int i = 0; i < commits.length(); i++) {
                    String msg = commits.getJSONObject(i).getJSONObject("commit").optString("message");
                    int nl = msg.indexOf('\n');
                    if (nl >= 0) msg = msg.substring(0, nl);
                    if (!msg.startsWith(otherName + " ") || msg.endsWith(" đã xem") || acts.contains(msg)) continue;
                    if (msg.startsWith(moodTag)) mood = msg.substring(moodTag.length());
                    else acts.add(msg);
                }
            }
            if (mood != null) lines.add(mood);
            ed.putString("head", head).putLong("lastTs", maxTs);
            if (!lines.isEmpty()) {
                JSONArray pend = new JSONArray(p.getString("pendingMsg", "[]"));
                for (String l : lines) pend.put(l);
                ed.putString("pendingMsg", tail(pend, 30).toString());
                ed.apply();
                notifyList(ctx, CH_MSG, ID_MSG, otherName.isEmpty() ? "Tin nhắn mới" : otherName, tail(pend, 30), "tin nhắn mới");
            }
            if (!acts.isEmpty()) {
                JSONArray pend = new JSONArray(p.getString("pendingAct", "[]"));
                for (String a : acts) pend.put(a);
                ed.putString("pendingAct", tail(pend, 30).toString());
                ed.apply();
                notifyList(ctx, CH_ACT, ID_ACT, "Dự án", tail(pend, 30), "cập nhật");
            }
            ed.apply();
        } catch (Exception ignored) {
        }
    }

    static String enc(String s) {
        try {
            return URLEncoder.encode(s, "UTF-8").replace("+", "%20");
        } catch (Exception e) {
            return s;
        }
    }

    static JSONArray tail(JSONArray a, int n) {
        JSONArray out = new JSONArray();
        for (int i = Math.max(0, a.length() - n); i < a.length(); i++) out.put(a.opt(i));
        return out;
    }

    static String preview(JSONObject m) {
        if (m.optBoolean("deleted", false)) return null;
        String kind = m.optString("kind", "");
        if ("react".equals(kind)) {
            String e = m.optString("emoji", "");
            return e.isEmpty() || "null".equals(e) ? null : "Đã bày tỏ " + e + " về một tin nhắn";
        }
        if (!kind.isEmpty()) return null;
        String type = m.optString("type", "text");
        switch (type) {
            case "image":
                return "📷 Ảnh" + (m.optString("text", "").isEmpty() ? "" : ": " + m.optString("text"));
            case "audio":
                return "🎤 Tin nhắn thoại";
            case "gif":
                return "Đã gửi một GIF";
            case "sticker": {
                String s = m.optString("sticker", "");
                return s.startsWith("e:") ? s.substring(2) : "Đã gửi một sticker";
            }
            default:
                return m.optString("text", "");
        }
    }

    static void ensureChannels(Context ctx) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = ctx.getSystemService(NotificationManager.class);
        if (nm.getNotificationChannel(CH_MSG) == null) {
            NotificationChannel c = new NotificationChannel(CH_MSG, "Tin nhắn", NotificationManager.IMPORTANCE_HIGH);
            c.enableVibration(true);
            nm.createNotificationChannel(c);
        }
        if (nm.getNotificationChannel(CH_ACT) == null) {
            nm.createNotificationChannel(new NotificationChannel(CH_ACT, "Dự án và story", NotificationManager.IMPORTANCE_DEFAULT));
        }
        if (nm.getNotificationChannel(CH_SVC) == null) {
            NotificationChannel c = new NotificationChannel(CH_SVC, "Chạy nền", NotificationManager.IMPORTANCE_MIN);
            c.setShowBadge(false);
            nm.createNotificationChannel(c);
        }
    }

    static int smallIcon(Context ctx) {
        int id = ctx.getResources().getIdentifier("ic_stat_duanma", "drawable", ctx.getPackageName());
        return id != 0 ? id : ctx.getApplicationInfo().icon;
    }

    static PendingIntent openApp(Context ctx) {
        Intent i = ctx.getPackageManager().getLaunchIntentForPackage(ctx.getPackageName());
        if (i == null) i = new Intent();
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(ctx, 0, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    static void notifyList(Context ctx, String channel, int id, String title, JSONArray lines, String unit) {
        ensureChannels(ctx);
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 24 && !nm.areNotificationsEnabled()) return;
        int n = lines.length();
        String lastLine = lines.optString(n - 1, "");
        Notification.InboxStyle style = new Notification.InboxStyle();
        for (int i = Math.max(0, n - 6); i < n; i++) style.addLine(lines.optString(i));
        if (n > 1) style.setSummaryText(n + " " + unit);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(ctx, channel) : new Notification.Builder(ctx);
        b.setSmallIcon(smallIcon(ctx))
            .setContentTitle(title)
            .setContentText(lastLine)
            .setStyle(style)
            .setNumber(n)
            .setAutoCancel(true)
            .setShowWhen(true)
            .setWhen(System.currentTimeMillis())
            .setColor(0xFF2F6BFF)
            .setCategory(CH_MSG.equals(channel) ? Notification.CATEGORY_MESSAGE : Notification.CATEGORY_EVENT)
            .setContentIntent(openApp(ctx));
        nm.notify(id, b.build());
    }

    static Notification serviceNotification(Context ctx) {
        ensureChannels(ctx);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(ctx, CH_SVC) : new Notification.Builder(ctx);
        return b.setSmallIcon(smallIcon(ctx))
            .setContentTitle("Dự án ma đang chạy nền")
            .setContentText("Nhận tin nhắn mới khi ứng dụng đã đóng")
            .setOngoing(true)
            .setShowWhen(false)
            .setColor(0xFF2F6BFF)
            .setContentIntent(openApp(ctx))
            .build();
    }

    static void clearPending(Context ctx) {
        prefs(ctx).edit().putString("pendingMsg", "[]").putString("pendingAct", "[]").apply();
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        nm.cancel(ID_MSG);
        nm.cancel(ID_ACT);
    }
}
