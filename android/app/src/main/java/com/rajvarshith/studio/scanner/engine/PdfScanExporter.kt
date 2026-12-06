package com.rajvarshith.studio.scanner.engine

import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.pdf.PdfDocument
import java.io.File
import java.io.FileOutputStream
import kotlin.math.min

/**
 * Multi-page PDF generator backed by [android.graphics.pdf.PdfDocument].
 *
 * Fits each scanned page proportionally onto crisp A4 pages (595x842pt portrait or
 * 842x595pt landscape depending on page orientation) without cropping, recycling each
 * decoded bitmap immediately after rendering to prevent OOM on large scans.
 */
object PdfScanExporter {

    private const val A4_SHORT_PT = 595
    private const val A4_LONG_PT = 842
    private const val PAGE_MARGIN_PT = 14f

    fun exportPagesToPdf(
        pages: List<ScannedPage>,
        outputFile: File,
        maxBitmapDimension: Int = 2000
    ): File {
        val files = pages.mapNotNull { page ->
            val proc = File(page.processedImagePath)
            when {
                proc.exists() && proc.length() > 0L -> proc
                else -> File(page.originalImagePath).takeIf { it.exists() && it.length() > 0L }
            }
        }
        return exportToPdf(files, outputFile, maxBitmapDimension)
    }

    fun exportToPdf(
        imageFiles: List<File>,
        outputFile: File,
        maxBitmapDimension: Int = 2000
    ): File {
        require(imageFiles.isNotEmpty()) { "At least one page image is required to export a PDF." }
        outputFile.parentFile?.mkdirs()

        val tempFile = File(outputFile.parentFile, "${outputFile.name}.tmp")
        val pdf = PdfDocument()
        val paint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG or Paint.DITHER_FLAG)

        try {
            var pageNumber = 1
            for (imageFile in imageFiles) {
                if (!imageFile.exists() || imageFile.length() == 0L) continue

                val bitmap = PerspectiveTransformer.loadBitmapWithExif(
                    file = imageFile,
                    maxDimension = maxBitmapDimension
                )
                try {
                    val isLandscape = bitmap.width > bitmap.height
                    val pageWidth = if (isLandscape) A4_LONG_PT else A4_SHORT_PT
                    val pageHeight = if (isLandscape) A4_SHORT_PT else A4_LONG_PT

                    val pageInfo = PdfDocument.PageInfo.Builder(pageWidth, pageHeight, pageNumber).create()
                    val page = pdf.startPage(pageInfo)
                    val canvas = page.canvas
                    canvas.drawColor(Color.WHITE)

                    val availW = pageWidth - PAGE_MARGIN_PT * 2f
                    val availH = pageHeight - PAGE_MARGIN_PT * 2f
                    val scale = min(
                        availW / bitmap.width.toFloat().coerceAtLeast(1f),
                        availH / bitmap.height.toFloat().coerceAtLeast(1f)
                    )
                    val drawW = bitmap.width * scale
                    val drawH = bitmap.height * scale
                    val left = (pageWidth - drawW) * 0.5f
                    val top = (pageHeight - drawH) * 0.5f
                    val destRect = RectF(left, top, left + drawW, top + drawH)

                    canvas.drawBitmap(bitmap, null, destRect, paint)
                    pdf.finishPage(page)
                    pageNumber++
                } finally {
                    bitmap.recycle()
                }
            }

            if (pageNumber == 1) {
                throw IllegalStateException("No readable page images were found for PDF export.")
            }

            FileOutputStream(tempFile).use { fos ->
                pdf.writeTo(fos)
                fos.flush()
            }
        } catch (t: Throwable) {
            tempFile.delete()
            throw t
        } finally {
            pdf.close()
        }

        if (outputFile.exists()) {
            outputFile.delete()
        }
        if (!tempFile.renameTo(outputFile)) {
            tempFile.copyTo(outputFile, overwrite = true)
            tempFile.delete()
        }
        return outputFile
    }
}
