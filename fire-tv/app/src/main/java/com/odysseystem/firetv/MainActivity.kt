package com.odysseystem.firetv

import android.annotation.SuppressLint
import android.app.Activity
import android.app.AlertDialog
import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.util.Log
import android.view.Gravity
import android.view.KeyEvent
import android.view.View
import android.view.ViewGroup
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.view.WindowManager
import android.webkit.ConsoleMessage
import android.webkit.PermissionRequest
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView

class MainActivity : Activity() {

    companion object {
        private const val TAG = "OdysseyFireTV"
    }

    private lateinit var rootContainer: FrameLayout
    private lateinit var errorOverlay: LinearLayout
    private lateinit var errorMessageView: TextView
    private lateinit var retryButton: Button
    private var webView: WebView? = null

    private var customFullscreenView: View? = null
    private var customViewCallback: WebChromeClient.CustomViewCallback? = null
    private var exitDialog: AlertDialog? = null

    private val hostedUrl: String = BuildConfig.HOSTED_APP_URL
    private val allowedHost: String? by lazy { Uri.parse(hostedUrl).host?.lowercase() }
    private var pageLoadFailed: Boolean = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        rootContainer = FrameLayout(this).apply {
            setBackgroundColor(Color.parseColor("#0D0A07"))
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
        }

        buildErrorOverlay()
        setContentView(rootContainer)
        applyImmersiveFullscreen()
        rootContainer.post { applyImmersiveFullscreen() }

        mountWebView()
        loadApp()
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun mountWebView() {
        destroyWebView()

        val wv = WebView(this).apply {
            setBackgroundColor(Color.parseColor("#0D0A07"))
            layoutParams = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
            isFocusable = true
            isFocusableInTouchMode = true
            overScrollMode = View.OVER_SCROLL_NEVER
            isHorizontalScrollBarEnabled = false
            isVerticalScrollBarEnabled = false
            // IMPORTANT: Do NOT set LAYER_TYPE_HARDWARE on WebView.
            // Window-level android:hardwareAccelerated="true" already accelerates WebGL & HTML5 <video>
            // SurfaceTexture overlays directly; forcing LAYER_TYPE_HARDWARE allocates a redundant full-screen
            // GPU offscreen FBO texture and blacks out hardware MediaCodec video surfaces on Fire OS.
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            wv.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, true)
        }

