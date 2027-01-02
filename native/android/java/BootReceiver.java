package com.duanma.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class BootReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context ctx, Intent intent) {
        String a = intent.getAction();
        if (!Intent.ACTION_BOOT_COMPLETED.equals(a) && !Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) return;
        BgSyncPlugin.apply(ctx);
        ReminderReceiver.schedule(ctx);
        long from = BgPoller.prefs(ctx).getLong("updateFrom", 0);
        if (from == 0 || !Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) return;
        BgPoller.prefs(ctx).edit().remove("updateFrom").apply();
        new java.io.File(ctx.getCacheDir(), "update/Duanma.apk").delete();
        try {
            String v = Updater.own(ctx).versionName;
            BgPoller.notifyList(ctx, BgPoller.CH_ACT, 7405, "Đã cập nhật xong", new org.json.JSONArray().put("Bản " + v + " đã sẵn sàng, chạm để mở"), "tin");
        } catch (Exception ignored) {
        }
    }
}
