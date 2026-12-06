package com.rajvarshith.studio.scanner.ui

import android.graphics.Bitmap
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.KeyboardArrowLeft
import androidx.compose.material.icons.automirrored.rounded.KeyboardArrowRight
import androidx.compose.material.icons.automirrored.rounded.RotateRight
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.AutoFixHigh
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Crop
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Download
import androidx.compose.material.icons.rounded.Edit
import androidx.compose.material.icons.rounded.Image
import androidx.compose.material.icons.rounded.PictureAsPdf
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Save
import androidx.compose.material.icons.rounded.Share
import androidx.compose.material.icons.rounded.Tune
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.rajvarshith.studio.scanner.engine.DocumentFilterEngine
import com.rajvarshith.studio.scanner.engine.FilterAdjustments
import com.rajvarshith.studio.scanner.engine.PerspectiveTransformer
import com.rajvarshith.studio.scanner.engine.SavedDocument
import com.rajvarshith.studio.scanner.engine.ScanFilter
import com.rajvarshith.studio.scanner.engine.ScannedPage
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import java.util.Locale

private val ReviewBg = Color(0xFF020617)
private val ReviewSurface = Color(0xFF0F172A)
private val ReviewCard = Color(0xFF1E293B)
private val ReviewOrange = Color(0xFFF97316)
private val ReviewEmerald = Color(0xFF10B981)
private val ReviewIndigo = Color(0xFF6366F1)

private enum class ReviewControlTab { FILTERS, ADJUST }

