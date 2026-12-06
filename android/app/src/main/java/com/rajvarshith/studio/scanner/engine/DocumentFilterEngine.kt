package com.rajvarshith.studio.scanner.engine

import android.graphics.Bitmap
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sqrt

/**
 * High-speed document image enhancement engine supporting 6 studio scan filters
 * plus user brightness and contrast adjustments.
 *
 * Uses downscaled morphological illumination estimation (eliminating text halos and
 * uneven phone/hand shadows) and integral-image Sauvola/Bradley-Roth adaptive thresholding
 * for razor-sharp binary text.
 */
object DocumentFilterEngine {

    /**
     * Applies the selected [ScanFilter], brightness, and contrast in [adjustments]
     * to [source], returning a new `ARGB_8888` [Bitmap].
     */
    fun applyFilter(source: Bitmap, adjustments: FilterAdjustments): Bitmap {
        val w = source.width
        val h = source.height
        val pixels = IntArray(w * h)
        source.getPixels(pixels, 0, w, 0, 0, w, h)

        val filtered = applyFilterToPixels(pixels, w, h, adjustments)
        return Bitmap.createBitmap(filtered, w, h, Bitmap.Config.ARGB_8888)
    }

    /**
     * Renders live preview thumbnails for all 6 [ScanFilter] modes in enum order
     * from a single downscaled source copy for smooth filter-strip rendering.
     */
    fun renderPreviewThumbnails(source: Bitmap, thumbSize: Int = 180): Map<ScanFilter, Bitmap> {
        val cap = thumbSize.coerceAtLeast(32)
        val srcW = source.width
        val srcH = source.height
        val scale = min(1f, cap.toFloat() / max(srcW, srcH).toFloat())
        val dstW = (srcW * scale).roundToInt().coerceAtLeast(1)
        val dstH = (srcH * scale).roundToInt().coerceAtLeast(1)

        val thumbBase = if (dstW == srcW && dstH == srcH) {
            source
        } else {
            Bitmap.createScaledBitmap(source, dstW, dstH, true)
        }

        val basePixels = IntArray(dstW * dstH)
        thumbBase.getPixels(basePixels, 0, dstW, 0, 0, dstW, dstH)
        if (thumbBase !== source) {
            thumbBase.recycle()
        }

        val results = LinkedHashMap<ScanFilter, Bitmap>(ScanFilter.entries.size)
        for (filter in ScanFilter.entries) {
            val outPixels = applyFilterToPixels(
                pixels = basePixels,
                width = dstW,
                height = dstH,
                adjustments = FilterAdjustments(filter = filter)
            )
            results[filter] = Bitmap.createBitmap(outPixels, dstW, dstH, Bitmap.Config.ARGB_8888)
        }
        return results
    }

    /**
     * Pure-JVM testable ARGB pixel pipeline for all 6 [ScanFilter] presets + brightness/contrast.
     */
    fun applyFilterToPixels(
        pixels: IntArray,
        width: Int,
        height: Int,
        adjustments: FilterAdjustments
    ): IntArray {
        val count = width * height
        if (width <= 0 || height <= 0 || pixels.size < count) {
            return IntArray(0)
        }

        val brightness = adjustments.brightness.coerceIn(-0.5f, 0.5f)
        val contrast = adjustments.contrast.coerceIn(0.5f, 2.0f)
        val hasUserAdjust = abs(brightness) > 1e-4f || abs(contrast - 1f) > 1e-4f

        return when (adjustments.filter) {
            ScanFilter.ORIGINAL -> applyOriginal(pixels, count, brightness, contrast, hasUserAdjust)
            ScanFilter.MAGIC_COLOR -> applyMagicColor(pixels, width, height, brightness, contrast, hasUserAdjust)
            ScanFilter.CRISP_BW -> applyCrispBw(pixels, width, height, brightness, contrast)
            ScanFilter.GRAYSCALE -> applyGrayscale(pixels, width, height, brightness, contrast, hasUserAdjust)
            ScanFilter.SHADOW_CLEAN -> applyShadowClean(pixels, width, height, brightness, contrast, hasUserAdjust)
            ScanFilter.WARM_PAPER -> applyWarmPaper(pixels, width, height, brightness, contrast, hasUserAdjust)
        }
    }

