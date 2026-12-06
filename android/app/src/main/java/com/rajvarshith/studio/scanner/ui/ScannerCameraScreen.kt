package com.rajvarshith.studio.scanner.ui

import android.Manifest
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.net.Uri
import android.view.MotionEvent
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.camera.core.Camera
import androidx.camera.core.CameraSelector
import androidx.camera.core.FocusMeteringAction
import androidx.camera.core.ImageAnalysis
import androidx.camera.core.ImageCapture
import androidx.camera.core.ImageCaptureException
import androidx.camera.core.Preview
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.view.PreviewView
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.CameraAlt
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.DocumentScanner
import androidx.compose.material.icons.rounded.FlashAuto
import androidx.compose.material.icons.rounded.FlashOff
import androidx.compose.material.icons.rounded.FlashOn
import androidx.compose.material.icons.rounded.PhotoLibrary
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.rajvarshith.studio.scanner.engine.DocumentEdgeDetector
import com.rajvarshith.studio.scanner.engine.PerspectiveTransformer
import com.rajvarshith.studio.scanner.engine.QuadStabilityTracker
import com.rajvarshith.studio.scanner.engine.ScannedPage
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext
import java.io.File
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicBoolean
import kotlin.math.roundToInt

private val StudioOrange = Color(0xFFF97316)
private val StudioEmerald = Color(0xFF10B981)
private val StudioBlue = Color(0xFF3B82F6)

/**
 * Full-screen Apple Notes–style Document Scanner camera screen powered by CameraX.
 *
 * Features:
 * - Graceful runtime CAMERA permission card with Gallery & ML Kit fallbacks.
 * - Real-time edge detection (`ImageAnalysis`) + smooth animated `QuadOverlay`.
 * - Auto-capture stability countdown with multi-page seamless scanning.
 * - Flash mode cycling (`Off` / `Auto` / `On`), Auto/Manual toggle, ML Kit Quick Scan,
 *   Gallery import (`PickMultipleVisualMedia`), tap-to-focus, shutter flash & haptics.
 */
@Composable
fun ScannerCameraScreen(
    pages: List<ScannedPage>,
    isAutoCaptureEnabled: Boolean,
    flashMode: ScannerFlashMode,
    isProcessing: Boolean,
    captureFlashTick: Int,
    createTempCaptureFile: () -> File,
    onClose: () -> Unit,
    onCycleFlash: () -> Unit,
    onToggleAutoCapture: () -> Unit,
    onLaunchMlKit: () -> Unit,
    onImportFromGallery: (List<Uri>) -> Unit,
    onPhotoCaptured: (file: File, forceManualCrop: Boolean) -> Unit,
    onReviewPages: () -> Unit,
    onCameraError: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val haptic = LocalHapticFeedback.current

    var hasCameraPermission by remember {
        mutableStateOf(
            ContextCompat.checkSelfPermission(context, Manifest.permission.CAMERA) ==
                PackageManager.PERMISSION_GRANTED
        )
    }
    var hasRequestedPermissionOnce by remember { mutableStateOf(false) }

    val permissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission()
    ) { granted ->
        hasCameraPermission = granted
    }

    LaunchedEffect(Unit) {
        if (!hasCameraPermission && !hasRequestedPermissionOnce) {
            hasRequestedPermissionOnce = true
            permissionLauncher.launch(Manifest.permission.CAMERA)
        }
    }

    val galleryLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickMultipleVisualMedia(maxItems = 20)
    ) { uris ->
        if (uris.isNotEmpty()) {
            onImportFromGallery(uris)
        }
    }

    // Visual shutter flash + haptic feedback on each capture
    val flashAlpha = remember { Animatable(0f) }
    LaunchedEffect(captureFlashTick) {
        if (captureFlashTick > 0) {
            haptic.performHapticFeedback(HapticFeedbackType.LongPress)
            flashAlpha.snapTo(0.85f)
            flashAlpha.animateTo(0f, animationSpec = tween(durationMillis = 240))
        }
    }

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(Color.Black)
    ) {
        if (!hasCameraPermission) {
            CameraPermissionFallback(
                onClose = onClose,
                onRequestPermission = { permissionLauncher.launch(Manifest.permission.CAMERA) },
                onImportFromGallery = {
                    galleryLauncher.launch(
                        PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)
                    )
                },
                onLaunchMlKit = onLaunchMlKit,
                pagesCount = pages.size,
                onReviewPages = onReviewPages
            )
        } else {
            CameraPreviewAndControls(
                pages = pages,
                isAutoCaptureEnabled = isAutoCaptureEnabled,
                flashMode = flashMode,
                isProcessing = isProcessing,
                createTempCaptureFile = createTempCaptureFile,
                onClose = onClose,
                onCycleFlash = onCycleFlash,
                onToggleAutoCapture = onToggleAutoCapture,
                onLaunchMlKit = onLaunchMlKit,
                onOpenGallery = {
                    galleryLauncher.launch(
                        PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)
                    )
                },
                onPhotoCaptured = onPhotoCaptured,
                onReviewPages = onReviewPages,
                onCameraError = onCameraError
            )
        }

        // Capture flash overlay
        if (flashAlpha.value > 0.01f) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(Color.White.copy(alpha = flashAlpha.value))
            )
        }
    }
}

