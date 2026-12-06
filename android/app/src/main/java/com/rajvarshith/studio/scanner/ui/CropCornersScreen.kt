package com.rajvarshith.studio.scanner.ui

import android.graphics.Bitmap
import android.graphics.Matrix
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.RotateRight
import androidx.compose.material.icons.rounded.AutoFixHigh
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.CropFree
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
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
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathFillType
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.rajvarshith.studio.scanner.engine.DocumentEdgeDetector
import com.rajvarshith.studio.scanner.engine.DocumentQuad
import com.rajvarshith.studio.scanner.engine.NormalizedPoint
import com.rajvarshith.studio.scanner.engine.PerspectiveTransformer
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import kotlin.math.hypot
import kotlin.math.roundToInt

private val CropAccentBlue = Color(0xFF3B82F6)
private val CropAccentOrange = Color(0xFFF97316)

/**
 * Interactive 4-corner perspective crop screen with live circular magnifier loupe,
 * Reset Full, Auto Detect, Rotate 90°, and Confirm Crop actions.
 */
@Composable
fun CropCornersScreen(
    originalImagePath: String,
    initialQuad: DocumentQuad,
    initialRotationDegrees: Int,
    isProcessing: Boolean,
    onCancel: () -> Unit,
    onConfirm: (quad: DocumentQuad, rotationDegrees: Int) -> Unit,
    modifier: Modifier = Modifier
) {
    val scope = rememberCoroutineScope()

    var sourceBitmap by remember(originalImagePath) { mutableStateOf<Bitmap?>(null) }
    var loadError by remember(originalImagePath) { mutableStateOf<String?>(null) }
    var rotationDegrees by remember(originalImagePath, initialRotationDegrees) {
        mutableIntStateOf(((initialRotationDegrees % 360) + 360) % 360)
    }

    // Corners stored in UNROTATED source normalized coordinates: [TL, TR, BR, BL]
    var corners by remember(originalImagePath, initialQuad) {
        val ordered = initialQuad.ordered()
        mutableStateOf(
            listOf(
                ordered.topLeft,
                ordered.topRight,
                ordered.bottomRight,
                ordered.bottomLeft
            )
        )
    }

    var activeHandleIndex by remember { mutableStateOf<Int?>(null) }
    var isDetecting by remember { mutableStateOf(false) }
    var canvasSize by remember { mutableStateOf(IntSize.Zero) }

    // Load upright EXIF bitmap off the main thread
    LaunchedEffect(originalImagePath) {
        loadError = null
        val loaded = withContext(Dispatchers.IO) {
            runCatching {
                PerspectiveTransformer.loadBitmapWithExif(
                    file = File(originalImagePath),
                    maxDimension = 1800
                )
            }.getOrNull()
        }
        if (loaded != null) {
            sourceBitmap = loaded
        } else {
            loadError = "Unable to load captured image."
        }
    }

    // Recycle source bitmap on exit / file change
    DisposableEffect(sourceBitmap) {
        val bmp = sourceBitmap
        onDispose {
            if (bmp != null && !bmp.isRecycled) {
                bmp.recycle()
            }
        }
    }

    // Produce rotated display bitmap only when needed
    var displayBitmap by remember { mutableStateOf<Bitmap?>(null) }
    var displayImageBitmap by remember { mutableStateOf<ImageBitmap?>(null) }
    var ownsDisplayBitmap by remember { mutableStateOf(false) }

    LaunchedEffect(sourceBitmap, rotationDegrees) {
        val src = sourceBitmap ?: return@LaunchedEffect
        if (src.isRecycled) return@LaunchedEffect

        val (rotated, owned) = withContext(Dispatchers.Default) {
            if (rotationDegrees == 0) {
                src to false
            } else {
                val matrix = Matrix().apply { postRotate(rotationDegrees.toFloat()) }
                val out = Bitmap.createBitmap(src, 0, 0, src.width, src.height, matrix, true)
                out to (out !== src)
            }
        }
        val prev = displayBitmap
        val prevOwned = ownsDisplayBitmap
        displayBitmap = rotated
        displayImageBitmap = rotated.asImageBitmap()
        ownsDisplayBitmap = owned
        if (prevOwned && prev != null && prev !== rotated && !prev.isRecycled) {
            prev.recycle()
        }
    }

    DisposableEffect(Unit) {
        onDispose {
            val bmp = displayBitmap
            if (ownsDisplayBitmap && bmp != null && !bmp.isRecycled) {
                bmp.recycle()
            }
        }
    }

    Column(
        modifier = modifier
            .fillMaxSize()
            .background(Color(0xFF020617))
            .statusBarsPadding()
            .navigationBarsPadding()
    ) {
        // Top Bar
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            IconButton(
                onClick = onCancel,
                enabled = !isProcessing
            ) {
                Icon(
                    imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                    contentDescription = "Cancel crop",
                    tint = Color.White
                )
            }
            Text(
                text = "Adjust Corners",
                color = Color.White,
                fontSize = 17.sp,
                fontWeight = FontWeight.SemiBold
            )
            // Spacer balanced with back icon
            Spacer(modifier = Modifier.size(48.dp))
        }

        // Main Crop Preview Canvas
        Box(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 8.dp)
                .onSizeChanged { canvasSize = it },
            contentAlignment = Alignment.Center
        ) {
            val img = displayImageBitmap
            val bmp = displayBitmap
            if (loadError != null) {
                Text(
                    text = loadError ?: "Error loading image",
                    color = Color(0xFFFCA5A5),
                    fontSize = 14.sp
                )
            } else if (img == null || bmp == null || bmp.isRecycled) {
                CircularProgressIndicator(color = CropAccentOrange)
            } else {
                val imageRect = remember(canvasSize, img.width, img.height) {
                    computeFitCenterRect(
                        containerWidth = canvasSize.width.toFloat(),
                        containerHeight = canvasSize.height.toFloat(),
                        imageWidth = img.width.toFloat(),
                        imageHeight = img.height.toFloat()
                    )
                }

                val displayCorners = remember(corners, rotationDegrees) {
                    corners.map { rotateNormalizedForward(it, rotationDegrees) }
                }

                Canvas(
                    modifier = Modifier
                        .fillMaxSize()
                        .pointerInput(imageRect, rotationDegrees) {
                            detectDragGestures(
                                onDragStart = { downOffset ->
                                    if (imageRect.width <= 1f || imageRect.height <= 1f) return@detectDragGestures
                                    val touchRadius = 56.dp.toPx()
                                    val currentDisplayPts = corners.map {
                                        val dpPt = rotateNormalizedForward(it, rotationDegrees)
                                        Offset(
                                            x = imageRect.left + dpPt.x * imageRect.width,
                                            y = imageRect.top + dpPt.y * imageRect.height
                                        )
                                    }
                                    var bestIndex: Int? = null
                                    var bestDist = touchRadius
                                    currentDisplayPts.forEachIndexed { idx, pt ->
                                        val d = hypot(downOffset.x - pt.x, downOffset.y - pt.y)
                                        if (d < bestDist) {
                                            bestDist = d
                                            bestIndex = idx
                                        }
                                    }
                                    activeHandleIndex = bestIndex
                                },
                                onDragEnd = { activeHandleIndex = null },
                                onDragCancel = { activeHandleIndex = null },
                                onDrag = { change, dragAmount ->
                                    val idx = activeHandleIndex ?: return@detectDragGestures
                                    change.consume()
                                    if (imageRect.width <= 1f || imageRect.height <= 1f) return@detectDragGestures

                                    val currentDisp = rotateNormalizedForward(corners[idx], rotationDegrees)
                                    val newDispX = ((currentDisp.x * imageRect.width + dragAmount.x) / imageRect.width)
                                        .coerceIn(0f, 1f)
                                    val newDispY = ((currentDisp.y * imageRect.height + dragAmount.y) / imageRect.height)
                                        .coerceIn(0f, 1f)
                                    val updatedUnrotated = rotateNormalizedInverse(
                                        NormalizedPoint(newDispX, newDispY),
                                        rotationDegrees
                                    )

                                    val candidate = corners.toMutableList().apply {
                                        this[idx] = updatedUnrotated
                                    }
                                    // Keep polygon reasonably non-degenerate
                                    if (isQuadNonDegenerate(candidate)) {
                                        corners = candidate
                                    }
                                }
                            )
                        }
                ) {
                    if (imageRect.width <= 1f || imageRect.height <= 1f) return@Canvas

                    // Draw image fitted cleanly
                    drawImage(
                        image = img,
                        dstOffset = IntOffset(imageRect.left.roundToInt(), imageRect.top.roundToInt()),
                        dstSize = IntSize(imageRect.width.roundToInt(), imageRect.height.roundToInt())
                    )

                    val pts = displayCorners.map {
                        Offset(
                            x = imageRect.left + it.x * imageRect.width,
                            y = imageRect.top + it.y * imageRect.height
                        )
                    }

                    // Dim outside the quad using EvenOdd path
                    val scrimPath = Path().apply {
                        fillType = PathFillType.EvenOdd
                        addRect(imageRect)
                        moveTo(pts[0].x, pts[0].y)
                        lineTo(pts[1].x, pts[1].y)
                        lineTo(pts[2].x, pts[2].y)
                        lineTo(pts[3].x, pts[3].y)
                        close()
                    }
                    drawPath(
                        path = scrimPath,
                        color = Color.Black.copy(alpha = 0.55f)
                    )

                    val quadPath = Path().apply {
                        moveTo(pts[0].x, pts[0].y)
                        lineTo(pts[1].x, pts[1].y)
                        lineTo(pts[2].x, pts[2].y)
                        lineTo(pts[3].x, pts[3].y)
                        close()
                    }

                    val strokeColor = if (activeHandleIndex != null) CropAccentOrange else CropAccentBlue

                    // Soft glow + crisp polygon outline
                    drawPath(
                        path = quadPath,
                        color = strokeColor.copy(alpha = 0.35f),
                        style = Stroke(width = 7.dp.toPx(), join = StrokeJoin.Round, cap = StrokeCap.Round)
                    )
                    drawPath(
                        path = quadPath,
                        color = strokeColor,
                        style = Stroke(width = 2.5.dp.toPx(), join = StrokeJoin.Round, cap = StrokeCap.Round)
                    )

                    // Edge midpoint pill indicators
                    for (i in 0 until 4) {
                        val a = pts[i]
                        val b = pts[(i + 1) % 4]
                        val mid = Offset((a.x + b.x) * 0.5f, (a.y + b.y) * 0.5f)
                        drawCircle(
                            color = Color.White.copy(alpha = 0.85f),
                            radius = 4.dp.toPx(),
                            center = mid
                        )
                    }

                    // 4 Draggable corner handles
                    pts.forEachIndexed { idx, pt ->
                        val isActive = activeHandleIndex == idx
                        val outerRadius = if (isActive) 16.dp.toPx() else 13.dp.toPx()
                        val innerRadius = if (isActive) 7.dp.toPx() else 5.dp.toPx()
                        val ringColor = if (isActive) CropAccentOrange else CropAccentBlue

                        drawCircle(
                            color = ringColor.copy(alpha = 0.28f),
                            radius = outerRadius + 6.dp.toPx(),
                            center = pt
                        )
                        drawCircle(
                            color = Color.White,
                            radius = outerRadius,
                            center = pt
                        )
                        drawCircle(
                            color = ringColor,
                            radius = outerRadius,
                            center = pt,
                            style = Stroke(width = 3.dp.toPx())
                        )
                        drawCircle(
                            color = ringColor,
                            radius = innerRadius,
                            center = pt
                        )
                    }
                }

                // Circular Magnifier Loupe while dragging any corner handle
                val draggingIdx = activeHandleIndex
                if (draggingIdx != null && draggingIdx in displayCorners.indices) {
                    val activeNorm = displayCorners[draggingIdx]
                    val loupeAlignment = if (activeNorm.x < 0.5f) {
                        Alignment.TopEnd
                    } else {
                        Alignment.TopStart
                    }
                    CornerMagnifierLoupe(
                        image = img,
                        normalizedFocus = activeNorm,
                        modifier = Modifier
                            .align(loupeAlignment)
                            .padding(12.dp)
                    )
                }
            }
        }

        // Bottom Controls Dock
        Surface(
            color = Color(0xFF0F172A),
            shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 14.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceEvenly,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    TextButton(
                        onClick = {
                            corners = listOf(
                                NormalizedPoint(0.02f, 0.02f),
                                NormalizedPoint(0.98f, 0.02f),
                                NormalizedPoint(0.98f, 0.98f),
                                NormalizedPoint(0.02f, 0.98f)
                            )
                        },
                        enabled = !isProcessing && !isDetecting
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.CropFree,
                            contentDescription = null,
                            tint = Color(0xFFCBD5E1),
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Reset Full", color = Color(0xFFE2E8F0), fontSize = 13.sp)
                    }

                    TextButton(
                        onClick = {
                            val src = sourceBitmap ?: return@TextButton
                            if (src.isRecycled) return@TextButton
                            isDetecting = true
                            scope.launch {
                                val detected = withContext(Dispatchers.Default) {
                                    DocumentEdgeDetector.detectFromBitmap(src)
                                }
                                val ordered = (detected ?: DocumentQuad.fullFrame()).ordered()
                                corners = listOf(
                                    ordered.topLeft,
                                    ordered.topRight,
                                    ordered.bottomRight,
                                    ordered.bottomLeft
                                )
                                isDetecting = false
                            }
                        },
                        enabled = !isProcessing && !isDetecting && sourceBitmap != null
                    ) {
                        if (isDetecting) {
                            CircularProgressIndicator(
                                modifier = Modifier.size(16.dp),
                                strokeWidth = 2.dp,
                                color = CropAccentOrange
                            )
                        } else {
                            Icon(
                                imageVector = Icons.Rounded.AutoFixHigh,
                                contentDescription = null,
                                tint = CropAccentBlue,
                                modifier = Modifier.size(18.dp)
                            )
                        }
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Auto Detect", color = Color(0xFFE2E8F0), fontSize = 13.sp)
                    }

                    TextButton(
                        onClick = {
                            rotationDegrees = (rotationDegrees + 90) % 360
                        },
                        enabled = !isProcessing && !isDetecting
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Rounded.RotateRight,
                            contentDescription = null,
                            tint = Color(0xFFCBD5E1),
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Rotate 90°", color = Color(0xFFE2E8F0), fontSize = 13.sp)
                    }
                }

                Button(
                    onClick = {
                        val finalQuad = DocumentQuad(
                            topLeft = corners[0],
                            topRight = corners[1],
                            bottomRight = corners[2],
                            bottomLeft = corners[3],
                            confidence = 1f
                        ).ordered()
                        onConfirm(finalQuad, rotationDegrees)
                    },
                    enabled = !isProcessing && !isDetecting && sourceBitmap != null,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = CropAccentOrange,
                        contentColor = Color.White
                    ),
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(50.dp)
                ) {
                    if (isProcessing) {
                        CircularProgressIndicator(
                            modifier = Modifier.size(20.dp),
                            strokeWidth = 2.5.dp,
                            color = Color.White
                        )
                        Spacer(modifier = Modifier.width(10.dp))
                        Text("Applying Crop...", fontWeight = FontWeight.SemiBold, fontSize = 15.sp)
                    } else {
                        Icon(
                            imageVector = Icons.Rounded.Check,
                            contentDescription = null,
                            modifier = Modifier.size(20.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text("Confirm Crop", fontWeight = FontWeight.SemiBold, fontSize = 15.sp)
                    }
                }
            }
        }
    }
}

