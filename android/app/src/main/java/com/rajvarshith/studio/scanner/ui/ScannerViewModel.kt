package com.rajvarshith.studio.scanner.ui

import android.content.Context
import android.graphics.Bitmap
import android.net.Uri
import com.rajvarshith.studio.scanner.engine.DocumentEdgeDetector
import com.rajvarshith.studio.scanner.engine.DocumentFilterEngine
import com.rajvarshith.studio.scanner.engine.DocumentQuad
import com.rajvarshith.studio.scanner.engine.FilterAdjustments
import com.rajvarshith.studio.scanner.engine.NormalizedPoint
import com.rajvarshith.studio.scanner.engine.PerspectiveTransformer
import com.rajvarshith.studio.scanner.engine.SavedDocument
import com.rajvarshith.studio.scanner.engine.ScanFilter
import com.rajvarshith.studio.scanner.engine.ScanRepository
import com.rajvarshith.studio.scanner.engine.ScannedPage
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.UUID

enum class ScannerStep {
    CAMERA,
    CROP,
    REVIEW_FILTER
}

enum class ScannerFlashMode(val label: String) {
    OFF("Off"),
    AUTO("Auto"),
    ON("On");

    fun next(): ScannerFlashMode = when (this) {
        OFF -> AUTO
        AUTO -> ON
        ON -> OFF
    }
}

data class PendingCropSession(
    val pageIndex: Int?,
    val originalImagePath: String,
    val initialQuad: DocumentQuad,
    val initialAdjustments: FilterAdjustments
)

data class ScannerUiState(
    val step: ScannerStep = ScannerStep.CAMERA,
    val pages: List<ScannedPage> = emptyList(),
    val currentPageIndex: Int = 0,
    val pendingCrop: PendingCropSession? = null,
    val isAutoCaptureEnabled: Boolean = true,
    val flashMode: ScannerFlashMode = ScannerFlashMode.AUTO,
    val documentTitle: String = defaultScanTitle(),
    val existingDocumentId: String? = null,
    val isProcessing: Boolean = false,
    val processingMessage: String? = null,
    val lastSavedDocument: SavedDocument? = null,
    val snackbarMessage: String? = null,
    val errorMessage: String? = null,
    val captureFlashTick: Int = 0
)

/**
 * State holder & coroutine coordinator for the multi-page document scanner session.
 * All image decoding, perspective warping, filtering, and PDF/file I/O execute strictly
 * on [Dispatchers.Default] / [Dispatchers.IO] with safe bitmap recycling.
 */
