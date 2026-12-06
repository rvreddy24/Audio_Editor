package com.rajvarshith.studio.scanner.engine

import android.graphics.Bitmap
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.acos
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sqrt

/**
 * Pure-Kotlin real-time document boundary and 4-corner quadrilateral detector.
 *
 * Uses a dual-path computer vision pipeline designed to run in <35ms per camera frame:
 * 1. Fast area-averaged downscaling to ~160px on the shorter edge + separable 3x3 Gaussian blur.
 * 2. Sobel gradient magnitude + orientation computation.
 * 3. Path A: Otsu bright-paper-on-dark-surface (and dark-on-light) foreground segmentation
 *    with connected-component boundary extraction.
 * 4. Path B: Adaptive percentile Sobel edge map + morphological dilation + connected components
 *    for low-contrast or similarly-colored backgrounds.
 * 5. Andrew's monotone chain convex hull -> 4-corner quadrilateral approximation (Visvalingam-Whyatt
 *    min-area reduction + Douglas-Peucker) -> geometry & gradient-aligned edge-support scoring.
 */
object DocumentEdgeDetector {

    private const val TARGET_SHORT_EDGE = 160
    private const val MAX_LONG_EDGE = 260
    private const val MIN_CONTRAST_RANGE = 18
    private const val MIN_QUAD_AREA_RATIO = 0.10f
    private const val MAX_QUAD_AREA_RATIO = 0.92f
    private const val MIN_INTERIOR_ANGLE_DEG = 45.0
    private const val MAX_INTERIOR_ANGLE_DEG = 135.0
    private const val MAX_ASPECT_RATIO = 4.5f
    private const val MAX_OPPOSITE_EDGE_RATIO = 2.6f
    private const val MIN_ACCEPT_CONFIDENCE = 0.34f

    private data class Pt(val x: Float, val y: Float)

    private data class ScoredQuad(
        val corners: List<Pt>,
        val confidence: Float
    )

    /**
     * Detects a document quadrilateral from an upright [Bitmap].
     */
    fun detectFromBitmap(bitmap: Bitmap): DocumentQuad? {
        val srcW = bitmap.width
        val srcH = bitmap.height
        if (srcW < 16 || srcH < 16) return null

        val (dstW, dstH) = computeWorkingSize(srcW, srcH)
        val scaled = if (dstW == srcW && dstH == srcH) {
            bitmap
        } else {
            Bitmap.createScaledBitmap(bitmap, dstW, dstH, true)
        }

        return try {
            val pixels = IntArray(dstW * dstH)
            scaled.getPixels(pixels, 0, dstW, 0, 0, dstW, dstH)
            val gray = IntArray(dstW * dstH)
            for (i in pixels.indices) {
                val p = pixels[i]
                val r = (p ushr 16) and 0xFF
                val g = (p ushr 8) and 0xFF
                val b = p and 0xFF
                gray[i] = (77 * r + 150 * g + 29 * b) ushr 8
            }
            detectFromDownscaledGrayscale(gray, dstW, dstH)
        } finally {
            if (scaled !== bitmap) {
                scaled.recycle()
            }
        }
    }

    /**
     * Detects a document quadrilateral directly from a CameraX YUV_420_888 Y (luma) plane
     * without allocating full-resolution intermediate arrays, returning normalized coordinates
     * rotated into upright display orientation according to [rotationDegrees] (`0`, `90`, `180`, `270`).
     */
    fun detectFromLumaPlane(
        luma: ByteArray,
        width: Int,
        height: Int,
        rowStride: Int,
        rotationDegrees: Int
    ): DocumentQuad? {
        if (width < 16 || height < 16 || rowStride < width) return null
        val requiredBytes = (height - 1) * rowStride + width
        if (luma.size < requiredBytes) return null

        val (dstW, dstH) = computeWorkingSize(width, height)
        val gray = downsampleLumaPlane(luma, width, height, rowStride, dstW, dstH)
        val rawQuad = detectFromDownscaledGrayscale(gray, dstW, dstH) ?: return null
        return rotateNormalizedQuad(rawQuad, rotationDegrees)
    }

    /**
     * Pure-JVM testable document corner detector operating on a grayscale luminance buffer (`0..255`).
     * Returns normalized [DocumentQuad] in upright `[0f..1f]` coordinates, or `null` if no clear
     * document boundary is detected.
     */
    fun detectFromGrayscale(gray: IntArray, width: Int, height: Int): DocumentQuad? {
        if (width < 16 || height < 16 || gray.size < width * height) return null
        val (dstW, dstH) = computeWorkingSize(width, height)
        val working = if (dstW == width && dstH == height) {
            gray
        } else {
            downsampleGrayIntArray(gray, width, height, dstW, dstH)
        }
        return detectFromDownscaledGrayscale(working, dstW, dstH)
    }

