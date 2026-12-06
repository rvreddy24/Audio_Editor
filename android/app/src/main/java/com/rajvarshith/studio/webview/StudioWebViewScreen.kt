package com.rajvarshith.studio.webview

import android.annotation.SuppressLint
import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.net.Uri
import android.webkit.CookieManager
import android.webkit.URLUtil
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material.icons.rounded.AttachFile
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.CloudOff
import androidx.compose.material.icons.rounded.DocumentScanner
import androidx.compose.material.icons.rounded.FileOpen
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Share
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarDuration
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.SnackbarResult
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import com.rajvarshith.studio.BuildConfig
import com.rajvarshith.studio.ui.theme.PureWhite
import com.rajvarshith.studio.ui.theme.StudioEmerald
import com.rajvarshith.studio.ui.theme.StudioOrange
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import java.net.HttpURLConnection
import java.net.URI
import java.net.URL

private data class StudioShortcutChip(
    val label: String,
    val path: String
)

private val studioChips = listOf(
    StudioShortcutChip("PDF", "/pdf"),
    StudioShortcutChip("Image", "/image"),
    StudioShortcutChip("Audio", "/audio"),
    StudioShortcutChip("Video", "/video"),
    StudioShortcutChip("Calc", "/calc"),
    StudioShortcutChip("Guides", "/guides")
)

private data class PendingFileChooserRequest(
    val callback: ValueCallback<Array<Uri>>,
    val params: WebChromeClient.FileChooserParams?
)