@Composable
private fun BoxScope.CameraPreviewAndControls(
    pages: List<ScannedPage>,
    isAutoCaptureEnabled: Boolean,
    flashMode: ScannerFlashMode,
    isProcessing: Boolean,
    createTempCaptureFile: () -> File,
    onClose: () -> Unit,
    onCycleFlash: () -> Unit,
    onToggleAutoCapture: () -> Unit,
    onLaunchMlKit: () -> Unit,
    onOpenGallery: () -> Unit,
    onPhotoCaptured: (file: File, forceManualCrop: Boolean) -> Unit,
    onReviewPages: () -> Unit,
    onCameraError: (String) -> Unit
) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    val mainExecutor = remember(context) { ContextCompat.getMainExecutor(context) }

    val currentAutoCapture by rememberUpdatedState(isAutoCaptureEnabled)
    val currentProcessing by rememberUpdatedState(isProcessing)
    val currentOnPhotoCaptured by rememberUpdatedState(onPhotoCaptured)
    val currentOnCameraError by rememberUpdatedState(onCameraError)
    val currentCreateTempFile by rememberUpdatedState(createTempCaptureFile)

    var stabilityState by remember {
        mutableStateOf(
            QuadStabilityTracker.StabilityState(
                smoothedQuad = null,
                stabilityProgress = 0f,
                shouldAutoCapture = false,
                guidance = QuadStabilityTracker.GUIDANCE_POSITION
            )
        )
    }
    var analysisSourceWidth by remember { mutableIntStateOf(0) }
    var analysisSourceHeight by remember { mutableIntStateOf(0) }
    var isTakingPhoto by remember { mutableStateOf(false) }
    var cameraBindError by remember { mutableStateOf<String?>(null) }

    // Tap-to-focus indicator state
    var focusTapOffset by remember { mutableStateOf<Offset?>(null) }
    LaunchedEffect(focusTapOffset) {
        if (focusTapOffset != null) {
            delay(900)
            focusTapOffset = null
        }
    }

    val captureInFlight = remember { AtomicBoolean(false) }
    val tracker = remember { QuadStabilityTracker(requiredStableMs = 1100L, cooldownMs = 2200L) }
    val analyzerExecutor = remember { Executors.newSingleThreadExecutor() }

    val previewView = remember(context) {
        PreviewView(context).apply {
            scaleType = PreviewView.ScaleType.FILL_CENTER
            implementationMode = PreviewView.ImplementationMode.COMPATIBLE
        }
    }

    val imageCapture = remember {
        ImageCapture.Builder()
            .setCaptureMode(ImageCapture.CAPTURE_MODE_MAXIMIZE_QUALITY)
            .setFlashMode(flashMode.toCameraXFlashMode())
            .build()
    }

    var boundCamera by remember { mutableStateOf<Camera?>(null) }

    // Keep ImageCapture flash mode synchronized without rebinding camera
    LaunchedEffect(flashMode) {
        imageCapture.flashMode = flashMode.toCameraXFlashMode()
    }

    // Reset stability tracker when switching between Auto and Manual mode
    LaunchedEffect(isAutoCaptureEnabled) {
        tracker.reset()
    }

    fun triggerCapture(forceManualCrop: Boolean) {
        if (!captureInFlight.compareAndSet(false, true)) return
        isTakingPhoto = true
        tracker.markCaptured(System.currentTimeMillis())

        val outputFile = try {
            currentCreateTempFile()
        } catch (e: Exception) {
            captureInFlight.set(false)
            isTakingPhoto = false
            currentOnCameraError("Could not create capture file: ${e.localizedMessage ?: "I/O error"}")
            return
        }

        val outputOptions = ImageCapture.OutputFileOptions.Builder(outputFile).build()
        imageCapture.takePicture(
            outputOptions,
            mainExecutor,
            object : ImageCapture.OnImageSavedCallback {
                override fun onImageSaved(outputFileResults: ImageCapture.OutputFileResults) {
                    captureInFlight.set(false)
                    isTakingPhoto = false
                    currentOnPhotoCaptured(outputFile, forceManualCrop)
                }

                override fun onError(exception: ImageCaptureException) {
                    captureInFlight.set(false)
                    isTakingPhoto = false
                    outputFile.delete()
                    currentOnCameraError(
                        "Capture failed: ${exception.localizedMessage ?: "Camera error"}"
                    )
                }
            }
        )
    }

    // Bind CameraX lifecycle use cases cleanly
    DisposableEffect(lifecycleOwner, previewView) {
        val cameraProviderFuture = ProcessCameraProvider.getInstance(context)
        var cameraProvider: ProcessCameraProvider? = null
        var boundAnalysis: ImageAnalysis? = null
        var lumaBuffer = ByteArray(0)

        val listener = Runnable {
            try {
                val provider = cameraProviderFuture.get()
                cameraProvider = provider

                val preview = Preview.Builder().build().also {
                    it.surfaceProvider = previewView.surfaceProvider
                }

                val imageAnalysis = ImageAnalysis.Builder()
                    .setBackpressureStrategy(ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST)
                    .setOutputImageFormat(ImageAnalysis.OUTPUT_IMAGE_FORMAT_YUV_420_888)
                    .build()
                boundAnalysis = imageAnalysis

                imageAnalysis.setAnalyzer(analyzerExecutor) { imageProxy ->
                    try {
                        if (captureInFlight.get() || currentProcessing) {
                            return@setAnalyzer
                        }
                        val yPlane = imageProxy.planes[0]
                        val buffer = yPlane.buffer
                        val needed = buffer.remaining()
                        if (lumaBuffer.size < needed) {
                            lumaBuffer = ByteArray(needed)
                        }
                        buffer.get(lumaBuffer, 0, needed)

                        val width = imageProxy.width
                        val height = imageProxy.height
                        val rowStride = yPlane.rowStride
                        val rotation = imageProxy.imageInfo.rotationDegrees

                        val uprightW = if (rotation == 90 || rotation == 270) height else width
                        val uprightH = if (rotation == 90 || rotation == 270) width else height

                        val detected = DocumentEdgeDetector.detectFromLumaPlane(
                            luma = lumaBuffer,
                            width = width,
                            height = height,
                            rowStride = rowStride,
                            rotationDegrees = rotation
                        )

                        val state = tracker.update(detected, System.currentTimeMillis())
                        val effectiveGuidance = if (!currentAutoCapture) {
                            if (state.smoothedQuad != null) "Tap shutter to capture" else QuadStabilityTracker.GUIDANCE_POSITION
                        } else {
                            state.guidance
                        }

                        val uiState = state.copy(
                            stabilityProgress = if (currentAutoCapture) state.stabilityProgress else 0f,
                            guidance = effectiveGuidance
                        )

                        mainExecutor.execute {
                            analysisSourceWidth = uprightW
                            analysisSourceHeight = uprightH
                            stabilityState = uiState

                            if (currentAutoCapture && state.shouldAutoCapture && !captureInFlight.get() && !currentProcessing) {
                                triggerCapture(forceManualCrop = false)
                            }
                        }
                    } catch (_: Throwable) {
                        // Drop single bad frame gracefully
                    } finally {
                        imageProxy.close()
                    }
                }

                provider.unbindAll()
                val selector = if (provider.hasCamera(CameraSelector.DEFAULT_BACK_CAMERA)) {
                    CameraSelector.DEFAULT_BACK_CAMERA
                } else {
                    CameraSelector.DEFAULT_FRONT_CAMERA
                }
                boundCamera = provider.bindToLifecycle(
                    lifecycleOwner,
                    selector,
                    preview,
                    imageCapture,
                    imageAnalysis
                )
                cameraBindError = null
            } catch (e: Exception) {
                cameraBindError = e.localizedMessage ?: "Camera unavailable on this device."
            }
        }

        cameraProviderFuture.addListener(listener, mainExecutor)

        onDispose {
            try {
                boundAnalysis?.clearAnalyzer()
                cameraProvider?.unbindAll()
            } catch (_: Exception) {
            }
            boundAnalysis = null
            boundCamera = null
            analyzerExecutor.shutdown()
        }
    }

    // Live CameraX PreviewView with tap-to-focus
    AndroidView(
        factory = {
            previewView.apply {
                setOnTouchListener { view, event ->
                    if (event.action == MotionEvent.ACTION_UP) {
                        val camera = boundCamera
                        if (camera != null) {
                            val point = meteringPointFactory.createPoint(event.x, event.y)
                            val action = FocusMeteringAction.Builder(point)
                                .setAutoCancelDuration(3, TimeUnit.SECONDS)
                                .build()
                            camera.cameraControl.startFocusAndMetering(action)
                            focusTapOffset = Offset(event.x, event.y)
                        }
                        view.performClick()
                        true
                    } else {
                        true
                    }
                }
            }
        },
        modifier = Modifier.fillMaxSize()
    )

    // Animated Live Document Quad Overlay
    if (cameraBindError == null) {
        QuadOverlay(
            quad = stabilityState.smoothedQuad,
            stabilityProgress = stabilityState.stabilityProgress,
            guidance = stabilityState.guidance,
            isAutoCaptureEnabled = isAutoCaptureEnabled,
            sourceWidth = analysisSourceWidth,
            sourceHeight = analysisSourceHeight,
            modifier = Modifier.fillMaxSize()
        )
    }

    // Focus reticle animation on tap-to-focus
    val tap = focusTapOffset
    val density = LocalDensity.current
    AnimatedVisibility(
        visible = tap != null,
        enter = fadeIn(tween(100)),
        exit = fadeOut(tween(250))
    ) {
        if (tap != null) {
            val halfPx = with(density) { 32.dp.toPx() }
            Box(
                modifier = Modifier
                    .offset {
                        IntOffset(
                            (tap.x - halfPx).roundToInt(),
                            (tap.y - halfPx).roundToInt()
                        )
                    }
                    .size(64.dp)
                    .border(2.dp, Color(0xFFFACC15), CircleShape)
            )
        }
    }

    // Camera bind error fallback overlay
    if (cameraBindError != null) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(Color(0xE6020617))
                .padding(32.dp),
            contentAlignment = Alignment.Center
        ) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Icon(
                    imageVector = Icons.Rounded.CameraAlt,
                    contentDescription = null,
                    tint = StudioOrange,
                    modifier = Modifier.size(44.dp)
                )
                Text(
                    text = "Camera Unavailable",
                    color = Color.White,
                    fontSize = 19.sp,
                    fontWeight = FontWeight.Bold
                )
                Text(
                    text = cameraBindError ?: "Unable to initialize camera.",
                    color = Color(0xFF94A3B8),
                    fontSize = 13.sp,
                    textAlign = TextAlign.Center
                )
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Button(
                        onClick = onOpenGallery,
                        colors = ButtonDefaults.buttonColors(containerColor = StudioOrange)
                    ) {
                        Text("Import Gallery")
                    }
                    OutlinedButton(
                        onClick = onLaunchMlKit,
                        border = BorderStroke(1.dp, Color(0xFF475569))
                    ) {
                        Text("ML Kit Scan", color = Color.White)
                    }
                }
            }
        }
    }

    // Top translucent gradient bar
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .align(Alignment.TopCenter)
            .background(
                Brush.verticalGradient(
                    listOf(Color(0xB3000000), Color.Transparent)
                )
            )
            .statusBarsPadding()
            .padding(horizontal = 12.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        IconButton(
            onClick = onClose,
            modifier = Modifier
                .size(40.dp)
                .clip(CircleShape)
                .background(Color(0x660F172A))
        ) {
            Icon(
                imageVector = Icons.Rounded.Close,
                contentDescription = "Close scanner",
                tint = Color.White
            )
        }

        Row(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            // Flash mode toggle pill
            Surface(
                onClick = onCycleFlash,
                shape = RoundedCornerShape(999.dp),
                color = if (flashMode == ScannerFlashMode.ON) {
                    Color(0xCCFACC15)
                } else {
                    Color(0x880F172A)
                },
                border = BorderStroke(1.dp, Color.White.copy(alpha = 0.16f))
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 11.dp, vertical = 7.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(5.dp)
                ) {
                    Icon(
                        imageVector = when (flashMode) {
                            ScannerFlashMode.OFF -> Icons.Rounded.FlashOff
                            ScannerFlashMode.AUTO -> Icons.Rounded.FlashAuto
                            ScannerFlashMode.ON -> Icons.Rounded.FlashOn
                        },
                        contentDescription = "Flash ${flashMode.label}",
                        tint = if (flashMode == ScannerFlashMode.ON) Color.Black else Color.White,
                        modifier = Modifier.size(16.dp)
                    )
                    Text(
                        text = flashMode.label,
                        color = if (flashMode == ScannerFlashMode.ON) Color.Black else Color.White,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                }
            }

            // Auto / Manual mode toggle chip
            Surface(
                onClick = onToggleAutoCapture,
                shape = RoundedCornerShape(999.dp),
                color = if (isAutoCaptureEnabled) StudioEmerald.copy(alpha = 0.85f) else Color(0x880F172A),
                border = BorderStroke(1.dp, Color.White.copy(alpha = 0.2f))
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 11.dp, vertical = 7.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(5.dp)
                ) {
                    Icon(
                        imageVector = Icons.Rounded.AutoAwesome,
                        contentDescription = null,
                        tint = Color.White,
                        modifier = Modifier.size(15.dp)
                    )
                    Text(
                        text = if (isAutoCaptureEnabled) "Auto" else "Manual",
                        color = Color.White,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                }
            }

            // ML Kit Quick Scan button
            Surface(
                onClick = onLaunchMlKit,
                shape = RoundedCornerShape(999.dp),
                color = Color(0xCC1E293B),
                border = BorderStroke(1.dp, StudioBlue.copy(alpha = 0.65f))
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 11.dp, vertical = 7.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(5.dp)
                ) {
                    Icon(
                        imageVector = Icons.Rounded.DocumentScanner,
                        contentDescription = "ML Kit Quick Scan",
                        tint = Color(0xFF93C5FD),
                        modifier = Modifier.size(15.dp)
                    )
                    Text(
                        text = "ML Kit",
                        color = Color.White,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                }
            }
        }
    }

    // Bottom Camera Control Dock
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .align(Alignment.BottomCenter)
            .background(
                Brush.verticalGradient(
                    listOf(Color.Transparent, Color(0xD9020617), Color(0xF5020617))
                )
            )
            .navigationBarsPadding()
            .padding(horizontal = 20.dp, vertical = 16.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Multi-page hint pill when at least 1 page has been captured
        AnimatedVisibility(visible = pages.isNotEmpty()) {
            Surface(
                onClick = onReviewPages,
                shape = RoundedCornerShape(999.dp),
                color = Color(0xCC0F172A),
                border = BorderStroke(1.dp, StudioEmerald.copy(alpha = 0.55f))
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 7.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Text(
                        text = "Keep scanning or Review ${pages.size} ${if (pages.size == 1) "Page" else "Pages"}",
                        color = Color.White,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Medium
                    )
                    Icon(
                        imageVector = Icons.AutoMirrored.Rounded.ArrowForward,
                        contentDescription = null,
                        tint = StudioEmerald,
                        modifier = Modifier.size(15.dp)
                    )
                }
            }
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            // Left: Gallery Import Button
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier
                    .width(84.dp)
                    .clip(RoundedCornerShape(14.dp))
                    .clickable(enabled = !isProcessing && !isTakingPhoto, onClick = onOpenGallery)
                    .padding(vertical = 8.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(46.dp)
                        .clip(CircleShape)
                        .background(Color(0x991E293B))
                        .border(1.dp, Color.White.copy(alpha = 0.18f), CircleShape),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Rounded.PhotoLibrary,
                        contentDescription = "Import from Gallery",
                        tint = Color.White,
                        modifier = Modifier.size(22.dp)
                    )
                }
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = "Gallery",
                    color = Color(0xFFCBD5E1),
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Medium
                )
            }

            // Center: Tactile Apple-style Shutter Button
            Box(
                modifier = Modifier
                    .size(78.dp)
                    .clip(CircleShape)
                    .border(4.dp, Color.White, CircleShape)
                    .padding(6.dp)
                    .clip(CircleShape)
                    .background(
                        if (isTakingPhoto || isProcessing) Color(0xFF94A3B8) else Color.White
                    )
                    .clickable(
                        enabled = !isTakingPhoto && !isProcessing && cameraBindError == null,
                        onClick = {
                            // Manual tap captures immediately; if Manual mode is active, opens Crop screen
                            triggerCapture(forceManualCrop = !isAutoCaptureEnabled)
                        }
                    ),
                contentAlignment = Alignment.Center
            ) {
                if (isTakingPhoto) {
                    CircularProgressIndicator(
                        modifier = Modifier.size(28.dp),
                        strokeWidth = 3.dp,
                        color = Color(0xFF0F172A)
                    )
                }
            }

            // Right: Multi-Page Thumbnail Stack / Review CTA
            Box(
                modifier = Modifier.width(84.dp),
                contentAlignment = Alignment.Center
            ) {
                if (pages.isNotEmpty()) {
                    ScannedPageStackButton(
                        latestPage = pages.last(),
                        pageCount = pages.size,
                        onClick = onReviewPages
                    )
                } else {
                    Spacer(modifier = Modifier.size(48.dp))
                }
            }
        }
    }
}