    private fun computeWorkingSize(width: Int, height: Int): Pair<Int, Int> {
        val shortEdge = min(width, height)
        val longEdge = max(width, height)
        var scale = 1.0
        if (shortEdge > TARGET_SHORT_EDGE) {
            scale = TARGET_SHORT_EDGE.toDouble() / shortEdge.toDouble()
        }
        if (longEdge * scale > MAX_LONG_EDGE) {
            scale = MAX_LONG_EDGE.toDouble() / longEdge.toDouble()
        }
        val dstW = (width * scale).roundToInt().coerceAtLeast(16)
        val dstH = (height * scale).roundToInt().coerceAtLeast(16)
        return dstW to dstH
    }

    private fun downsampleLumaPlane(
        luma: ByteArray,
        srcW: Int,
        srcH: Int,
        rowStride: Int,
        dstW: Int,
        dstH: Int
    ): IntArray {
        val out = IntArray(dstW * dstH)
        val scaleX = srcW.toFloat() / dstW.toFloat()
        val scaleY = srcH.toFloat() / dstH.toFloat()

        for (dy in 0 until dstH) {
            val y0 = (dy * scaleY).toInt().coerceIn(0, srcH - 1)
            val y1 = max(y0 + 1, ((dy + 1) * scaleY).toInt().coerceAtMost(srcH))
            val yStep = max(1, (y1 - y0) / 2)
            val rowOut = dy * dstW
            for (dx in 0 until dstW) {
                val x0 = (dx * scaleX).toInt().coerceIn(0, srcW - 1)
                val x1 = max(x0 + 1, ((dx + 1) * scaleX).toInt().coerceAtMost(srcW))
                val xStep = max(1, (x1 - x0) / 2)

                var sum = 0
                var count = 0
                var sy = y0
                while (sy < y1) {
                    val base = sy * rowStride
                    var sx = x0
                    while (sx < x1) {
                        sum += luma[base + sx].toInt() and 0xFF
                        count++
                        sx += xStep
                    }
                    sy += yStep
                }
                out[rowOut + dx] = if (count > 0) sum / count else 0
            }
        }
        return out
    }

    private fun downsampleGrayIntArray(
        gray: IntArray,
        srcW: Int,
        srcH: Int,
        dstW: Int,
        dstH: Int
    ): IntArray {
        val out = IntArray(dstW * dstH)
        val scaleX = srcW.toFloat() / dstW.toFloat()
        val scaleY = srcH.toFloat() / dstH.toFloat()

        for (dy in 0 until dstH) {
            val y0 = (dy * scaleY).toInt().coerceIn(0, srcH - 1)
            val y1 = max(y0 + 1, ((dy + 1) * scaleY).toInt().coerceAtMost(srcH))
            val rowOut = dy * dstW
            for (dx in 0 until dstW) {
                val x0 = (dx * scaleX).toInt().coerceIn(0, srcW - 1)
                val x1 = max(x0 + 1, ((dx + 1) * scaleX).toInt().coerceAtMost(srcW))

                var sum = 0
                var count = 0
                for (sy in y0 until y1) {
                    val base = sy * srcW
                    for (sx in x0 until x1) {
                        sum += gray[base + sx].coerceIn(0, 255)
                        count++
                    }
                }
                out[rowOut + dx] = if (count > 0) sum / count else 0
            }
        }
        return out
    }