@SuppressLint("SetJavaScriptEnabled", "JavascriptInterface")
@Composable
fun StudioWebViewScreen(
    targetPath: String,
    navigationRequestId: Int,
    isDarkTheme: Boolean,
    pendingUploadFile: File?,
    resolveShareableUri: (File) -> Uri,
    onClearPendingUpload: () -> Unit,
    onLaunchScanner: () -> Unit,
    onCurrentPathChanged: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val snackbarHostState = remember { SnackbarHostState() }

    var webViewRef by remember { mutableStateOf<WebView?>(null) }
    var canGoBack by remember { mutableStateOf(false) }
    var canGoForward by remember { mutableStateOf(false) }
    var loadProgress by remember { mutableIntStateOf(0) }
    var currentUrl by remember { mutableStateOf(buildStudioUrl(targetPath)) }
    var loadErrorDescription by remember { mutableStateOf<String?>(null) }
    var lastLoadedRequestId by remember { mutableIntStateOf(-1) }

    var activeFileChooserCallback by remember { mutableStateOf<ValueCallback<Array<Uri>>?>(null) }
    var attachPromptRequest by remember { mutableStateOf<PendingFileChooserRequest?>(null) }
    var lastDownloadedFile by remember { mutableStateOf<DownloadedFileResult?>(null) }

    val latestIsDark by rememberUpdatedState(isDarkTheme)
    val latestPendingUpload by rememberUpdatedState(pendingUploadFile)
    val latestResolveUri by rememberUpdatedState(resolveShareableUri)

    val filePickerLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.StartActivityForResult()
    ) { result ->
        val callback = activeFileChooserCallback
        activeFileChooserCallback = null
        if (callback == null) return@rememberLauncherForActivityResult

        val uris: Array<Uri>? = if (result.resultCode == Activity.RESULT_OK) {
            extractResultUris(result.data)
        } else {
            null
        }
        callback.onReceiveValue(uris)
    }

    val launchSystemFilePicker: (ValueCallback<Array<Uri>>, WebChromeClient.FileChooserParams?) -> Unit = { callback, params ->
        activeFileChooserCallback?.onReceiveValue(null)
        activeFileChooserCallback = callback
        val pickerIntent = buildFileChooserIntent(params)
        try {
            filePickerLauncher.launch(pickerIntent)
        } catch (_: ActivityNotFoundException) {
            activeFileChooserCallback = null
            callback.onReceiveValue(null)
            scope.launch {
                snackbarHostState.showSnackbar("No file picker app available on this device.")
            }
        }
    }

    val downloadBridge: BlobDownloadBridge = remember(context) {
        BlobDownloadBridge(
            context = context,
            onSaved = { downloaded ->
                lastDownloadedFile = downloaded
                scope.launch {
                    val action = snackbarHostState.showSnackbar(
                        message = "Saved ${downloaded.fileName}",
                        actionLabel = "Share",
                        withDismissAction = true,
                        duration = SnackbarDuration.Long
                    )
                    if (action == SnackbarResult.ActionPerformed) {
                        shareDownloadedFile(context, downloaded)
                    }
                }
            },
            onError = { errorMsg ->
                scope.launch {
                    snackbarHostState.showSnackbar("Download failed: $errorMsg")
                }
            }
        )
    }

    DisposableEffect(downloadBridge) {
        onDispose {
            activeFileChooserCallback?.onReceiveValue(null)
            activeFileChooserCallback = null
            downloadBridge.shutdown()
            webViewRef?.apply {
                removeJavascriptInterface(BlobDownloadBridge.BRIDGE_NAME)
                stopLoading()
                destroy()
            }
            webViewRef = null
        }
    }

    LaunchedEffect(isDarkTheme, webViewRef) {
        webViewRef?.let { wv ->
            applyWebViewTheme(wv, isDarkTheme)
        }
    }

    LaunchedEffect(navigationRequestId, targetPath, webViewRef) {
        val wv = webViewRef ?: return@LaunchedEffect
        if (navigationRequestId != lastLoadedRequestId) {
            lastLoadedRequestId = navigationRequestId
            val destination = buildStudioUrl(targetPath)
            loadErrorDescription = null
            currentUrl = destination
            wv.loadUrl(destination)
        }
    }

    BackHandler(enabled = canGoBack) {
        webViewRef?.goBack()
    }

    Scaffold(
        modifier = modifier.fillMaxSize(),
        containerColor = MaterialTheme.colorScheme.background,
        contentWindowInsets = WindowInsets(0.dp),
        snackbarHost = { SnackbarHost(hostState = snackbarHostState) }
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
        ) {
            StudioWebTopBar(
                currentUrl = currentUrl,
                canGoBack = canGoBack,
                canGoForward = canGoForward,
                loadProgress = loadProgress,
                onBack = { webViewRef?.goBack() },
                onForward = { webViewRef?.goForward() },
                onRefresh = {
                    loadErrorDescription = null
                    webViewRef?.reload()
                },
                onSelectPath = { path ->
                    loadErrorDescription = null
                    val destination = buildStudioUrl(path)
                    currentUrl = destination
                    onCurrentPathChanged(path)
                    webViewRef?.loadUrl(destination)
                },
                onLaunchScanner = onLaunchScanner
            )

            AnimatedVisibility(visible = pendingUploadFile != null && pendingUploadFile.exists()) {
                pendingUploadFile?.takeIf { it.exists() }?.let { readyFile ->
                    PendingScanHandoffBanner(
                        file = readyFile,
                        onQuickJump = { pdfSubPath ->
                            loadErrorDescription = null
                            val destination = buildStudioUrl(pdfSubPath)
                            currentUrl = destination
                            onCurrentPathChanged(pdfSubPath)
                            webViewRef?.loadUrl(destination)
                        },
                        onClear = onClearPendingUpload
                    )
                }
            }

            AnimatedVisibility(visible = lastDownloadedFile != null) {
                lastDownloadedFile?.let { fileResult ->
                    RecentDownloadStrip(
                        downloaded = fileResult,
                        onOpen = { openDownloadedFile(context, fileResult) },
                        onShare = { shareDownloadedFile(context, fileResult) },
                        onDismiss = { lastDownloadedFile = null }
                    )
                }
            }

            Box(modifier = Modifier.weight(1f).fillMaxWidth()) {
                AndroidView(
                    modifier = Modifier.fillMaxSize(),
                    factory = { ctx ->
                        WebView(ctx).apply {
                            settings.apply {
                                javaScriptEnabled = true
                                domStorageEnabled = true
                                allowFileAccess = false
                                allowContentAccess = true
                                mediaPlaybackRequiresUserGesture = false
                                mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
                                setSupportMultipleWindows(false)
                                builtInZoomControls = false
                                displayZoomControls = false
                                useWideViewPort = true
                                loadWithOverviewMode = true
                                userAgentString = "${userAgentString.orEmpty()} RajvarshithStudioApp/1.0"
                            }

                            CookieManager.getInstance().setAcceptCookie(true)
                            addJavascriptInterface(downloadBridge, BlobDownloadBridge.BRIDGE_NAME)

                            webViewClient = object : WebViewClient() {
                                override fun shouldInterceptRequest(
                                    view: WebView?,
                                    request: WebResourceRequest?
                                ): WebResourceResponse? {
                                    val url = request?.url?.toString()
                                    if (AdSenseBlocker.shouldBlockUrl(url)) {
                                        return AdSenseBlocker.emptyBlockedResponse()
                                    }
                                    return super.shouldInterceptRequest(view, request)
                                }

                                override fun shouldOverrideUrlLoading(
                                    view: WebView?,
                                    request: WebResourceRequest?
                                ): Boolean {
                                    val uri = request?.url ?: return false
                                    val urlString = uri.toString()

                                    if (AdSenseBlocker.shouldBlockUrl(urlString)) {
                                        return true
                                    }

                                    val scheme = uri.scheme?.lowercase()
                                    if (scheme == "mailto" || scheme == "tel" || scheme == "sms" || scheme == "intent") {
                                        openExternalUri(ctx, uri)
                                        return true
                                    }

                                    if (scheme == "http" || scheme == "https") {
                                        if (isInternalStudioHost(uri.host)) {
                                            return false
                                        }
                                        openExternalUri(ctx, uri)
                                        return true
                                    }

                                    return false
                                }

                                override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                                    super.onPageStarted(view, url, favicon)
                                    loadErrorDescription = null
                                    if (!url.isNullOrBlank()) {
                                        currentUrl = url
                                        extractStudioPath(url)?.let(onCurrentPathChanged)
                                    }
                                    if (view != null) {
                                        canGoBack = view.canGoBack()
                                        canGoForward = view.canGoForward()
                                        applyWebViewTheme(view, latestIsDark)
                                    }
                                }

                                override fun onPageFinished(view: WebView?, url: String?) {
                                    super.onPageFinished(view, url)
                                    if (!url.isNullOrBlank()) {
                                        currentUrl = url
                                        extractStudioPath(url)?.let(onCurrentPathChanged)
                                    }
                                    if (view != null) {
                                        canGoBack = view.canGoBack()
                                        canGoForward = view.canGoForward()
                                        applyWebViewTheme(view, latestIsDark)
                                    }
                                }

                                override fun onReceivedError(
                                    view: WebView?,
                                    request: WebResourceRequest?,
                                    error: WebResourceError?
                                ) {
                                    super.onReceivedError(view, request, error)
                                    if (request?.isForMainFrame == true) {
                                        val desc = error?.description?.toString()?.takeIf { it.isNotBlank() }
                                            ?: "Unable to reach rajvarshith.com"
                                        loadErrorDescription = desc
                                    }
                                }
                            }

                            webChromeClient = object : WebChromeClient() {
                                override fun onProgressChanged(view: WebView?, newProgress: Int) {
                                    loadProgress = newProgress
                                }

                                override fun onShowFileChooser(
                                    webView: WebView?,
                                    filePathCallback: ValueCallback<Array<Uri>>?,
                                    fileChooserParams: FileChooserParams?
                                ): Boolean {
                                    if (filePathCallback == null) return false

                                    val readyScan = latestPendingUpload?.takeIf { it.exists() }
                                    if (readyScan != null) {
                                        attachPromptRequest?.callback?.onReceiveValue(null)
                                        attachPromptRequest = PendingFileChooserRequest(
                                            callback = filePathCallback,
                                            params = fileChooserParams
                                        )
                                        return true
                                    }

                                    launchSystemFilePicker(filePathCallback, fileChooserParams)
                                    return true
                                }
                            }

                            setDownloadListener { url, userAgent, contentDisposition, mimetype, _ ->
                                val resolvedMime = mimetype?.takeIf { it.isNotBlank() }
                                    ?: "application/octet-stream"
                                val guessedName = URLUtil.guessFileName(url, contentDisposition, resolvedMime)

                                if (url.startsWith("blob:", ignoreCase = true) || url.startsWith("data:", ignoreCase = true)) {
                                    val script = BlobDownloadBridge.buildBlobFetchScript(
                                        blobUrl = url,
                                        suggestedFileName = guessedName,
                                        mimeType = resolvedMime
                                    )
                                    evaluateJavascript(script, null)
                                } else if (url.startsWith("http://", ignoreCase = true) || url.startsWith("https://", ignoreCase = true)) {
                                    scope.launch {
                                        downloadRemoteFile(
                                            context = ctx,
                                            url = url,
                                            userAgent = userAgent,
                                            fileName = guessedName,
                                            mimeType = resolvedMime,
                                            onSuccess = { downloaded ->
                                                lastDownloadedFile = downloaded
                                                scope.launch {
                                                    val res = snackbarHostState.showSnackbar(
                                                        message = "Downloaded ${downloaded.fileName}",
                                                        actionLabel = "Share",
                                                        withDismissAction = true,
                                                        duration = SnackbarDuration.Long
                                                    )
                                                    if (res == SnackbarResult.ActionPerformed) {
                                                        shareDownloadedFile(ctx, downloaded)
                                                    }
                                                }
                                            },
                                            onError = { err ->
                                                scope.launch {
                                                    snackbarHostState.showSnackbar("Download failed: $err")
                                                }
                                            }
                                        )
                                    }
                                }
                            }

                            webViewRef = this
                            lastLoadedRequestId = navigationRequestId
                            val initialUrl = buildStudioUrl(targetPath)
                            currentUrl = initialUrl
                            loadUrl(initialUrl)
                        }
                    }
                )

                if (loadErrorDescription != null) {
                    WebViewOfflineOverlay(
                        errorMessage = loadErrorDescription ?: "No internet connection",
                        onRetry = {
                            loadErrorDescription = null
                            webViewRef?.reload()
                        },
                        onUseOfflineScanner = onLaunchScanner
                    )
                }
            }
        }
    }

    val pendingPrompt = attachPromptRequest
    val readyFile = pendingUploadFile?.takeIf { it.exists() }
    if (pendingPrompt != null && readyFile != null) {
        AlertDialog(
            onDismissRequest = {
                attachPromptRequest = null
                pendingPrompt.callback.onReceiveValue(null)
            },
            icon = {
                Icon(
                    imageVector = Icons.Rounded.AttachFile,
                    contentDescription = null,
                    tint = StudioOrange
                )
            },
            title = { Text("Attach Scanned PDF?") },
            text = {
                Text(
                    text = "\"${readyFile.name}\" is queued from your Document Scanner. Attach it right now or pick another file from your device.",
                    style = MaterialTheme.typography.bodyMedium
                )
            },
            confirmButton = {
                Button(
                    onClick = {
                        attachPromptRequest = null
                        val contentUri = latestResolveUri(readyFile)
                        pendingPrompt.callback.onReceiveValue(arrayOf(contentUri))
                        onClearPendingUpload()
                    },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = StudioOrange,
                        contentColor = PureWhite
                    )
                ) {
                    Text("Attach Scan")
                }
            },
            dismissButton = {
                TextButton(
                    onClick = {
                        attachPromptRequest = null
                        launchSystemFilePicker(pendingPrompt.callback, pendingPrompt.params)
                    }
                ) {
                    Text("Browse Device")
                }
            }
        )
    }
}

