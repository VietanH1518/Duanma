package com.duanma.app;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Iterator;
import org.json.JSONObject;

final class BgLive extends Thread {

    interface Source {
        String get();
    }

    private final Source source;
    private final Runnable ring;
    private volatile boolean on = true;
    private volatile long beat;
    private volatile HttpURLConnection link;
    long first = 3000;
    long longest = 300000;
    long idle = 60000;

    BgLive(Source source, Runnable ring) {
        super("duanma-live");
        setDaemon(true);
        this.source = source;
        this.ring = ring;
    }

    boolean ok() {
        return beat > 0 && System.currentTimeMillis() - beat < 75000;
    }

    void quit() {
        on = false;
        interrupt();
        final HttpURLConnection c = link;
        if (c != null) new Thread(c::disconnect, "duanma-live-end").start();
    }

    static String address(String base, long now) {
        String t = Long.toString(now, 36);
        while (t.length() < 8) t = "0" + t;
        return base + ".json?orderBy=%22%24key%22&startAt=%22" + t + "%22";
    }

    static boolean loud(String event, String data) {
        if (!"put".equals(event) && !"patch".equals(event)) return false;
        try {
            JSONObject j = new JSONObject(data);
            if (j.isNull("data")) return false;
            String path = j.optString("path", "/");
            if (path.length() > 1) return path.endsWith("z");
            JSONObject all = j.optJSONObject("data");
            if (all == null) return false;
            Iterator<String> it = all.keys();
            while (it.hasNext()) {
                String k = it.next();
                if (k.endsWith("z") && !all.isNull(k)) return true;
            }
        } catch (Exception ignored) {
        }
        return false;
    }

    @Override
    public void run() {
        long wait = first;
        while (on) {
            String base = source.get();
            if (base == null || !base.startsWith("http")) {
                if (!rest(idle)) return;
                continue;
            }
            try {
                HttpURLConnection c = (HttpURLConnection) new URL(address(base, System.currentTimeMillis())).openConnection();
                link = c;
                c.setConnectTimeout(15000);
                c.setReadTimeout(70000);
                c.setUseCaches(false);
                c.setRequestProperty("Accept", "text/event-stream");
                if (c.getResponseCode() == 200) {
                    BufferedReader r = new BufferedReader(new InputStreamReader(c.getInputStream(), "UTF-8"));
                    String line, event = "";
                    boolean greeted = false;
                    while (on && (line = r.readLine()) != null) {
                        beat = System.currentTimeMillis();
                        wait = first;
                        if (line.startsWith("event:")) {
                            event = line.substring(6).trim();
                            if ("cancel".equals(event) || "auth_revoked".equals(event)) break;
                        } else if (line.startsWith("data:")) {
                            if (!greeted || loud(event, line.substring(5))) ring.run();
                            greeted = true;
                            if (!base.equals(source.get())) break;
                        }
                    }
                }
            } catch (Exception ignored) {
            } finally {
                beat = 0;
                HttpURLConnection c = link;
                link = null;
                if (c != null) c.disconnect();
            }
            if (!rest(wait)) return;
            wait = Math.min(wait * 2, longest);
        }
    }

    private boolean rest(long ms) {
        if (!on) return false;
        try {
            Thread.sleep(ms);
            return on;
        } catch (InterruptedException e) {
            return false;
        }
    }
}