    private fun detectFromDownscaledGrayscale(gray: IntArray, w: Int, h: Int): DocumentQuad? {
        val size = w * h
        var minVal = 255
        var maxVal = 0
        for (i in 0 until size) {
            val v = gray[i].coerceIn(0, 255)
            if (v < minVal) minVal = v
            if (v > maxVal) maxVal = v
        }
        if (maxVal - minVal < MIN_CONTRAST_RANGE) return null

        val blurred = gaussianBlur3x3(gray, w, h)
        val gx = IntArray(size)
        val gy = IntArray(size)
        val grad = IntArray(size)
        computeSobel(blurred, w, h, gx, gy, grad)

        val edgeThreshold85 = computePercentileThreshold(grad, 0.85f).coerceAtLeast(36)
        val edgeThreshold75 = computePercentileThreshold(grad, 0.75f).coerceAtLeast(28)

        var best: ScoredQuad? = null
        fun consider(candidatePoints: List<Pt>, fillRatioHint: Float? = null, brightPaperBonus: Float = 0f) {
            if (candidatePoints.size < 4) return
            val hull = convexHull(candidatePoints)
            if (hull.size < 4) return

            val quadCandidates = ArrayList<List<Pt>>(2)
            reduceHullVisvalingam(hull)?.let { quadCandidates.add(it) }
            approximateHullDouglasPeucker(hull)?.let { quadCandidates.add(it) }

            for (rawCorners in quadCandidates) {
                val ordered = orderPixelQuad(rawCorners) ?: continue
                val scored = scoreQuad(
                    corners = ordered,
                    w = w,
                    h = h,
                    blurred = blurred,
                    gx = gx,
                    gy = gy,
                    grad = grad,
                    strongEdgeThreshold = edgeThreshold75,
                    fillRatioHint = fillRatioHint,
                    brightPaperBonus = brightPaperBonus
                ) ?: continue
                if (best == null || scored.confidence > best!!.confidence) {
                    best = scored
                }
            }
        }

        // Path 1: Bright paper on darker background (and dark card on lighter background) via Otsu.
        val otsu = computeOtsuThreshold(blurred)
        if (otsu.separation >= 20f) {
            // Bright foreground mask
            val brightMask = BooleanArray(size) { blurred[it] >= otsu.threshold }
            extractMaskCandidates(brightMask, w, h, maxComponents = 3).forEach { comp ->
                consider(comp.boundary, comp.pixelArea.toFloat(), brightPaperBonus = 0.06f)
            }

            // Also try slightly elevated threshold for bright paper with soft drop shadows
            val highThresh = (otsu.threshold + 12).coerceAtMost(245)
            if (highThresh > otsu.threshold) {
                val brightTight = BooleanArray(size) { blurred[it] >= highThresh }
                extractMaskCandidates(brightTight, w, h, maxComponents = 2).forEach { comp ->
                    consider(comp.boundary, comp.pixelArea.toFloat(), brightPaperBonus = 0.05f)
                }
            }

            // Dark foreground mask (e.g., dark document/ID card on white desk)
            val darkMask = BooleanArray(size) { blurred[it] < otsu.threshold }
            extractMaskCandidates(darkMask, w, h, maxComponents = 2).forEach { comp ->
                consider(comp.boundary, comp.pixelArea.toFloat(), brightPaperBonus = 0.02f)
            }
        }

        // Path 2: Sobel edge contour + morphological dilation + connected components.
        for (thresh in intArrayOf(edgeThreshold85, edgeThreshold75)) {
            val edgeMask = BooleanArray(size) { grad[it] >= thresh }
            val dilated = dilate3x3(edgeMask, w, h)
            val closed = erode3x3(dilate3x3(dilated, w, h), w, h)
            extractEdgeComponentCandidates(closed, w, h, maxComponents = 4).forEach { pts ->
                consider(pts, fillRatioHint = null, brightPaperBonus = 0f)
            }
        }

        val winner = best ?: return null
        if (winner.confidence < MIN_ACCEPT_CONFIDENCE) return null

        val invW = 1f / w.toFloat()
        val invH = 1f / h.toFloat()
        val normPts = winner.corners.map { pt ->
            NormalizedPoint(
                x = ((pt.x + 0.5f) * invW).coerceIn(0f, 1f),
                y = ((pt.y + 0.5f) * invH).coerceIn(0f, 1f)
            )
        }

        return DocumentQuad(
            topLeft = normPts[0],
            topRight = normPts[1],
            bottomRight = normPts[2],
            bottomLeft = normPts[3],
            confidence = winner.confidence.coerceIn(0f, 1f)
        ).ordered()
    }

    private fun gaussianBlur3x3(src: IntArray, w: Int, h: Int): IntArray {
        val temp = IntArray(w * h)
        val out = IntArray(w * h)

        // Horizontal [1, 2, 1] / 4
        for (y in 0 until h) {
            val row = y * w
            temp[row] = (src[row] * 3 + src[row + 1]) ushr 2
            for (x in 1 until w - 1) {
                temp[row + x] = (src[row + x - 1] + (src[row + x] shl 1) + src[row + x + 1]) ushr 2
            }
            temp[row + w - 1] = (src[row + w - 2] + src[row + w - 1] * 3) ushr 2
        }

        // Vertical [1, 2, 1] / 4
        for (x in 0 until w) {
            out[x] = (temp[x] * 3 + temp[w + x]) ushr 2
            for (y in 1 until h - 1) {
                val idx = y * w + x
                out[idx] = (temp[idx - w] + (temp[idx] shl 1) + temp[idx + w]) ushr 2
            }
            val last = (h - 1) * w + x
            out[last] = (temp[last - w] + temp[last] * 3) ushr 2
        }
        return out
    }