@Composable
private fun StudioWebTopBar(
    currentUrl: String,
    canGoBack: Boolean,
    canGoForward: Boolean,
    loadProgress: Int,
    onBack: () -> Unit,
    onForward: () -> Unit,
    onRefresh: () -> Unit,
    onSelectPath: (String) -> Unit,
    onLaunchScanner: () -> Unit
) {
    val activePath = remember(currentUrl) { extractStudioPath(currentUrl).orEmpty() }

    Surface(
        color = MaterialTheme.colorScheme.surface,
        tonalElevation = 2.dp
    ) {
        Column(modifier = Modifier.fillMaxWidth()) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 6.dp, vertical = 4.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                IconButton(onClick = onBack, enabled = canGoBack) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                        contentDescription = "Back",
                        modifier = Modifier.size(20.dp)
                    )
                }
                IconButton(onClick = onForward, enabled = canGoForward) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Rounded.ArrowForward,
                        contentDescription = "Forward",
                        modifier = Modifier.size(20.dp)
                    )
                }

                Row(
                    modifier = Modifier
                        .weight(1f)
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    studioChips.forEach { chip ->
                        val selected = activePath == chip.path || activePath.startsWith("${chip.path}/")
                        FilterChip(
                            selected = selected,
                            onClick = { onSelectPath(chip.path) },
                            label = {
                                Text(
                                    text = chip.label,
                                    style = MaterialTheme.typography.labelMedium
                                )
                            },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = StudioOrange.copy(alpha = 0.16f),
                                selectedLabelColor = StudioOrange
                            )
                        )
                    }
                }

                IconButton(onClick = onLaunchScanner) {
                    Icon(
                        imageVector = Icons.Rounded.DocumentScanner,
                        contentDescription = "Scan Document",
                        tint = StudioOrange,
                        modifier = Modifier.size(20.dp)
                    )
                }
                IconButton(onClick = onRefresh) {
                    Icon(
                        imageVector = Icons.Rounded.Refresh,
                        contentDescription = "Refresh",
                        modifier = Modifier.size(20.dp)
                    )
                }
            }

            if (loadProgress in 1..99) {
                LinearProgressIndicator(
                    progress = { loadProgress / 100f },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(2.5.dp),
                    color = StudioOrange,
                    trackColor = MaterialTheme.colorScheme.surfaceVariant
                )
            }
        }
    }
}

