package it.lollo.lollogpx;

import android.Manifest;
import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Insets;
import android.location.LocationManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.PowerManager;
import android.provider.MediaStore;
import android.provider.Settings;
import android.util.Base64;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.webkit.WebViewAssetLoader;

import java.io.IOException;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;

public class MainActivity extends Activity {
    private static final String PAGINA = "https://appassets.androidplatform.net/assets/www/index.html";
    private static final int RICHIESTA_PERMESSI = 1;
    private static final int RICHIESTA_FILE = 2;

    private WebView web;
    private ValueCallback<Uri[]> sceltaFile;
    private Uri fileInScrittura;
    private OutputStream uscita;

    @Override
    protected void onCreate(Bundle stato) {
        super.onCreate(stato);
        FrameLayout base = new FrameLayout(this);
        base.setBackgroundColor(0xFF10231C);
        web = new WebView(this);
        base.addView(web);
        setContentView(base);
        // Android 15: il contenuto non deve finire sotto la barra di stato o i tasti di sistema.
        if (Build.VERSION.SDK_INT >= 30) {
            base.setOnApplyWindowInsetsListener((v, insets) -> {
                Insets i = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.ime() | WindowInsets.Type.displayCutout());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            });
        }

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setGeolocationEnabled(true);
        s.setAllowFileAccess(false);
        s.setUserAgentString(s.getUserAgentString() + " LolloGpx-Android/1.0");