    private fun computeSobel(
        gray: IntArray,
        w: Int,
        h: Int,
        gxOut: IntArray,
        gyOut: IntArray,
        magOut: IntArray
    ) {
        for (y in 1 until h - 1) {
            val rowAbove = (y - 1) * w
            val row = y * w
            val rowBelow = (y + 1) * w
            for (x in 1 until w - 1) {
                val tl = gray[rowAbove + x - 1]
                val t = gray[rowAbove + x]
                val tr = gray[rowAbove + x + 1]
                val l = gray[row + x - 1]
                val r = gray[row + x + 1]
                val bl = gray[rowBelow + x - 1]
                val b = gray[rowBelow + x]
                val br = gray[rowBelow + x + 1]

                val gx = -tl + tr - (l shl 1) + (r shl 1) - bl + br
                val gy = -tl - (t shl 1) - tr + bl + (b shl 1) + br

                val idx = row + x
                gxOut[idx] = gx
                gyOut[idx] = gy
                magOut[idx] = sqrt((gx * gx + gy * gy).toDouble()).toInt()
            }
        }
    }

    private fun computePercentileThreshold(values: IntArray, percentile: Float): Int {
        val maxBucket = 1024
        val hist = IntArray(maxBucket + 1)
        var nonZero = 0
        for (v in values) {
            if (v > 0) nonZero++
            val b = v.coerceIn(0, maxBucket)
            hist[b]++
        }
        if (nonZero < 16) return maxBucket
        val target = (values.size * percentile).toInt()
        var acc = 0
        for (i in 0..maxBucket) {
            acc += hist[i]
            if (acc >= target) return i
        }
        return maxBucket
    }

    private data class OtsuResult(val threshold: Int, val separation: Float)

    private fun computeOtsuThreshold(gray: IntArray): OtsuResult {
        val hist = IntArray(256)
        for (v in gray) {
            hist[v.coerceIn(0, 255)]++
        }
        val total = gray.size.toDouble()
        var sumAll = 0.0
        for (i in 0 until 256) sumAll += i * hist[i]

        var sumB = 0.0
        var wB = 0.0
        var bestVar = -1.0
        var bestThresh = 128
        var bestSep = 0.0

        for (t in 0 until 255) {
            wB += hist[t]
            if (wB <= 0.0) continue
            val wF = total - wB
            if (wF <= 0.0) break
            sumB += t * hist[t]
            val mB = sumB / wB
            val mF = (sumAll - sumB) / wF
            val diff = mF - mB
            val betweenVar = wB * wF * diff * diff
            if (betweenVar > bestVar) {
                bestVar = betweenVar
                bestThresh = t + 1
                bestSep = abs(diff)
            }
        }
        return OtsuResult(bestThresh, bestSep.toFloat())
    }

    private fun dilate3x3(mask: BooleanArray, w: Int, h: Int): BooleanArray {
        val out = BooleanArray(w * h)
        for (y in 1 until h - 1) {
            val row = y * w
            for (x in 1 until w - 1) {
                var hit = false
                for (dy in -1..1) {
                    val r = (y + dy) * w
                    if (mask[r + x - 1] || mask[r + x] || mask[r + x + 1]) {
                        hit = true
                        break
                    }
                }
                out[row + x] = hit
            }
        }
        return out
    }

    private fun erode3x3(mask: BooleanArray, w: Int, h: Int): BooleanArray {
        val out = BooleanArray(w * h)
        for (y in 1 until h - 1) {
            val row = y * w
            for (x in 1 until w - 1) {
                var all = true
                for (dy in -1..1) {
                    val r = (y + dy) * w
                    if (!(mask[r + x - 1] && mask[r + x] && mask[r + x + 1])) {
                        all = false
                        break
                    }
                }
                out[row + x] = all
            }
        }
        return out
    }

    private data class MaskComponent(val boundary: List<Pt>, val pixelArea: Int)