@Composable
private fun ScannedPageStackButton(
    latestPage: ScannedPage,
    pageCount: Int,
    onClick: () -> Unit
) {
    var thumbBitmap by remember(latestPage.processedImagePath) { mutableStateOf<Bitmap?>(null) }

    LaunchedEffect(latestPage.processedImagePath) {
        val loaded = withContext(Dispatchers.IO) {
            runCatching {
                PerspectiveTransformer.loadBitmapWithExif(
                    file = File(latestPage.processedImagePath),
                    maxDimension = 180
                )
            }.getOrNull()
        }
        val prev = thumbBitmap
        thumbBitmap = loaded
        if (prev != null && prev !== loaded && !prev.isRecycled) {
            prev.recycle()
        }
    }

    DisposableEffect(Unit) {
        onDispose {
            val bmp = thumbBitmap
            if (bmp != null && !bmp.isRecycled) {
                bmp.recycle()
            }
        }
    }

    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .clip(RoundedCornerShape(14.dp))
            .clickable(onClick = onClick)
            .padding(vertical = 4.dp, horizontal = 6.dp)
    ) {
        Box(modifier = Modifier.size(52.dp)) {
            if (pageCount > 1) {
                Box(
                    modifier = Modifier
                        .size(44.dp)
                        .align(Alignment.TopEnd)
                        .clip(RoundedCornerShape(8.dp))
                        .background(Color(0xFF334155))
                        .border(1.dp, Color.White.copy(alpha = 0.35f), RoundedCornerShape(8.dp))
                )
            }
            Box(
                modifier = Modifier
                    .size(46.dp)
                    .align(Alignment.BottomStart)
                    .clip(RoundedCornerShape(9.dp))
                    .background(Color(0xFF1E293B))
                    .border(1.5.dp, Color.White, RoundedCornerShape(9.dp)),
                contentAlignment = Alignment.Center
            ) {
                val bmp = thumbBitmap
                if (bmp != null && !bmp.isRecycled) {
                    Image(
                        bitmap = bmp.asImageBitmap(),
                        contentDescription = "Latest scanned page",
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize()
                    )
                } else {
                    Icon(
                        imageVector = Icons.Rounded.DocumentScanner,
                        contentDescription = null,
                        tint = Color.White,
                        modifier = Modifier.size(20.dp)
                    )
                }
            }

            // Count badge
            Box(
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .size(22.dp)
                    .clip(CircleShape)
                    .background(StudioOrange)
                    .border(1.5.dp, Color(0xFF020617), CircleShape),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = pageCount.toString(),
                    color = Color.White,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold
                )
            }
        }
        Spacer(modifier = Modifier.height(3.dp))
        Text(
            text = "Review →",
            color = StudioEmerald,
            fontSize = 11.sp,
            fontWeight = FontWeight.SemiBold
        )
    }
}

