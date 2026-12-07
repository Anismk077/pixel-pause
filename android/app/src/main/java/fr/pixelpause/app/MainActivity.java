package fr.pixelpause.app;

import android.app.Activity;
import android.app.Presentation;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.hardware.display.DisplayManager;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Display;
import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

/**
 * Pixel Pause pour Android (pensé pour l'AYN Thor, marche sur tout Android).
 * Écran principal (en haut sur la Thor) : le site en plein écran, jouable à la manette.
 * Deuxième écran (en bas sur la Thor) s'il existe : la page « écran 2 » du site (lancer un jeu, pause, commandes…).
 * Les deux pages se parlent par window.PPApp.send(texte) → window.PP_appRecv(texte) chez l'autre.
 */
public class MainActivity extends Activity {
    static final String SITE = "https://pixelpause.fr/";
    WebView main;
    WebView second;
    Ecran2 ecran2;
    DisplayManager dm;
    final Handler ui = new Handler(Looper.getMainLooper());

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        Window w = getWindow();
        w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        w.getDecorView().setBackgroundColor(Color.parseColor("#111118"));
        WebView.setWebContentsDebuggingEnabled(true);
        main = makeWeb(this, "main");
        setContentView(main);
        String url = SITE + "?app=1";
        Intent i = getIntent();
        if (i != null && i.getData() != null && "pixelpause.fr".equals(i.getData().getHost())) url = i.getData().toString();
        if (b != null) main.restoreState(b); else main.loadUrl(url);
        main.requestFocus();
        immersive();
        dm = (DisplayManager) getSystemService(Context.DISPLAY_SERVICE);
        dm.registerDisplayListener(displays, ui);
        ui.postDelayed(this::updateSecond, 600);
    }

    WebView makeWeb(Context ctx, String role) {
        WebView v = new WebView(ctx);
        v.setBackgroundColor(Color.parseColor("#111118"));
        WebSettings s = v.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setSupportZoom(false);
        s.setUserAgentString(s.getUserAgentString() + " PixelPauseApp/1 (" + role + ")");
        v.addJavascriptInterface(new Bridge(role), "PPApp");
        v.setWebChromeClient(new WebChromeClient());
        v.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest r) {
                Uri u = r.getUrl();
                String h = u.getHost() == null ? "" : u.getHost();
                if (h.endsWith("pixelpause.fr")) return false;
                /* liens externes (GitHub, Discord…) : dans le navigateur */
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { }
                return true;
            }
        });
        v.setFocusable(true);
        v.setFocusableInTouchMode(true);
        return v;
    }

    /** Pont JavaScript : chaque page envoie du texte à l'autre écran */
    class Bridge {
        final String role;
        Bridge(String r) { role = r; }
        @JavascriptInterface public void send(String msg) {
            ui.post(() -> {
                WebView to = "main".equals(role) ? second : main;
                if (to != null) to.evaluateJavascript("window.PP_appRecv&&window.PP_appRecv(" + JSONObject.quote(msg) + ")", null);
            });
        }
        @JavascriptInterface public String role() { return role; }
        @JavascriptInterface public int screens() { return second != null ? 2 : 1; }
        @JavascriptInterface public String version() { return "1.0"; }
        /* le bas peut demander à échanger les écrans ou à se fermer */
        @JavascriptInterface public void secondScreen(boolean on) { ui.post(() -> { wantSecond = on; updateSecond(); }); }
    }
    boolean wantSecond = true;

    /* ---------- Deuxième écran ---------- */
    final DisplayManager.DisplayListener displays = new DisplayManager.DisplayListener() {
        public void onDisplayAdded(int id) { updateSecond(); }
        public void onDisplayRemoved(int id) { updateSecond(); }
        public void onDisplayChanged(int id) { }
    };

    Display otherDisplay() {
        int mine = getWindowManager().getDefaultDisplay().getDisplayId();
        Display best = null;
        for (Display d : dm.getDisplays(DisplayManager.DISPLAY_CATEGORY_PRESENTATION)) if (d.getDisplayId() != mine) return d;
        for (Display d : dm.getDisplays()) if (d.getDisplayId() != mine && d.getState() != Display.STATE_OFF) { best = d; break; }
        return best;
    }

    void updateSecond() {
        if (isFinishing()) return;
        Display d = wantSecond ? otherDisplay() : null;
        if (ecran2 != null && (d == null || ecran2.getDisplay().getDisplayId() != d.getDisplayId())) {
            try { ecran2.dismiss(); } catch (Exception e) { }
            ecran2 = null; second = null;
            notifyScreens();
        }
        if (d != null && ecran2 == null) {
            try {
                ecran2 = new Ecran2(this, d);
                ecran2.show();
                notifyScreens();
            } catch (Exception e) { ecran2 = null; second = null; }
        }
    }

    void notifyScreens() {
        if (main != null) main.evaluateJavascript("window.PP_appScreens&&window.PP_appScreens(" + (second != null ? 2 : 1) + ")", null);
    }

    class Ecran2 extends Presentation {
        Ecran2(Context c, Display d) { super(c, d); }
        @Override protected void onCreate(Bundle b) {
            super.onCreate(b);
            Window w = getWindow();
            /* le bas reçoit le toucher mais ne prend jamais la manette au haut */
            w.addFlags(WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON | WindowManager.LayoutParams.FLAG_FULLSCREEN);
            second = makeWeb(getContext(), "second");
            second.setFocusable(false);
            setContentView(second);
            second.loadUrl(SITE + "ecran2.html?app=1");
            hideBars(w);
        }
        @Override public boolean dispatchKeyEvent(KeyEvent e) {
            if (isPad(e.getSource()) && main != null) return main.dispatchKeyEvent(e);
            return super.dispatchKeyEvent(e);
        }
        @Override public boolean dispatchGenericMotionEvent(MotionEvent e) {
            if (isPad(e.getSource()) && main != null) return main.dispatchGenericMotionEvent(e);
            return super.dispatchGenericMotionEvent(e);
        }
    }

    static boolean isPad(int src) {
        return (src & InputDevice.SOURCE_GAMEPAD) == InputDevice.SOURCE_GAMEPAD
            || (src & InputDevice.SOURCE_JOYSTICK) == InputDevice.SOURCE_JOYSTICK
            || (src & InputDevice.SOURCE_DPAD) == InputDevice.SOURCE_DPAD;
    }

    /* ---------- Plein écran, retour, cycle de vie ---------- */
    @SuppressWarnings("deprecation")
    static void hideBars(Window w) {
        w.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
    }
    void immersive() { hideBars(getWindow()); }

    @Override public void onWindowFocusChanged(boolean f) {
        super.onWindowFocusChanged(f);
        if (f) { immersive(); main.requestFocus(); }
    }

    /* Retour (ou B si le site ne l'a pas pris) : le site revient en arrière ; sur l'accueil, l'appli passe en arrière-plan */
    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        main.evaluateJavascript("(window.PP_pad&&PP_pad.back)?PP_pad.back():false", v -> {
            if (!"true".equals(v)) moveTaskToBack(true);
        });
    }

    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        if (i != null && i.getData() != null && "pixelpause.fr".equals(i.getData().getHost())) main.loadUrl(i.getData().toString());
    }
    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); main.saveState(b); }
    @Override protected void onResume() { super.onResume(); main.onResume(); if (second != null) second.onResume(); immersive(); updateSecond(); }
    @Override protected void onPause() { super.onPause(); main.onPause(); if (second != null) second.onPause(); }
    @Override protected void onDestroy() {
        try { dm.unregisterDisplayListener(displays); } catch (Exception e) { }
        if (ecran2 != null) try { ecran2.dismiss(); } catch (Exception e) { }
        super.onDestroy();
    }
}
