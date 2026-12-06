package com.rajvarshith.studio.scanner.engine

import kotlin.math.max

/**
 * Apple Notes–style temporal corner smoother and auto-capture stability state machine.
 *
 * Smooths detected document quads via Exponential Moving Average (EMA), tolerates brief
 * dropped frames without overlay flicker, and emits `shouldAutoCapture = true` once the
 * document stays steady for [requiredStableMs] outside [cooldownMs].
 */
class QuadStabilityTracker(
    private val requiredStableMs: Long = 1100L,
    private val cooldownMs: Long = 2200L
) {
    data class StabilityState(
        val smoothedQuad: DocumentQuad?,
        val stabilityProgress: Float,
        val shouldAutoCapture: Boolean,
        val guidance: String
    )

    private var smoothedQuad: DocumentQuad? = null
    private var anchorQuad: DocumentQuad? = null
    private var stableStartMs: Long? = null
    private var lastCaptureMs: Long? = null
    private var droppedFrames: Int = 0
    private var lastProgress: Float = 0f

    fun update(
        detected: DocumentQuad?,
        nowMs: Long = System.currentTimeMillis()
    ): StabilityState {
        val inCooldown = lastCaptureMs != null && (nowMs - lastCaptureMs!!) < cooldownMs

        if (detected == null) {
            droppedFrames++
            if (smoothedQuad == null || droppedFrames > MAX_DROPPED_FRAMES) {
                smoothedQuad = null
                anchorQuad = null
                stableStartMs = null
                lastProgress = 0f
                return StabilityState(
                    smoothedQuad = null,
                    stabilityProgress = 0f,
                    shouldAutoCapture = false,
                    guidance = GUIDANCE_POSITION
                )
            }
            val guidance = if (inCooldown) GUIDANCE_COOLDOWN else GUIDANCE_HOLD_STEADY
            return StabilityState(
                smoothedQuad = smoothedQuad,
                stabilityProgress = if (inCooldown) 0f else lastProgress,
                shouldAutoCapture = false,
                guidance = guidance
            )
        }

        droppedFrames = 0
        val ordered = detected.ordered()

        val previous = smoothedQuad
        val nextSmoothed = if (previous == null || maxCornerDisplacement(previous, ordered) > SNAP_THRESHOLD) {
            anchorQuad = ordered
            stableStartMs = null
            lastProgress = 0f
            ordered
        } else {
            lerpQuad(previous, ordered, EMA_ALPHA)
        }
        smoothedQuad = nextSmoothed

        if (nextSmoothed.area() < MIN_CAPTURE_AREA) {
            anchorQuad = ordered
            stableStartMs = null
            lastProgress = 0f
            return StabilityState(
                smoothedQuad = nextSmoothed,
                stabilityProgress = 0f,
                shouldAutoCapture = false,
                guidance = GUIDANCE_MOVE_CLOSER
            )
        }

        if (inCooldown) {
            anchorQuad = ordered
            stableStartMs = null
            lastProgress = 0f
            return StabilityState(
                smoothedQuad = nextSmoothed,
                stabilityProgress = 0f,
                shouldAutoCapture = false,
                guidance = GUIDANCE_COOLDOWN
            )
        }

        val currentAnchor = anchorQuad
        if (currentAnchor == null) {
            anchorQuad = ordered
            stableStartMs = nowMs
            lastProgress = 0f
            return StabilityState(
                smoothedQuad = nextSmoothed,
                stabilityProgress = 0f,
                shouldAutoCapture = false,
                guidance = GUIDANCE_HOLD_STEADY
            )
        }

        val smoothedDisp = maxCornerDisplacement(nextSmoothed, currentAnchor)
        val rawDisp = maxCornerDisplacement(ordered, currentAnchor)
        val isStable = rawDisp < MAX_STABLE_DISPLACEMENT ||
            (smoothedDisp < MAX_STABLE_DISPLACEMENT && rawDisp < RAW_JUMP_RESET_THRESHOLD)

        if (isStable) {
            val startMs = stableStartMs ?: nowMs.also { stableStartMs = it }
            val elapsed = (nowMs - startMs).coerceAtLeast(0L)
            val progress = if (requiredStableMs <= 0L) {
                1f
            } else {
                (elapsed.toFloat() / requiredStableMs.toFloat()).coerceIn(0f, 1f)
            }
            lastProgress = progress
            val shouldCapture = progress >= 1f
            return StabilityState(
                smoothedQuad = nextSmoothed,
                stabilityProgress = progress,
                shouldAutoCapture = shouldCapture,
                guidance = if (shouldCapture) GUIDANCE_CAPTURING else GUIDANCE_HOLD_STEADY
            )
        } else {
            anchorQuad = ordered
            stableStartMs = nowMs
            lastProgress = 0f
            return StabilityState(
                smoothedQuad = nextSmoothed,
                stabilityProgress = 0f,
                shouldAutoCapture = false,
                guidance = GUIDANCE_HOLD_STEADY
            )
        }
    }

    fun markCaptured(nowMs: Long = System.currentTimeMillis()) {
        lastCaptureMs = nowMs
        anchorQuad = null
        stableStartMs = null
        lastProgress = 0f
    }

    fun reset() {
        smoothedQuad = null
        anchorQuad = null
        stableStartMs = null
        lastCaptureMs = null
        droppedFrames = 0
        lastProgress = 0f
    }

    private fun lerpQuad(from: DocumentQuad, to: DocumentQuad, alpha: Float): DocumentQuad {
        val inv = 1f - alpha
        fun lerpPt(a: NormalizedPoint, b: NormalizedPoint) = NormalizedPoint(
            x = (a.x * inv + b.x * alpha).coerceIn(0f, 1f),
            y = (a.y * inv + b.y * alpha).coerceIn(0f, 1f)
        )
        return DocumentQuad(
            topLeft = lerpPt(from.topLeft, to.topLeft),
            topRight = lerpPt(from.topRight, to.topRight),
            bottomRight = lerpPt(from.bottomRight, to.bottomRight),
            bottomLeft = lerpPt(from.bottomLeft, to.bottomLeft),
            confidence = (from.confidence * inv + to.confidence * alpha).coerceIn(0f, 1f)
        )
    }

    private fun maxCornerDisplacement(a: DocumentQuad, b: DocumentQuad): Float {
        val d0 = a.topLeft.distanceTo(b.topLeft)
        val d1 = a.topRight.distanceTo(b.topRight)
        val d2 = a.bottomRight.distanceTo(b.bottomRight)
        val d3 = a.bottomLeft.distanceTo(b.bottomLeft)
        return max(max(d0, d1), max(d2, d3))
    }

    companion object {
        private const val EMA_ALPHA = 0.35f
        private const val MAX_DROPPED_FRAMES = 3
        private const val MAX_STABLE_DISPLACEMENT = 0.025f
        private const val RAW_JUMP_RESET_THRESHOLD = 0.055f
        private const val SNAP_THRESHOLD = 0.25f
        private const val MIN_CAPTURE_AREA = 0.12f

        const val GUIDANCE_POSITION = "Position document in frame"
        const val GUIDANCE_MOVE_CLOSER = "Move closer"
        const val GUIDANCE_HOLD_STEADY = "Hold steady..."
        const val GUIDANCE_CAPTURING = "Capturing..."
        const val GUIDANCE_COOLDOWN = "Captured! Ready for next page"
    }
}