@Composable
private fun PendingScanHandoffBanner(
    file: File,
    onQuickJump: (String) -> Unit,
    onClear: () -> Unit
) {
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 12.dp, vertical = 6.dp),
        shape = RoundedCornerShape(14.dp),
        color = StudioEmerald.copy(alpha = 0.12f),
        border = BorderStroke(1.dp, StudioEmerald.copy(alpha = 0.4f))
    ) {
        Column(
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Icon(
                    imageVector = Icons.Rounded.AttachFile,
                    contentDescription = null,
                    tint = StudioEmerald,
                    modifier = Modifier.size(18.dp)
                )
                Text(
                    text = "Scanned PDF ready (${file.name}) — tap Upload in any PDF tool to attach it automatically, or clear.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurface,
                    modifier = Modifier.weight(1f)
                )
                IconButton(
                    onClick = onClear,
                    modifier = Modifier.size(28.dp)
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Close,
                        contentDescription = "Clear queued PDF",
                        modifier = Modifier.size(16.dp)
                    )
                }
            }

            Row(
                modifier = Modifier.horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                listOf(
                    "All PDF" to "/pdf",
                    "Compress" to "/pdf/compress",
                    "Protect" to "/pdf/protect",
                    "Merge" to "/pdf/merge"
                ).forEach { (label, path) ->
                    Surface(
                        onClick = { onQuickJump(path) },
                        shape = RoundedCornerShape(50),
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, StudioEmerald.copy(alpha = 0.35f))
                    ) {
                        Text(
                            text = label,
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.SemiBold,
                            color = MaterialTheme.colorScheme.onSurface,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun RecentDownloadStrip(
    downloaded: DownloadedFileResult,
    onOpen: () -> Unit,
    onShare: () -> Unit,
    onDismiss: () -> Unit
) {
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 12.dp, vertical = 4.dp),
        shape = RoundedCornerShape(12.dp),
        color = MaterialTheme.colorScheme.surfaceVariant,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            Text(
                text = "Exported: ${downloaded.fileName}",
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.onSurface,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                modifier = Modifier.weight(1f)
            )
            TextButton(
                onClick = onOpen,
                contentPadding = PaddingValues(horizontal = 8.dp, vertical = 2.dp)
            ) {
                Icon(
                    imageVector = Icons.Rounded.FileOpen,
                    contentDescription = null,
                    modifier = Modifier.size(16.dp)
                )
                Spacer(modifier = Modifier.width(4.dp))
                Text("Open", style = MaterialTheme.typography.labelMedium)
            }
            TextButton(
                onClick = onShare,
                contentPadding = PaddingValues(horizontal = 8.dp, vertical = 2.dp)
            ) {
                Icon(
                    imageVector = Icons.Rounded.Share,
                    contentDescription = null,
                    modifier = Modifier.size(16.dp)
                )
                Spacer(modifier = Modifier.width(4.dp))
                Text("Share", style = MaterialTheme.typography.labelMedium)
            }
            IconButton(
                onClick = onDismiss,
                modifier = Modifier.size(24.dp)
            ) {
                Icon(
                    imageVector = Icons.Rounded.Close,
                    contentDescription = "Dismiss",
                    modifier = Modifier.size(15.dp)
                )
            }
        }
    }
}