    private fun applyOriginal(
        pixels: IntArray,
        count: Int,
        brightness: Float,
        contrast: Float,
        hasUserAdjust: Boolean
    ): IntArray {
        val out = IntArray(count)
        if (!hasUserAdjust) {
            System.arraycopy(pixels, 0, out, 0, count)
            return out
        }
        val bOffset = brightness * 255f
        for (i in 0 until count) {
            val p = pixels[i]
            val a = p and -0x1000000
            val r = adjustChannel(((p ushr 16) and 0xFF).toFloat(), bOffset, contrast)
            val g = adjustChannel(((p ushr 8) and 0xFF).toFloat(), bOffset, contrast)
            val b = adjustChannel((p and 0xFF).toFloat(), bOffset, contrast)
            out[i] = a or (r shl 16) or (g shl 8) or b
        }
        return out
    }

    /**
     * Local paper-background illumination normalization + ink saturation boost + crisp S-curve.
     */
    private fun applyMagicColor(
        pixels: IntArray,
        w: Int,
        h: Int,
        brightness: Float,
        contrast: Float,
        hasUserAdjust: Boolean
    ): IntArray {
        val bg = estimateRgbIllumination(pixels, w, h, dilationPasses = 2, blurPasses = 2)
        val out = IntArray(w * h)
        val bOffset = brightness * 255f

        for (y in 0 until h) {
            val row = y * w
            for (x in 0 until w) {
                val idx = row + x
                val p = pixels[idx]
                val a = p and -0x1000000
                val r = ((p ushr 16) and 0xFF).toFloat()
                val g = ((p ushr 8) and 0xFF).toFloat()
                val b = (p and 0xFF).toFloat()

                val bgR = bg.sampleR(x, y, w, h).coerceAtLeast(32f)
                val bgG = bg.sampleG(x, y, w, h).coerceAtLeast(32f)
                val bgB = bg.sampleB(x, y, w, h).coerceAtLeast(32f)

                // Normalize paper surface toward white while keeping ink dark
                var nr = (r * 255f / bgR).coerceIn(0f, 255f)
                var ng = (g * 255f / bgG).coerceIn(0f, 255f)
                var nb = (b * 255f / bgB).coerceIn(0f, 255f)

                // Stretch black/white points for crisp white paper & punchy ink
                nr = stretchLevels(nr, 14f, 240f)
                ng = stretchLevels(ng, 14f, 240f)
                nb = stretchLevels(nb, 14f, 240f)

                // Gentle saturation boost so colored pens/highlights pop
                val lum = 0.299f * nr + 0.587f * ng + 0.114f * nb
                nr = (lum + (nr - lum) * 1.18f).coerceIn(0f, 255f)
                ng = (lum + (ng - lum) * 1.18f).coerceIn(0f, 255f)
                nb = (lum + (nb - lum) * 1.18f).coerceIn(0f, 255f)

                // Subtle S-curve contrast
                nr = softSCurve(nr, 0.22f)
                ng = softSCurve(ng, 0.22f)
                nb = softSCurve(nb, 0.22f)

                val ir = if (hasUserAdjust) adjustChannel(nr, bOffset, contrast) else nr.roundToInt().coerceIn(0, 255)
                val ig = if (hasUserAdjust) adjustChannel(ng, bOffset, contrast) else ng.roundToInt().coerceIn(0, 255)
                val ib = if (hasUserAdjust) adjustChannel(nb, bOffset, contrast) else nb.roundToInt().coerceIn(0, 255)
                out[idx] = a or (ir shl 16) or (ig shl 8) or ib
            }
        }
        return out
    }