    private fun extractMaskCandidates(
        mask: BooleanArray,
        w: Int,
        h: Int,
        maxComponents: Int
    ): List<MaskComponent> {
        val size = w * h
        val visited = BooleanArray(size)
        val queue = IntArray(size)
        val minArea = (size * 0.08f).toInt()
        val maxArea = (size * 0.93f).toInt()

        val components = ArrayList<MaskComponent>()
        for (start in 0 until size) {
            if (!mask[start] || visited[start]) continue
            var head = 0
            var tail = 0
            queue[tail++] = start
            visited[start] = true

            val boundary = ArrayList<Pt>(256)
            var count = 0

            while (head < tail) {
                val cur = queue[head++]
                count++
                val cx = cur % w
                val cy = cur / w
                var isBoundary = cx == 0 || cy == 0 || cx == w - 1 || cy == h - 1

                // 4-connected neighbors
                if (cx > 0) {
                    val n = cur - 1
                    if (mask[n]) {
                        if (!visited[n]) {
                            visited[n] = true
                            queue[tail++] = n
                        }
                    } else {
                        isBoundary = true
                    }
                }
                if (cx < w - 1) {
                    val n = cur + 1
                    if (mask[n]) {
                        if (!visited[n]) {
                            visited[n] = true
                            queue[tail++] = n
                        }
                    } else {
                        isBoundary = true
                    }
                }
                if (cy > 0) {
                    val n = cur - w
                    if (mask[n]) {
                        if (!visited[n]) {
                            visited[n] = true
                            queue[tail++] = n
                        }
                    } else {
                        isBoundary = true
                    }
                }
                if (cy < h - 1) {
                    val n = cur + w
                    if (mask[n]) {
                        if (!visited[n]) {
                            visited[n] = true
                            queue[tail++] = n
                        }
                    } else {
                        isBoundary = true
                    }
                }

                if (isBoundary) {
                    boundary.add(Pt(cx.toFloat(), cy.toFloat()))
                }
            }

            if (count in minArea..maxArea && boundary.size >= 12) {
                components.add(MaskComponent(boundary, count))
            }
        }

        return components
            .sortedByDescending { it.pixelArea }
            .take(maxComponents)
    }

    private fun extractEdgeComponentCandidates(
        edgeMask: BooleanArray,
        w: Int,
        h: Int,
        maxComponents: Int
    ): List<List<Pt>> {
        val size = w * h
        val visited = BooleanArray(size)
        val queue = IntArray(size)
        val minBBoxArea = (size * 0.08f)

        data class EdgeComp(val points: List<Pt>, val bboxArea: Float)

        val comps = ArrayList<EdgeComp>()
        for (start in 0 until size) {
            if (!edgeMask[start] || visited[start]) continue
            var head = 0
            var tail = 0
            queue[tail++] = start
            visited[start] = true

            var minX = w
            var maxX = 0
            var minY = h
            var maxY = 0
            val pts = ArrayList<Pt>(256)

            while (head < tail) {
                val cur = queue[head++]
                val cx = cur % w
                val cy = cur / w
                if (cx < minX) minX = cx
                if (cx > maxX) maxX = cx
                if (cy < minY) minY = cy
                if (cy > maxY) maxY = cy
                pts.add(Pt(cx.toFloat(), cy.toFloat()))

                // 8-connected neighbors so diagonal edges remain linked
                val yMin = max(0, cy - 1)
                val yMax = min(h - 1, cy + 1)
                val xMin = max(0, cx - 1)
                val xMax = min(w - 1, cx + 1)
                for (ny in yMin..yMax) {
                    val row = ny * w
                    for (nx in xMin..xMax) {
                        val n = row + nx
                        if (edgeMask[n] && !visited[n]) {
                            visited[n] = true
                            queue[tail++] = n
                        }
                    }
                }
            }

            val bboxArea = (maxX - minX + 1).toFloat() * (maxY - minY + 1).toFloat()
            if (bboxArea >= minBBoxArea && pts.size >= 24) {
                comps.add(EdgeComp(pts, bboxArea))
            }
        }

        return comps
            .sortedByDescending { it.bboxArea }
            .take(maxComponents)
            .map { it.points }
    }

    /**
     * Andrew's monotone chain convex hull in O(N log N).
     */
    private fun convexHull(points: List<Pt>): List<Pt> {
        if (points.size <= 3) return points
        val sorted = points.sortedWith(compareBy<Pt> { it.x }.thenBy { it.y })
        val lower = ArrayList<Pt>(sorted.size)
        for (p in sorted) {
            while (lower.size >= 2 && cross(lower[lower.size - 2], lower[lower.size - 1], p) <= 0.0) {
                lower.removeAt(lower.size - 1)
            }
            lower.add(p)
        }
        val upper = ArrayList<Pt>(sorted.size)
        for (i in sorted.indices.reversed()) {
            val p = sorted[i]
            while (upper.size >= 2 && cross(upper[upper.size - 2], upper[upper.size - 1], p) <= 0.0) {
                upper.removeAt(upper.size - 1)
            }
            upper.add(p)
        }
        if (lower.isNotEmpty()) lower.removeAt(lower.size - 1)
        if (upper.isNotEmpty()) upper.removeAt(upper.size - 1)
        lower.addAll(upper)
        return lower
    }

    private fun cross(o: Pt, a: Pt, b: Pt): Double =
        (a.x - o.x).toDouble() * (b.y - o.y).toDouble() -
            (a.y - o.y).toDouble() * (b.x - o.x).toDouble()

