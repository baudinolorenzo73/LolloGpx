package it.lollo.lollogpx;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Bundle;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

/** Registra le posizioni anche a schermo spento e le mette in un file che la pagina rilegge. */
public class GpsService extends Service implements LocationListener {
    private static final String CANALE = "registrazione";
    private static final int NOTIFICA = 1;
    static final Object BLOCCO = new Object();

    private LocationManager posizioni;
    private PowerManager.WakeLock sveglia;
    private int punti;

    static File file(android.content.Context c) {
        return new File(c.getFilesDir(), "posizioni.jsonl");
    }

    /** Posizioni con orario successivo a «dopo» (ms), al massimo 500 per volta. */
    static String leggi(android.content.Context c, long dopo) {
        StringBuilder out = new StringBuilder("[");
        int n = 0;
        synchronized (BLOCCO) {
            File f = file(c);
            if (f.exists()) {
                try (BufferedReader r = new BufferedReader(new InputStreamReader(new FileInputStream(f), StandardCharsets.UTF_8))) {
                    String riga;
                    while (n < 500 && (riga = r.readLine()) != null) {
                        // ogni riga inizia con {"t":<orario>, e finisce con }
                        int virgola = riga.indexOf(',');
                        if (virgola < 6 || !riga.endsWith("}")) continue;
                        if (Long.parseLong(riga.substring(5, virgola)) <= dopo) continue;
                        if (n++ > 0) out.append(',');
                        out.append(riga);
                    }
                } catch (IOException | NumberFormatException ignored) {
                    // file illeggibile: si restituisce quanto letto
                }
            }
        }
        return out.append(']').toString();
    }

    static void svuota(android.content.Context c) {
        synchronized (BLOCCO) {
            //noinspection ResultOfMethodCallIgnored
            file(c).delete();
        }
    }

    @Override
    public void onCreate() {
        super.onCreate();
        NotificationManager nm = getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel(CANALE, "Registrazione GPS", NotificationManager.IMPORTANCE_LOW));
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        try {
            startForeground(NOTIFICA, notifica(), ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION);
            if (posizioni == null) {
                posizioni = getSystemService(LocationManager.class);
                posizioni.requestLocationUpdates(LocationManager.GPS_PROVIDER, 1000L, 0f, this, Looper.getMainLooper());
                sveglia = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "LolloGpx:gps");
                sveglia.acquire(24 * 60 * 60 * 1000L);
            }
        } catch (SecurityException | IllegalArgumentException e) {
            stopSelf();
        }
        return START_STICKY;
    }

    private Notification notifica() {
        PendingIntent apri = PendingIntent.getActivity(this, 0,
                new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
                PendingIntent.FLAG_IMMUTABLE);
        return new Notification.Builder(this, CANALE)
                .setSmallIcon(android.R.drawable.ic_menu_mylocation)
                .setContentTitle("LolloGpx sta registrando")
                .setContentText(punti == 0 ? "In attesa del GPS" : punti + " posizioni ricevute")
                .setContentIntent(apri)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .build();
    }

    @Override
    public void onLocationChanged(Location l) {
        String riga = String.format(Locale.US, "{\"t\":%d,\"lat\":%.7f,\"lon\":%.7f,\"ele\":%s,\"acc\":%.1f,\"speed\":%s,\"heading\":%s}\n",
                l.getTime(), l.getLatitude(), l.getLongitude(),
                l.hasAltitude() ? String.format(Locale.US, "%.1f", l.getAltitude()) : "null",
                l.hasAccuracy() ? l.getAccuracy() : 999f,
                l.hasSpeed() ? String.format(Locale.US, "%.2f", l.getSpeed()) : "null",
                l.hasBearing() ? String.format(Locale.US, "%.1f", l.getBearing()) : "null");
        synchronized (BLOCCO) {
            try (FileOutputStream o = new FileOutputStream(file(this), true)) {
                o.write(riga.getBytes(StandardCharsets.UTF_8));
            } catch (IOException ignored) {
                return;
            }
        }
        if (++punti % 10 == 1) getSystemService(NotificationManager.class).notify(NOTIFICA, notifica());
    }

    // Richiesti dalle versioni di Android precedenti alla 11.
    @Override public void onStatusChanged(String provider, int status, Bundle extras) { }
    @Override public void onProviderEnabled(String provider) { }
    @Override public void onProviderDisabled(String provider) { }

    @Override
    public void onDestroy() {
        if (posizioni != null) posizioni.removeUpdates(this);
        if (sveglia != null && sveglia.isHeld()) sveglia.release();
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
