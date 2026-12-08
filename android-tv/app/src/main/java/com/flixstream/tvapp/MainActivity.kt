package com.flixstream.tvapp

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Color
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Message
import android.view.KeyEvent
import android.view.View
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {

    companion object {
        // Replace with your live website URL if needed
        private const val WEBSITE_URL =
            "https://ais-pre-fmjb6kfljb3ykjd3ty3zht-752676881640.europe-west2.run.app"

        // Safe toggle: injects high-contrast TV focus outlines & D-pad spatial navigation
        private const val ENABLE_TV_FOCUS_CSS = true
    }

    private lateinit var webView: WebView
    private lateinit var fullscreenContainer: FrameLayout
    private lateinit var loadingOverlay: LinearLayout
    private lateinit var offlineOverlay: LinearLayout
    private lateinit var retryButton: Button

    private var customView: View? = null
    private var customViewCallback: WebChromeClient.CustomViewCallback? = null
    private var hasLoadError = false

    private val allowedHost: String? by lazy {
        Uri.parse(WEBSITE_URL).host?.lowercase()
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        webView = findViewById(R.id.webView)
        fullscreenContainer = findViewById(R.id.fullscreenContainer)
        loadingOverlay = findViewById(R.id.loadingOverlay)
        offlineOverlay = findViewById(R.id.offlineOverlay)
        retryButton = findViewById(R.id.retryButton)

        hideSystemBars()
        configureWebView()
        setupBackNavigation()

        retryButton.setOnClickListener {
            loadWebsite()
        }

        loadWebsite()
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun configureWebView() {
        webView.setBackgroundColor(Color.parseColor("#0B0D0F"))
        webView.isFocusable = true
        webView.isFocusableInTouchMode = true

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            mediaPlaybackRequiresUserGesture = false
            useWideViewPort = true
            loadWithOverviewMode = true
            setSupportZoom(false)
            builtInZoomControls = false
            displayZoomControls = false
            allowFileAccess = false
            setSupportMultipleWindows(true)
            mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
            // Use desktop Chrome-like UA so 16:9 widescreen layout renders cleanly on TV
            userAgentString =
                "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onCreateWindow(
                view: WebView?,
                isDialog: Boolean,
                isUserGesture: Boolean,
                resultMsg: Message?
            ): Boolean {
                // Block pop-up ad tabs/windows while preserving playback inside the main WebView
                return false
            }

            override fun onShowCustomView(view: View?, callback: CustomViewCallback?) {
                if (view == null) return
                if (customView != null) {
                    callback?.onCustomViewHidden()
                    return
                }
                customView = view
                customViewCallback = callback
                fullscreenContainer.addView(
                    view,
                    FrameLayout.LayoutParams(
                        FrameLayout.LayoutParams.MATCH_PARENT,
                        FrameLayout.LayoutParams.MATCH_PARENT
                    )
                )
                fullscreenContainer.visibility = View.VISIBLE
                webView.visibility = View.GONE
                hideSystemBars()
            }

            override fun onHideCustomView() {
                exitCustomFullscreenView()
            }
        }

        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(
                view: WebView?,
                request: WebResourceRequest?
            ): Boolean {
                val targetUri = request?.url ?: return false
                val targetHost = targetUri.host?.lowercase()
                val homeHost = allowedHost

                // Allow navigation within the target website; block external ad redirects
                if (homeHost != null && targetHost != null &&
                    (targetHost == homeHost || targetHost.endsWith(".$homeHost"))
                ) {
                    return false
                }
                return true
            }

            override fun onPageStarted(view: WebView?, url: String?, favicon: android.graphics.Bitmap?) {
                super.onPageStarted(view, url, favicon)
                hasLoadError = false
                offlineOverlay.visibility = View.GONE
                loadingOverlay.visibility = View.VISIBLE
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                if (!hasLoadError) {
                    loadingOverlay.visibility = View.GONE
                    webView.visibility = View.VISIBLE
                    if (ENABLE_TV_FOCUS_CSS) {
                        injectTvAccessibilityHelper()
                    }
                    webView.requestFocus()
                }
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: WebResourceError?
            ) {
                super.onReceivedError(view, request, error)
                if (request?.isForMainFrame == true) {
                    showOfflineScreen()
                }
            }
        }
    }

    private fun setupBackNavigation() {
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                when {
                    customView != null -> exitCustomFullscreenView()
                    offlineOverlay.visibility == View.VISIBLE -> finish()
                    webView.canGoBack() -> webView.goBack()
                    else -> finish()
                }
            }
        })
    }

    private fun exitCustomFullscreenView() {
        val view = customView ?: return
        fullscreenContainer.removeView(view)
        fullscreenContainer.visibility = View.GONE
        customView = null
        customViewCallback?.onCustomViewHidden()
        customViewCallback = null
        webView.visibility = View.VISIBLE
        webView.requestFocus()
        hideSystemBars()
    }

    private fun loadWebsite() {
        if (!isNetworkAvailable()) {
            showOfflineScreen()
            return
        }
        hasLoadError = false
        offlineOverlay.visibility = View.GONE
        loadingOverlay.visibility = View.VISIBLE
        webView.visibility = View.VISIBLE
        webView.loadUrl(WEBSITE_URL)
    }

    private fun showOfflineScreen() {
        hasLoadError = true
        loadingOverlay.visibility = View.GONE
        webView.visibility = View.GONE
        offlineOverlay.visibility = View.VISIBLE
        retryButton.post {
            retryButton.requestFocus()
        }
    }

    private fun isNetworkAvailable(): Boolean {
        val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            val network = cm.activeNetwork ?: return false
            val caps = cm.getNetworkCapabilities(network) ?: return false
            caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
        } else {
            @Suppress("DEPRECATION")
            val info = cm.activeNetworkInfo
            @Suppress("DEPRECATION")
            info != null && info.isConnected
        }
    }

    override fun dispatchKeyEvent(event: KeyEvent): Boolean {
        if (event.action == KeyEvent.ACTION_DOWN) {
            if (offlineOverlay.visibility == View.VISIBLE) {
                if (event.keyCode == KeyEvent.KEYCODE_DPAD_CENTER ||
                    event.keyCode == KeyEvent.KEYCODE_ENTER
                ) {
                    retryButton.performClick()
                    return true
                }
                return super.dispatchKeyEvent(event)
            }

            if (ENABLE_TV_FOCUS_CSS && customView == null) {
                when (event.keyCode) {
                    KeyEvent.KEYCODE_DPAD_UP -> {
                        webView.evaluateJavascript("window.__tvDpadMove && window.__tvDpadMove('up');", null)
                        return true
                    }
                    KeyEvent.KEYCODE_DPAD_DOWN -> {
                        webView.evaluateJavascript("window.__tvDpadMove && window.__tvDpadMove('down');", null)
                        return true
                    }
                    KeyEvent.KEYCODE_DPAD_LEFT -> {
                        webView.evaluateJavascript("window.__tvDpadMove && window.__tvDpadMove('left');", null)
                        return true
                    }
                    KeyEvent.KEYCODE_DPAD_RIGHT -> {
                        webView.evaluateJavascript("window.__tvDpadMove && window.__tvDpadMove('right');", null)
                        return true
                    }
                    KeyEvent.KEYCODE_DPAD_CENTER, KeyEvent.KEYCODE_ENTER -> {
                        webView.evaluateJavascript("window.__tvDpadActivate && window.__tvDpadActivate();", null)
                        return true
                    }
                }
            }
        }
        return super.dispatchKeyEvent(event)
    }

    private fun injectTvAccessibilityHelper() {
        val js = """
            (function() {
              if (!document.getElementById('__tv_focus_css')) {
                var style = document.createElement('style');
                style.id = '__tv_focus_css';
                style.textContent =
                  '*:focus, *:focus-visible { outline: 3px solid #22C55E !important; outline-offset: 3px !important; box-shadow: 0 0 0 5px rgba(34,197,94,0.28) !important; } ' +
                  'html, body { overscroll-behavior: none; }';
                document.head.appendChild(style);
              }

              function getFocusables() {
                var sel = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [role="button"], [tabindex]:not([tabindex="-1"])';
                var all = Array.prototype.slice.call(document.querySelectorAll(sel));
                return all.filter(function(el) {
                  var r = el.getBoundingClientRect();
                  var st = window.getComputedStyle(el);
                  return r.width > 0 && r.height > 0 && st.visibility !== 'hidden' && st.display !== 'none';
                });
              }

              window.__tvDpadMove = function(dir) {
                var items = getFocusables();
                if (!items.length) return;
                var active = document.activeElement;
                if (!active || items.indexOf(active) === -1) {
                  items[0].focus({ preventScroll: false });
                  items[0].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
                  return;
                }
                var cur = active.getBoundingClientRect();
                var cx = cur.left + cur.width / 2;
                var cy = cur.top + cur.height / 2;
                var best = null;
                var bestScore = Infinity;

                for (var i = 0; i < items.length; i++) {
                  var el = items[i];
                  if (el === active) continue;
                  var r = el.getBoundingClientRect();
                  var ex = r.left + r.width / 2;
                  var ey = r.top + r.height / 2;
                  var dx = ex - cx;
                  var dy = ey - cy;

                  var valid = false;
                  var primary = 0;
                  var secondary = 0;
                  if (dir === 'right' && dx > 8) { valid = true; primary = dx; secondary = Math.abs(dy); }
                  else if (dir === 'left' && dx < -8) { valid = true; primary = -dx; secondary = Math.abs(dy); }
                  else if (dir === 'down' && dy > 8) { valid = true; primary = dy; secondary = Math.abs(dx); }
                  else if (dir === 'up' && dy < -8) { valid = true; primary = -dy; secondary = Math.abs(dx); }

                  if (!valid) continue;
                  var score = primary + secondary * 2.4;
                  if (score < bestScore) {
                    bestScore = score;
                    best = el;
                  }
                }

                if (best) {
                  best.focus({ preventScroll: true });
                  best.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
                } else {
                  if (dir === 'down') window.scrollBy({ top: 260, behavior: 'smooth' });
                  else if (dir === 'up') window.scrollBy({ top: -260, behavior: 'smooth' });
                }
              };

              window.__tvDpadActivate = function() {
                var active = document.activeElement;
                if (active && active !== document.body) {
                  active.click();
                } else {
                  var items = getFocusables();
                  if (items.length) {
                    items[0].focus();
                    items[0].click();
                  }
                }
              };
            })();
        """.trimIndent()
        webView.evaluateJavascript(js, null)
    }

    private fun hideSystemBars() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            window.insetsController?.let { controller ->
                controller.hide(WindowInsets.Type.statusBars() or WindowInsets.Type.navigationBars())
                controller.systemBarsBehavior =
                    WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            }
        } else {
            @Suppress("DEPRECATION")
            window.decorView.systemUiVisibility = (
                View.SYSTEM_UI_FLAG_FULLSCREEN
                    or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    or View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                )
        }
    }

    override fun onResume() {
        super.onResume()
        webView.onResume()
        hideSystemBars()
    }

    override fun onPause() {
        webView.onPause()
        super.onPause()
    }

    override fun onDestroy() {
        webView.destroy()
        super.onDestroy()
    }
}
