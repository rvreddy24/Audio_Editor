package com.rajvarshith.studio.scanner.ui

import android.content.Context
import android.content.Intent
import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.rajvarshith.studio.scanner.engine.SavedDocument
import com.rajvarshith.studio.scanner.engine.ScanRepository
import java.io.File

/**
 * Full-screen Apple Notes–grade Document Scanner experience combining:
 * - Real-time CameraX auto-edge detection & auto-capture (`ScannerCameraScreen`)
 * - Google ML Kit Document Scanner quick launch (`MlKitScannerLauncher`)
 * - Interactive 4-corner perspective crop with circular magnifier loupe (`CropCornersScreen`)
 * - Multi-page filter review, brightness/contrast adjustments, reordering, and PDF export (`FilterReviewScreen`)
 */
@Composable
fun DocumentScannerFlow(
    repository: ScanRepository,
    initialDocument: SavedDocument? = null,
    launchMlKitImmediately: Boolean = false,
    onClose: () -> Unit,
    onSaved: (SavedDocument) -> Unit,
    onOpenInPdfStudio: (SavedDocument) -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val snackbarHostState = remember { SnackbarHostState() }

    val viewModel = remember(repository, initialDocument?.id) {
        ScannerViewModel(
            repository = repository,
            scope = scope,
            initialDocument = initialDocument
        )
    }
    val state by viewModel.uiState.collectAsState()

    val launchMlKit = rememberMlKitScannerLauncher(
        onPagesScanned = { uris ->
            viewModel.onMlKitPagesReceived(context, uris)
        },
        onCancelled = {
            // Remain gracefully on current screen (CameraX scanner or Review)
        },
        onUnavailable = { message ->
            viewModel.showSnackbar(message)
        }
    )

    // Optional immediate ML Kit Quick Scan entry from Home Hub
    var hasAutoLaunchedMlKit by remember(initialDocument?.id, launchMlKitImmediately) {
        mutableStateOf(false)
    }
    LaunchedEffect(launchMlKitImmediately) {
        if (launchMlKitImmediately && !hasAutoLaunchedMlKit && initialDocument == null) {
            hasAutoLaunchedMlKit = true
            launchMlKit()
        }
    }

    // Surface snackbar messages cleanly
    LaunchedEffect(state.snackbarMessage) {
        val message = state.snackbarMessage ?: return@LaunchedEffect
        snackbarHostState.showSnackbar(message)
        viewModel.clearSnackbar()
    }

    // System back button navigation within the scanner flow
    BackHandler(enabled = true) {
        when {
            state.isProcessing -> {
                // Ignore accidental back presses mid-save/render
            }
            state.lastSavedDocument != null -> {
                viewModel.dismissSavedSheet()
            }
            state.step == ScannerStep.CROP -> {
                viewModel.cancelCrop()
            }
            state.step == ScannerStep.REVIEW_FILTER -> {
                if (initialDocument != null) {
                    onClose()
                } else {
                    viewModel.openCameraToAddPage()
                }
            }
            else -> {
                onClose()
            }
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF020617))
    ) {
        when (state.step) {
            ScannerStep.CAMERA -> {
                ScannerCameraScreen(
                    pages = state.pages,
                    isAutoCaptureEnabled = state.isAutoCaptureEnabled,
                    flashMode = state.flashMode,
                    isProcessing = state.isProcessing,
                    captureFlashTick = state.captureFlashTick,
                    createTempCaptureFile = viewModel::createTempCaptureFile,
                    onClose = onClose,
                    onCycleFlash = viewModel::cycleFlashMode,
                    onToggleAutoCapture = viewModel::toggleAutoCapture,
                    onLaunchMlKit = launchMlKit,
                    onImportFromGallery = { uris ->
                        viewModel.onGalleryImagesImported(context, uris)
                    },
                    onPhotoCaptured = { file, forceManualCrop ->
                        viewModel.onPhotoCaptured(file, forceManualCrop)
                    },
                    onReviewPages = viewModel::openReview,
                    onCameraError = viewModel::showError
                )
            }

            ScannerStep.CROP -> {
                val pending = state.pendingCrop
                if (pending != null) {
                    CropCornersScreen(
                        originalImagePath = pending.originalImagePath,
                        initialQuad = pending.initialQuad,
                        initialRotationDegrees = pending.initialAdjustments.rotationDegrees,
                        isProcessing = state.isProcessing,
                        onCancel = viewModel::cancelCrop,
                        onConfirm = { quad, rotationDegrees ->
                            viewModel.confirmCrop(quad, rotationDegrees)
                        }
                    )
                } else {
                    LaunchedEffect(Unit) { viewModel.cancelCrop() }
                }
            }

            ScannerStep.REVIEW_FILTER -> {
                FilterReviewScreen(
                    pages = state.pages,
                    currentPageIndex = state.currentPageIndex,
                    documentTitle = state.documentTitle,
                    isProcessing = state.isProcessing,
                    lastSavedDocument = state.lastSavedDocument,
                    onBack = {
                        if (initialDocument != null) {
                            onClose()
                        } else {
                            viewModel.openCameraToAddPage()
                        }
                    },
                    onSelectPage = viewModel::selectPage,
                    onAddPage = viewModel::openCameraToAddPage,
                    onCropPage = viewModel::openCropForPage,
                    onRotateCurrentPage = viewModel::rotateCurrentPage90,
                    onMovePage = viewModel::movePage,
                    onDeletePage = viewModel::deletePage,
                    onUpdatePageAdjustments = viewModel::updatePageAdjustments,
                    onApplyFilterToAll = viewModel::applyFilterToAllPages,
                    onUpdateTitle = viewModel::updateDocumentTitle,
                    onSavePdf = { viewModel.saveDocument(onSaved = onSaved) },
                    onDismissSavedSheet = viewModel::dismissSavedSheet,
                    onSharePdf = { doc ->
                        sharePdfDocument(
                            context = context,
                            repository = repository,
                            document = doc,
                            onError = viewModel::showSnackbar
                        )
                    },
                    onExportPdfToDownloads = viewModel::exportPdfToDownloads,
                    onExportPageToGallery = viewModel::exportPageToGallery,
                    onOpenInPdfStudio = { doc ->
                        viewModel.dismissSavedSheet()
                        onOpenInPdfStudio(doc)
                    },
                    onDoneAfterSave = {
                        viewModel.dismissSavedSheet()
                        onClose()
                    }
                )
            }
        }

        // Translucent processing indicator overlay when warping/saving multi-page PDF
        AnimatedVisibility(
            visible = state.isProcessing && state.step != ScannerStep.CROP,
            enter = fadeIn(),
            exit = fadeOut(),
            modifier = Modifier.align(Alignment.Center)
        ) {
            Surface(
                color = Color(0xE60F172A),
                shape = RoundedCornerShape(18.dp),
                shadowElevation = 12.dp
            ) {
                Column(
                    modifier = Modifier.padding(horizontal = 24.dp, vertical = 18.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    CircularProgressIndicator(
                        color = Color(0xFFF97316),
                        strokeWidth = 3.dp,
                        modifier = Modifier.size(30.dp)
                    )
                    Text(
                        text = state.processingMessage ?: "Processing...",
                        color = Color.White,
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Medium
                    )
                }
            }
        }

        // Snackbar Host anchored safely above system navigation bars
        SnackbarHost(
            hostState = snackbarHostState,
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .navigationBarsPadding()
                .padding(horizontal = 16.dp, vertical = 16.dp)
        )
    }
}

private fun sharePdfDocument(
    context: Context,
    repository: ScanRepository,
    document: SavedDocument,
    onError: (String) -> Unit
) {
    try {
        val pdfFile = File(document.pdfPath)
        if (!pdfFile.exists()) {
            onError("Saved PDF file was not found.")
            return
        }
        val uri = repository.getShareableUri(pdfFile)
        val shareIntent = Intent(Intent.ACTION_SEND).apply {
            type = "application/pdf"
            putExtra(Intent.EXTRA_STREAM, uri)
            putExtra(Intent.EXTRA_SUBJECT, document.title)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        context.startActivity(Intent.createChooser(shareIntent, "Share ${document.title}"))
    } catch (e: Exception) {
        onError("Could not share PDF: ${e.localizedMessage ?: "error"}")
    }
}
