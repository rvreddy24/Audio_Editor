package com.rajvarshith.studio.scanner.engine

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class QuadStabilityTrackerTest {

    private fun sampleQuad(dx: Float = 0f, dy: Float = 0f): DocumentQuad = DocumentQuad(
        topLeft = NormalizedPoint(0.15f + dx, 0.15f + dy),
        topRight = NormalizedPoint(0.85f + dx, 0.15f + dy),
        bottomRight = NormalizedPoint(0.85f + dx, 0.85f + dy),
        bottomLeft = NormalizedPoint(0.15f + dx, 0.85f + dy),
        confidence = 0.9f
    )

    @Test
    fun `EMA smoothing glides between frames instead of jumping abruptly`() {
        val tracker = QuadStabilityTracker(requiredStableMs = 1000L, cooldownMs = 2000L)
        val q0 = sampleQuad(0f, 0f)
        val q1 = sampleQuad(0.06f, 0.04f)

        val s0 = tracker.update(q0, nowMs = 0L)
        assertEquals(0.15f, s0.smoothedQuad!!.topLeft.x, 1e-4f)

        val s1 = tracker.update(q1, nowMs = 50L)
        val smoothedX = s1.smoothedQuad!!.topLeft.x
        assertTrue("Smoothed X ($smoothedX) should be strictly between 0.15 and 0.21", smoothedX > 0.155f && smoothedX < 0.205f)
    }

    @Test
    fun `steady hold reaches auto capture and movement resets progress`() {
        val tracker = QuadStabilityTracker(requiredStableMs = 1000L, cooldownMs = 2000L)
        val base = sampleQuad()

        val s0 = tracker.update(base, nowMs = 100L)
        assertEquals(0f, s0.stabilityProgress, 1e-4f)
        assertFalse(s0.shouldAutoCapture)

        val sMid = tracker.update(sampleQuad(0.005f, 0.004f), nowMs = 600L)
        assertTrue("Expected mid-hold progress around 0.5, got ${sMid.stabilityProgress}", sMid.stabilityProgress in 0.45f..0.55f)
        assertFalse(sMid.shouldAutoCapture)

        // Sudden camera movement resets stability progress back to 0
        val sMoved = tracker.update(sampleQuad(0.12f, 0.08f), nowMs = 700L)
        assertEquals(0f, sMoved.stabilityProgress, 1e-4f)
        assertFalse(sMoved.shouldAutoCapture)

        // Hold steady at new position for full requiredStableMs
        val shifted = sampleQuad(0.12f, 0.08f)
        tracker.update(shifted, nowMs = 1100L)
        tracker.update(shifted, nowMs = 1500L)
        val sReady = tracker.update(shifted, nowMs = 1800L)
        assertEquals(1f, sReady.stabilityProgress, 1e-4f)
        assertTrue(sReady.shouldAutoCapture)
        assertEquals(QuadStabilityTracker.GUIDANCE_CAPTURING, sReady.guidance)
    }

    @Test
    fun `cooldown prevents immediate re-capture after markCaptured`() {
        val tracker = QuadStabilityTracker(requiredStableMs = 1000L, cooldownMs = 2000L)
        val quad = sampleQuad()

        tracker.update(quad, nowMs = 0L)
        val ready = tracker.update(quad, nowMs = 1100L)
        assertTrue(ready.shouldAutoCapture)

        tracker.markCaptured(nowMs = 1100L)

        // During cooldown (1100 + 2000 = 3100), auto-capture stays suppressed
        val duringCooldown1 = tracker.update(quad, nowMs = 2000L)
        val duringCooldown2 = tracker.update(quad, nowMs = 3000L)
        assertFalse(duringCooldown1.shouldAutoCapture)
        assertFalse(duringCooldown2.shouldAutoCapture)
        assertEquals(0f, duringCooldown2.stabilityProgress, 1e-4f)

        // After cooldown ends at 3100ms, a fresh steady hold triggers capture again
        val startNewHold = tracker.update(quad, nowMs = 3200L)
        assertFalse(startNewHold.shouldAutoCapture)
        val secondCapture = tracker.update(quad, nowMs = 4300L)
        assertTrue(secondCapture.shouldAutoCapture)
        assertEquals(1f, secondCapture.stabilityProgress, 1e-4f)
    }

    @Test
    fun `tolerates brief dropped frames before clearing overlay and prompts Move closer for tiny quads`() {
        val tracker = QuadStabilityTracker(requiredStableMs = 1000L, cooldownMs = 2000L)
        val quad = sampleQuad()
        tracker.update(quad, nowMs = 0L)

        // 3 consecutive dropped frames keep smoothed quad alive without flicker
        assertNotNull(tracker.update(null, nowMs = 50L).smoothedQuad)
        assertNotNull(tracker.update(null, nowMs = 100L).smoothedQuad)
        assertNotNull(tracker.update(null, nowMs = 150L).smoothedQuad)

        // 4th dropped frame clears overlay
        val cleared = tracker.update(null, nowMs = 200L)
        assertNull(cleared.smoothedQuad)
        assertEquals(QuadStabilityTracker.GUIDANCE_POSITION, cleared.guidance)

        // Tiny document (< 12% frame area) asks user to move closer
        val tinyQuad = DocumentQuad(
            topLeft = NormalizedPoint(0.40f, 0.40f),
            topRight = NormalizedPoint(0.60f, 0.40f),
            bottomRight = NormalizedPoint(0.60f, 0.60f),
            bottomLeft = NormalizedPoint(0.40f, 0.60f)
        )
        val tinyState = tracker.update(tinyQuad, nowMs = 300L)
        assertFalse(tinyState.shouldAutoCapture)
        assertEquals(QuadStabilityTracker.GUIDANCE_MOVE_CLOSER, tinyState.guidance)
    }
}
