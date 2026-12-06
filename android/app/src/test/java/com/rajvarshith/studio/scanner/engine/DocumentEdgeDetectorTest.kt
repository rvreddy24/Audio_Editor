package com.rajvarshith.studio.scanner.engine

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import kotlin.math.abs

class DocumentEdgeDetectorTest {

    @Test
    fun `detectFromGrayscale finds white rectangle on dark desk accurately`() {
        val w = 240
        val h = 320
        val gray = IntArray(w * h) { 42 }

        // Draw crisp white page from (0.15, 0.12) to (0.85, 0.88)
        val x0 = (w * 0.15f).toInt()
        val x1 = (w * 0.85f).toInt()
        val y0 = (h * 0.12f).toInt()
        val y1 = (h * 0.88f).toInt()
        for (y in y0..y1) {
            for (x in x0..x1) {
                gray[y * w + x] = 236
            }
        }
        // Add simulated dark printed text lines inside page
        for (line in 0 until 6) {
            val ly = y0 + 25 + line * 30
            for (y in ly until (ly + 4).coerceAtMost(y1 - 8)) {
                for (x in (x0 + 18) until (x1 - 18)) {
                    gray[y * w + x] = 55
                }
            }
        }

        val quad = DocumentEdgeDetector.detectFromGrayscale(gray, w, h)
        assertNotNull("Expected document quad to be detected", quad)
        val q = quad!!
        assertTrue("Expected high confidence, got ${q.confidence}", q.confidence >= 0.6f)

        val tol = 0.035f
        assertEquals(0.15f, q.topLeft.x, tol)
        assertEquals(0.12f, q.topLeft.y, tol)
        assertEquals(0.85f, q.topRight.x, tol)
        assertEquals(0.12f, q.topRight.y, tol)
        assertEquals(0.85f, q.bottomRight.x, tol)
        assertEquals(0.88f, q.bottomRight.y, tol)
        assertEquals(0.15f, q.bottomLeft.x, tol)
        assertEquals(0.88f, q.bottomLeft.y, tol)
    }

    @Test
    fun `detectFromGrayscale finds tilted perspective quadrilateral on dark desk`() {
        val w = 240
        val h = 320
        val gray = IntArray(w * h) { 38 }

        // Tilted trapezoid corners in normalized coordinates
        val tl = NormalizedPoint(0.22f, 0.15f)
        val tr = NormalizedPoint(0.80f, 0.20f)
        val br = NormalizedPoint(0.88f, 0.84f)
        val bl = NormalizedPoint(0.12f, 0.79f)
        val poly = listOf(tl, tr, br, bl)

        for (y in 0 until h) {
            val ny = (y + 0.5f) / h.toFloat()
            for (x in 0 until w) {
                val nx = (x + 0.5f) / w.toFloat()
                if (pointInsideConvexQuad(nx, ny, poly)) {
                    gray[y * w + x] = 232
                }
            }
        }

        val quad = DocumentEdgeDetector.detectFromGrayscale(gray, w, h)
        assertNotNull("Expected tilted quad to be detected", quad)
        val q = quad!!

        val tol = 0.045f
        assertEquals(tl.x, q.topLeft.x, tol)
        assertEquals(tl.y, q.topLeft.y, tol)
        assertEquals(tr.x, q.topRight.x, tol)
        assertEquals(tr.y, q.topRight.y, tol)
        assertEquals(br.x, q.bottomRight.x, tol)
        assertEquals(br.y, q.bottomRight.y, tol)
        assertEquals(bl.x, q.bottomLeft.x, tol)
        assertEquals(bl.y, q.bottomLeft.y, tol)
    }

    @Test
    fun `detectFromGrayscale returns null on blank and uniform frames`() {
        val w = 200
        val h = 200
        val blankDark = IntArray(w * h) { 30 }
        val blankWhite = IntArray(w * h) { 240 }
        val subtleGradient = IntArray(w * h) { idx ->
            val x = idx % w
            120 + (x * 8) / w
        }

        assertNull(DocumentEdgeDetector.detectFromGrayscale(blankDark, w, h))
        assertNull(DocumentEdgeDetector.detectFromGrayscale(blankWhite, w, h))
        assertNull(DocumentEdgeDetector.detectFromGrayscale(subtleGradient, w, h))
    }

    @Test
    fun `detectFromLumaPlane handles rowStride padding and 90-degree sensor rotation`() {
        val w = 240
        val h = 180
        val rowStride = 256 // padded stride > width
        val luma = ByteArray(rowStride * h) { 35.toByte() }

        // Draw white rectangle in raw sensor coords: x in [0.15, 0.65], y in [0.20, 0.85]
        val x0 = (w * 0.15f).toInt()
        val x1 = (w * 0.65f).toInt()
        val y0 = (h * 0.20f).toInt()
        val y1 = (h * 0.85f).toInt()
        for (y in y0..y1) {
            val base = y * rowStride
            for (x in x0..x1) {
                luma[base + x] = 235.toByte()
            }
        }

        // Rotate 90 degrees clockwise: (u', v') = (1 - v, u)
        // So upright x spans [1 - 0.85, 1 - 0.20] = [0.15, 0.80]
        // and upright y spans [0.15, 0.65]
        val rotated = DocumentEdgeDetector.detectFromLumaPlane(
            luma = luma,
            width = w,
            height = h,
            rowStride = rowStride,
            rotationDegrees = 90
        )
        assertNotNull("Expected rotated luma quad to be detected", rotated)
        val q = rotated!!

        val tol = 0.045f
        assertEquals(0.15f, q.topLeft.x, tol)
        assertEquals(0.15f, q.topLeft.y, tol)
        assertEquals(0.80f, q.topRight.x, tol)
        assertEquals(0.15f, q.topRight.y, tol)
        assertEquals(0.80f, q.bottomRight.x, tol)
        assertEquals(0.65f, q.bottomRight.y, tol)
        assertEquals(0.15f, q.bottomLeft.x, tol)
        assertEquals(0.65f, q.bottomLeft.y, tol)
    }

    @Test
    fun `DocumentQuad ordered and area work on scrambled vertices`() {
        val scrambled = DocumentQuad(
            topLeft = NormalizedPoint(0.8f, 0.9f),
            topRight = NormalizedPoint(0.2f, 0.9f),
            bottomRight = NormalizedPoint(0.2f, 0.1f),
            bottomLeft = NormalizedPoint(0.8f, 0.1f)
        )
        val ordered = scrambled.ordered()
        assertEquals(NormalizedPoint(0.2f, 0.1f), ordered.topLeft)
        assertEquals(NormalizedPoint(0.8f, 0.1f), ordered.topRight)
        assertEquals(NormalizedPoint(0.8f, 0.9f), ordered.bottomRight)
        assertEquals(NormalizedPoint(0.2f, 0.9f), ordered.bottomLeft)
        assertTrue(abs(ordered.area() - 0.48f) < 1e-4f)
    }

    private fun pointInsideConvexQuad(x: Float, y: Float, quad: List<NormalizedPoint>): Boolean {
        var sign = 0
        for (i in quad.indices) {
            val a = quad[i]
            val b = quad[(i + 1) % quad.size]
            val cross = (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x)
            val s = if (cross >= 0f) 1 else -1
            if (sign == 0) sign = s else if (sign != s) return false
        }
        return true
    }
}
