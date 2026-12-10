package com.duanma.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;

public class ReminderReceiver extends BroadcastReceiver {

    static final String CH_REM = "reminders";

    @Override
    public void onReceive(Context ctx, Intent intent) {
        fire(ctx);
    }

    static PendingIntent alarmIntent(Context ctx) {
        Intent i = new Intent(ctx, ReminderReceiver.class);
        return PendingIntent.getBroadcast(ctx, 7702, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    static JSONArray items(SharedPreferences p) {
        try {
            return new JSONArray(p.getString("reminders", "[]"));
        } catch (Exception e) {
            return new JSONArray();
        }
    }

    static String key(JSONObject o) {
        return o.optString("id") + "@" + o.optLong("at");
    }

    static synchronized void fire(Context ctx) {
        SharedPreferences p = BgPoller.prefs(ctx);
        JSONArray list = items(p);
        JSONArray fired;
        try {
            fired = new JSONArray(p.getString("remFired", "[]"));
        } catch (Exception e) {
            fired = new JSONArray();
        }
        long now = System.currentTimeMillis();
        boolean changed = false;
        for (int i = 0; i < list.length(); i++) {
            JSONObject o = list.optJSONObject(i);
            if (o == null) continue;
            long at = o.optLong("at");
            if (at > now + 60000 || at < now - 12 * 3600 * 1000L) continue;
            String k = key(o);
            boolean done = false;
            for (int j = 0; j < fired.length(); j++) if (k.equals(fired.optString(j))) done = true;
            if (done) continue;
            notifyOne(ctx, o);
            fired.put(k);
            changed = true;
        }
        if (changed) p.edit().putString("remFired", BgPoller.tail(fired, 80).toString()).apply();
        schedule(ctx);
    }

    static void schedule(Context ctx) {
        SharedPreferences p = BgPoller.prefs(ctx);
        JSONArray list = items(p);
        long now = System.currentTimeMillis();
        long next = Long.MAX_VALUE;
        for (int i = 0; i < list.length(); i++) {
            JSONObject o = list.optJSONObject(i);
            if (o == null) continue;
            long at = o.optLong("at");
            if (at > now && at < next) next = at;
        }
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        PendingIntent pi = alarmIntent(ctx);
        if (next == Long.MAX_VALUE) {
            am.cancel(pi);
            return;
        }
        if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, pi);
        else am.set(AlarmManager.RTC_WAKEUP, next, pi);
    }

    static void notifyOne(Context ctx, JSONObject o) {
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26 && nm.getNotificationChannel(CH_REM) == null) {
            NotificationChannel c = new NotificationChannel(CH_REM, "Nhắc việc", NotificationManager.IMPORTANCE_HIGH);
            c.enableVibration(true);
            nm.createNotificationChannel(c);
        }
        if (Build.VERSION.SDK_INT >= 24 && !nm.areNotificationsEnabled()) return;
        String body = o.optString("body", "");
        String first = body.contains("\n") ? body.substring(0, body.indexOf('\n')) : body;
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(ctx, CH_REM) : new Notification.Builder(ctx);
        b.setSmallIcon(BgPoller.smallIcon(ctx))
            .setContentTitle(o.optString("title", "Nhắc việc"))
            .setContentText(first)
            .setStyle(new Notification.BigTextStyle().bigText(body))
            .setAutoCancel(true)
            .setShowWhen(true)
            .setWhen(System.currentTimeMillis())
            .setColor(0xFF2F6BFF)
            .setCategory(Notification.CATEGORY_REMINDER)
            .setContentIntent(BgPoller.openApp(ctx));
        nm.notify(2000 + Math.abs(o.optString("id").hashCode() % 900), b.build());
    }
}