    /**
     * Reduces a convex polygon hull to exactly 4 vertices by repeatedly removing the vertex
     * forming the smallest triangle area with its two immediate neighbors (Visvalingam-Whyatt).
     * Staircase/collinear points along tilted edges collapse first, preserving true sharp corners.
     */
    private fun reduceHullVisvalingam(hull: List<Pt>): List<Pt>? {
        if (hull.size < 4) return null
        if (hull.size == 4) return hull

        val poly = ArrayList(hull)
        while (poly.size > 4) {
            var minArea = Double.MAX_VALUE
            var removeIdx = 0
            val n = poly.size
            for (i in 0 until n) {
                val prev = poly[(i - 1 + n) % n]
                val curr = poly[i]
                val next = poly[(i + 1) % n]
                val triArea = abs(cross(prev, curr, next)) * 0.5
                if (triArea < minArea) {
                    minArea = triArea
                    removeIdx = i
                }
            }
            poly.removeAt(removeIdx)
        }
        return poly
    }

    /**
     * Searches Douglas-Peucker epsilon values over the closed hull perimeter to find a 4-vertex
     * polygon approximation, complementing Visvalingam-Whyatt.
     */
    private fun approximateHullDouglasPeucker(hull: List<Pt>): List<Pt>? {
        if (hull.size < 4) return null
        if (hull.size == 4) return hull

        var perimeter = 0.0
        for (i in hull.indices) {
            val a = hull[i]
            val b = hull[(i + 1) % hull.size]
            perimeter += hypot((b.x - a.x).toDouble(), (b.y - a.y).toDouble())
        }
        if (perimeter < 16.0) return null

        // Split closed hull at the two farthest vertices for clean closed-loop Douglas-Peucker
        var farA = 0
        var farB = hull.size / 2
        var maxDistSq = -1.0
        for (i in hull.indices) {
            val a = hull[i]
            for (j in i + 1 until hull.size) {
                val b = hull[j]
                val dx = (b.x - a.x).toDouble()
                val dy = (b.y - a.y).toDouble()
                val d2 = dx * dx + dy * dy
                if (d2 > maxDistSq) {
                    maxDistSq = d2
                    farA = i
                    farB = j
                }
            }
        }

        val chain1 = ArrayList<Pt>()
        var idx = farA
        while (true) {
            chain1.add(hull[idx])
            if (idx == farB) break
            idx = (idx + 1) % hull.size
        }
        val chain2 = ArrayList<Pt>()
        idx = farB
        while (true) {
            chain2.add(hull[idx])
            if (idx == farA) break
            idx = (idx + 1) % hull.size
        }

        val factors = doubleArrayOf(0.015, 0.025, 0.035, 0.05, 0.07, 0.09, 0.12)
        for (f in factors) {
            val eps = perimeter * f
            val s1 = douglasPeucker(chain1, eps)
            val s2 = douglasPeucker(chain2, eps)
            val merged = ArrayList<Pt>(s1.size + s2.size)
            merged.addAll(s1.dropLast(1))
            merged.addAll(s2.dropLast(1))
            if (merged.size == 4) return merged
        }
        return null
    }

    private fun douglasPeucker(pts: List<Pt>, epsilon: Double): List<Pt> {
        if (pts.size <= 2) return pts
        val start = pts.first()
        val end = pts.last()
        var maxDist = -1.0
        var splitIndex = 0
        for (i in 1 until pts.size - 1) {
            val d = pointToSegmentDistance(pts[i], start, end)
            if (d > maxDist) {
                maxDist = d
                splitIndex = i
            }
        }
        return if (maxDist > epsilon) {
            val left = douglasPeucker(pts.subList(0, splitIndex + 1), epsilon)
            val right = douglasPeucker(pts.subList(splitIndex, pts.size), epsilon)
            ArrayList<Pt>(left.size + right.size - 1).apply {
                addAll(left.dropLast(1))
                addAll(right)
            }
        } else {
            listOf(start, end)
        }
    }