        wv.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            @Suppress("DEPRECATION")
            databaseEnabled = true
            mediaPlaybackRequiresUserGesture = false
            allowFileAccess = false
            allowContentAccess = false
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            useWideViewPort = true
            loadWithOverviewMode = true
            setSupportZoom(false)
            builtInZoomControls = false
            displayZoomControls = false
            cacheMode = WebSettings.LOAD_DEFAULT
            userAgentString = "$userAgentString FireTV Leanback Model/${Build.MODEL} OdysseyFireTV/1.0"
        }

        wv.webChromeClient = object : WebChromeClient() {
            override fun onShowCustomView(view: View?, callback: CustomViewCallback?) {
                if (view == null) {
                    callback?.onCustomViewHidden()
                    return
                }
                if (customFullscreenView != null) {
                    onHideCustomView()
                }
                customFullscreenView = view
                customViewCallback = callback
                rootContainer.addView(
                    view,
                    FrameLayout.LayoutParams(
                        FrameLayout.LayoutParams.MATCH_PARENT,
                        FrameLayout.LayoutParams.MATCH_PARENT
                    )
                )
                webView?.visibility = View.GONE
                applyImmersiveFullscreen()
            }

            override fun onHideCustomView() {
                hideCustomFullscreenView()
            }

            override fun onPermissionRequest(request: PermissionRequest?) {
                // Odyssey requires no camera or microphone permissions on Fire TV
                request?.deny()
            }

            override fun onConsoleMessage(consoleMessage: ConsoleMessage?): Boolean {
                if (BuildConfig.DEBUG && consoleMessage != null) {
                    Log.d(
                        TAG,
                        "[JS ${consoleMessage.messageLevel()}] ${consoleMessage.message()} (${consoleMessage.sourceId()}:${consoleMessage.lineNumber()})"
                    )
                }
                return super.onConsoleMessage(consoleMessage)
            }
        }

        wv.webViewClient = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            Api26OdysseyWebViewClient()
        } else {
            OdysseyWebViewClient()
        }

        rootContainer.addView(wv, 0)
        webView = wv
        wv.requestFocus()
    }

    private open inner class OdysseyWebViewClient : WebViewClient() {
        override fun shouldOverrideUrlLoading(
            view: WebView?,
            request: WebResourceRequest?
        ): Boolean {
            val uri = request?.url ?: return false
            return handleUriNavigation(uri)
        }

        @Deprecated("Deprecated in Java")
        override fun shouldOverrideUrlLoading(view: WebView?, url: String?): Boolean {
            if (url.isNullOrBlank()) return false
            return handleUriNavigation(Uri.parse(url))
        }

        override fun onPageFinished(view: WebView?, url: String?) {
            super.onPageFinished(view, url)
            if (!pageLoadFailed) {
                errorOverlay.visibility = View.GONE
                view?.visibility = View.VISIBLE
                view?.requestFocus()
                view?.evaluateJavascript(
                    """
                    (function() {
                      if (document.body && (!document.activeElement || document.activeElement === document.documentElement)) {
                        if (!document.body.hasAttribute('tabindex')) {
                          document.body.setAttribute('tabindex', '-1');
                        }
                        document.body.focus();
                      }
                    })();
                    """.trimIndent(),
                    null
                )
            }
        }

        override fun onReceivedError(
            view: WebView?,
            request: WebResourceRequest?,
            error: WebResourceError?
        ) {
            super.onReceivedError(view, request, error)
            if (request?.isForMainFrame == true) {
                val desc = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    error?.description?.toString()
                } else {
                    null
                }
                showOfflineOverlay(desc)
            }
        }

        @Deprecated("Deprecated in Java")
        override fun onReceivedError(
            view: WebView?,
            errorCode: Int,
            description: String?,
            failingUrl: String?
        ) {
            super.onReceivedError(view, errorCode, description, failingUrl)
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) {
                showOfflineOverlay(description)
            }
        }

        override fun onReceivedHttpError(
            view: WebView?,
            request: WebResourceRequest?,
            errorResponse: WebResourceResponse?
        ) {
            super.onReceivedHttpError(view, request, errorResponse)
            if (request?.isForMainFrame == true && (errorResponse?.statusCode ?: 200) >= 400) {
                showOfflineOverlay("Server returned HTTP ${errorResponse?.statusCode}.")
            }
        }
    }

    @android.annotation.TargetApi(Build.VERSION_CODES.O)
    private inner class Api26OdysseyWebViewClient : OdysseyWebViewClient() {
        override fun onRenderProcessGone(
            view: WebView?,
            detail: RenderProcessGoneDetail?
        ): Boolean {
            Log.e(
                TAG,
                "WebView render process gone (didCrash=${detail?.didCrash()}, priorityAtExit=${detail?.rendererPriorityAtExit()})"
            )
            if (view != null) {
                (view.parent as? ViewGroup)?.removeView(view)
                if (webView === view) {
                    webView = null
                }
                try {
                    view.destroy()
                } catch (_: Throwable) {
                    // Ignore teardown errors on already-terminated renderer view
                }
            }
            rootContainer.post {
                if (!isFinishing && !isDestroyed) {
                    mountWebView()
                    loadApp()
                }
            }
            return true
        }
    }

    private fun handleUriNavigation(uri: Uri): Boolean {
        val scheme = uri.scheme?.lowercase() ?: return false
        if (scheme == "about" || scheme == "data" || scheme == "blob") {
            return false
        }
        val host = uri.host?.lowercase()
        val sameHost = allowedHost != null && host == allowedHost
        if (scheme == "https" && sameHost) {
            return false
        }
        return try {
            startActivity(Intent(Intent.ACTION_VIEW, uri))
            true
        } catch (_: ActivityNotFoundException) {
            true
        }
    }

    private fun loadApp() {
        pageLoadFailed = false
        if (!isNetworkAvailable()) {
            showOfflineOverlay(getString(R.string.offline_message))
            return
        }
        errorOverlay.visibility = View.GONE
        webView?.visibility = View.VISIBLE
        webView?.loadUrl(hostedUrl)
        webView?.requestFocus()
    }

    private fun buildErrorOverlay() {
        val panel = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(Color.parseColor("#0D0A07"))
            setPadding(96, 64, 96, 64)
            visibility = View.GONE
            layoutParams = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        }

        val title = TextView(this).apply {
            text = getString(R.string.offline_title)
            setTextColor(Color.parseColor("#FBF6EA"))
            textSize = 28f
            typeface = Typeface.SERIF
            gravity = Gravity.CENTER
        }

        errorMessageView = TextView(this).apply {
            text = getString(R.string.offline_message)
            setTextColor(Color.parseColor("#C2B8A6"))
            textSize = 18f
            gravity = Gravity.CENTER
            setPadding(0, 20, 0, 40)
        }

        retryButton = Button(this).apply {
            text = getString(R.string.retry_label)
            setTextColor(Color.parseColor("#FBF6EA"))
            setBackgroundColor(Color.parseColor("#1A5653"))
            textSize = 18f
            setPadding(64, 24, 64, 24)
            isFocusable = true
            isFocusableInTouchMode = true
            setOnClickListener { loadApp() }
        }

        panel.addView(title)
        panel.addView(errorMessageView)
        panel.addView(retryButton)
        errorOverlay = panel
        rootContainer.addView(panel)
    }

    private fun showOfflineOverlay(detail: String?) {
        pageLoadFailed = true
        runOnUiThread {
            webView?.visibility = View.INVISIBLE
            errorMessageView.text = if (!detail.isNullOrBlank()) {
                "${getString(R.string.offline_message)}\n\n$detail"
            } else {
                getString(R.string.offline_message)
            }
            errorOverlay.visibility = View.VISIBLE
            retryButton.requestFocus()
        }
    }

    private fun isNetworkAvailable(): Boolean {
        val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager ?: return true
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            val net = cm.activeNetwork ?: return false
            val caps = cm.getNetworkCapabilities(net) ?: return false
            caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
        } else {
            @Suppress("DEPRECATION")
            cm.activeNetworkInfo?.isConnected == true
        }
    }

    private fun hideCustomFullscreenView() {
        customFullscreenView?.let { rootContainer.removeView(it) }
        customFullscreenView = null
        customViewCallback?.onCustomViewHidden()
        customViewCallback = null
        webView?.visibility = View.VISIBLE
        webView?.requestFocus()
        applyImmersiveFullscreen()
    }

    override fun dispatchKeyEvent(event: KeyEvent): Boolean {
        if (event.keyCode == KeyEvent.KEYCODE_BACK) {
            if (event.action == KeyEvent.ACTION_DOWN) {
                handleBackAction()
            }
            return true
        }
        return super.dispatchKeyEvent(event)
    }

    @Suppress("DEPRECATION")
    override fun onBackPressed() {
        handleBackAction()
    }

    private fun handleBackAction() {
        if (exitDialog?.isShowing == true) {
            exitDialog?.dismiss()
            return
        }
        if (customFullscreenView != null) {
            hideCustomFullscreenView()
            return
        }
        val wv = webView
        if (wv == null || errorOverlay.visibility == View.VISIBLE) {
            promptExitDialog()
            return
        }
        // Dispatch a single bubbling Escape keydown so Odyssey's TV navigation hooks close
        // open modals, lessons, subtopics, Subject Chambers, or intro/return videos first.
        val probeJs = """
            (function() {
              var target = document.activeElement || document.body || window;
              var ev = new KeyboardEvent('keydown', {
                key: 'Escape',
                code: 'Escape',
                keyCode: 27,
                which: 27,
                bubbles: true,
                cancelable: true
              });
              target.dispatchEvent(ev);
              if (ev.defaultPrevented) {
                return 'handled';
              }
              var h = (window.location.hash || '').replace(/^#\/?/, '').trim();
              if (h.length > 0) {
                return 'subroute';
              }
              return 'root';
            })();
        """.trimIndent()
        wv.evaluateJavascript(probeJs) { result ->
            runOnUiThread {
                val clean = result?.trim('"')
                if (clean == "handled") {
                    return@runOnUiThread
                }
                if (clean == "subroute") {
                    if (wv.canGoBack()) {
                        wv.goBack()
                    } else {
                        wv.evaluateJavascript("window.location.hash = '#/';", null)
                    }
                    return@runOnUiThread
                }
                promptExitDialog()
            }
        }
    }

    private fun promptExitDialog() {
        if (isFinishing || isDestroyed) return
        if (exitDialog?.isShowing == true) return
        val dialog = AlertDialog.Builder(this, android.R.style.Theme_DeviceDefault_Dialog_Alert)
            .setTitle(R.string.exit_title)
            .setMessage(R.string.exit_message)
            .setNegativeButton(R.string.exit_cancel) { d, _ -> d.dismiss() }
            .setPositiveButton(R.string.exit_confirm) { _, _ -> finish() }
            .create()
        exitDialog = dialog
        dialog.show()
        // Default focus to "Keep Exploring" for accidental Back presses on Fire TV remote
        dialog.getButton(AlertDialog.BUTTON_NEGATIVE)?.requestFocus()
    }

    private fun applyImmersiveFullscreen() {
        val decor = window?.peekDecorView() ?: return
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                window.setDecorFitsSystemWindows(false)
                decor.windowInsetsController?.let { controller ->
                    controller.hide(WindowInsets.Type.statusBars() or WindowInsets.Type.navigationBars())
                    controller.systemBarsBehavior =
                        WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
                }
            } else {
                @Suppress("DEPRECATION")
                decor.systemUiVisibility = (
                    View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                        or View.SYSTEM_UI_FLAG_FULLSCREEN
                        or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                        or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                        or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                    )
            }
        } catch (_: Throwable) {
            // Guard against OEM Fire OS window attachment timing races
        }
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) {
            applyImmersiveFullscreen()
        }
    }

    override fun onPause() {
        // Required for Amazon Appstore: pressing Home must immediately silence audio & pause videos
        webView?.evaluateJavascript(
            """
            (function() {
              document.querySelectorAll('video, audio').forEach(function(m) {
                try { m.pause(); } catch (e) {}
              });
            })();
            """.trimIndent(),
            null
        )
        webView?.onPause()
        webView?.pauseTimers()
        super.onPause()
    }

    override fun onResume() {
        super.onResume()
        applyImmersiveFullscreen()
        webView?.resumeTimers()
        webView?.onResume()
        webView?.requestFocus()
    }

    private fun destroyWebView() {
        webView?.let { wv ->
            (wv.parent as? ViewGroup)?.removeView(wv)
            try {
                wv.stopLoading()
            } catch (_: Throwable) {
                // Ignore
            }
            try {
                wv.destroy()
            } catch (_: Throwable) {
                // Ignore
            }
        }
        webView = null
    }

    override fun onTrimMemory(level: Int) {
        super.onTrimMemory(level)
        if (BuildConfig.DEBUG) {
            Log.w(TAG, "onTrimMemory(level=$level)")
        }
    }

    override fun onDestroy() {
        exitDialog?.dismiss()
        exitDialog = null
        destroyWebView()
        super.onDestroy()
    }
}