@Composable
private fun WebViewOfflineOverlay(
    errorMessage: String,
    onRetry: () -> Unit,
    onUseOfflineScanner: () -> Unit
) {
    Surface(
        modifier = Modifier.fillMaxSize(),
        color = MaterialTheme.colorScheme.background
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(28.dp),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Box(
                modifier = Modifier
                    .size(72.dp)
                    .background(
                        color = MaterialTheme.colorScheme.surfaceVariant,
                        shape = RoundedCornerShape(22.dp)
                    ),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Rounded.CloudOff,
                    contentDescription = null,
                    tint = StudioOrange,
                    modifier = Modifier.size(36.dp)
                )
            }

            Spacer(modifier = Modifier.height(18.dp))

            Text(
                text = "Studio Tools Offline",
                style = MaterialTheme.typography.headlineSmall,
                color = MaterialTheme.colorScheme.onBackground,
                textAlign = TextAlign.Center
            )

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = "Could not load rajvarshith.com ($errorMessage). Your native Document Scanner still works 100% offline.",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                textAlign = TextAlign.Center
            )

            Spacer(modifier = Modifier.height(24.dp))

            Button(
                onClick = onRetry,
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = StudioOrange,
                    contentColor = PureWhite
                )
            ) {
                Icon(
                    imageVector = Icons.Rounded.Refresh,
                    contentDescription = null,
                    modifier = Modifier.size(18.dp)
                )
                Spacer(modifier = Modifier.width(8.dp))
                Text("Retry Connection")
            }

            Spacer(modifier = Modifier.height(10.dp))

            OutlinedButton(
                onClick = onUseOfflineScanner,
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp)
            ) {
                Icon(
                    imageVector = Icons.Rounded.DocumentScanner,
                    contentDescription = null,
                    modifier = Modifier.size(18.dp)
                )
                Spacer(modifier = Modifier.width(8.dp))
                Text("Use Offline Document Scanner")
            }
        }
    }
}

