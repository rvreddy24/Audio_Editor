package com.rajvarshith.studio.scanner.engine

import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class DocumentFilterEngineTest {

    private fun argb(r: Int, g: Int, b: Int, a: Int = 255): Int =
        ((a and 0xFF) shl 24) or ((r and 0xFF) shl 16) or ((g and 0xFF) shl 8) or (b and 0xFF)

    private fun red(c: Int): Int = (c ushr 16) and 0xFF
    private fun green(c: Int): Int = (c ushr 8) and 0xFF
    private fun blue(c: Int): Int = c and 0xFF
    private fun lum(c: Int): Float = 0.299f * red(c) + 0.587f * green(c) + 0.114f * blue(c)

    @Test
    fun `ORIGINAL preserves exact pixels with default adjustments`() {
        val w = 32
        val h = 32
        val pixels = IntArray(w * h) { i ->
            argb((i * 7) % 256, (i * 13) % 256, (i * 29) % 256)
        }
        val out = DocumentFilterEngine.applyFilterToPixels(
            pixels = pixels,
            width = w,
            height = h,
            adjustments = FilterAdjustments(filter = ScanFilter.ORIGINAL, brightness = 0f, contrast = 1f)
        )
        assertArrayEquals(pixels, out)
    }

    @Test
    fun `CRISP_BW outputs strict binary black and white pixels`() {
        val w = 64
        val h = 64
        val pixels = IntArray(w * h) { argb(225, 222, 215) }
        // Draw crisp dark ink stripe across center
        for (y in 28..35) {
            for (x in 12..52) {
                pixels[y * w + x] = argb(25, 25, 30)
            }
        }

        val out = DocumentFilterEngine.applyFilterToPixels(
            pixels = pixels,
            width = w,
            height = h,
            adjustments = FilterAdjustments(filter = ScanFilter.CRISP_BW)
        )

        var blackCount = 0
        var whiteCount = 0
        for (p in out) {
            val r = red(p)
            val g = green(p)
            val b = blue(p)
            assertEquals(r, g)
            assertEquals(g, b)
            assertTrue("Expected binary 0 or 255, got $r", r == 0 || r == 255)
            if (r == 0) blackCount++ else whiteCount++
        }

        assertTrue("Expected dark text pixels to become black", blackCount > 100)
        assertTrue("Expected paper background pixels to become white", whiteCount > 2000)
        // Center of ink bar must be black; top-left paper corner must be white
        assertEquals(0, red(out[31 * w + 32]))
        assertEquals(255, red(out[4 * w + 4]))
    }

    @Test
    fun `GRAYSCALE outputs pure neutral grayscale where R equals G equals B`() {
        val w = 48
        val h = 48
        val pixels = IntArray(w * h) { i ->
            val x = i % w
            if (x < w / 2) argb(220, 180, 140) else argb(40, 90, 210)
        }

        val out = DocumentFilterEngine.applyFilterToPixels(
            pixels = pixels,
            width = w,
            height = h,
            adjustments = FilterAdjustments(filter = ScanFilter.GRAYSCALE)
        )

        for (p in out) {
            assertEquals(red(p), green(p))
            assertEquals(green(p), blue(p))
        }
    }

    @Test
    fun `SHADOW_CLEAN brightens uneven shadowed region toward lit paper`() {
        val w = 80
        val h = 80
        // Left half sits in a dark phone shadow (~105), right half is brightly lit (~230),
        // with dark text in both halves
        val pixels = IntArray(w * h) { idx ->
            val x = idx % w
            if (x < w / 2) argb(108, 102, 92) else argb(232, 228, 220)
        }
        // Dark ink pixel in shadowed half
        for (y in 38..41) {
            for (x in 16..24) {
                pixels[y * w + x] = argb(22, 22, 22)
            }
        }

        val out = DocumentFilterEngine.applyFilterToPixels(
            pixels = pixels,
            width = w,
            height = h,
            adjustments = FilterAdjustments(filter = ScanFilter.SHADOW_CLEAN)
        )

        // Paper in shadowed half (far from text) should brighten substantially
        val shadowedPaperBefore = lum(pixels[10 * w + 10])
        val shadowedPaperAfter = lum(out[10 * w + 10])
        assertTrue(
            "Expected SHADOW_CLEAN to lift shadowed paper ($shadowedPaperBefore -> $shadowedPaperAfter)",
            shadowedPaperAfter > shadowedPaperBefore + 70f
        )
        // Ink inside shadowed region should remain distinctly darker than cleaned paper
        val inkAfter = lum(out[39 * w + 20])
        assertTrue("Expected ink ($inkAfter) to remain much darker than paper ($shadowedPaperAfter)", inkAfter < shadowedPaperAfter - 100f)
    }

    @Test
    fun `MAGIC_COLOR whitens dim paper while preserving vivid colored ink`() {
        val w = 64
        val h = 64
        val pixels = IntArray(w * h) { argb(185, 180, 170) }
        // Vivid blue highlighter/ink mark in center
        for (y in 26..36) {
            for (x in 20..44) {
                pixels[y * w + x] = argb(30, 80, 195)
            }
        }

        val out = DocumentFilterEngine.applyFilterToPixels(
            pixels = pixels,
            width = w,
            height = h,
            adjustments = FilterAdjustments(filter = ScanFilter.MAGIC_COLOR)
        )

        val paperAfter = lum(out[5 * w + 5])
        assertTrue("Expected MAGIC_COLOR paper to be crisp white (>230), got $paperAfter", paperAfter > 230f)

        val blueInk = out[31 * w + 32]
        assertTrue(
            "Expected blue ink channel dominance preserved: R=${red(blueInk)}, B=${blue(blueInk)}",
            blue(blueInk) > red(blueInk) + 60
        )
    }

    @Test
    fun `WARM_PAPER applies subtle warm cream tint to paper highlights`() {
        val w = 48
        val h = 48
        val pixels = IntArray(w * h) { argb(230, 230, 230) }

        val out = DocumentFilterEngine.applyFilterToPixels(
            pixels = pixels,
            width = w,
            height = h,
            adjustments = FilterAdjustments(filter = ScanFilter.WARM_PAPER)
        )

        val sample = out[24 * w + 24]
        assertTrue(
            "Expected warm cream paper tint (R > G > B), got R=${red(sample)}, G=${green(sample)}, B=${blue(sample)}",
            red(sample) > green(sample) && green(sample) > blue(sample)
        )
    }
}