class ScannerViewModel(
    private val repository: ScanRepository,
    private val scope: CoroutineScope,
    initialDocument: SavedDocument? = null
) {
    private val _uiState = MutableStateFlow(
        if (initialDocument != null && initialDocument.pages.isNotEmpty()) {
            ScannerUiState(
                step = ScannerStep.REVIEW_FILTER,
                pages = initialDocument.pages,
                currentPageIndex = 0,
                documentTitle = initialDocument.title,
                existingDocumentId = initialDocument.id
            )
        } else if (initialDocument != null) {
            ScannerUiState(
                step = ScannerStep.CAMERA,
                documentTitle = initialDocument.title,
                existingDocumentId = initialDocument.id
            )
        } else {
            ScannerUiState()
        }
    )
    val uiState: StateFlow<ScannerUiState> = _uiState.asStateFlow()

    private var activeFilterRenderJob: Job? = null

    fun createTempCaptureFile(): File = repository.createTempCaptureFile()

    fun toggleAutoCapture() {
        _uiState.update { it.copy(isAutoCaptureEnabled = !it.isAutoCaptureEnabled) }
    }

    fun cycleFlashMode() {
        _uiState.update { it.copy(flashMode = it.flashMode.next()) }
    }

    fun updateDocumentTitle(newTitle: String) {
        val cleaned = newTitle.trim()
        if (cleaned.isNotEmpty()) {
            _uiState.update { it.copy(documentTitle = cleaned) }
        }
    }

    fun selectPage(index: Int) {
        _uiState.update { state ->
            if (state.pages.isEmpty()) state
            else state.copy(currentPageIndex = index.coerceIn(0, state.pages.lastIndex))
        }
    }

    fun openReview() {
        _uiState.update { state ->
            if (state.pages.isEmpty()) state
            else state.copy(
                step = ScannerStep.REVIEW_FILTER,
                currentPageIndex = state.currentPageIndex.coerceIn(0, state.pages.lastIndex)
            )
        }
    }

    fun openCameraToAddPage() {
        _uiState.update {
            it.copy(
                step = ScannerStep.CAMERA,
                pendingCrop = null,
                lastSavedDocument = null
            )
        }
    }

    fun openCropForPage(index: Int) {
        val page = _uiState.value.pages.getOrNull(index) ?: return
        _uiState.update {
            it.copy(
                step = ScannerStep.CROP,
                pendingCrop = PendingCropSession(
                    pageIndex = index,
                    originalImagePath = page.originalImagePath,
                    initialQuad = page.quad,
                    initialAdjustments = page.adjustments
                )
            )
        }
    }

    fun cancelCrop() {
        _uiState.update { state ->
            val wasEditingExistingPage = state.pendingCrop?.pageIndex != null
            val nextStep = if (wasEditingExistingPage && state.pages.isNotEmpty()) {
                ScannerStep.REVIEW_FILTER
            } else {
                ScannerStep.CAMERA
            }
            state.copy(step = nextStep, pendingCrop = null)
        }
    }

    fun showSnackbar(message: String) {
        _uiState.update { it.copy(snackbarMessage = message) }
    }

    fun clearSnackbar() {
        _uiState.update { it.copy(snackbarMessage = null) }
    }

    fun showError(message: String) {
        _uiState.update { it.copy(errorMessage = message, snackbarMessage = message) }
    }

    fun clearError() {
        _uiState.update { it.copy(errorMessage = null) }
    }

    fun dismissSavedSheet() {
        _uiState.update { it.copy(lastSavedDocument = null) }
    }

    /**
     * Handles a newly captured photo from CameraX.
     * - In Auto-Capture mode (when [forceManualCrop] is false): detects corners, warps,
     *   applies Magic Color, appends the page, and stays on Camera so multi-page scanning flows seamlessly.
     * - In Manual mode (or when [forceManualCrop] is true): detects corners and opens CropCornersScreen.
     */
    fun onPhotoCaptured(originalFile: File, forceManualCrop: Boolean) {
        val autoProcessAndStay = !forceManualCrop && _uiState.value.isAutoCaptureEnabled
        _uiState.update {
            it.copy(
                isProcessing = true,
                processingMessage = if (autoProcessAndStay) "Enhancing scanned page..." else "Detecting document edges...",
                captureFlashTick = it.captureFlashTick + 1
            )
        }

        scope.launch {
            try {
                if (autoProcessAndStay) {
                    val scannedPage = withContext(Dispatchers.Default) {
                        detectWarpAndFilter(
                            originalFile = originalFile,
                            adjustments = FilterAdjustments(filter = ScanFilter.MAGIC_COLOR)
                        )
                    }
                    _uiState.update { state ->
                        val updatedPages = state.pages + scannedPage
                        state.copy(
                            pages = updatedPages,
                            currentPageIndex = updatedPages.lastIndex,
                            isProcessing = false,
                            processingMessage = null
                        )
                    }
                } else {
                    val detectedQuad = withContext(Dispatchers.Default) {
                        var bmp: Bitmap? = null
                        try {
                            bmp = PerspectiveTransformer.loadBitmapWithExif(originalFile, maxDimension = 1600)
                            DocumentEdgeDetector.detectFromBitmap(bmp) ?: DocumentQuad.fullFrame()
                        } finally {
                            if (bmp != null && !bmp.isRecycled) bmp.recycle()
                        }
                    }
                    _uiState.update { state ->
                        state.copy(
                            step = ScannerStep.CROP,
                            pendingCrop = PendingCropSession(
                                pageIndex = null,
                                originalImagePath = originalFile.absolutePath,
                                initialQuad = detectedQuad,
                                initialAdjustments = FilterAdjustments(filter = ScanFilter.MAGIC_COLOR)
                            ),
                            isProcessing = false,
                            processingMessage = null
                        )
                    }
                }
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                _uiState.update {
                    it.copy(
                        isProcessing = false,
                        processingMessage = null,
                        snackbarMessage = "Failed to process photo: ${e.localizedMessage ?: "error"}"
                    )
                }
            }
        }
    }

    /**
     * Imports one or more gallery image URIs.
     * Single image opens CropCornersScreen with auto-detected corners;
     * multiple images auto-detect, warp, enhance, and open Review.
     */
    fun onGalleryImagesImported(context: Context, uris: List<Uri>) {
        if (uris.isEmpty()) return
        val appContext = context.applicationContext
        _uiState.update {
            it.copy(
                isProcessing = true,
                processingMessage = if (uris.size == 1) "Importing image..." else "Importing ${uris.size} images..."
            )
        }

        scope.launch {
            try {
                val copiedFiles = withContext(Dispatchers.IO) {
                    uris.mapNotNull { uri -> copyUriToTempFile(appContext, uri) }
                }
                if (copiedFiles.isEmpty()) {
                    _uiState.update {
                        it.copy(
                            isProcessing = false,
                            processingMessage = null,
                            snackbarMessage = "Could not read selected image(s)."
                        )
                    }
                    return@launch
                }

                if (copiedFiles.size == 1) {
                    val file = copiedFiles.first()
                    val detectedQuad = withContext(Dispatchers.Default) {
                        var bmp: Bitmap? = null
                        try {
                            bmp = PerspectiveTransformer.loadBitmapWithExif(file, maxDimension = 1600)
                            DocumentEdgeDetector.detectFromBitmap(bmp) ?: DocumentQuad.fullFrame()
                        } finally {
                            if (bmp != null && !bmp.isRecycled) bmp.recycle()
                        }
                    }
                    _uiState.update {
                        it.copy(
                            step = ScannerStep.CROP,
                            pendingCrop = PendingCropSession(
                                pageIndex = null,
                                originalImagePath = file.absolutePath,
                                initialQuad = detectedQuad,
                                initialAdjustments = FilterAdjustments(filter = ScanFilter.MAGIC_COLOR)
                            ),
                            isProcessing = false,
                            processingMessage = null
                        )
                    }
                } else {
                    val newPages = withContext(Dispatchers.Default) {
                        copiedFiles.map { file ->
                            detectWarpAndFilter(
                                originalFile = file,
                                adjustments = FilterAdjustments(filter = ScanFilter.MAGIC_COLOR)
                            )
                        }
                    }
                    _uiState.update { state ->
                        val startIdx = state.pages.size
                        val combined = state.pages + newPages
                        state.copy(
                            step = ScannerStep.REVIEW_FILTER,
                            pages = combined,
                            currentPageIndex = startIdx.coerceIn(0, combined.lastIndex),
                            isProcessing = false,
                            processingMessage = null,
                            snackbarMessage = "Imported ${newPages.size} pages"
                        )
                    }
                }
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                _uiState.update {
                    it.copy(
                        isProcessing = false,
                        processingMessage = null,
                        snackbarMessage = "Gallery import failed: ${e.localizedMessage ?: "error"}"
                    )
                }
            }
        }
    }

    /**
     * Imports perspective-corrected JPEG pages returned by Google ML Kit Document Scanner
     * into the review & filter pipeline.
     */
    fun onMlKitPagesReceived(context: Context, imageUris: List<Uri>) {
        if (imageUris.isEmpty()) return
        val appContext = context.applicationContext
        _uiState.update {
            it.copy(
                isProcessing = true,
                processingMessage = "Loading ${imageUris.size} ML Kit ${if (imageUris.size == 1) "page" else "pages"}..."
            )
        }

        scope.launch {
            try {
                val importedPages = withContext(Dispatchers.IO) {
                    imageUris.mapNotNull { uri ->
                        val originalFile = copyUriToTempFile(appContext, uri) ?: return@mapNotNull null
                        val processedFile = repository.createTempCaptureFile()
                        originalFile.copyTo(processedFile, overwrite = true)
                        ScannedPage(
                            id = UUID.randomUUID().toString(),
                            originalImagePath = originalFile.absolutePath,
                            processedImagePath = processedFile.absolutePath,
                            quad = exactFullBoundsQuad(),
                            adjustments = FilterAdjustments(filter = ScanFilter.ORIGINAL)
                        )
                    }
                }

                if (importedPages.isEmpty()) {
                    _uiState.update {
                        it.copy(
                            isProcessing = false,
                            processingMessage = null,
                            snackbarMessage = "No pages could be loaded from ML Kit."
                        )
                    }
                    return@launch
                }

                _uiState.update { state ->
                    val startIdx = state.pages.size
                    val combined = state.pages + importedPages
                    state.copy(
                        step = ScannerStep.REVIEW_FILTER,
                        pages = combined,
                        currentPageIndex = startIdx.coerceIn(0, combined.lastIndex),
                        isProcessing = false,
                        processingMessage = null
                    )
                }
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                _uiState.update {
                    it.copy(
                        isProcessing = false,
                        processingMessage = null,
                        snackbarMessage = "Failed to load ML Kit pages: ${e.localizedMessage ?: "error"}"
                    )
                }
            }
        }
    }

    /**
     * Confirms manual corner adjustment from CropCornersScreen, warping and filtering
     * the page on [Dispatchers.Default] before entering REVIEW_FILTER.
     */
    fun confirmCrop(quad: DocumentQuad, rotationDegrees: Int) {
        val pending = _uiState.value.pendingCrop ?: return
        val normalizedRotation = ((rotationDegrees % 360) + 360) % 360
        val updatedAdjustments = pending.initialAdjustments.copy(rotationDegrees = normalizedRotation)

        _uiState.update {
            it.copy(
                isProcessing = true,
                processingMessage = "Straightening & enhancing page..."
            )
        }

        scope.launch {
            try {
                val processedFile = withContext(Dispatchers.Default) {
                    renderProcessedPage(
                        originalImagePath = pending.originalImagePath,
                        quad = quad,
                        adjustments = updatedAdjustments
                    )
                }

                _uiState.update { state ->
                    val existingIdx = pending.pageIndex
                    val newPages: List<ScannedPage>
                    val targetIdx: Int

                    if (existingIdx != null && existingIdx in state.pages.indices) {
                        val existing = state.pages[existingIdx]
                        val updated = existing.copy(
                            processedImagePath = processedFile.absolutePath,
                            quad = quad,
                            adjustments = updatedAdjustments
                        )
                        newPages = state.pages.toMutableList().apply { this[existingIdx] = updated }
                        targetIdx = existingIdx
                    } else {
                        val created = ScannedPage(
                            id = UUID.randomUUID().toString(),
                            originalImagePath = pending.originalImagePath,
                            processedImagePath = processedFile.absolutePath,
                            quad = quad,
                            adjustments = updatedAdjustments
                        )
                        newPages = state.pages + created
                        targetIdx = newPages.lastIndex
                    }

                    state.copy(
                        step = ScannerStep.REVIEW_FILTER,
                        pages = newPages,
                        currentPageIndex = targetIdx,
                        pendingCrop = null,
                        isProcessing = false,
                        processingMessage = null
                    )
                }
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                _uiState.update {
                    it.copy(
                        isProcessing = false,
                        processingMessage = null,
                        snackbarMessage = "Crop failed: ${e.localizedMessage ?: "error"}"
                    )
                }
            }
        }
    }

    /**
     * Re-renders the specified page with updated [FilterAdjustments] (filter, brightness,
     * contrast, rotation). Cancels any superseded in-flight render job automatically.
     */
    fun updatePageAdjustments(pageIndex: Int, adjustments: FilterAdjustments) {
        val currentPages = _uiState.value.pages
        val targetPage = currentPages.getOrNull(pageIndex) ?: return

        // Optimistically update filter metadata so UI chips respond instantaneously
        _uiState.update { state ->
            if (pageIndex !in state.pages.indices) return@update state
            val updatedList = state.pages.toMutableList().apply {
                this[pageIndex] = this[pageIndex].copy(adjustments = adjustments)
            }
            state.copy(pages = updatedList)
        }

        val pageId = targetPage.id
        activeFilterRenderJob?.cancel()
        activeFilterRenderJob = scope.launch {
            try {
                val processedFile = withContext(Dispatchers.Default) {
                    renderProcessedPage(
                        originalImagePath = targetPage.originalImagePath,
                        quad = targetPage.quad,
                        adjustments = adjustments
                    )
                }
                _uiState.update { state ->
                    val idx = state.pages.indexOfFirst { it.id == pageId }
                    if (idx < 0) return@update state
                    val updatedList = state.pages.toMutableList().apply {
                        this[idx] = this[idx].copy(
                            processedImagePath = processedFile.absolutePath,
                            adjustments = adjustments
                        )
                    }
                    state.copy(pages = updatedList)
                }
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                _uiState.update {
                    it.copy(snackbarMessage = "Filter failed: ${e.localizedMessage ?: "error"}")
                }
            }
        }
    }

    fun rotateCurrentPage90() {
        val state = _uiState.value
        val idx = state.currentPageIndex.coerceIn(0, state.pages.lastIndex.coerceAtLeast(0))
        val page = state.pages.getOrNull(idx) ?: return
        val nextRot = (page.adjustments.rotationDegrees + 90) % 360
        updatePageAdjustments(idx, page.adjustments.copy(rotationDegrees = nextRot))
    }

    fun applyFilterToAllPages(filter: ScanFilter) {
        val snapshot = _uiState.value.pages
        if (snapshot.isEmpty()) return

        activeFilterRenderJob?.cancel()
        _uiState.update {
            it.copy(
                isProcessing = true,
                processingMessage = "Applying ${filter.displayName} to ${snapshot.size} pages..."
            )
        }

        scope.launch {
            try {
                val updatedPages = withContext(Dispatchers.Default) {
                    snapshot.map { page ->
                        val nextAdj = page.adjustments.copy(filter = filter)
                        val processedFile = renderProcessedPage(
                            originalImagePath = page.originalImagePath,
                            quad = page.quad,
                            adjustments = nextAdj
                        )
                        page.copy(
                            processedImagePath = processedFile.absolutePath,
                            adjustments = nextAdj
                        )
                    }
                }
                _uiState.update {
                    it.copy(
                        pages = updatedPages,
                        isProcessing = false,
                        processingMessage = null,
                        snackbarMessage = "Applied ${filter.displayName} to all pages"
                    )
                }
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                _uiState.update {
                    it.copy(
                        isProcessing = false,
                        processingMessage = null,
                        snackbarMessage = "Could not apply filter to all pages: ${e.localizedMessage ?: "error"}"
                    )
                }
            }
        }
    }

    fun movePage(fromIndex: Int, toIndex: Int) {
        _uiState.update { state ->
            if (fromIndex !in state.pages.indices || toIndex !in state.pages.indices || fromIndex == toIndex) {
                return@update state
            }
            val mutable = state.pages.toMutableList()
            val item = mutable.removeAt(fromIndex)
            mutable.add(toIndex, item)
            state.copy(
                pages = mutable,
                currentPageIndex = toIndex
            )
        }
    }

    fun deletePage(index: Int) {
        _uiState.update { state ->
            if (index !in state.pages.indices) return@update state
            val mutable = state.pages.toMutableList()
            mutable.removeAt(index)
            if (mutable.isEmpty()) {
                state.copy(
                    step = ScannerStep.CAMERA,
                    pages = emptyList(),
                    currentPageIndex = 0
                )
            } else {
                state.copy(
                    pages = mutable,
                    currentPageIndex = index.coerceAtMost(mutable.lastIndex)
                )
            }
        }
    }

    fun saveDocument(onSaved: (SavedDocument) -> Unit) {
        val state = _uiState.value
        if (state.pages.isEmpty()) return

        val title = state.documentTitle.trim().ifEmpty { defaultScanTitle() }
        _uiState.update {
            it.copy(
                isProcessing = true,
                processingMessage = "Generating multi-page PDF..."
            )
        }

        scope.launch {
            try {
                // Wait for any active filter render to complete before exporting PDF
                activeFilterRenderJob?.join()
                val latestState = _uiState.value
                val saved = withContext(Dispatchers.IO) {
                    repository.saveDocument(
                        title = title,
                        pages = latestState.pages,
                        existingId = latestState.existingDocumentId
                    )
                }
                _uiState.update { current ->
                    current.copy(
                        documentTitle = saved.title,
                        existingDocumentId = saved.id,
                        pages = saved.pages.ifEmpty { current.pages },
                        lastSavedDocument = saved,
                        isProcessing = false,
                        processingMessage = null
                    )
                }
                onSaved(saved)
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                _uiState.update {
                    it.copy(
                        isProcessing = false,
                        processingMessage = null,
                        snackbarMessage = "Failed to save PDF: ${e.localizedMessage ?: "I/O error"}"
                    )
                }
            }
        }
    }

    fun exportPdfToDownloads(document: SavedDocument) {
        scope.launch {
            val exportedUri = withContext(Dispatchers.IO) {
                runCatching { repository.exportPdfToDownloads(document) }.getOrNull()
            }
            showSnackbar(
                if (exportedUri != null) {
                    "Saved \"${document.title}.pdf\" to Downloads"
                } else {
                    "Could not save PDF to Downloads"
                }
            )
        }
    }

    fun exportPageToGallery(page: ScannedPage) {
        val baseTitle = _uiState.value.documentTitle
            .replace(Regex("[^A-Za-z0-9_\\- ]"), "")
            .trim()
            .ifEmpty { "Scan" }
        val displayName = "${baseTitle}_page_${System.currentTimeMillis() % 10000}"

        scope.launch {
            val exportedUri = withContext(Dispatchers.IO) {
                runCatching {
                    repository.exportImageToGallery(
                        imagePath = page.processedImagePath,
                        displayName = displayName
                    )
                }.getOrNull()
            }
            showSnackbar(
                if (exportedUri != null) {
                    "Saved page image to Gallery"
                } else {
                    "Could not save image to Gallery"
                }
            )
        }
    }

    private fun detectWarpAndFilter(
        originalFile: File,
        adjustments: FilterAdjustments
    ): ScannedPage {
        var source: Bitmap? = null
        var warped: Bitmap? = null
        var filtered: Bitmap? = null
        try {
            source = PerspectiveTransformer.loadBitmapWithExif(originalFile, maxDimension = 2400)
            val quad = DocumentEdgeDetector.detectFromBitmap(source) ?: DocumentQuad.fullFrame()
            warped = PerspectiveTransformer.warpAndRotate(
                source = source,
                quad = quad,
                rotationDegrees = adjustments.rotationDegrees,
                maxDimension = 2400
            )
            filtered = DocumentFilterEngine.applyFilter(warped, adjustments)
            val processedFile = repository.createTempCaptureFile()
            repository.saveBitmapToFile(filtered, processedFile, quality = 92)
            return ScannedPage(
                id = UUID.randomUUID().toString(),
                originalImagePath = originalFile.absolutePath,
                processedImagePath = processedFile.absolutePath,
                quad = quad,
                adjustments = adjustments
            )
        } finally {
            if (filtered != null && filtered !== warped && !filtered.isRecycled) {
                filtered.recycle()
            }
            if (warped != null && warped !== source && !warped.isRecycled) {
                warped.recycle()
            }
            if (source != null && !source.isRecycled) {
                source.recycle()
            }
        }
    }

    private fun renderProcessedPage(
        originalImagePath: String,
        quad: DocumentQuad,
        adjustments: FilterAdjustments
    ): File {
        var source: Bitmap? = null
        var warped: Bitmap? = null
        var filtered: Bitmap? = null
        try {
            source = PerspectiveTransformer.loadBitmapWithExif(File(originalImagePath), maxDimension = 2400)
            warped = PerspectiveTransformer.warpAndRotate(
                source = source,
                quad = quad,
                rotationDegrees = adjustments.rotationDegrees,
                maxDimension = 2400
            )
            filtered = DocumentFilterEngine.applyFilter(warped, adjustments)
            val outFile = repository.createTempCaptureFile()
            repository.saveBitmapToFile(filtered, outFile, quality = 92)
            return outFile
        } finally {
            if (filtered != null && filtered !== warped && !filtered.isRecycled) {
                filtered.recycle()
            }
            if (warped != null && warped !== source && !warped.isRecycled) {
                warped.recycle()
            }
            if (source != null && !source.isRecycled) {
                source.recycle()
            }
        }
    }

    private fun copyUriToTempFile(context: Context, uri: Uri): File? {
        return try {
            val dest = repository.createTempCaptureFile()
            context.contentResolver.openInputStream(uri)?.use { input ->
                dest.outputStream().use { output ->
                    input.copyTo(output)
                }
            } ?: return null
            if (dest.length() > 0L) dest else null
        } catch (_: Exception) {
            null
        }
    }
}

private fun exactFullBoundsQuad(): DocumentQuad = DocumentQuad(
    topLeft = NormalizedPoint(0f, 0f),
    topRight = NormalizedPoint(1f, 0f),
    bottomRight = NormalizedPoint(1f, 1f),
    bottomLeft = NormalizedPoint(0f, 1f),
    confidence = 1f
)

internal fun defaultScanTitle(nowMillis: Long = System.currentTimeMillis()): String {
    val formatter = SimpleDateFormat("yyyy-MM-dd HH:mm", Locale.US)
    return "Scan ${formatter.format(Date(nowMillis))}"
}