    /**
     * Integral-image Sauvola / Bradley-Roth local adaptive binarization for razor-sharp
     * black text on pure white paper without shadow blotches.
     */
    private fun applyCrispBw(
        pixels: IntArray,
        w: Int,
        h: Int,
        brightness: Float,
        contrast: Float
    ): IntArray {
        val count = w * h
        val lum = IntArray(count)
        for (i in 0 until count) {
            val p = pixels[i]
            val r = (p ushr 16) and 0xFF
            val g = (p ushr 8) and 0xFF
            val b = p and 0xFF
            lum[i] = (77 * r + 150 * g + 29 * b) ushr 8
        }

        val stride = w + 1
        val integral = LongArray(stride * (h + 1))
        val integralSq = LongArray(stride * (h + 1))

        for (y in 0 until h) {
            var rowSum = 0L
            var rowSqSum = 0L
            val srcRow = y * w
            val dstRow = (y + 1) * stride
            val prevRow = y * stride
            for (x in 0 until w) {
                val v = lum[srcRow + x].toLong()
                rowSum += v
                rowSqSum += v * v
                integral[dstRow + x + 1] = integral[prevRow + x + 1] + rowSum
                integralSq[dstRow + x + 1] = integralSq[prevRow + x + 1] + rowSqSum
            }
        }

        val radius = max(4, min(w, h) / 22).coerceAtMost(32)
        // Map user brightness (-0.5..0.5) & contrast (0.5..2.0) to threshold bias while keeping binary output
        val thresholdScale = (1.0 - brightness * 0.35).coerceIn(0.70, 1.30)
        val sauvolaK = (0.18 / contrast.toDouble()).coerceIn(0.08, 0.35)

        val out = IntArray(count)
        for (y in 0 until h) {
            val y0 = max(0, y - radius)
            val y1 = min(h - 1, y + radius)
            val r0 = y0 * stride
            val r1 = (y1 + 1) * stride
            val rowIdx = y * w
            for (x in 0 until w) {
                val x0 = max(0, x - radius)
                val x1 = min(w - 1, x + radius)
                val area = ((x1 - x0 + 1) * (y1 - y0 + 1)).toDouble()

                val sum = integral[r1 + x1 + 1] - integral[r0 + x1 + 1] -
                    integral[r1 + x0] + integral[r0 + x0]
                val sqSum = integralSq[r1 + x1 + 1] - integralSq[r0 + x1 + 1] -
                    integralSq[r1 + x0] + integralSq[r0 + x0]

                val mean = sum / area
                val variance = (sqSum / area - mean * mean).coerceAtLeast(0.0)
                val std = sqrt(variance)

                val px = lum[rowIdx + x].toDouble()
                val alpha = pixels[rowIdx + x] and -0x1000000

                // Flat paper regions (even inside a soft shadow) stay pure white; dark solid fills stay black
                val isInk = if (std < 6.5) {
                    px < (55.0 * thresholdScale)
                } else {
                    val sauvolaT = mean * (1.0 + sauvolaK * (std / 128.0 - 1.0)) * thresholdScale
                    val bradleyT = mean * (0.90 * thresholdScale)
                    val threshold = min(sauvolaT, bradleyT + 14.0)
                    px < threshold
                }

                out[rowIdx + x] = if (isInk) alpha else (alpha or 0x00FFFFFF)
            }
        }
        return out
    }

    /**
     * Clean photocopy grayscale with local background illumination normalization and white-point stretch.
     */
    private fun applyGrayscale(
        pixels: IntArray,
        w: Int,
        h: Int,
        brightness: Float,
        contrast: Float,
        hasUserAdjust: Boolean
    ): IntArray {
        val bg = estimateRgbIllumination(pixels, w, h, dilationPasses = 2, blurPasses = 2)
        val out = IntArray(w * h)
        val bOffset = brightness * 255f

        for (y in 0 until h) {
            val row = y * w
            for (x in 0 until w) {
                val idx = row + x
                val p = pixels[idx]
                val a = p and -0x1000000
                val r = (p ushr 16) and 0xFF
                val g = (p ushr 8) and 0xFF
                val b = p and 0xFF
                val lum = 0.299f * r + 0.587f * g + 0.114f * b

                val bgR = bg.sampleR(x, y, w, h)
                val bgG = bg.sampleG(x, y, w, h)
                val bgB = bg.sampleB(x, y, w, h)
                val bgLum = (0.299f * bgR + 0.587f * bgG + 0.114f * bgB).coerceAtLeast(30f)

                val normalized = (lum * 255f / bgLum).coerceIn(0f, 255f)
                val stretched = stretchLevels(normalized, 16f, 238f)
                val finalGray = if (hasUserAdjust) {
                    adjustChannel(stretched, bOffset, contrast)
                } else {
                    stretched.roundToInt().coerceIn(0, 255)
                }
                out[idx] = a or (finalGray shl 16) or (finalGray shl 8) or finalGray
            }
        }
        return out
    }

