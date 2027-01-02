package com.duanma.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;

public class UpdateReceiver extends BroadcastReceiver {

    static String word(int status) {
        if (status == PackageInstaller.STATUS_FAILURE_ABORTED) return "Đã dừng cập nhật";
        if (status == PackageInstaller.STATUS_FAILURE_STORAGE) return "Máy không đủ chỗ trống";
        if (status == PackageInstaller.STATUS_FAILURE_CONFLICT) return "Bản này ký bằng khoá khác, cần gỡ bản cũ rồi cài lại";
        if (status == PackageInstaller.STATUS_FAILURE_BLOCKED) return "Máy đang chặn cài đặt ứng dụng";
        return "Chưa cài được bản mới";
    }

    @Override
    public void onReceive(Context ctx, Intent intent) {
        int s = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        if (s == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent ask = intent.getParcelableExtra(Intent.EXTRA_INTENT);
            if (ask == null) return;
            try {
                ctx.startActivity(ask.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
                BgSyncPlugin.tell("ask", 100, "");
            } catch (Exception e) {
                BgSyncPlugin.tell("fail", 0, "Chưa cài được bản mới");
            }
            return;
        }
        if (s == PackageInstaller.STATUS_SUCCESS) return;
        BgPoller.prefs(ctx).edit().remove("updateFrom").apply();
        BgSyncPlugin.tell("fail", 0, word(s));
    }
}
