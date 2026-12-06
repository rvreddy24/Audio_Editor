package com.rajvarshith.studio.scanner.engine

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Matrix
import android.graphics.Paint
import androidx.exifinterface.media.ExifInterface
import java.io.File
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

/**
 * Perspective homography warping and EXIF-aware bitmap loader for scanned documents.
 */
object PerspectiveTransformer {

    private const val MIN_OUTPUT_DIMENSION = 16

    /**
     * Warps the quadrilateral [quad] from [source] into a flat upright rectangle using an exact
     * 4-point projective transform (`Matrix.setPolyToPoly`), caps the longer edge to
     * [maxDimension], and applies clockwise [rotationDegrees] (`0`, `90`, `180`, `270`).
     */
    fun warpAndRotate(
        source: Bitmap,
        quad: DocumentQuad,
        rotationDegrees: Int = 0,
        maxDimension: Int = 2400
    ): Bitmap {
        val ordered = quad.ordered()
        val srcW = source.width.toFloat()
        val srcH = source.height.toFloat()

        val tlX = ordered.topLeft.x * srcW
        val tlY = ordered.topLeft.y * srcH
        val trX = ordered.topRight.x * srcW
        val trY = ordered.topRight.y * srcH
        val brX = ordered.bottomRight.x * srcW
        val brY = ordered.bottomRight.y * srcH
        val blX = ordered.bottomLeft.x * srcW
        val blY = ordered.bottomLeft.y * srcH

        val topWidth = hypot((trX - tlX).toDouble(), (trY - tlY).toDouble()).toFloat()
        val bottomWidth = hypot((brX - blX).toDouble(), (brY - blY).toDouble()).toFloat()
        val leftHeight = hypot((blX - tlX).toDouble(), (blY - tlY).toDouble()).toFloat()
        val rightHeight = hypot((brX - trX).toDouble(), (brY - trY).toDouble()).toFloat()

        val rawW = max(topWidth, bottomWidth).coerceAtLeast(MIN_OUTPUT_DIMENSION.toFloat())
        val rawH = max(leftHeight, rightHeight).coerceAtLeast(MIN_OUTPUT_DIMENSION.toFloat())

        val cap = maxDimension.coerceAtLeast(MIN_OUTPUT_DIMENSION).toFloat()
        val scale = min(1f, cap / max(rawW, rawH))
        val outW = (rawW * scale).roundToInt().coerceAtLeast(MIN_OUTPUT_DIMENSION)
        val outH = (rawH * scale).roundToInt().coerceAtLeast(MIN_OUTPUT_DIMENSION)

        val warped = Bitmap.createBitmap(outW, outH, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(warped)
        canvas.drawColor(Color.WHITE)

        val paint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG or Paint.DITHER_FLAG)

        val srcPts = floatArrayOf(
            tlX, tlY,
            trX, trY,
            brX, brY,
            blX, blY
        )
        val dstPts = floatArrayOf(
            0f, 0f,
            outW.toFloat(), 0f,
            outW.toFloat(), outH.toFloat(),
            0f, outH.toFloat()
        )

        val matrix = Matrix()
        val polyOk = matrix.setPolyToPoly(srcPts, 0, dstPts, 0, 4)
        if (polyOk) {
            canvas.drawBitmap(source, matrix, paint)
        } else {
            // Degenerate fallback: fit source cleanly into output bounds
            val fallback = Matrix().apply {
                setScale(outW.toFloat() / srcW.coerceAtLeast(1f), outH.toFloat() / srcH.coerceAtLeast(1f))
            }
            canvas.drawBitmap(source, fallback, paint)
        }

        val normalizedRot = ((rotationDegrees % 360) + 360) % 360
        if (normalizedRot == 0) {
            return warped
        }

        val rotMatrix = Matrix().apply { postRotate(normalizedRot.toFloat()) }
        val rotated = Bitmap.createBitmap(warped, 0, 0, warped.width, warped.height, rotMatrix, true)
        if (rotated !== warped) {
            warped.recycle()
        }
        return rotated
    }

    /**
     * Loads a JPEG/PNG image file safely without OOM using `inSampleSize` subsampling,
     * applies EXIF orientation transform so it is always upright, and caps the longest edge
     * to [maxDimension].
     */
    fun loadBitmapWithExif(file: File, maxDimension: Int = 2400): Bitmap {
        require(file.exists() && file.length() > 0L) {
            "Image file does not exist or is empty: ${file.absolutePath}"
        }

        val cap = maxDimension.coerceAtLeast(64)

        val boundsOpts = BitmapFactory.Options().apply {
            inJustDecodeBounds = true
        }
        BitmapFactory.decodeFile(file.absolutePath, boundsOpts)
        val rawW = boundsOpts.outWidth
        val rawH = boundsOpts.outHeight
        if (rawW <= 0 || rawH <= 0) {
            throw IllegalStateException("Failed to decode image bounds for ${file.absolutePath}")
        }

        var sampleSize = 1
        while (max(rawW / (sampleSize * 2), rawH / (sampleSize * 2)) >= cap) {
            sampleSize *= 2
        }

        val decodeOpts = BitmapFactory.Options().apply {
            inSampleSize = sampleSize
            inPreferredConfig = Bitmap.Config.ARGB_8888
        }
        val decoded = BitmapFactory.decodeFile(file.absolutePath, decodeOpts)
            ?: throw IllegalStateException("Failed to decode bitmap for ${file.absolutePath}")

        val orientation = try {
            ExifInterface(file.absolutePath).getAttributeInt(
                ExifInterface.TAG_ORIENTATION,
                ExifInterface.ORIENTATION_NORMAL
            )
        } catch (_: Exception) {
            ExifInterface.ORIENTATION_NORMAL
        }

        val transform = Matrix()
        var needsTransform = false
        when (orientation) {
            ExifInterface.ORIENTATION_ROTATE_90 -> {
                transform.postRotate(90f)
                needsTransform = true
            }
            ExifInterface.ORIENTATION_ROTATE_180 -> {
                transform.postRotate(180f)
                needsTransform = true
            }
            ExifInterface.ORIENTATION_ROTATE_270 -> {
                transform.postRotate(270f)
                needsTransform = true
            }
            ExifInterface.ORIENTATION_FLIP_HORIZONTAL -> {
                transform.postScale(-1f, 1f)
                needsTransform = true
            }
            ExifInterface.ORIENTATION_FLIP_VERTICAL -> {
                transform.postScale(1f, -1f)
                needsTransform = true
            }
            ExifInterface.ORIENTATION_TRANSPOSE -> {
                transform.postRotate(90f)
                transform.postScale(-1f, 1f)
                needsTransform = true
            }
            ExifInterface.ORIENTATION_TRANSVERSE -> {
                transform.postRotate(270f)
                transform.postScale(-1f, 1f)
                needsTransform = true
            }
        }

        val upright = if (needsTransform) {
            val transformed = Bitmap.createBitmap(
                decoded,
                0,
                0,
                decoded.width,
                decoded.height,
                transform,
                true
            )
            if (transformed !== decoded) {
                decoded.recycle()
            }
            transformed
        } else {
            decoded
        }

        val longest = max(upright.width, upright.height)
        if (longest <= cap) {
            return upright
        }

        val scale = cap.toFloat() / longest.toFloat()
        val finalW = (upright.width * scale).roundToInt().coerceAtLeast(1)
        val finalH = (upright.height * scale).roundToInt().coerceAtLeast(1)
        val scaled = Bitmap.createScaledBitmap(upright, finalW, finalH, true)
        if (scaled !== upright) {
            upright.recycle()
        }
        return scaled
    }
}