@Composable
private fun CornerMagnifierLoupe(
    image: ImageBitmap,
    normalizedFocus: NormalizedPoint,
    modifier: Modifier = Modifier
) {
    Box(
        modifier = modifier
            .size(116.dp)
            .shadow(12.dp, CircleShape)
            .clip(CircleShape)
            .background(Color(0xFF0F172A))
            .border(3.dp, Color.White, CircleShape)
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val imgW = image.width
            val imgH = image.height
            if (imgW <= 0 || imgH <= 0) return@Canvas

            val focusX = (normalizedFocus.x * imgW).roundToInt().coerceIn(0, imgW - 1)
            val focusY = (normalizedFocus.y * imgH).roundToInt().coerceIn(0, imgH - 1)

            // Crop a square window (~16% of shorter dimension) around the dragged pixel
            val cropSpan = (minOf(imgW, imgH) * 0.18f).roundToInt().coerceIn(40, minOf(imgW, imgH))
            val half = cropSpan / 2
            val srcLeft = (focusX - half).coerceIn(0, (imgW - cropSpan).coerceAtLeast(0))
            val srcTop = (focusY - half).coerceIn(0, (imgH - cropSpan).coerceAtLeast(0))
            val actualW = minOf(cropSpan, imgW - srcLeft).coerceAtLeast(1)
            val actualH = minOf(cropSpan, imgH - srcTop).coerceAtLeast(1)

            drawImage(
                image = image,
                srcOffset = IntOffset(srcLeft, srcTop),
                srcSize = IntSize(actualW, actualH),
                dstOffset = IntOffset.Zero,
                dstSize = IntSize(size.width.roundToInt(), size.height.roundToInt())
            )

            // Draw precision crosshair where the corner pixel lies inside the loupe
            val relX = ((focusX - srcLeft).toFloat() / actualW.toFloat()).coerceIn(0f, 1f) * size.width
            val relY = ((focusY - srcTop).toFloat() / actualH.toFloat()).coerceIn(0f, 1f) * size.height
            val crossHalf = 14.dp.toPx()

            drawLine(
                color = Color.Black.copy(alpha = 0.65f),
                start = Offset(relX - crossHalf, relY),
                end = Offset(relX + crossHalf, relY),
                strokeWidth = 3.5.dp.toPx(),
                cap = StrokeCap.Round
            )
            drawLine(
                color = Color.Black.copy(alpha = 0.65f),
                start = Offset(relX, relY - crossHalf),
                end = Offset(relX, relY + crossHalf),
                strokeWidth = 3.5.dp.toPx(),
                cap = StrokeCap.Round
            )
            drawLine(
                color = CropAccentOrange,
                start = Offset(relX - crossHalf, relY),
                end = Offset(relX + crossHalf, relY),
                strokeWidth = 1.8.dp.toPx(),
                cap = StrokeCap.Round
            )
            drawLine(
                color = CropAccentOrange,
                start = Offset(relX, relY - crossHalf),
                end = Offset(relX, relY + crossHalf),
                strokeWidth = 1.8.dp.toPx(),
                cap = StrokeCap.Round
            )
            drawCircle(
                color = Color.White,
                radius = 3.dp.toPx(),
                center = Offset(relX, relY)
            )
        }
    }
}

