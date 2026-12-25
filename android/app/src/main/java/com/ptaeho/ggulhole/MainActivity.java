package com.ptaeho.ggulhole;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.window.OnBackInvokedDispatcher;

import java.io.ByteArrayInputStream;
import java.io.IOException;

/** 앱 안(assets/www)의 게임을 전체 화면 WebView로 실행. 인터넷은 전혀 쓰지 않음. */
public class MainActivity extends Activity {
    // 안드로이드가 앱 내부 파일용으로 예약한 주소. 고정된 https 주소라 기록(localStorage)이 유지됨
    private static final String HOST = "appassets.androidplatform.net";
    // 뒤로 가기: 플레이 중 → 일시정지, 일시정지 → 계속, 다른 화면 → 홈, 홈 → 앱 닫기('exit')
    private static final String BACK_JS = "(function(){var g=window.__game;if(!g)return 'exit';"
            + "var m=g.mode,o=document.getElementById('modal').classList.contains('on');"
            + "if(m==='play'){g.A.pause();return ''}if(m==='pause'){g.A.resume();return ''}"
            + "if(m==='home'&&!o)return 'exit';if(m==='home'||m==='page'){if(o)g.A.close();else g.A.home();return ''}"
            + "g.A.home();return ''})()";
    private WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        createWeb();
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void createWeb() {
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(255, 125, 149));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100); // 시스템 글자 크기 때문에 버튼 글자가 넘치지 않게
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return serve(r.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !HOST.equals(r.getUrl().getHost());
            }

            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                v.destroy(); // 메모리 부족 등으로 화면이 죽으면 앱을 끄지 않고 다시 띄움
                createWeb();
                return true;
            }
        });
        setContentView(web);
        web.loadUrl("https://" + HOST + "/index.html");
        hideBars();
    }

    private WebResourceResponse serve(Uri u) {
        String path = u.getPath() == null || u.getPath().equals("/") ? "/index.html" : u.getPath();
        if (HOST.equals(u.getHost())) {
            try {
                String type = mime(path);
                return new WebResourceResponse(type, type.startsWith("text") ? "utf-8" : null, getAssets().open("www" + path));
            } catch (IOException e) { /* 없는 파일은 아래에서 404 */ }
        }
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
    }

    private static String mime(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "text/javascript";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".woff2")) return "font/woff2";
        if (p.endsWith(".webmanifest")) return "application/manifest+json";
        return "application/octet-stream";
    }

    private void back() {
        web.evaluateJavascript(BACK_JS, r -> { if (r == null || r.contains("exit")) finish(); });
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() { back(); }

    @SuppressWarnings("deprecation")
    private void hideBars() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                c.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                    | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) hideBars();
    }

    @Override
    protected void onPause() { web.onPause(); super.onPause(); } // 게임이 스스로 일시정지하고 저장함

    @Override
    protected void onResume() { super.onResume(); web.onResume(); hideBars(); }

    @Override
    protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
