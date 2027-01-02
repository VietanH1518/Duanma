package com.duanma.app;

import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

public class BgService extends Service {

    static final long INTERVAL = 30000;
    static final long CALM = 120000;
    static final long[] BURST = { 1200, 2500, 5000 };
    private final Object gate = new Object();
    private int burst;
    private BgLive live;
    private Thread worker;
    private volatile boolean running;

    static void start(Context ctx) {
        Intent i = new Intent(ctx, BgService.class);
        try {
            if (Build.VERSION.SDK_INT >= 26) ctx.startForegroundService(i);
            else ctx.startService(i);
        } catch (Exception ignored) {
        }
    }

    static void stop(Context ctx) {
        try {
            ctx.stopService(new Intent(ctx, BgService.class));
        } catch (Exception ignored) {
        }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        try {
            if (Build.VERSION.SDK_INT >= 34) {
                startForeground(BgPoller.ID_SVC, BgPoller.serviceNotification(this), ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
            } else {
                startForeground(BgPoller.ID_SVC, BgPoller.serviceNotification(this));
            }
        } catch (Exception e) {
            stopSelf();
            return START_NOT_STICKY;
        }
        if (!"fast".equals(BgPoller.prefs(this).getString("mode", "off"))) {
            stopSelf();
            return START_NOT_STICKY;
        }
        if (worker == null) {
            running = true;
            final PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
            worker = new Thread(() -> {
                while (running) {
                    PowerManager.WakeLock wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "duanma:poll");
                    try {
                        wl.acquire(60000);
                        BgPoller.poll(BgService.this);
                    } catch (Exception ignored) {
                    } finally {
                        if (wl.isHeld()) wl.release();
                    }
                    synchronized (gate) {
                        try {
                            if (burst == 0) gate.wait(live != null && live.ok() ? CALM : INTERVAL);
                        } catch (InterruptedException e) {
                            break;
                        }
                    }
                    if (!hold()) break;
                }
            }, "duanma-bg");
            live = new BgLive(() -> BgPoller.prefs(BgService.this).getString("live", ""), () -> {
                try {
                    pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "duanma:live").acquire(12000);
                } catch (Exception ignored) {
                }
                synchronized (gate) {
                    burst = BURST.length;
                    gate.notifyAll();
                }
            });
            worker.start();
            live.start();
        }
        return START_STICKY;
    }

    private boolean hold() {
        long pause;
        synchronized (gate) {
            if (burst == 0) return true;
            pause = BURST[BURST.length - burst];
            burst--;
        }
        try {
            Thread.sleep(pause);
            return true;
        } catch (InterruptedException e) {
            return false;
        }
    }

    @Override
    public void onDestroy() {
        running = false;
        if (live != null) live.quit();
        live = null;
        if (worker != null) worker.interrupt();
        worker = null;
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