    /**
     * Strong local illumination flattening that lifts hand/phone shadows and neutralizes
     * yellow indoor cast while retaining natural color.
     */
    private fun applyShadowClean(
        pixels: IntArray,
        w: Int,
        h: Int,
        brightness: Float,
        contrast: Float,
        hasUserAdjust: Boolean
    ): IntArray {
        val bg = estimateRgbIllumination(pixels, w, h, dilationPasses = 2, blurPasses = 2)
        val out = IntArray(w * h)
        val bOffset = brightness * 255f

        for (y in 0 until h) {
            val row = y * w
            for (x in 0 until w) {
                val idx = row + x
                val p = pixels[idx]
                val a = p and -0x1000000
                val r = ((p ushr 16) and 0xFF).toFloat()
                val g = ((p ushr 8) and 0xFF).toFloat()
                val b = (p and 0xFF).toFloat()

                val bgR = bg.sampleR(x, y, w, h).coerceAtLeast(24f)
                val bgG = bg.sampleG(x, y, w, h).coerceAtLeast(24f)
                val bgB = bg.sampleB(x, y, w, h).coerceAtLeast(24f)

                // Full channel-wise illumination division removes shadows & warm color cast cleanly
                var nr = (r * 250f / bgR).coerceIn(0f, 255f)
                var ng = (g * 250f / bgG).coerceIn(0f, 255f)
                var nb = (b * 250f / bgB).coerceIn(0f, 255f)

                // Gentle white-point lift so cleaned paper surface is uniform & bright
                nr = stretchLevels(nr, 8f, 244f)
                ng = stretchLevels(ng, 8f, 244f)
                nb = stretchLevels(nb, 8f, 244f)

                val ir = if (hasUserAdjust) adjustChannel(nr, bOffset, contrast) else nr.roundToInt().coerceIn(0, 255)
                val ig = if (hasUserAdjust) adjustChannel(ng, bOffset, contrast) else ng.roundToInt().coerceIn(0, 255)
                val ib = if (hasUserAdjust) adjustChannel(nb, bOffset, contrast) else nb.roundToInt().coerceIn(0, 255)
                out[idx] = a or (ir shl 16) or (ig shl 8) or ib
            }
        }
        return out
    }

    /**
     * Comfortable reading look: moderate illumination cleanup + subtle warm cream tint (`#FAF5EB`).
     */
    private fun applyWarmPaper(
        pixels: IntArray,
        w: Int,
        h: Int,
        brightness: Float,
        contrast: Float,
        hasUserAdjust: Boolean
    ): IntArray {
        val bg = estimateRgbIllumination(pixels, w, h, dilationPasses = 2, blurPasses = 2)
        val out = IntArray(w * h)
        val bOffset = brightness * 255f

        // Warm cream tint target #FAF5EB -> (250/255, 245/255, 235/255)
        val tintR = 250f / 255f
        val tintG = 245f / 255f
        val tintB = 235f / 255f

        for (y in 0 until h) {
            val row = y * w
            for (x in 0 until w) {
                val idx = row + x
                val p = pixels[idx]
                val a = p and -0x1000000
                val r = ((p ushr 16) and 0xFF).toFloat()
                val g = ((p ushr 8) and 0xFF).toFloat()
                val b = (p and 0xFF).toFloat()

                val bgR = bg.sampleR(x, y, w, h).coerceAtLeast(30f)
                val bgG = bg.sampleG(x, y, w, h).coerceAtLeast(30f)
                val bgB = bg.sampleB(x, y, w, h).coerceAtLeast(30f)

                val normR = (r * 255f / bgR).coerceIn(0f, 255f)
                val normG = (g * 255f / bgG).coerceIn(0f, 255f)
                val normB = (b * 255f / bgB).coerceIn(0f, 255f)

                // Blend 70% normalized + 30% original for natural paper warmth
                var nr = (normR * 0.72f + r * 0.28f)
                var ng = (normG * 0.72f + g * 0.28f)
                var nb = (normB * 0.72f + b * 0.28f)

                nr = stretchLevels(nr, 10f, 246f) * tintR
                ng = stretchLevels(ng, 10f, 246f) * tintG
                nb = stretchLevels(nb, 10f, 246f) * tintB

                val ir = if (hasUserAdjust) adjustChannel(nr, bOffset, contrast) else nr.roundToInt().coerceIn(0, 255)
                val ig = if (hasUserAdjust) adjustChannel(ng, bOffset, contrast) else ng.roundToInt().coerceIn(0, 255)
                val ib = if (hasUserAdjust) adjustChannel(nb, bOffset, contrast) else nb.roundToInt().coerceIn(0, 255)
                out[idx] = a or (ir shl 16) or (ig shl 8) or ib
            }
        }
        return out
    }

