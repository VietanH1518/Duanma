package com.duanma.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import org.json.JSONObject;

public class MoodWidget extends AppWidgetProvider {

    static final String FILE = "mood.json";
    static final int PLAIN = 0xFFE8EFFF;

    static int[] ids(Context ctx) {
        try {
            int[] l = AppWidgetManager.getInstance(ctx).getAppWidgetIds(new ComponentName(ctx, MoodWidget.class));
            return l == null ? new int[0] : l;
        } catch (Exception e) {
            return new int[0];
        }
    }

    static boolean any(Context ctx) {
        return ids(ctx).length > 0;
    }

    static boolean pin(Context ctx) {
        if (Build.VERSION.SDK_INT < 26) return false;
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(ctx);
            return m.isRequestPinAppWidgetSupported() && m.requestPinAppWidget(new ComponentName(ctx, MoodWidget.class), null, null);
        } catch (Exception e) {
            return false;
        }
    }

    static void save(Context ctx, String json) {
        try {
            new JSONObject(json);
        } catch (Exception e) {
            return;
        }
        BgPoller.prefs(ctx).edit().putString("mood", json).apply();
        render(ctx);
    }

    static void fetch(Context ctx) {
        SharedPreferences p = BgPoller.prefs(ctx);
        String token = p.getString("token", "");
        if (token.isEmpty()) return;
        try {
            String url = "https://api.github.com/repos/" + BgPoller.enc(p.getString("owner", "")) + "/" + BgPoller.enc(p.getString("repo", ""))
                + "/contents/" + FILE + "?ref=" + BgPoller.enc(p.getString("branch", "main"));
            BgPoller.Resp r = BgPoller.get(url, token, "application/vnd.github.raw+json", null);
            if (r.code == 200) save(ctx, r.body);
        } catch (Exception ignored) {
        }
    }

    static boolean light(int c) {
        return 0.299 * Color.red(c) + 0.587 * Color.green(c) + 0.114 * Color.blue(c) > 150;
    }

    static String when(long at) {
        if (at <= 0) return "";
        SimpleDateFormat day = new SimpleDateFormat("yyyyMMdd", Locale.US);
        Date d = new Date(at);
        boolean today = day.format(d).equals(day.format(new Date()));
        return new SimpleDateFormat(today ? "HH:mm" : "dd/MM", Locale.US).format(d);
    }

    static boolean tight(AppWidgetManager m, int id) {
        Bundle o = m.getAppWidgetOptions(id);
        if (o == null) return false;
        int w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0);
        int h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0);
        return (w > 0 && w < 136) || (h > 0 && h < 54);
    }

    static RemoteViews build(Context ctx, boolean tight) {
        SharedPreferences p = BgPoller.prefs(ctx);
        String name = p.getString("otherName", "");
        String icon = "💭", text = tight ? "Chưa có" : "Chưa có trạng thái", foot = name;
        int bg = PLAIN;
        if (name.isEmpty()) {
            text = "Dự án ma";
            foot = "Chạm để mở";
        }
        try {
            JSONObject m = new JSONObject(p.getString("mood", "{}")).optJSONObject(p.getString("other", "u2"));
            if (m != null && !m.optString("text", "").isEmpty()) {
                text = m.optString("text");
                icon = m.optString("icon", "");
                String t = when(m.optLong("at", 0));
                foot = t.isEmpty() ? name : tight ? t : name + " · " + t;
                bg = Color.parseColor(m.optString("bg", "#E8EFFF")) | 0xFF000000;
            }
        } catch (Exception ignored) {
        }
        int ink = light(bg) ? 0xFF1B1F27 : 0xFFFFFFFF;
        RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.mood_widget);
        v.setInt(R.id.mood_bg, "setColorFilter", bg);
        v.setTextViewText(R.id.mood_icon, icon);
        v.setViewVisibility(R.id.mood_icon, icon.isEmpty() ? View.GONE : View.VISIBLE);
        v.setTextViewText(R.id.mood_text, text);
        int len = text.codePointCount(0, text.length());
        v.setTextViewTextSize(R.id.mood_text, TypedValue.COMPLEX_UNIT_DIP, tight ? (len <= 4 ? 15f : 11.5f) : len <= 8 ? 16f : len <= 11 ? 13.5f : 12.5f);
        v.setTextViewTextSize(R.id.mood_icon, TypedValue.COMPLEX_UNIT_DIP, tight ? 20f : len <= 8 ? 26f : 23f);
        v.setTextViewTextSize(R.id.mood_foot, TypedValue.COMPLEX_UNIT_DIP, tight ? 10f : 11f);
        v.setViewVisibility(R.id.mood_foot, tight && len > 11 ? View.GONE : View.VISIBLE);
        v.setTextViewText(R.id.mood_foot, foot);
        v.setTextColor(R.id.mood_text, ink);
        v.setTextColor(R.id.mood_foot, (ink & 0x00FFFFFF) | 0xB3000000);
        v.setContentDescription(R.id.mood_root, name + ": " + text);
        v.setOnClickPendingIntent(R.id.mood_root, BgPoller.openApp(ctx));
        return v;
    }

    static void render(Context ctx) {
        int[] l = ids(ctx);
        if (l.length == 0) return;
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(ctx);
            for (int id : l) m.updateAppWidget(id, build(ctx, tight(m, id)));
        } catch (Exception ignored) {
        }
    }

    @Override
    public void onAppWidgetOptionsChanged(Context ctx, AppWidgetManager m, int id, Bundle o) {
        m.updateAppWidget(id, build(ctx, tight(m, id)));
    }

    @Override
    public void onUpdate(Context ctx, AppWidgetManager m, int[] l) {
        final Context app = ctx.getApplicationContext();
        for (int id : l) m.updateAppWidget(id, build(app, tight(m, id)));
        final PendingResult done = goAsync();
        new Thread(() -> {
            try {
                fetch(app);
            } finally {
                if (done != null) done.finish();
            }
        }, "duanma-mood").start();
    }
}
