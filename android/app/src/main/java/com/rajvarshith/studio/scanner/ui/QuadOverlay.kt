package com.rajvarshith.studio.scanner.ui

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.rajvarshith.studio.scanner.engine.DocumentQuad
import com.rajvarshith.studio.scanner.engine.NormalizedPoint
import kotlin.math.hypot

private val ScanBlue = Color(0xFF3B82F6)
private val ScanEmerald = Color(0xFF10B981)

/**
 * Maps a normalized coordinate (0f..1f) from an upright analysis frame of size
 * [sourceWidth] x [sourceHeight] into a [PreviewView] canvas using FILL_CENTER scaling.
 */
internal fun mapNormalizedToFillCenter(
    point: NormalizedPoint,
    canvasWidth: Float,
    canvasHeight: Float,
    sourceWidth: Int,
    sourceHeight: Int
): Offset {
    if (sourceWidth <= 0 || sourceHeight <= 0 || canvasWidth <= 0f || canvasHeight <= 0f) {
        return Offset(point.x * canvasWidth, point.y * canvasHeight)
    }
    val sourceAspect = sourceWidth.toFloat() / sourceHeight.toFloat()
    val canvasAspect = canvasWidth / canvasHeight

    val drawnWidth: Float
    val drawnHeight: Float
    if (sourceAspect > canvasAspect) {
        // Source is wider than canvas: height fits, width is center-cropped
        drawnHeight = canvasHeight
        drawnWidth = canvasHeight * sourceAspect
    } else {
        // Source is taller than canvas: width fits, height is center-cropped
        drawnWidth = canvasWidth
        drawnHeight = canvasWidth / sourceAspect
    }

    val offsetX = (canvasWidth - drawnWidth) * 0.5f
    val offsetY = (canvasHeight - drawnHeight) * 0.5f
    return Offset(
        x = offsetX + point.x * drawnWidth,
        y = offsetY + point.y * drawnHeight
    )
}

/**
 * Apple Notes–style live document boundary overlay drawn on top of the CameraX PreviewView.
 * Smoothly transitions from Indigo/Blue to Emerald as [stabilityProgress] approaches 1f,
 * draws a translucent fill, glowing border, corner brackets, and a floating guidance pill.
 */