private fun buildStudioUrl(path: String): String {
    val base = BuildConfig.WEB_BASE_URL.trimEnd('/')
    if (path.startsWith("http://", ignoreCase = true) || path.startsWith("https://", ignoreCase = true)) {
        return path
    }
    val normalizedPath = if (path.startsWith("/")) path else "/$path"
    return "$base$normalizedPath"
}

private fun isInternalStudioHost(host: String?): Boolean {
    if (host.isNullOrBlank()) return false
    val baseHost = try {
        URI(BuildConfig.WEB_BASE_URL).host?.lowercase() ?: "rajvarshith.com"
    } catch (_: Exception) {
        "rajvarshith.com"
    }
    val lower = host.lowercase()
    return lower == baseHost || lower.endsWith(".$baseHost")
}

private fun extractStudioPath(url: String): String? {
    return try {
        val uri = URI(url)
        uri.path?.takeIf { it.isNotBlank() } ?: "/"
    } catch (_: Exception) {
        null
    }
}

private fun applyWebViewTheme(webView: WebView, isDark: Boolean) {
    val themeValue = if (isDark) "dark" else "light"
    val js = """
        (function() {
          try {
            localStorage.setItem('soundcraft_theme', '$themeValue');
            var root = document.documentElement;
            if ('$themeValue' === 'dark') {
              root.classList.add('dark');
              root.style.colorScheme = 'dark';
            } else {
              root.classList.remove('dark');
              root.style.colorScheme = 'light';
            }
            var styleId = 'rv-android-ad-hide';
            if (!document.getElementById(styleId) && document.head) {
              var s = document.createElement('style');
              s.id = styleId;
              s.textContent = 'ins.adsbygoogle, [data-ad-slot], .adsbygoogle { display: none !important; }';
              document.head.appendChild(s);
            }
          } catch (e) {}
        })();
    """.trimIndent()
    webView.evaluateJavascript(js, null)
}