    private fun stretchLevels(value: Float, blackPoint: Float, whitePoint: Float): Float {
        if (value <= blackPoint) return 0f
        if (value >= whitePoint) return 255f
        return ((value - blackPoint) * 255f / (whitePoint - blackPoint)).coerceIn(0f, 255f)
    }

    private fun softSCurve(value: Float, strength: Float): Float {
        val t = (value / 255f).coerceIn(0f, 1f)
        val smooth = t * t * (3f - 2f * t)
        val blended = t * (1f - strength) + smooth * strength
        return (blended * 255f).coerceIn(0f, 255f)
    }

    private fun adjustChannel(value: Float, brightnessOffset: Float, contrast: Float): Int {
        val v = (value - 128f) * contrast + 128f + brightnessOffset
        return v.roundToInt().coerceIn(0, 255)
    }

    /**
     * Smooth local RGB illumination field estimated via downscaling + morphological max-filter
     * (erasing dark ink strokes so halos never form) + separable box blur + bilinear sampling.
     */
    private class IlluminationField(
        val gridW: Int,
        val gridH: Int,
        val r: FloatArray,
        val g: FloatArray,
        val b: FloatArray
    ) {
        fun sampleR(x: Int, y: Int, fullW: Int, fullH: Int): Float = sampleChannel(r, x, y, fullW, fullH)
        fun sampleG(x: Int, y: Int, fullW: Int, fullH: Int): Float = sampleChannel(g, x, y, fullW, fullH)
        fun sampleB(x: Int, y: Int, fullW: Int, fullH: Int): Float = sampleChannel(b, x, y, fullW, fullH)

        private fun sampleChannel(data: FloatArray, x: Int, y: Int, fullW: Int, fullH: Int): Float {
            if (gridW == 1 && gridH == 1) return data[0]
            val gx = if (fullW <= 1) 0f else (x.toFloat() / (fullW - 1).toFloat()) * (gridW - 1).toFloat()
            val gy = if (fullH <= 1) 0f else (y.toFloat() / (fullH - 1).toFloat()) * (gridH - 1).toFloat()

            val x0 = gx.toInt().coerceIn(0, gridW - 1)
            val y0 = gy.toInt().coerceIn(0, gridH - 1)
            val x1 = min(x0 + 1, gridW - 1)
            val y1 = min(y0 + 1, gridH - 1)
            val fx = gx - x0
            val fy = gy - y0

            val r0 = y0 * gridW
            val r1 = y1 * gridW
            val top = data[r0 + x0] * (1f - fx) + data[r0 + x1] * fx
            val bot = data[r1 + x0] * (1f - fx) + data[r1 + x1] * fx
            return top * (1f - fy) + bot * fy
        }
    }