private fun computeFitCenterRect(
    containerWidth: Float,
    containerHeight: Float,
    imageWidth: Float,
    imageHeight: Float
): Rect {
    if (containerWidth <= 0f || containerHeight <= 0f || imageWidth <= 0f || imageHeight <= 0f) {
        return Rect.Zero
    }
    val scale = minOf(containerWidth / imageWidth, containerHeight / imageHeight)
    val w = imageWidth * scale
    val h = imageHeight * scale
    val left = (containerWidth - w) * 0.5f
    val top = (containerHeight - h) * 0.5f
    return Rect(left, top, left + w, top + h)
}

private fun rotateNormalizedForward(point: NormalizedPoint, degrees: Int): NormalizedPoint {
    return when (((degrees % 360) + 360) % 360) {
        90 -> NormalizedPoint(1f - point.y, point.x)
        180 -> NormalizedPoint(1f - point.x, 1f - point.y)
        270 -> NormalizedPoint(point.y, 1f - point.x)
        else -> point
    }
}

private fun rotateNormalizedInverse(point: NormalizedPoint, degrees: Int): NormalizedPoint {
    return when (((degrees % 360) + 360) % 360) {
        90 -> NormalizedPoint(point.y, 1f - point.x)
        180 -> NormalizedPoint(1f - point.x, 1f - point.y)
        270 -> NormalizedPoint(1f - point.y, point.x)
        else -> point
    }
}

private fun isQuadNonDegenerate(pts: List<NormalizedPoint>): Boolean {
    if (pts.size != 4) return false
    // Minimum distance between any two corners so handles can't collapse on top of each other
    for (i in 0 until 4) {
        for (j in i + 1 until 4) {
            if (hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y) < 0.04f) {
                return false
            }
        }
    }
    val quad = DocumentQuad(pts[0], pts[1], pts[2], pts[3])
    return quad.ordered().area() > 0.01f
}