private fun buildFileChooserIntent(params: WebChromeClient.FileChooserParams?): Intent {
    val acceptTypes = params?.acceptTypes
        ?.map { it.trim() }
        ?.filter { it.isNotEmpty() }
        .orEmpty()
    val allowMultiple = params?.mode == WebChromeClient.FileChooserParams.MODE_OPEN_MULTIPLE

    val intent = Intent(Intent.ACTION_GET_CONTENT).apply {
        addCategory(Intent.CATEGORY_OPENABLE)
        putExtra(Intent.EXTRA_ALLOW_MULTIPLE, allowMultiple)
        if (acceptTypes.isEmpty()) {
            type = "*/*"
        } else if (acceptTypes.size == 1 && acceptTypes.first().contains('/')) {
            type = acceptTypes.first()
        } else {
            type = "*/*"
            val mimeTypes = acceptTypes.filter { it.contains('/') }.toTypedArray()
            if (mimeTypes.isNotEmpty()) {
                putExtra(Intent.EXTRA_MIME_TYPES, mimeTypes)
            }
        }
    }
    return Intent.createChooser(intent, params?.title ?: "Select file")
}

private fun extractResultUris(data: Intent?): Array<Uri>? {
    if (data == null) return null
    val clipData = data.clipData
    if (clipData != null && clipData.itemCount > 0) {
        return Array(clipData.itemCount) { index -> clipData.getItemAt(index).uri }
    }
    val single = data.data ?: return null
    return arrayOf(single)
}

private fun openExternalUri(context: Context, uri: Uri) {
    try {
        val intent = Intent(Intent.ACTION_VIEW, uri).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(intent)
    } catch (_: ActivityNotFoundException) {
        // Ignore when no handler app exists on device.
    }
}

private fun shareDownloadedFile(context: Context, file: DownloadedFileResult) {
    try {
        val shareIntent = Intent(Intent.ACTION_SEND).apply {
            type = file.mimeType.ifBlank { "*/*" }
            putExtra(Intent.EXTRA_STREAM, file.uri)
            putExtra(Intent.EXTRA_SUBJECT, file.fileName)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        context.startActivity(Intent.createChooser(shareIntent, "Share ${file.fileName}"))
    } catch (_: Exception) {
        // Ignore if no share target available.
    }
}

private fun openDownloadedFile(context: Context, file: DownloadedFileResult) {
    try {
        val viewIntent = Intent(Intent.ACTION_VIEW).apply {
            setDataAndType(file.uri, file.mimeType.ifBlank { "*/*" })
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        context.startActivity(Intent.createChooser(viewIntent, "Open ${file.fileName}"))
    } catch (_: Exception) {
        shareDownloadedFile(context, file)
    }
}

private suspend fun downloadRemoteFile(
    context: Context,
    url: String,
    userAgent: String?,
    fileName: String,
    mimeType: String,
    onSuccess: (DownloadedFileResult) -> Unit,
    onError: (String) -> Unit
) {
    val result = withContext(Dispatchers.IO) {
        runCatching {
            val connection = (URL(url).openConnection() as HttpURLConnection).apply {
                connectTimeout = 15_000
                readTimeout = 30_000
                instanceFollowRedirects = true
                if (!userAgent.isNullOrBlank()) {
                    setRequestProperty("User-Agent", userAgent)
                }
                val cookies = CookieManager.getInstance().getCookie(url)
                if (!cookies.isNullOrBlank()) {
                    setRequestProperty("Cookie", cookies)
                }
            }
            try {
                val responseCode = connection.responseCode
                if (responseCode !in 200..299) {
                    throw IllegalStateException("Server returned HTTP $responseCode")
                }
                val resolvedMime = connection.contentType?.substringBefore(';')?.trim()
                    ?.takeIf { it.isNotBlank() } ?: mimeType
                connection.inputStream.use { input ->
                    BlobDownloadBridge.saveStreamToDownloads(
                        context = context.applicationContext,
                        inputStream = input,
                        fileName = fileName,
                        mimeType = resolvedMime
                    )
                }
            } finally {
                connection.disconnect()
            }
        }
    }
    result.onSuccess(onSuccess).onFailure { err ->
        onError(err.localizedMessage ?: "Network download error")
    }
}
