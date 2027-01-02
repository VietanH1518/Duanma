package com.duanma.app;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;

final class Updater {

    interface Step {
        void at(int percent);
    }

    static final String FROM = "/VietanH1518/Duanma/releases/download/";
    static final long MAX = 120L * 1024 * 1024;

    private Updater() {
    }

    static boolean allowed(String url) {
        try {
            URL u = new URL(url);
            return "https".equals(u.getProtocol()) && "github.com".equals(u.getHost()) && u.getPort() == -1 && u.getUserInfo() == null
                && u.getPath().startsWith(FROM) && !u.getPath().contains("..") && u.getPath().endsWith(".apk");
        } catch (Exception e) {
            return false;
        }
    }

    private static int flags() {
        return Build.VERSION.SDK_INT >= 28 ? PackageManager.GET_SIGNING_CERTIFICATES : PackageManager.GET_SIGNATURES;
    }

    static PackageInfo own(Context ctx) throws Exception {
        return ctx.getPackageManager().getPackageInfo(ctx.getPackageName(), flags());
    }

    static long code(PackageInfo p) {
        return Build.VERSION.SDK_INT >= 28 ? p.getLongVersionCode() : p.versionCode;
    }

    static String cert(PackageInfo p) throws Exception {
        Signature[] s = null;
        if (Build.VERSION.SDK_INT >= 28) {
            if (p.signingInfo != null) s = p.signingInfo.getApkContentsSigners();
        } else {
            s = p.signatures;
        }
        if (s == null || s.length != 1) return "";
        StringBuilder b = new StringBuilder();
        for (byte x : MessageDigest.getInstance("SHA-256").digest(s[0].toByteArray())) b.append(String.format("%02x", x));
        return b.toString();
    }

    static boolean mayInstall(Context ctx) {
        return Build.VERSION.SDK_INT < 26 || ctx.getPackageManager().canRequestPackageInstalls();
    }

    static void askPermission(Context ctx) {
        if (Build.VERSION.SDK_INT < 26) return;
        Intent i = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + ctx.getPackageName()));
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        ctx.startActivity(i);
    }

    static File fetch(Context ctx, String url, Step step) throws Exception {
        File dir = new File(ctx.getCacheDir(), "update"), out = new File(dir, "Duanma.apk");
        dir.mkdirs();
        out.delete();
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        try {
            c.setConnectTimeout(15000);
            c.setReadTimeout(30000);
            if (c.getResponseCode() != 200) throw new Exception("Không tải được bản mới");
            long all = c.getContentLength(), got = 0;
            int last = -1, n;
            byte[] buf = new byte[65536];
            try (InputStream in = c.getInputStream(); OutputStream o = new FileOutputStream(out)) {
                while ((n = in.read(buf)) > 0) {
                    got += n;
                    if (got > MAX) throw new Exception("Tệp tải về không hợp lệ");
                    o.write(buf, 0, n);
                    int p = all > 0 ? (int) Math.min(100, got * 100 / all) : 0;
                    if (p != last) {
                        last = p;
                        step.at(p);
                    }
                }
            }
            if (all > 0 && got != all) throw new Exception("Mạng bị ngắt, thử lại nhé");
        } finally {
            c.disconnect();
        }
        return out;
    }

    static void check(Context ctx, File apk) throws Exception {
        PackageInfo now = own(ctx), next = ctx.getPackageManager().getPackageArchiveInfo(apk.getPath(), flags());
        if (next == null || !ctx.getPackageName().equals(next.packageName)) throw new Exception("Tệp tải về không hợp lệ");
        if (code(next) <= code(now)) throw new Exception("Máy đang dùng bản mới nhất");
        String a = cert(now), b = cert(next);
        if (a.isEmpty() || !a.equals(b)) throw new Exception("Bản này ký bằng khoá khác, cần gỡ bản cũ rồi cài lại");
    }

    static void install(Context ctx, File apk) throws Exception {
        PackageInstaller pi = ctx.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams sp = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        sp.setAppPackageName(ctx.getPackageName());
        sp.setSize(apk.length());
        if (Build.VERSION.SDK_INT >= 31) sp.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        int id = pi.createSession(sp);
        try (PackageInstaller.Session s = pi.openSession(id)) {
            try (InputStream in = new FileInputStream(apk); OutputStream o = s.openWrite("duanma", 0, apk.length())) {
                byte[] buf = new byte[65536];
                int n;
                while ((n = in.read(buf)) > 0) o.write(buf, 0, n);
                s.fsync(o);
            }
            Intent i = new Intent(ctx, UpdateReceiver.class).setAction("com.duanma.app.INSTALLED");
            int f = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
            BgPoller.prefs(ctx).edit().putLong("updateFrom", code(own(ctx))).apply();
            s.commit(PendingIntent.getBroadcast(ctx, id, i, f).getIntentSender());
        } catch (Exception e) {
            try { pi.abandonSession(id); } catch (Exception ignored) { }
            throw e;
        }
    }
}