        WebViewAssetLoader assets = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();
        // Solo nell'APK di prova: permette di controllare la pagina dal PC con il cavo.
        if ((getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0) {
            WebView.setWebContentsDebuggingEnabled(true);
        }
        web.addJavascriptInterface(new Ponte(), "AndroidApp");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return assets.shouldInterceptRequest(r.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if ("appassets.androidplatform.net".equals(r.getUrl().getHost())) return false;
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl()));
                } catch (Exception e) {
                    avvisa("Nessuna app può aprire questo collegamento");
                }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onGeolocationPermissionsShowPrompt(String origine, GeolocationPermissions.Callback cb) {
                cb.invoke(origine, haPosizione() && origine.startsWith("https://appassets.androidplatform.net"), false);
            }

            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (sceltaFile != null) sceltaFile.onReceiveValue(null);
                sceltaFile = cb;
                // Tutti i tipi: Android spesso non riconosce l'estensione .gpx
                Intent scegli = new Intent(Intent.ACTION_OPEN_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("*/*")
                        .putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
                try {
                    startActivityForResult(scegli, RICHIESTA_FILE);
                } catch (Exception e) {
                    sceltaFile = null;
                    return false;
                }
                return true;
            }
        });

        // Da Android 13 il gesto Indietro arriva da qui.
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::indietro);
        }
        chiediPermessi();
        web.loadUrl(PAGINA);
    }

    private boolean haPosizione() {
        return checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED;
    }

    private void chiediPermessi() {
        List<String> mancanti = new ArrayList<>();
        if (!haPosizione()) {
            mancanti.add(Manifest.permission.ACCESS_FINE_LOCATION);
            mancanti.add(Manifest.permission.ACCESS_COARSE_LOCATION);
        }
        if (Build.VERSION.SDK_INT >= 33
                && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            mancanti.add(Manifest.permission.POST_NOTIFICATIONS);
        }
        if (!mancanti.isEmpty()) requestPermissions(mancanti.toArray(new String[0]), RICHIESTA_PERMESSI);
    }

    @Override
    protected void onActivityResult(int richiesta, int esito, Intent dati) {
        if (richiesta != RICHIESTA_FILE || sceltaFile == null) return;
        Uri[] scelti = null;
        if (esito == RESULT_OK && dati != null) {
            if (dati.getClipData() != null) {
                scelti = new Uri[dati.getClipData().getItemCount()];
                for (int i = 0; i < scelti.length; i++) scelti[i] = dati.getClipData().getItemAt(i).getUri();
            } else if (dati.getData() != null) {
                scelti = new Uri[]{dati.getData()};
            }
        }
        sceltaFile.onReceiveValue(scelti);
        sceltaFile = null;
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        indietro();
    }

    private void indietro() {
        // Indietro chiude il menu; se è già chiuso l'app va in secondo piano senza chiudersi.
        web.evaluateJavascript("window.indietroAndroid ? window.indietroAndroid() : false", r -> {
            if (!"true".equals(r)) moveTaskToBack(true);
        });
    }

    private void avvisa(String testo) {
        runOnUiThread(() -> Toast.makeText(this, testo, Toast.LENGTH_LONG).show());
    }

    /** Funzioni richiamabili dalla pagina. */
    private class Ponte {
        @JavascriptInterface
        public boolean gpsAvvia() {
            if (!haPosizione()) {
                runOnUiThread(MainActivity.this::chiediPermessi);
                avvisa("Consenti la posizione precisa, poi riprova");
                return false;
            }
            if (!getSystemService(LocationManager.class).isProviderEnabled(LocationManager.GPS_PROVIDER)) {
                avvisa("Il GPS del telefono è spento");
                return false;
            }
            try {
                startForegroundService(new Intent(MainActivity.this, GpsService.class));
            } catch (Exception e) {
                avvisa("Non riesco ad avviare la registrazione");
                return false;
            }
            return true;
        }

        @JavascriptInterface
        public void gpsFerma() {
            stopService(new Intent(MainActivity.this, GpsService.class));
            GpsService.svuota(MainActivity.this);
        }

        @JavascriptInterface
        public String gpsLeggi(String dopo) {
            try {
                return GpsService.leggi(MainActivity.this, Long.parseLong(dopo));
            } catch (NumberFormatException e) {
                return "[]";
            }
        }

        /** Chiede una sola volta di non far chiudere l'app dal risparmio batteria. */
        @JavascriptInterface
        public void batteria() {
            if (getSystemService(PowerManager.class).isIgnoringBatteryOptimizations(getPackageName())) return;
            if (getPreferences(MODE_PRIVATE).getBoolean("batteriaChiesta", false)) return;
            getPreferences(MODE_PRIVATE).edit().putBoolean("batteriaChiesta", true).apply();
            runOnUiThread(() -> {
                try {
                    startActivity(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS,
                            Uri.parse("package:" + getPackageName())));
                } catch (Exception ignored) {
                    // il telefono non offre questa schermata
                }
            });
        }

        @JavascriptInterface
        public void schermoAcceso(boolean acceso) {
            runOnUiThread(() -> {
                if (acceso) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }

        @JavascriptInterface
        public boolean fileInizia(String nome) {
            ContentValues v = new ContentValues();
            v.put(MediaStore.MediaColumns.DISPLAY_NAME, nome.replaceAll("[\\\\/:*?\"<>|]", "_"));
            v.put(MediaStore.MediaColumns.MIME_TYPE, "application/octet-stream");
            v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/LolloGpx");
            ContentResolver r = getContentResolver();
            try {
                fileInScrittura = r.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                uscita = r.openOutputStream(fileInScrittura);
                return uscita != null;
            } catch (Exception e) {
                avvisa("Salvataggio non riuscito");
                return false;
            }
        }

        @JavascriptInterface
        public boolean fileAggiungi(String base64) {
            try {
                uscita.write(Base64.decode(base64, Base64.DEFAULT));
                return true;
            } catch (IOException | RuntimeException e) {
                avvisa("Salvataggio non riuscito: spazio esaurito?");
                return false;
            }
        }

        @JavascriptInterface
        public void fileFine(boolean riuscito) {
            try {
                if (uscita != null) uscita.close();
                if (!riuscito && fileInScrittura != null) getContentResolver().delete(fileInScrittura, null, null);
                else if (riuscito) avvisa("Salvato in Download/LolloGpx");
            } catch (IOException e) {
                avvisa("Salvataggio non riuscito");
            }
            uscita = null;
            fileInScrittura = null;
        }
    }
}