    private fun estimateRgbIllumination(
        pixels: IntArray,
        w: Int,
        h: Int,
        dilationPasses: Int,
        blurPasses: Int
    ): IlluminationField {
        val step = when {
            max(w, h) >= 1200 -> 12
            max(w, h) >= 600 -> 8
            max(w, h) >= 240 -> 4
            max(w, h) >= 80 -> 2
            else -> 1
        }
        val gw = max(1, (w + step - 1) / step)
        val gh = max(1, (h + step - 1) / step)
        val gSize = gw * gh

        var rGrid = FloatArray(gSize)
        var gGrid = FloatArray(gSize)
        var bGrid = FloatArray(gSize)

        // Block-wise high percentile (bright paper envelope) per cell
        for (gy in 0 until gh) {
            val y0 = gy * step
            val y1 = min(h, y0 + step)
            val gRow = gy * gw
            for (gx in 0 until gw) {
                val x0 = gx * step
                val x1 = min(w, x0 + step)
                var maxR = 0
                var maxG = 0
                var maxB = 0
                var sumR = 0
                var sumG = 0
                var sumB = 0
                var cnt = 0
                for (sy in y0 until y1) {
                    val row = sy * w
                    for (sx in x0 until x1) {
                        val p = pixels[row + sx]
                        val r = (p ushr 16) and 0xFF
                        val g = (p ushr 8) and 0xFF
                        val b = p and 0xFF
                        if (r > maxR) maxR = r
                        if (g > maxG) maxG = g
                        if (b > maxB) maxB = b
                        sumR += r
                        sumG += g
                        sumB += b
                        cnt++
                    }
                }
                val avgR = if (cnt > 0) sumR.toFloat() / cnt else 255f
                val avgG = if (cnt > 0) sumG.toFloat() / cnt else 255f
                val avgB = if (cnt > 0) sumB.toFloat() / cnt else 255f
                // Weight heavily toward cell maximum so ink strokes inside the cell don't darken bg
                rGrid[gRow + gx] = maxR * 0.78f + avgR * 0.22f
                gGrid[gRow + gx] = maxG * 0.78f + avgG * 0.22f
                bGrid[gRow + gx] = maxB * 0.78f + avgB * 0.22f
            }
        }

        // Morphological 3x3 dilation passes remove remaining thick text strokes from background estimate
        val dilateRadius = if (min(gw, gh) >= 8) 1 else 0
        if (dilateRadius > 0) {
            repeat(dilationPasses) {
                rGrid = dilateFloat3x3(rGrid, gw, gh)
                gGrid = dilateFloat3x3(gGrid, gw, gh)
                bGrid = dilateFloat3x3(bGrid, gw, gh)
            }
        }

        // Box blur passes make the background illumination field smooth and halo-free
        val blurRadius = max(1, min(gw, gh) / 10).coerceAtMost(3)
        repeat(blurPasses) {
            rGrid = boxBlurFloat(rGrid, gw, gh, blurRadius)
            gGrid = boxBlurFloat(gGrid, gw, gh, blurRadius)
            bGrid = boxBlurFloat(bGrid, gw, gh, blurRadius)
        }

        return IlluminationField(gw, gh, rGrid, gGrid, bGrid)
    }

    private fun dilateFloat3x3(src: FloatArray, w: Int, h: Int): FloatArray {
        val out = FloatArray(w * h)
        for (y in 0 until h) {
            val yMin = max(0, y - 1)
            val yMax = min(h - 1, y + 1)
            val rowOut = y * w
            for (x in 0 until w) {
                val xMin = max(0, x - 1)
                val xMax = min(w - 1, x + 1)
                var best = 0f
                for (ny in yMin..yMax) {
                    val r = ny * w
                    for (nx in xMin..xMax) {
                        val v = src[r + nx]
                        if (v > best) best = v
                    }
                }
                out[rowOut + x] = best
            }
        }
        return out
    }

    private fun boxBlurFloat(src: FloatArray, w: Int, h: Int, radius: Int): FloatArray {
        val tmp = FloatArray(w * h)
        val out = FloatArray(w * h)

        // Horizontal pass
        for (y in 0 until h) {
            val row = y * w
            for (x in 0 until w) {
                val x0 = max(0, x - radius)
                val x1 = min(w - 1, x + radius)
                var sum = 0f
                for (sx in x0..x1) sum += src[row + sx]
                tmp[row + x] = sum / (x1 - x0 + 1).toFloat()
            }
        }

        // Vertical pass
        for (x in 0 until w) {
            for (y in 0 until h) {
                val y0 = max(0, y - radius)
                val y1 = min(h - 1, y + radius)
                var sum = 0f
                for (sy in y0..y1) sum += tmp[sy * w + x]
                out[y * w + x] = sum / (y1 - y0 + 1).toFloat()
            }
        }
        return out
    }
}