@Composable
private fun CameraPermissionFallback(
    onClose: () -> Unit,
    onRequestPermission: () -> Unit,
    onImportFromGallery: () -> Unit,
    onLaunchMlKit: () -> Unit,
    pagesCount: Int,
    onReviewPages: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF020617))
            .statusBarsPadding()
            .navigationBarsPadding()
            .padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = onClose) {
                Icon(
                    imageVector = Icons.Rounded.Close,
                    contentDescription = "Close scanner",
                    tint = Color.White
                )
            }
            if (pagesCount > 0) {
                Button(
                    onClick = onReviewPages,
                    colors = ButtonDefaults.buttonColors(containerColor = StudioEmerald),
                    contentPadding = PaddingValues(horizontal = 14.dp, vertical = 6.dp)
                ) {
                    Text("Review ($pagesCount)", fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                }
            }
        }

        Spacer(modifier = Modifier.weight(1f))

        Surface(
            color = Color(0xFF0F172A),
            shape = RoundedCornerShape(24.dp),
            border = BorderStroke(1.dp, Color(0xFF1E293B)),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(
                modifier = Modifier.padding(24.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(64.dp)
                        .clip(CircleShape)
                        .background(StudioOrange.copy(alpha = 0.16f)),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Rounded.CameraAlt,
                        contentDescription = null,
                        tint = StudioOrange,
                        modifier = Modifier.size(32.dp)
                    )
                }

                Text(
                    text = "Camera Access for Document Scanning",
                    color = Color.White,
                    fontSize = 19.sp,
                    fontWeight = FontWeight.Bold,
                    textAlign = TextAlign.Center
                )

                Text(
                    text = "Allow camera access to detect document edges automatically, auto-capture steady pages, and apply crisp studio filters offline.",
                    color = Color(0xFF94A3B8),
                    fontSize = 14.sp,
                    textAlign = TextAlign.Center,
                    lineHeight = 20.sp
                )

                Spacer(modifier = Modifier.height(4.dp))

                Button(
                    onClick = onRequestPermission,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = StudioOrange,
                        contentColor = Color.White
                    ),
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(50.dp)
                ) {
                    Text(
                        text = "Grant Camera Permission",
                        fontWeight = FontWeight.SemiBold,
                        fontSize = 15.sp
                    )
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    OutlinedButton(
                        onClick = onImportFromGallery,
                        border = BorderStroke(1.dp, Color(0xFF334155)),
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier
                            .weight(1f)
                            .height(46.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.PhotoLibrary,
                            contentDescription = null,
                            tint = Color(0xFFE2E8F0),
                            modifier = Modifier.size(17.dp)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Gallery", color = Color.White, fontSize = 13.sp)
                    }

                    OutlinedButton(
                        onClick = onLaunchMlKit,
                        border = BorderStroke(1.dp, StudioBlue.copy(alpha = 0.65f)),
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier
                            .weight(1f)
                            .height(46.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.DocumentScanner,
                            contentDescription = null,
                            tint = Color(0xFF93C5FD),
                            modifier = Modifier.size(17.dp)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("ML Kit Scan", color = Color.White, fontSize = 13.sp)
                    }
                }
            }
        }

        Spacer(modifier = Modifier.weight(1.2f))
    }
}

private fun ScannerFlashMode.toCameraXFlashMode(): Int = when (this) {
    ScannerFlashMode.OFF -> ImageCapture.FLASH_MODE_OFF
    ScannerFlashMode.AUTO -> ImageCapture.FLASH_MODE_AUTO
    ScannerFlashMode.ON -> ImageCapture.FLASH_MODE_ON
}