/**
 * Multi-page document review, filter preview strip, brightness/contrast adjustment,
 * page reordering, and PDF save/export screen.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun FilterReviewScreen(
    pages: List<ScannedPage>,
    currentPageIndex: Int,
    documentTitle: String,
    isProcessing: Boolean,
    lastSavedDocument: SavedDocument?,
    onBack: () -> Unit,
    onSelectPage: (Int) -> Unit,
    onAddPage: () -> Unit,
    onCropPage: (Int) -> Unit,
    onRotateCurrentPage: () -> Unit,
    onMovePage: (fromIndex: Int, toIndex: Int) -> Unit,
    onDeletePage: (Int) -> Unit,
    onUpdatePageAdjustments: (pageIndex: Int, adjustments: FilterAdjustments) -> Unit,
    onApplyFilterToAll: (ScanFilter) -> Unit,
    onUpdateTitle: (String) -> Unit,
    onSavePdf: () -> Unit,
    onDismissSavedSheet: () -> Unit,
    onSharePdf: (SavedDocument) -> Unit,
    onExportPdfToDownloads: (SavedDocument) -> Unit,
    onExportPageToGallery: (ScannedPage) -> Unit,
    onOpenInPdfStudio: (SavedDocument) -> Unit,
    onDoneAfterSave: () -> Unit,
    modifier: Modifier = Modifier
) {
    if (pages.isEmpty()) {
        Box(
            modifier = modifier
                .fillMaxSize()
                .background(ReviewBg),
            contentAlignment = Alignment.Center
        ) {
            Text("No pages scanned yet.", color = Color(0xFF94A3B8))
        }
        return
    }

    val safeIndex = currentPageIndex.coerceIn(0, pages.lastIndex)
    val currentPage = pages[safeIndex]
    val scope = rememberCoroutineScope()

    val pagerState = rememberPagerState(
        initialPage = safeIndex,
        pageCount = { pages.size }
    )

    // Keep pager synchronized with state changes (reorder, delete, add)
    LaunchedEffect(safeIndex, pages.size) {
        if (pagerState.currentPage != safeIndex && safeIndex in pages.indices) {
            pagerState.animateScrollToPage(safeIndex)
        }
    }

    // Notify state holder when user swipes pages manually
    LaunchedEffect(pagerState.currentPage) {
        if (pagerState.currentPage != safeIndex && pagerState.currentPage in pages.indices) {
            onSelectPage(pagerState.currentPage)
        }
    }

    var activeTab by remember { mutableStateOf(ReviewControlTab.FILTERS) }
    var showRenameDialog by remember { mutableStateOf(false) }
    var pendingDeleteIndex by remember { mutableStateOf<Int?>(null) }

    // Local slider values for smooth dragging before committing filter render
    var brightnessSlider by remember(currentPage.id, currentPage.adjustments.brightness) {
        mutableFloatStateOf(currentPage.adjustments.brightness)
    }
    var contrastSlider by remember(currentPage.id, currentPage.adjustments.contrast) {
        mutableFloatStateOf(currentPage.adjustments.contrast)
    }
    val latestAdjustments by rememberUpdatedState(currentPage.adjustments)

    // Debounced live adjustment preview while dragging sliders
    LaunchedEffect(brightnessSlider, contrastSlider, currentPage.id) {
        val initialAdj = latestAdjustments
        if (brightnessSlider != initialAdj.brightness || contrastSlider != initialAdj.contrast) {
            delay(220)
            val freshAdj = latestAdjustments
            onUpdatePageAdjustments(
                safeIndex,
                freshAdj.copy(
                    brightness = brightnessSlider.coerceIn(-0.5f, 0.5f),
                    contrast = contrastSlider.coerceIn(0.5f, 2.0f)
                )
            )
        }
    }

    // Live filter preview thumbnails for the active page
    var filterThumbnails by remember { mutableStateOf<Map<ScanFilter, Bitmap>>(emptyMap()) }
    LaunchedEffect(
        currentPage.id,
        currentPage.originalImagePath,
        currentPage.quad,
        currentPage.adjustments.rotationDegrees
    ) {
        val generated = withContext(Dispatchers.Default) {
            var source: Bitmap? = null
            var warped: Bitmap? = null
            try {
                val origFile = File(currentPage.originalImagePath)
                if (!origFile.exists()) return@withContext emptyMap()
                source = PerspectiveTransformer.loadBitmapWithExif(origFile, maxDimension = 720)
                warped = PerspectiveTransformer.warpAndRotate(
                    source = source,
                    quad = currentPage.quad,
                    rotationDegrees = currentPage.adjustments.rotationDegrees,
                    maxDimension = 360
                )
                DocumentFilterEngine.renderPreviewThumbnails(warped, thumbSize = 180)
            } catch (_: Throwable) {
                emptyMap()
            } finally {
                if (warped != null && warped !== source && !warped.isRecycled) {
                    warped.recycle()
                }
                if (source != null && !source.isRecycled) {
                    source.recycle()
                }
            }
        }
        val previous = filterThumbnails
        filterThumbnails = generated
        previous.values.forEach { bmp ->
            if (!bmp.isRecycled && !generated.containsValue(bmp)) {
                bmp.recycle()
            }
        }
    }

    DisposableEffect(Unit) {
        onDispose {
            filterThumbnails.values.forEach { bmp ->
                if (!bmp.isRecycled) bmp.recycle()
            }
        }
    }

    Column(
        modifier = modifier
            .fillMaxSize()
            .background(ReviewBg)
            .statusBarsPadding()
            .navigationBarsPadding()
    ) {
        // Top App Bar
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 10.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            IconButton(onClick = onBack, enabled = !isProcessing) {
                Icon(
                    imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                    contentDescription = "Back",
                    tint = Color.White
                )
            }

            // Editable document title pill
            Surface(
                onClick = { showRenameDialog = true },
                shape = RoundedCornerShape(12.dp),
                color = ReviewSurface,
                border = BorderStroke(1.dp, Color(0xFF1E293B)),
                modifier = Modifier.weight(1f)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(
                        text = documentTitle,
                        color = Color.White,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.SemiBold,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.weight(1f)
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Icon(
                        imageVector = Icons.Rounded.Edit,
                        contentDescription = "Rename document",
                        tint = Color(0xFF94A3B8),
                        modifier = Modifier.size(16.dp)
                    )
                }
            }

            Button(
                onClick = onSavePdf,
                enabled = !isProcessing,
                colors = ButtonDefaults.buttonColors(
                    containerColor = ReviewOrange,
                    contentColor = Color.White
                ),
                shape = RoundedCornerShape(12.dp),
                contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp)
            ) {
                Icon(
                    imageVector = Icons.Rounded.Save,
                    contentDescription = null,
                    modifier = Modifier.size(17.dp)
                )
                Spacer(modifier = Modifier.width(6.dp))
                Text("Save PDF", fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
            }
        }

        // Main Document Page Pager
        Box(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 4.dp),
            contentAlignment = Alignment.Center
        ) {
            HorizontalPager(
                state = pagerState,
                pageSpacing = 16.dp,
                modifier = Modifier.fillMaxSize()
            ) { pageIdx ->
                val page = pages[pageIdx]
                ScannedPagePreviewCard(
                    page = page,
                    modifier = Modifier.fillMaxSize()
                )
            }

            // Floating Page Counter Pill
            Surface(
                shape = RoundedCornerShape(999.dp),
                color = Color(0xCC0F172A),
                border = BorderStroke(1.dp, Color.White.copy(alpha = 0.14f)),
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(10.dp)
            ) {
                Text(
                    text = "Page ${safeIndex + 1} / ${pages.size}",
                    color = Color.White,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.SemiBold,
                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)
                )
            }
        }

        // Quick Page Actions Row
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp, vertical = 6.dp),
            horizontalArrangement = Arrangement.SpaceEvenly,
            verticalAlignment = Alignment.CenterVertically
        ) {
            QuickActionPill(
                icon = Icons.Rounded.Crop,
                label = "Crop",
                enabled = !isProcessing,
                onClick = { onCropPage(safeIndex) }
            )
            QuickActionPill(
                icon = Icons.AutoMirrored.Rounded.RotateRight,
                label = "Rotate",
                enabled = !isProcessing,
                onClick = onRotateCurrentPage
            )
            if (pages.size > 1) {
                QuickActionPill(
                    icon = Icons.AutoMirrored.Rounded.KeyboardArrowLeft,
                    label = "Move ←",
                    enabled = !isProcessing && safeIndex > 0,
                    onClick = { onMovePage(safeIndex, safeIndex - 1) }
                )
                QuickActionPill(
                    icon = Icons.AutoMirrored.Rounded.KeyboardArrowRight,
                    label = "Move →",
                    enabled = !isProcessing && safeIndex < pages.lastIndex,
                    onClick = { onMovePage(safeIndex, safeIndex + 1) }
                )
            }
            QuickActionPill(
                icon = Icons.Rounded.DeleteOutline,
                label = "Delete",
                tint = Color(0xFFF87171),
                enabled = !isProcessing,
                onClick = { pendingDeleteIndex = safeIndex }
            )
        }

        // Bottom Multi-Page Thumbnail Strip + "+ Add Page"
        LazyRow(
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 6.dp),
            contentPadding = PaddingValues(horizontal = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            itemsIndexed(pages, key = { _, p -> p.id }) { idx, page ->
                PageStripThumbnail(
                    page = page,
                    pageNumber = idx + 1,
                    isSelected = idx == safeIndex,
                    onClick = {
                        onSelectPage(idx)
                        scope.launch { pagerState.animateScrollToPage(idx) }
                    }
                )
            }

            item(key = "add_page_tile") {
                Box(
                    modifier = Modifier
                        .size(width = 48.dp, height = 62.dp)
                        .clip(RoundedCornerShape(10.dp))
                        .background(ReviewSurface)
                        .border(1.5.dp, ReviewOrange.copy(alpha = 0.7f), RoundedCornerShape(10.dp))
                        .clickable(enabled = !isProcessing, onClick = onAddPage),
                    contentAlignment = Alignment.Center
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Icon(
                            imageVector = Icons.Rounded.Add,
                            contentDescription = "Add page",
                            tint = ReviewOrange,
                            modifier = Modifier.size(20.dp)
                        )
                        Text(
                            text = "Add",
                            color = ReviewOrange,
                            fontSize = 10.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                    }
                }
            }
        }

        // Bottom Control Sheet (Filters / Adjust Tabs)
        Surface(
            color = ReviewSurface,
            shape = RoundedCornerShape(topStart = 22.dp, topEnd = 22.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = 10.dp, bottom = 12.dp)
            ) {
                // Tab Switcher + "Apply to All" button
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        ControlTabChip(
                            icon = Icons.Rounded.AutoFixHigh,
                            label = "Filters",
                            selected = activeTab == ReviewControlTab.FILTERS,
                            onClick = { activeTab = ReviewControlTab.FILTERS }
                        )
                        ControlTabChip(
                            icon = Icons.Rounded.Tune,
                            label = "Adjust",
                            selected = activeTab == ReviewControlTab.ADJUST,
                            onClick = { activeTab = ReviewControlTab.ADJUST }
                        )
                    }

                    if (activeTab == ReviewControlTab.FILTERS && pages.size > 1) {
                        TextButton(
                            onClick = { onApplyFilterToAll(currentPage.adjustments.filter) },
                            enabled = !isProcessing,
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp)
                        ) {
                            Text(
                                text = "Apply to all (${pages.size})",
                                color = ReviewEmerald,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(10.dp))

                when (activeTab) {
                    ReviewControlTab.FILTERS -> {
                        LazyRow(
                            contentPadding = PaddingValues(horizontal = 16.dp),
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            items(ScanFilter.entries, key = { it.id }) { filter ->
                                val isSelected = currentPage.adjustments.filter == filter
                                val thumb = filterThumbnails[filter]
                                FilterPreviewCard(
                                    filter = filter,
                                    thumbnail = thumb,
                                    isSelected = isSelected,
                                    enabled = !isProcessing,
                                    onClick = {
                                        onUpdatePageAdjustments(
                                            safeIndex,
                                            currentPage.adjustments.copy(filter = filter)
                                        )
                                    }
                                )
                            }
                        }
                    }

                    ReviewControlTab.ADJUST -> {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 18.dp),
                            verticalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = "Brightness",
                                    color = Color(0xFFCBD5E1),
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Medium
                                )
                                Text(
                                    text = String.format(Locale.US, "%+.2f", brightnessSlider),
                                    color = Color.White,
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.SemiBold
                                )
                            }
                            Slider(
                                value = brightnessSlider,
                                onValueChange = { brightnessSlider = it },
                                valueRange = -0.5f..0.5f,
                                colors = SliderDefaults.colors(
                                    thumbColor = ReviewOrange,
                                    activeTrackColor = ReviewOrange,
                                    inactiveTrackColor = Color(0xFF334155)
                                ),
                                modifier = Modifier.height(32.dp)
                            )

                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = "Contrast",
                                    color = Color(0xFFCBD5E1),
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Medium
                                )
                                Text(
                                    text = String.format(Locale.US, "%.2fx", contrastSlider),
                                    color = Color.White,
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.SemiBold
                                )
                            }
                            Slider(
                                value = contrastSlider,
                                onValueChange = { contrastSlider = it },
                                valueRange = 0.5f..2.0f,
                                colors = SliderDefaults.colors(
                                    thumbColor = ReviewIndigo,
                                    activeTrackColor = ReviewIndigo,
                                    inactiveTrackColor = Color(0xFF334155)
                                ),
                                modifier = Modifier.height(32.dp)
                            )

                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.End
                            ) {
                                TextButton(
                                    onClick = {
                                        brightnessSlider = 0f
                                        contrastSlider = 1f
                                        onUpdatePageAdjustments(
                                            safeIndex,
                                            currentPage.adjustments.copy(
                                                brightness = 0f,
                                                contrast = 1f
                                            )
                                        )
                                    },
                                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 2.dp)
                                ) {
                                    Icon(
                                        imageVector = Icons.Rounded.Refresh,
                                        contentDescription = null,
                                        tint = Color(0xFF94A3B8),
                                        modifier = Modifier.size(15.dp)
                                    )
                                    Spacer(modifier = Modifier.width(4.dp))
                                    Text("Reset Adjustments", color = Color(0xFF94A3B8), fontSize = 12.sp)
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    // Rename Document Dialog
    if (showRenameDialog) {
        var draftTitle by remember(documentTitle) { mutableStateOf(documentTitle) }
        AlertDialog(
            onDismissRequest = { showRenameDialog = false },
            containerColor = ReviewSurface,
            titleContentColor = Color.White,
            textContentColor = Color(0xFFCBD5E1),
            title = { Text("Document Title", fontWeight = FontWeight.SemiBold) },
            text = {
                OutlinedTextField(
                    value = draftTitle,
                    onValueChange = { draftTitle = it },
                    singleLine = true,
                    label = { Text("PDF Name") },
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedTextColor = Color.White,
                        unfocusedTextColor = Color.White,
                        focusedBorderColor = ReviewOrange,
                        unfocusedBorderColor = Color(0xFF475569),
                        focusedLabelColor = ReviewOrange,
                        unfocusedLabelColor = Color(0xFF94A3B8),
                        cursorColor = ReviewOrange
                    ),
                    modifier = Modifier.fillMaxWidth()
                )
            },
            confirmButton = {
                Button(
                    onClick = {
                        val trimmed = draftTitle.trim()
                        if (trimmed.isNotEmpty()) {
                            onUpdateTitle(trimmed)
                        }
                        showRenameDialog = false
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = ReviewOrange)
                ) {
                    Text("Save Name")
                }
            },
            dismissButton = {
                TextButton(onClick = { showRenameDialog = false }) {
                    Text("Cancel", color = Color(0xFF94A3B8))
                }
            }
        )
    }

    // Delete Page Confirmation Dialog
    val deleteTarget = pendingDeleteIndex
    if (deleteTarget != null && deleteTarget in pages.indices) {
        AlertDialog(
            onDismissRequest = { pendingDeleteIndex = null },
            containerColor = ReviewSurface,
            titleContentColor = Color.White,
            textContentColor = Color(0xFFCBD5E1),
            title = { Text("Delete Page ${deleteTarget + 1}?", fontWeight = FontWeight.SemiBold) },
            text = { Text("This removes the page from the current scan session.") },
            confirmButton = {
                Button(
                    onClick = {
                        val idx = deleteTarget
                        pendingDeleteIndex = null
                        onDeletePage(idx)
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFEF4444))
                ) {
                    Text("Delete")
                }
            },
            dismissButton = {
                TextButton(onClick = { pendingDeleteIndex = null }) {
                    Text("Cancel", color = Color(0xFF94A3B8))
                }
            }
        )
    }

    // Post-Save Actions Bottom Sheet
    if (lastSavedDocument != null) {
        val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
        ModalBottomSheet(
            onDismissRequest = onDismissSavedSheet,
            sheetState = sheetState,
            containerColor = ReviewSurface,
            contentColor = Color.White
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .navigationBarsPadding()
                    .padding(horizontal = 20.dp, vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(44.dp)
                            .clip(CircleShape)
                            .background(ReviewEmerald.copy(alpha = 0.16f)),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.CheckCircle,
                            contentDescription = null,
                            tint = ReviewEmerald,
                            modifier = Modifier.size(26.dp)
                        )
                    }
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "PDF Saved to Library",
                            color = Color.White,
                            fontSize = 17.sp,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = "${lastSavedDocument.title} • ${lastSavedDocument.pageCount} ${if (lastSavedDocument.pageCount == 1) "page" else "pages"} • ${formatBytes(lastSavedDocument.fileSizeBytes)}",
                            color = Color(0xFF94A3B8),
                            fontSize = 13.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                }

                // Primary CTA: Open directly in PDF Studio WebView tools
                Button(
                    onClick = { onOpenInPdfStudio(lastSavedDocument) },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = ReviewOrange,
                        contentColor = Color.White
                    ),
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(50.dp)
                ) {
                    Icon(
                        imageVector = Icons.Rounded.PictureAsPdf,
                        contentDescription = null,
                        modifier = Modifier.size(20.dp)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = "Open in PDF Studio",
                        fontWeight = FontWeight.SemiBold,
                        fontSize = 15.sp
                    )
                }

                // Secondary Export Actions
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    OutlinedButton(
                        onClick = { onSharePdf(lastSavedDocument) },
                        border = BorderStroke(1.dp, Color(0xFF334155)),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier
                            .weight(1f)
                            .height(46.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Share,
                            contentDescription = null,
                            tint = Color.White,
                            modifier = Modifier.size(17.dp)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Share PDF", color = Color.White, fontSize = 13.sp)
                    }

                    OutlinedButton(
                        onClick = { onExportPdfToDownloads(lastSavedDocument) },
                        border = BorderStroke(1.dp, Color(0xFF334155)),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier
                            .weight(1f)
                            .height(46.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Download,
                            contentDescription = null,
                            tint = ReviewEmerald,
                            modifier = Modifier.size(17.dp)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Downloads", color = Color.White, fontSize = 13.sp)
                    }
                }

                OutlinedButton(
                    onClick = { onExportPageToGallery(currentPage) },
                    border = BorderStroke(1.dp, Color(0xFF334155)),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(44.dp)
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Image,
                        contentDescription = null,
                        tint = Color(0xFF93C5FD),
                        modifier = Modifier.size(17.dp)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Save Current Page to Gallery", color = Color.White, fontSize = 13.sp)
                }

                TextButton(
                    onClick = onDoneAfterSave,
                    modifier = Modifier.align(Alignment.CenterHorizontally)
                ) {
                    Text("Done", color = Color(0xFF94A3B8), fontSize = 14.sp, fontWeight = FontWeight.Medium)
                }
            }
        }
    }
}

@Composable
private fun ScannedPagePreviewCard(
    page: ScannedPage,
    modifier: Modifier = Modifier
) {
    var bitmap by remember(page.id) { mutableStateOf<Bitmap?>(null) }

    LaunchedEffect(page.id, page.processedImagePath, page.adjustments, page.quad) {
        val loaded = withContext(Dispatchers.IO) {
            runCatching {
                val file = File(page.processedImagePath)
                if (file.exists()) {
                    PerspectiveTransformer.loadBitmapWithExif(file, maxDimension = 1800)
                } else {
                    null
                }
            }.getOrNull()
        }
        val prev = bitmap
        bitmap = loaded
        if (prev != null && prev !== loaded && !prev.isRecycled) {
            prev.recycle()
        }
    }

    DisposableEffect(page.id) {
        onDispose {
            val bmp = bitmap
            if (bmp != null && !bmp.isRecycled) {
                bmp.recycle()
            }
        }
    }

    Surface(
        color = Color(0xFF0B1120),
        shape = RoundedCornerShape(16.dp),
        border = BorderStroke(1.dp, Color(0xFF1E293B)),
        modifier = modifier
    ) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(8.dp),
            contentAlignment = Alignment.Center
        ) {
            val bmp = bitmap
            if (bmp != null && !bmp.isRecycled) {
                Image(
                    bitmap = bmp.asImageBitmap(),
                    contentDescription = "Scanned page preview",
                    contentScale = ContentScale.Fit,
                    modifier = Modifier
                        .fillMaxSize()
                        .clip(RoundedCornerShape(10.dp))
                )
            } else {
                CircularProgressIndicator(
                    color = ReviewOrange,
                    strokeWidth = 2.5.dp,
                    modifier = Modifier.size(28.dp)
                )
            }
        }
    }
}

@Composable
private fun PageStripThumbnail(
    page: ScannedPage,
    pageNumber: Int,
    isSelected: Boolean,
    onClick: () -> Unit
) {
    var thumb by remember(page.id) { mutableStateOf<Bitmap?>(null) }

    LaunchedEffect(page.id, page.processedImagePath, page.adjustments, page.quad) {
        val loaded = withContext(Dispatchers.IO) {
            runCatching {
                val file = File(page.processedImagePath)
                if (file.exists()) {
                    PerspectiveTransformer.loadBitmapWithExif(file, maxDimension = 160)
                } else {
                    null
                }
            }.getOrNull()
        }
        val prev = thumb
        thumb = loaded
        if (prev != null && prev !== loaded && !prev.isRecycled) {
            prev.recycle()
        }
    }

    DisposableEffect(page.id) {
        onDispose {
            val bmp = thumb
            if (bmp != null && !bmp.isRecycled) {
                bmp.recycle()
            }
        }
    }

    Box(
        modifier = Modifier
            .size(width = 48.dp, height = 62.dp)
            .clip(RoundedCornerShape(10.dp))
            .background(ReviewCard)
            .border(
                width = if (isSelected) 2.dp else 1.dp,
                color = if (isSelected) ReviewOrange else Color(0xFF334155),
                shape = RoundedCornerShape(10.dp)
            )
            .clickable(onClick = onClick)
    ) {
        val bmp = thumb
        if (bmp != null && !bmp.isRecycled) {
            Image(
                bitmap = bmp.asImageBitmap(),
                contentDescription = "Page $pageNumber",
                contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxSize()
            )
        }
        Box(
            modifier = Modifier
                .align(Alignment.BottomEnd)
                .padding(3.dp)
                .clip(RoundedCornerShape(4.dp))
                .background(if (isSelected) ReviewOrange else Color(0xCC0F172A))
                .padding(horizontal = 4.dp, vertical = 1.dp)
        ) {
            Text(
                text = pageNumber.toString(),
                color = Color.White,
                fontSize = 9.sp,
                fontWeight = FontWeight.Bold
            )
        }
    }
}

@Composable
private fun FilterPreviewCard(
    filter: ScanFilter,
    thumbnail: Bitmap?,
    isSelected: Boolean,
    enabled: Boolean,
    onClick: () -> Unit
) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .width(74.dp)
            .clip(RoundedCornerShape(12.dp))
            .clickable(enabled = enabled, onClick = onClick)
            .padding(vertical = 2.dp)
    ) {
        Box(
            modifier = Modifier
                .size(width = 66.dp, height = 74.dp)
                .clip(RoundedCornerShape(10.dp))
                .background(ReviewCard)
                .border(
                    width = if (isSelected) 2.5.dp else 1.dp,
                    color = if (isSelected) ReviewOrange else Color(0xFF334155),
                    shape = RoundedCornerShape(10.dp)
                ),
            contentAlignment = Alignment.Center
        ) {
            if (thumbnail != null && !thumbnail.isRecycled) {
                Image(
                    bitmap = thumbnail.asImageBitmap(),
                    contentDescription = filter.displayName,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize()
                )
            } else {
                CircularProgressIndicator(
                    modifier = Modifier.size(16.dp),
                    strokeWidth = 2.dp,
                    color = Color(0xFF64748B)
                )
            }
        }
        Spacer(modifier = Modifier.height(5.dp))
        Text(
            text = filter.displayName,
            color = if (isSelected) ReviewOrange else Color(0xFFCBD5E1),
            fontSize = 11.sp,
            fontWeight = if (isSelected) FontWeight.SemiBold else FontWeight.Normal,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}

@Composable
private fun ControlTabChip(
    icon: ImageVector,
    label: String,
    selected: Boolean,
    onClick: () -> Unit
) {
    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(999.dp),
        color = if (selected) ReviewCard else Color.Transparent,
        border = BorderStroke(
            width = 1.dp,
            color = if (selected) ReviewOrange.copy(alpha = 0.7f) else Color(0xFF1E293B)
        )
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = if (selected) ReviewOrange else Color(0xFF94A3B8),
                modifier = Modifier.size(15.dp)
            )
            Text(
                text = label,
                color = if (selected) Color.White else Color(0xFF94A3B8),
                fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold
            )
        }
    }
}

@Composable
private fun QuickActionPill(
    icon: ImageVector,
    label: String,
    tint: Color = Color(0xFFE2E8F0),
    enabled: Boolean = true,
    onClick: () -> Unit
) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .clip(RoundedCornerShape(10.dp))
            .clickable(enabled = enabled, onClick = onClick)
            .padding(horizontal = 10.dp, vertical = 5.dp)
    ) {
        Icon(
            imageVector = icon,
            contentDescription = label,
            tint = if (enabled) tint else Color(0xFF475569),
            modifier = Modifier.size(19.dp)
        )
        Spacer(modifier = Modifier.height(2.dp))
        Text(
            text = label,
            color = if (enabled) Color(0xFFCBD5E1) else Color(0xFF475569),
            fontSize = 10.sp,
            fontWeight = FontWeight.Medium
        )
    }
}

private fun formatBytes(bytes: Long): String {
    if (bytes < 1024L) return "$bytes B"
    val kb = bytes / 1024.0
    if (kb < 1024.0) return String.format(Locale.US, "%.0f KB", kb)
    val mb = kb / 1024.0
    return String.format(Locale.US, "%.2f MB", mb)
}
