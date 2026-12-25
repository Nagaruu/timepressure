package com.timepressure.game.ui

import android.annotation.SuppressLint
import android.os.Bundle
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.compose.setContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Download
import androidx.compose.material.icons.filled.SystemUpdate
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.lifecycle.lifecycleScope
import com.timepressure.game.BuildConfig
import com.timepressure.game.core.AppUpdater
import kotlinx.coroutines.launch

class WebAppBridge(
    private val onCheckForUpdates: (String) -> Unit,
    private val onThemeChanged: (String) -> Unit
) {
    @JavascriptInterface
    fun getAppVersion(): String {
        return "v${BuildConfig.VERSION_CODE} (${BuildConfig.VERSION_NAME})"
    }

    @JavascriptInterface
    fun checkForUpdates(lang: String) {
        onCheckForUpdates(lang)
    }

    @JavascriptInterface
    fun setTheme(theme: String) {
        onThemeChanged(theme)
    }
}

class MainActivity : ComponentActivity() {

    private var webViewRef: WebView? = null
    private var availableUpdate by mutableStateOf<AppUpdater.UpdateInfo?>(null)
    private var isCheckingUpdate by mutableStateOf(false)
    private var isDarkTheme by mutableStateOf(false)
    private var updateLang: String = "vi"

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                val wv = webViewRef
                if (wv == null) {
                    finish()
                    return
                }
                wv.evaluateJavascript("window.pressGameApp?.renderer?.handleAndroidBack?.() || 'exit'") { result ->
                    if (result == null || result.contains("exit")) {
                        finish()
                    }
                }
            }
        })

        setContent {
            val scheme = if (isDarkTheme) darkColorScheme() else lightColorScheme()
            val bgColor = if (isDarkTheme) Color(0xFF1B2238) else Color(0xFFE8EEF6)
            val cardBg = if (isDarkTheme) Color(0xFF23283D) else Color(0xFFFFFFFF)
            val titleColor = if (isDarkTheme) Color(0xFFF7F4EF) else Color(0xFF1F2430)
            val noteColor = if (isDarkTheme) Color(0xFFD4D8E3) else Color(0xFF4E5668)
            val mutedColor = if (isDarkTheme) Color(0xFF9FA8BD) else Color(0xFF6E7688)

            MaterialTheme(colorScheme = scheme) {
                val context = LocalContext.current

                // Tự động kiểm tra bản cập nhật mới từ GitHub khi mở game
                LaunchedEffect(Unit) {
                    requestUpdateCheck()
                }

                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(bgColor)
                ) {
                    // Game WebView Container
                    AndroidView(
                        factory = { ctx ->
                            WebView(ctx).apply {
                                layoutParams = ViewGroup.LayoutParams(
                                    ViewGroup.LayoutParams.MATCH_PARENT,
                                    ViewGroup.LayoutParams.MATCH_PARENT
                                )
                                setupWebView(this)
                                loadUrl("file:///android_asset/web/index.html")
                                webViewRef = this
                            }
                        },
                        modifier = Modifier.fillMaxSize()
                    )

                    // Banner thông báo cập nhật phiên bản mới
                    AnimatedVisibility(
                        visible = availableUpdate != null,
                        enter = slideInVertically(initialOffsetY = { -it }),
                        exit = slideOutVertically(targetOffsetY = { -it }),
                        modifier = Modifier
                            .fillMaxWidth()
                            .align(Alignment.TopCenter)
                            .padding(horizontal = 16.dp, vertical = 24.dp)
                    ) {
                        availableUpdate?.let { updateInfo ->
                            Card(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .border(1.5.dp, Color(0xFFE13F4E), RoundedCornerShape(18.dp)),
                                colors = CardDefaults.cardColors(containerColor = cardBg),
                                shape = RoundedCornerShape(18.dp),
                                elevation = CardDefaults.cardElevation(defaultElevation = 10.dp)
                            ) {
                                Column(
                                    modifier = Modifier.padding(16.dp),
                                    verticalArrangement = Arrangement.spacedBy(10.dp)
                                ) {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                                    ) {
                                        Icon(
                                            imageVector = Icons.Default.SystemUpdate,
                                            contentDescription = null,
                                            tint = Color(0xFFE13F4E)
                                        )
                                        Text(
                                            text = "Đã có bản cập nhật ${updateInfo.tag}!",
                                            fontWeight = FontWeight.Bold,
                                            color = titleColor,
                                            fontSize = 16.sp
                                        )
                                    }

                                    Text(
                                        text = updateInfo.notes,
                                        color = noteColor,
                                        fontSize = 13.sp,
                                        maxLines = 3
                                    )

                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.End,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        TextButton(
                                            onClick = { availableUpdate = null }
                                        ) {
                                            Text(text = "Để sau", color = mutedColor)
                                        }

                                        Spacer(modifier = Modifier.width(8.dp))

                                        Button(
                                            onClick = {
                                                try {
                                                    Toast.makeText(
                                                        context,
                                                        "Đang tải bản cập nhật ${updateInfo.tag}...",
                                                        Toast.LENGTH_SHORT
                                                    ).show()
                                                    AppUpdater.startUpdateDownload(context, updateInfo)
                                                } catch (_: Throwable) {
                                                }
                                                availableUpdate = null
                                            },
                                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFE13F4E)),
                                            shape = RoundedCornerShape(12.dp)
                                        ) {
                                            Icon(
                                                imageVector = Icons.Default.Download,
                                                contentDescription = null,
                                                modifier = Modifier.size(16.dp)
                                            )
                                            Spacer(modifier = Modifier.width(6.dp))
                                            Text(
                                                text = "Cập nhật ngay",
                                                fontWeight = FontWeight.Bold,
                                                color = Color.White
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        // Gọi ẩn thanh hệ thống SAU KHI DecorView đã khởi tạo xong để tránh lỗi NullPointerException trên Android 11+
        window?.decorView?.post {
            hideSystemUI()
        }
    }

    private fun requestUpdateCheck(lang: String = updateLang, manual: Boolean = false) {
        updateLang = lang
        if (manual) {
            val message = if (lang == "en") "Checking for updates..." else "Đang kiểm tra cập nhật..."
            Toast.makeText(this, message, Toast.LENGTH_SHORT).show()
        }
        if (isCheckingUpdate) return

        isCheckingUpdate = true
        lifecycleScope.launch {
            val result = try {
                AppUpdater.checkForUpdates()
            } catch (e: Throwable) {
                AppUpdater.CheckResult.Error(e.localizedMessage ?: "Unknown error")
            }
            isCheckingUpdate = false

            when (result) {
                is AppUpdater.CheckResult.UpdateAvailable -> {
                    availableUpdate = result.info
                }
                AppUpdater.CheckResult.UpToDate -> {
                    if (manual) {
                        val message = if (updateLang == "en") {
                            "You are using the latest version."
                        } else {
                            "Bạn đang dùng bản mới nhất."
                        }
                        Toast.makeText(this@MainActivity, message, Toast.LENGTH_SHORT).show()
                    }
                }
                is AppUpdater.CheckResult.Error -> {
                    if (manual) {
                        Toast.makeText(this@MainActivity, result.message, Toast.LENGTH_LONG).show()
                    }
                }
            }
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun setupWebView(webView: WebView) {
        try {
            with(webView.settings) {
                javaScriptEnabled = true
                domStorageEnabled = true
                databaseEnabled = true
                allowFileAccess = true
                allowContentAccess = true
                mediaPlaybackRequiresUserGesture = false
                cacheMode = WebSettings.LOAD_DEFAULT
                useWideViewPort = true
                loadWithOverviewMode = true
            }

            webView.isVerticalScrollBarEnabled = false
            webView.isHorizontalScrollBarEnabled = false
            webView.setBackgroundColor(android.graphics.Color.parseColor(if (isDarkTheme) "#1B2238" else "#E8EEF6"))
            webView.addJavascriptInterface(
                WebAppBridge(
                    onCheckForUpdates = { lang ->
                        runOnUiThread { requestUpdateCheck(lang, manual = true) }
                    },
                    onThemeChanged = { theme ->
                        runOnUiThread {
                            val dark = theme == "dark"
                            isDarkTheme = dark
                            webView.setBackgroundColor(
                                android.graphics.Color.parseColor(if (dark) "#1B2238" else "#E8EEF6")
                            )
                        }
                    }
                ),
                "AndroidBridge"
            )
            webView.webChromeClient = WebChromeClient()
            webView.webViewClient = object : WebViewClient() {
                override fun onPageFinished(view: WebView?, url: String?) {
                    super.onPageFinished(view, url)
                    hideSystemUI()
                }
            }
        } catch (_: Throwable) {
        }
    }

    private fun hideSystemUI() {
        try {
            val decorView = window?.decorView ?: return
            WindowCompat.setDecorFitsSystemWindows(window, false)
            val controller = WindowCompat.getInsetsController(window, decorView)
            controller.hide(WindowInsetsCompat.Type.systemBars())
            controller.systemBarsBehavior =
                WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        } catch (_: Throwable) {
        }
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) {
            hideSystemUI()
        }
    }

    override fun onPause() {
        try {
            webViewRef?.evaluateJavascript("window.pressGameApp?.controller?.handleAppPause?.()", null)
        } catch (_: Throwable) {
        }
        super.onPause()
    }

    override fun onDestroy() {
        try {
            webViewRef?.destroy()
            webViewRef = null
        } catch (_: Throwable) {
        }
        super.onDestroy()
    }
}