    private fun pointToSegmentDistance(p: Pt, a: Pt, b: Pt): Double {
        val dx = (b.x - a.x).toDouble()
        val dy = (b.y - a.y).toDouble()
        val lenSq = dx * dx + dy * dy
        if (lenSq < 1e-9) {
            return hypot((p.x - a.x).toDouble(), (p.y - a.y).toDouble())
        }
        val t = (((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq).coerceIn(0.0, 1.0)
        val projX = a.x + t * dx
        val projY = a.y + t * dy
        return hypot(p.x - projX, p.y - projY)
    }

    private fun orderPixelQuad(pts: List<Pt>): List<Pt>? {
        if (pts.size != 4) return null
        val cx = pts.sumOf { it.x.toDouble() } / 4.0
        val cy = pts.sumOf { it.y.toDouble() } / 4.0
        val cyclic = pts.sortedBy { kotlin.math.atan2(it.y.toDouble() - cy, it.x.toDouble() - cx) }

        var tlIdx = 0
        var bestSum = Float.MAX_VALUE
        for (i in 0 until 4) {
            val s = cyclic[i].x + cyclic[i].y
            if (s < bestSum) {
                bestSum = s
                tlIdx = i
            }
        }
        return listOf(
            cyclic[tlIdx],
            cyclic[(tlIdx + 1) % 4],
            cyclic[(tlIdx + 2) % 4],
            cyclic[(tlIdx + 3) % 4]
        )
    }

    private fun scoreQuad(
        corners: List<Pt>,
        w: Int,
        h: Int,
        blurred: IntArray,
        gx: IntArray,
        gy: IntArray,
        grad: IntArray,
        strongEdgeThreshold: Int,
        fillRatioHint: Float?,
        brightPaperBonus: Float
    ): ScoredQuad? {
        // 1. Strict convexity check (all consecutive cross products must share sign)
        var sign = 0
        for (i in 0 until 4) {
            val a = corners[i]
            val b = corners[(i + 1) % 4]
            val c = corners[(i + 2) % 4]
            val cr = cross(a, b, c)
            if (abs(cr) < 1e-3) return null
            val s = if (cr > 0) 1 else -1
            if (sign == 0) sign = s else if (sign != s) return null
        }

        // 2. Area ratio check
        val quadArea = polygonArea(corners)
        val frameArea = (w * h).toFloat()
        val areaRatio = quadArea / frameArea
        if (areaRatio < MIN_QUAD_AREA_RATIO || areaRatio > MAX_QUAD_AREA_RATIO) return null

        // 3. Edge lengths, aspect ratio, opposite-side ratio
        val topLen = dist(corners[0], corners[1])
        val rightLen = dist(corners[1], corners[2])
        val bottomLen = dist(corners[2], corners[3])
        val leftLen = dist(corners[3], corners[0])
        val minEdge = min(min(topLen, bottomLen), min(leftLen, rightLen))
        if (minEdge < min(w, h) * 0.14f) return null

        val avgW = (topLen + bottomLen) * 0.5f
        val avgH = (leftLen + rightLen) * 0.5f
        val aspect = max(avgW, avgH) / max(1f, min(avgW, avgH))
        if (aspect > MAX_ASPECT_RATIO) return null

        val oppRatioW = max(topLen, bottomLen) / max(1f, min(topLen, bottomLen))
        val oppRatioH = max(leftLen, rightLen) / max(1f, min(leftLen, rightLen))
        if (oppRatioW > MAX_OPPOSITE_EDGE_RATIO || oppRatioH > MAX_OPPOSITE_EDGE_RATIO) return null

        // 4. Interior angles (must be in 45°..135°)
        var angleDeviationSum = 0.0
        for (i in 0 until 4) {
            val prev = corners[(i + 3) % 4]
            val curr = corners[i]
            val next = corners[(i + 1) % 4]
            val angleDeg = interiorAngleDeg(prev, curr, next)
            if (angleDeg < MIN_INTERIOR_ANGLE_DEG || angleDeg > MAX_INTERIOR_ANGLE_DEG) return null
            angleDeviationSum += abs(angleDeg - 90.0)
        }
        val angleScore = (1.0 - (angleDeviationSum / 180.0)).coerceIn(0.0, 1.0).toFloat()

        // 5. Gradient-aligned edge support & interior/exterior perimeter contrast
        val center = Pt(
            x = (corners[0].x + corners[1].x + corners[2].x + corners[3].x) * 0.25f,
            y = (corners[0].y + corners[1].y + corners[2].y + corners[3].y) * 0.25f
        )

        val samplesPerEdge = 20
        var totalEdgeHits = 0f
        var minSideSupport = 1f
        var contrastAccum = 0f
        var contrastCount = 0

        for (e in 0 until 4) {
            val a = corners[e]
            val b = corners[(e + 1) % 4]
            val ex = b.x - a.x
            val ey = b.y - a.y
            val len = hypot(ex.toDouble(), ey.toDouble()).toFloat().coerceAtLeast(1f)
            // Unit normal pointing roughly inward toward centroid
            var nx = -ey / len
            var ny = ex / len
            val midX = (a.x + b.x) * 0.5f
            val midY = (a.y + b.y) * 0.5f
            if ((center.x - midX) * nx + (center.y - midY) * ny < 0f) {
                nx = -nx
                ny = -ny
            }

            var sideHits = 0f
            for (s in 0 until samplesPerEdge) {
                val t = 0.08f + 0.84f * (s.toFloat() / (samplesPerEdge - 1).toFloat())
                val px = a.x + ex * t
                val py = a.y + ey * t

                var bestAlignedMag = 0f
                for (offset in -2..2) {
                    val sx = (px + nx * offset).roundToInt().coerceIn(1, w - 2)
                    val sy = (py + ny * offset).roundToInt().coerceIn(1, h - 2)
                    val idx = sy * w + sx
                    val m = grad[idx].toFloat()
                    if (m > bestAlignedMag) {
                        val align = abs(gx[idx] * nx + gy[idx] * ny) / m.coerceAtLeast(1f)
                        if (align >= 0.55f) {
                            bestAlignedMag = m * align
                        }
                    }
                }
                if (bestAlignedMag >= strongEdgeThreshold * 0.72f) {
                    sideHits += 1f
                }

                // Sample luminance 3px inside vs 3px outside the edge
                val inX = (px + nx * 3f).roundToInt().coerceIn(0, w - 1)
                val inY = (py + ny * 3f).roundToInt().coerceIn(0, h - 1)
                val outX = (px - nx * 3f).roundToInt().coerceIn(0, w - 1)
                val outY = (py - ny * 3f).roundToInt().coerceIn(0, h - 1)
                val diff = abs(blurred[inY * w + inX] - blurred[outY * w + outX])
                contrastAccum += (diff / 90f).coerceIn(0f, 1f)
                contrastCount++
            }

            val sideRatio = sideHits / samplesPerEdge.toFloat()
            if (sideRatio < minSideSupport) minSideSupport = sideRatio
            totalEdgeHits += sideRatio
        }

        val meanEdgeSupport = totalEdgeHits * 0.25f
        val meanContrast = if (contrastCount > 0) contrastAccum / contrastCount else 0f

        // Require all 4 sides to have meaningful boundary evidence
        if (minSideSupport < 0.25f && meanContrast < 0.28f) return null
        if (meanEdgeSupport < 0.35f) return null

        // Fill consistency bonus when candidate originated from a solid foreground mask
        val fillBonus = if (fillRatioHint != null && quadArea > 1f) {
            val ratio = fillRatioHint / quadArea
            if (ratio in 0.72f..1.12f) 0.08f else -0.08f
        } else {
            0f
        }

        val areaScore = when {
            areaRatio in 0.16f..0.84f -> 1f
            areaRatio < 0.16f -> (areaRatio - 0.10f) / 0.06f
            else -> (0.92f - areaRatio) / 0.08f
        }.coerceIn(0f, 1f)

        val confidence = (
            meanEdgeSupport * 0.50f +
                minSideSupport * 0.14f +
                meanContrast * 0.20f +
                angleScore * 0.10f +
                areaScore * 0.06f +
                fillBonus +
                brightPaperBonus
            ).coerceIn(0f, 1f)

        return ScoredQuad(corners, confidence)
    }

    private fun polygonArea(pts: List<Pt>): Float {
        var sum = 0.0
        for (i in pts.indices) {
            val a = pts[i]
            val b = pts[(i + 1) % pts.size]
            sum += a.x.toDouble() * b.y.toDouble() - b.x.toDouble() * a.y.toDouble()
        }
        return (abs(sum) * 0.5).toFloat()
    }

    private fun dist(a: Pt, b: Pt): Float =
        hypot((b.x - a.x).toDouble(), (b.y - a.y).toDouble()).toFloat()

    private fun interiorAngleDeg(prev: Pt, curr: Pt, next: Pt): Double {
        val v1x = (prev.x - curr.x).toDouble()
        val v1y = (prev.y - curr.y).toDouble()
        val v2x = (next.x - curr.x).toDouble()
        val v2y = (next.y - curr.y).toDouble()
        val len1 = hypot(v1x, v1y)
        val len2 = hypot(v2x, v2y)
        if (len1 < 1e-6 || len2 < 1e-6) return 0.0
        val cosTheta = ((v1x * v2x + v1y * v2y) / (len1 * len2)).coerceIn(-1.0, 1.0)
        return acos(cosTheta) * (180.0 / PI)
    }

    private fun rotateNormalizedQuad(quad: DocumentQuad, rotationDegrees: Int): DocumentQuad {
        val rot = ((rotationDegrees % 360) + 360) % 360
        if (rot == 0) return quad.ordered()

        fun rotatePt(p: NormalizedPoint): NormalizedPoint = when (rot) {
            90 -> NormalizedPoint(1f - p.y, p.x)
            180 -> NormalizedPoint(1f - p.x, 1f - p.y)
            270 -> NormalizedPoint(p.y, 1f - p.x)
            else -> p
        }.clamped()

        return DocumentQuad(
            topLeft = rotatePt(quad.topLeft),
            topRight = rotatePt(quad.topRight),
            bottomRight = rotatePt(quad.bottomRight),
            bottomLeft = rotatePt(quad.bottomLeft),
            confidence = quad.confidence
        ).ordered()
    }
}
