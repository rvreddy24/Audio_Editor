package com.rajvarshith.studio.scanner.engine

import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.hypot

/**
 * Normalized 2D coordinate in upright image space (`0f..1f` along width and height).
 */
data class NormalizedPoint(
    val x: Float,
    val y: Float
) {
    fun clamped(): NormalizedPoint = NormalizedPoint(
        x = x.coerceIn(0f, 1f),
        y = y.coerceIn(0f, 1f)
    )

    fun distanceTo(other: NormalizedPoint): Float =
        hypot((x - other.x).toDouble(), (y - other.y).toDouble()).toFloat()
}

/**
 * Four-corner document boundary in normalized `[0f..1f]` image coordinates.
 */
data class DocumentQuad(
    val topLeft: NormalizedPoint,
    val topRight: NormalizedPoint,
    val bottomRight: NormalizedPoint,
    val bottomLeft: NormalizedPoint,
    val confidence: Float = 1f
) {
    fun asList(): List<NormalizedPoint> = listOf(topLeft, topRight, bottomRight, bottomLeft)

    /**
     * Returns a copy whose points are clamped to `[0f..1f]` and ordered consistently
     * as Top-Left, Top-Right, Bottom-Right, Bottom-Left in clockwise image order
     * (where +X is right and +Y is down).
     */
    fun ordered(): DocumentQuad {
        val pts = asList().map { it.clamped() }
        val cx = pts.sumOf { it.x.toDouble() } / 4.0
        val cy = pts.sumOf { it.y.toDouble() } / 4.0

        // Sort clockwise around centroid in screen coordinates (+Y downward):
        // atan2 ascending goes: TL (-3pi/4) -> TR (-pi/4) -> BR (+pi/4) -> BL (+3pi/4).
        val cyclic = pts.sortedBy { p ->
            atan2(p.y.toDouble() - cy, p.x.toDouble() - cx)
        }

        // Rotate cyclic list so index 0 is Top-Left (minimum x + y, tie-break by y then x).
        var tlIndex = 0
        var bestScore = Float.MAX_VALUE
        for (i in cyclic.indices) {
            val p = cyclic[i]
            val sum = p.x + p.y
            val currentBest = cyclic[tlIndex]
            if (sum < bestScore - 1e-5f ||
                (abs(sum - bestScore) <= 1e-5f &&
                    (p.y < currentBest.y - 1e-5f ||
                        (abs(p.y - currentBest.y) <= 1e-5f && p.x < currentBest.x)))
            ) {
                bestScore = sum
                tlIndex = i
            }
        }

        return DocumentQuad(
            topLeft = cyclic[tlIndex],
            topRight = cyclic[(tlIndex + 1) % 4],
            bottomRight = cyclic[(tlIndex + 2) % 4],
            bottomLeft = cyclic[(tlIndex + 3) % 4],
            confidence = confidence.coerceIn(0f, 1f)
        )
    }

    /**
     * Computes polygon area in normalized `[0f..1f]` square units using the shoelace formula.
     */
    fun area(): Float {
        val pts = asList()
        var sum = 0.0
        for (i in pts.indices) {
            val a = pts[i]
            val b = pts[(i + 1) % pts.size]
            sum += (a.x.toDouble() * b.y.toDouble()) - (b.x.toDouble() * a.y.toDouble())
        }
        return (abs(sum) * 0.5).toFloat()
    }

    companion object {
        fun fullFrame(): DocumentQuad = DocumentQuad(
            topLeft = NormalizedPoint(0.05f, 0.05f),
            topRight = NormalizedPoint(0.95f, 0.05f),
            bottomRight = NormalizedPoint(0.95f, 0.95f),
            bottomLeft = NormalizedPoint(0.05f, 0.95f),
            confidence = 1f
        )
    }
}

enum class ScanFilter(val id: String, val displayName: String) {
    ORIGINAL("original", "Original"),
    MAGIC_COLOR("magic_color", "Magic Color"),
    CRISP_BW("crisp_bw", "Crisp B&W"),
    GRAYSCALE("grayscale", "Grayscale"),
    SHADOW_CLEAN("shadow_clean", "Shadow Clean"),
    WARM_PAPER("warm_paper", "Warm Paper");

    companion object {
        fun fromId(id: String?): ScanFilter =
            entries.firstOrNull { it.id == id } ?: MAGIC_COLOR
    }
}

data class FilterAdjustments(
    val filter: ScanFilter = ScanFilter.MAGIC_COLOR,
    val brightness: Float = 0f,
    val contrast: Float = 1f,
    val rotationDegrees: Int = 0
)

data class ScannedPage(
    val id: String,
    val originalImagePath: String,
    val processedImagePath: String,
    val quad: DocumentQuad = DocumentQuad.fullFrame(),
    val adjustments: FilterAdjustments = FilterAdjustments()
)

data class SavedDocument(
    val id: String,
    val title: String,
    val pdfPath: String,
    val thumbnailPath: String,
    val pageCount: Int,
    val createdAtMillis: Long,
    val fileSizeBytes: Long,
    val pages: List<ScannedPage> = emptyList()
)