@Composable
fun QuadOverlay(
    quad: DocumentQuad?,
    stabilityProgress: Float,
    guidance: String,
    isAutoCaptureEnabled: Boolean,
    sourceWidth: Int,
    sourceHeight: Int,
    modifier: Modifier = Modifier
) {
    val clampedProgress = stabilityProgress.coerceIn(0f, 1f)
    val animatedProgress by animateFloatAsState(
        targetValue = clampedProgress,
        animationSpec = tween(durationMillis = 120),
        label = "quadStabilityProgress"
    )

    val targetAccent = if (isAutoCaptureEnabled && animatedProgress > 0.2f) {
        lerpColor(ScanBlue, ScanEmerald, ((animatedProgress - 0.2f) / 0.8f).coerceIn(0f, 1f))
    } else {
        ScanBlue
    }
    val accentColor by animateColorAsState(
        targetValue = targetAccent,
        animationSpec = tween(durationMillis = 160),
        label = "quadAccentColor"
    )

    // Smooth individual corner positions if a quad is present
    val ordered = quad?.ordered()
    val hasQuad = ordered != null

    val tlX by animateFloatAsState(
        targetValue = ordered?.topLeft?.x ?: 0.1f,
        animationSpec = spring(stiffness = Spring.StiffnessMediumLow),
        label = "tlX"
    )
    val tlY by animateFloatAsState(
        targetValue = ordered?.topLeft?.y ?: 0.1f,
        animationSpec = spring(stiffness = Spring.StiffnessMediumLow),
        label = "tlY"
    )
    val trX by animateFloatAsState(
        targetValue = ordered?.topRight?.x ?: 0.9f,
        animationSpec = spring(stiffness = Spring.StiffnessMediumLow),
        label = "trX"
    )
    val trY by animateFloatAsState(
        targetValue = ordered?.topRight?.y ?: 0.1f,
        animationSpec = spring(stiffness = Spring.StiffnessMediumLow),
        label = "trY"
    )
    val brX by animateFloatAsState(
        targetValue = ordered?.bottomRight?.x ?: 0.9f,
        animationSpec = spring(stiffness = Spring.StiffnessMediumLow),
        label = "brX"
    )
    val brY by animateFloatAsState(
        targetValue = ordered?.bottomRight?.y ?: 0.9f,
        animationSpec = spring(stiffness = Spring.StiffnessMediumLow),
        label = "brY"
    )
    val blX by animateFloatAsState(
        targetValue = ordered?.bottomLeft?.x ?: 0.1f,
        animationSpec = spring(stiffness = Spring.StiffnessMediumLow),
        label = "blX"
    )
    val blY by animateFloatAsState(
        targetValue = ordered?.bottomLeft?.y ?: 0.9f,
        animationSpec = spring(stiffness = Spring.StiffnessMediumLow),
        label = "blY"
    )

    val quadAlpha by animateFloatAsState(
        targetValue = if (hasQuad) 1f else 0f,
        animationSpec = tween(durationMillis = 180),
        label = "quadAlpha"
    )

    Box(modifier = modifier.fillMaxSize()) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            if (quadAlpha <= 0.01f) return@Canvas

            val pts = listOf(
                mapNormalizedToFillCenter(NormalizedPoint(tlX, tlY), size.width, size.height, sourceWidth, sourceHeight),
                mapNormalizedToFillCenter(NormalizedPoint(trX, trY), size.width, size.height, sourceWidth, sourceHeight),
                mapNormalizedToFillCenter(NormalizedPoint(brX, brY), size.width, size.height, sourceWidth, sourceHeight),
                mapNormalizedToFillCenter(NormalizedPoint(blX, blY), size.width, size.height, sourceWidth, sourceHeight)
            )

            val path = Path().apply {
                moveTo(pts[0].x, pts[0].y)
                lineTo(pts[1].x, pts[1].y)
                lineTo(pts[2].x, pts[2].y)
                lineTo(pts[3].x, pts[3].y)
                close()
            }

            // Translucent fill (22% alpha scaled by fade)
            drawPath(
                path = path,
                color = accentColor.copy(alpha = 0.22f * quadAlpha)
            )

            // Outer soft glow stroke
            drawPath(
                path = path,
                color = accentColor.copy(alpha = 0.35f * quadAlpha),
                style = Stroke(
                    width = 9.dp.toPx(),
                    cap = StrokeCap.Round,
                    join = StrokeJoin.Round
                )
            )

            // Crisp 3dp primary border
            drawPath(
                path = path,
                color = accentColor.copy(alpha = 0.95f * quadAlpha),
                style = Stroke(
                    width = 3.dp.toPx(),
                    cap = StrokeCap.Round,
                    join = StrokeJoin.Round
                )
            )

            // Subtle white inner specular highlight
            drawPath(
                path = path,
                color = Color.White.copy(alpha = 0.55f * quadAlpha),
                style = Stroke(
                    width = 1.dp.toPx(),
                    cap = StrokeCap.Round,
                    join = StrokeJoin.Round
                )
            )

            // Animated corner L-brackets along each adjacent edge
            val bracketLengthPx = 22.dp.toPx()
            val bracketStrokePx = 4.5.dp.toPx()
            for (i in 0 until 4) {
                val curr = pts[i]
                val prev = pts[(i + 3) % 4]
                val next = pts[(i + 1) % 4]

                val prevEnd = stepAlongEdge(curr, prev, bracketLengthPx)
                val nextEnd = stepAlongEdge(curr, next, bracketLengthPx)

                val bracketPath = Path().apply {
                    moveTo(prevEnd.x, prevEnd.y)
                    lineTo(curr.x, curr.y)
                    lineTo(nextEnd.x, nextEnd.y)
                }
                drawPath(
                    path = bracketPath,
                    color = Color.White.copy(alpha = 0.95f * quadAlpha),
                    style = Stroke(
                        width = bracketStrokePx,
                        cap = StrokeCap.Round,
                        join = StrokeJoin.Round
                    )
                )
            }
        }

        // Floating Apple-like guidance pill positioned near top-center below top controls
        AnimatedVisibility(
            visible = guidance.isNotBlank(),
            enter = fadeIn(tween(150)),
            exit = fadeOut(tween(150)),
            modifier = Modifier
                .align(Alignment.TopCenter)
                .padding(top = 84.dp, start = 24.dp, end = 24.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier
                    .background(
                        color = Color(0xCC0F172A),
                        shape = RoundedCornerShape(999.dp)
                    )
                    .padding(horizontal = 16.dp, vertical = 9.dp)
            ) {
                if (isAutoCaptureEnabled && animatedProgress > 0.04f) {
                    CircularProgressIndicator(
                        progress = { animatedProgress },
                        modifier = Modifier.size(18.dp),
                        strokeWidth = 2.5.dp,
                        color = accentColor,
                        trackColor = Color.White.copy(alpha = 0.2f)
                    )
                }
                Text(
                    text = guidance,
                    color = Color.White,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.SemiBold
                )
            }
        }
    }
}

private fun stepAlongEdge(from: Offset, toward: Offset, maxLength: Float): Offset {
    val dx = toward.x - from.x
    val dy = toward.y - from.y
    val dist = hypot(dx, dy)
    if (dist < 1f) return from
    val length = minOf(maxLength, dist * 0.35f)
    val t = length / dist
    return Offset(from.x + dx * t, from.y + dy * t)
}

private fun lerpColor(start: Color, stop: Color, fraction: Float): Color {
    val t = fraction.coerceIn(0f, 1f)
    return Color(
        red = start.red + (stop.red - start.red) * t,
        green = start.green + (stop.green - start.green) * t,
        blue = start.blue + (stop.blue - start.blue) * t,
        alpha = start.alpha + (stop.alpha - start.alpha) * t
    )
}
