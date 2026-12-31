package com.clouttycoon.playtest;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Locale;
import java.util.Map;

/**
 * The whole Android app: one full-screen web view that plays the game from the files inside the app.
 * Saves are the game's own (localStorage), kept by Android in this app's private storage.
 */
public class MainActivity extends Activity {
    /** The address the game believes it lives at (reserved by Google for this). Never change it: the saves belong to it. */
    private static final String HOST = "appassets.androidplatform.net";
    private static final int PICK_PICTURE = 1;
    private static final Map<String, String> TYPES = Map.ofEntries(
        Map.entry("html", "text/html"), Map.entry("js", "text/javascript"), Map.entry("css", "text/css"), Map.entry("json", "application/json"),
        Map.entry("png", "image/png"), Map.entry("webp", "image/webp"), Map.entry("jpg", "image/jpeg"), Map.entry("svg", "image/svg+xml"), Map.entry("gif", "image/gif"),
        Map.entry("mp3", "audio/mpeg"), Map.entry("ogg", "audio/ogg"), Map.entry("wav", "audio/wav"), Map.entry("woff2", "font/woff2"), Map.entry("woff", "font/woff"),
        Map.entry("ttf", "font/ttf"), Map.entry("wasm", "application/wasm"));

    private FrameLayout frame;
    private WebView web;
    private String cut = "";
    private ValueCallback<Uri[]> picked;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        frame = new FrameLayout(this);
        frame.setBackgroundColor(getColor(R.color.back));
        setContentView(frame);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            // The game is drawn over the whole screen, behind the camera hole too; the page keeps its buttons clear of it.
            getWindow().getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS;
            frame.setOnApplyWindowInsetsListener((view, insets) -> {
                android.graphics.Insets i = insets.getInsets(WindowInsets.Type.displayCutout() | WindowInsets.Type.systemBars());
                int keyboard = insets.getInsets(WindowInsets.Type.ime()).bottom;
                view.setPadding(0, 0, 0, keyboard);
                float px = getResources().getDisplayMetrics().density;
                cut = String.format(Locale.ROOT, "for(const[k,v]of Object.entries({top:%.1f,right:%.1f,bottom:%.1f,left:%.1f}))document.documentElement?.style.setProperty('--cut-'+k,v+'px')",
                    i.top / px, i.right / px, keyboard > 0 ? 0f : i.bottom / px, i.left / px);
                tellCut();
                return WindowInsets.CONSUMED;
            });
        }
        openGame();
    }

    /** Tells the page how much of each edge the camera hole or a bar covers (--cut-top … in the game's styles). */
    private void tellCut() {
        if (web != null && !cut.isEmpty()) web.evaluateJavascript(cut, null);
    }

    private void openGame() {
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.back));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setUseWideViewPort(true);
        s.setTextZoom(100);
        web.setWebViewClient(new GameFiles());
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (picked != null) picked.onReceiveValue(null);
                picked = callback;
                try {
                    startActivityForResult(params.createIntent(), PICK_PICTURE);
                } catch (android.content.ActivityNotFoundException e) {
                    picked = null;
                    return false;
                }
                return true;
            }
        });
        frame.addView(web, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        web.loadUrl("https://" + HOST + "/");
    }

    /** Answers every request of the game with a file from inside the app. */
    private class GameFiles extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri url = request.getUrl();
            if (!HOST.equals(url.getHost())) return null;
            String path = url.getPath() == null ? "" : url.getPath().substring(1);
            // Short save codes need the server. Without one the request fails, and the game gives its long code instead.
            if (path.startsWith("api/")) return null;
            if (path.isEmpty()) path = "index.html";
            String type = TYPES.getOrDefault(path.substring(path.lastIndexOf('.') + 1), "application/octet-stream");
            String text = type.startsWith("text/") || type.endsWith("json") ? "utf-8" : null;
            try {
                return new WebResourceResponse(type, text, 200, "OK", Map.of("Cache-Control", "no-cache", "Access-Control-Allow-Origin", "*"), getAssets().open(path));
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", Map.of(), new ByteArrayInputStream(new byte[0]));
            }
        }

        @Override
        public void onPageCommitVisible(WebView view, String url) { tellCut(); }

        @Override
        public void onPageFinished(WebView view, String url) { tellCut(); }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            return !HOST.equals(request.getUrl().getHost());
        }

        /** Android took the game's memory away: open it again (the last save is safe) instead of crashing. */
        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            frame.removeView(view);
            view.destroy();
            openGame();
            return true;
        }
    }

    /** Back closes the window or screen on top, as Esc does on a computer. It never closes the game. */
    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        web.evaluateJavascript("(document.activeElement||document.body).dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',bubbles:true,cancelable:true}))", null);
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request != PICK_PICTURE || picked == null) return;
        picked.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
        picked = null;
    }

    @Override
    protected void onPause() { super.onPause(); web.onPause(); }

    @Override
    protected void onResume() { super.onResume(); web.onResume(); }

    @Override
    protected void onDestroy() { web.destroy(); super.onDestroy(); }

    @Override
    @SuppressWarnings("deprecation")
    public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (!focus) return;
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController bars = getWindow().getInsetsController();
            if (bars == null) return;
            bars.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            bars.hide(WindowInsets.Type.systemBars());
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION);
        }
    }
}
