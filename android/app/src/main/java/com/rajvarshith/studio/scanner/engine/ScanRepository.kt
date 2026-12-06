package com.rajvarshith.studio.scanner.engine

import android.content.ContentValues
import android.content.Context
import android.graphics.Bitmap
import android.media.MediaScannerConnection
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import androidx.core.content.FileProvider
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream
import java.util.UUID

/**
 * Local storage repository for scanned multi-page documents, thumbnails, and exported PDFs/images.
 *
 * Stores all scan assets under `filesDir/scans/<docId>/` with an atomic JSON manifest
 * (`scans_index.json`) requiring zero external serialization dependencies.
 * All methods are synchronous and thread-safe; callers should invoke heavy I/O on `Dispatchers.IO`.
 */
class ScanRepository(private val context: Context) {

    private val lock = Any()

    fun getScansDir(): File {
        val dir = File(context.filesDir, SCANS_DIR_NAME)
        if (!dir.exists()) {
            dir.mkdirs()
        }
        return dir
    }

    fun createTempCaptureFile(): File {
        val cacheDir = File(context.cacheDir, SCANNER_CACHE_DIR_NAME)
        if (!cacheDir.exists()) {
            cacheDir.mkdirs()
        }
        val unique = "${System.currentTimeMillis()}_${UUID.randomUUID().toString().take(8)}"
        return File(cacheDir, "capture_$unique.jpg")
    }

    fun saveBitmapToFile(bitmap: Bitmap, file: File, quality: Int = 92): File {
        file.parentFile?.mkdirs()
        val clampedQuality = quality.coerceIn(50, 100)
        FileOutputStream(file).use { out ->
            bitmap.compress(Bitmap.CompressFormat.JPEG, clampedQuality, out)
            out.flush()
        }
        return file
    }

    fun listDocuments(): List<SavedDocument> = synchronized(lock) {
        readIndexLocked()
            .filter { File(it.pdfPath).exists() }
            .sortedByDescending { it.createdAtMillis }
    }

    fun saveDocument(
        title: String,
        pages: List<ScannedPage>,
        existingId: String? = null
    ): SavedDocument = synchronized(lock) {
        require(pages.isNotEmpty()) { "Cannot save a document with zero pages." }

        val existingDocs = readIndexLocked().toMutableList()
        val existingDoc = existingId?.let { id -> existingDocs.firstOrNull { it.id == id } }
        val docId = existingDoc?.id ?: existingId?.takeIf { it.isNotBlank() } ?: UUID.randomUUID().toString()
        val cleanTitle = title.trim().ifBlank { "Scanned Document" }

        val docDir = File(getScansDir(), docId).apply { mkdirs() }
        val keepFiles = HashSet<String>()

        val persistedPages = pages.mapIndexed { index, page ->
            val safePageId = sanitizeFileSegment(page.id.ifBlank { "p${index + 1}" })
            val origDest = File(docDir, "page_${safePageId}_orig.jpg")
            val procDest = File(docDir, "page_${safePageId}_proc.jpg")

            val origPath = copyIntoDocDirIfNeeded(File(page.originalImagePath), origDest)
            val procSource = File(page.processedImagePath).takeIf { it.exists() && it.length() > 0L }
                ?: File(origPath)
            val procPath = copyIntoDocDirIfNeeded(procSource, procDest)

            keepFiles.add(origDest.name)
            keepFiles.add(procDest.name)

            page.copy(
                originalImagePath = origPath,
                processedImagePath = procPath,
                quad = page.quad.ordered()
            )
        }

        val pdfFile = File(docDir, "$docId.pdf")
        PdfScanExporter.exportPagesToPdf(persistedPages, pdfFile)
        keepFiles.add(pdfFile.name)

        val thumbFile = File(docDir, "thumb.jpg")
        val firstImage = File(persistedPages.first().processedImagePath)
        if (firstImage.exists() && firstImage.length() > 0L) {
            val thumbBitmap = PerspectiveTransformer.loadBitmapWithExif(firstImage, maxDimension = 480)
            try {
                saveBitmapToFile(thumbBitmap, thumbFile, quality = 85)
            } finally {
                thumbBitmap.recycle()
            }
        }
        keepFiles.add(thumbFile.name)

        // Remove stale page files if user deleted pages when editing an existing document
        docDir.listFiles()?.forEach { child ->
            if (child.isFile && child.name !in keepFiles) {
                child.delete()
            }
        }

        val savedDoc = SavedDocument(
            id = docId,
            title = cleanTitle,
            pdfPath = pdfFile.absolutePath,
            thumbnailPath = if (thumbFile.exists()) thumbFile.absolutePath else persistedPages.first().processedImagePath,
            pageCount = persistedPages.size,
            createdAtMillis = existingDoc?.createdAtMillis ?: System.currentTimeMillis(),
            fileSizeBytes = pdfFile.length(),
            pages = persistedPages
        )

        existingDocs.removeAll { it.id == docId }
        existingDocs.add(0, savedDoc)
        writeIndexLocked(existingDocs)

        savedDoc
    }

    fun renameDocument(id: String, newTitle: String): SavedDocument? = synchronized(lock) {
        val docs = readIndexLocked().toMutableList()
        val idx = docs.indexOfFirst { it.id == id }
        if (idx < 0) return@synchronized null

        val trimmed = newTitle.trim()
        if (trimmed.isEmpty()) return@synchronized docs[idx]

        val updated = docs[idx].copy(title = trimmed)
        docs[idx] = updated
        writeIndexLocked(docs)
        updated
    }

    fun deleteDocument(id: String): Boolean = synchronized(lock) {
        val docs = readIndexLocked().toMutableList()
        val removed = docs.removeAll { it.id == id }
        if (removed) {
            writeIndexLocked(docs)
        }
        val docDir = File(getScansDir(), id)
        if (docDir.exists()) {
            docDir.deleteRecursively()
        }
        removed
    }

    fun exportPdfToDownloads(document: SavedDocument): Uri? {
        val sourceFile = File(document.pdfPath)
        if (!sourceFile.exists() || sourceFile.length() == 0L) return null

        val fileName = "${sanitizeFileSegment(document.title).ifBlank { "Scan" }}.pdf"

        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val resolver = context.contentResolver
            val values = ContentValues().apply {
                put(MediaStore.Downloads.DISPLAY_NAME, fileName)
                put(MediaStore.Downloads.MIME_TYPE, "application/pdf")
                put(MediaStore.Downloads.RELATIVE_PATH, "${Environment.DIRECTORY_DOWNLOADS}/$EXPORT_SUBDIR")
                put(MediaStore.Downloads.IS_PENDING, 1)
            }
            val uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values) ?: return null
            try {
                resolver.openOutputStream(uri)?.use { out ->
                    FileInputStream(sourceFile).use { input ->
                        input.copyTo(out)
                    }
                    out.flush()
                } ?: return null
                val done = ContentValues().apply { put(MediaStore.Downloads.IS_PENDING, 0) }
                resolver.update(uri, done, null, null)
                uri
            } catch (_: Exception) {
                resolver.delete(uri, null, null)
                null
            }
        } else {
            exportLegacyPublicFile(
                sourceFile = sourceFile,
                publicDirType = Environment.DIRECTORY_DOWNLOADS,
                fileName = fileName,
                mimeType = "application/pdf"
            )
        }
    }

    fun exportImageToGallery(
        imagePath: String,
        displayName: String = "Scan_${System.currentTimeMillis()}"
    ): Uri? {
        val sourceFile = File(imagePath)
        if (!sourceFile.exists() || sourceFile.length() == 0L) return null

        val safeBase = sanitizeFileSegment(displayName).ifBlank { "Scan_${System.currentTimeMillis()}" }
        val fileName = if (safeBase.endsWith(".jpg", ignoreCase = true) ||
            safeBase.endsWith(".jpeg", ignoreCase = true)
        ) {
            safeBase
        } else {
            "$safeBase.jpg"
        }

        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val resolver = context.contentResolver
            val values = ContentValues().apply {
                put(MediaStore.Images.Media.DISPLAY_NAME, fileName)
                put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg")
                put(MediaStore.Images.Media.RELATIVE_PATH, "${Environment.DIRECTORY_PICTURES}/$EXPORT_SUBDIR")
                put(MediaStore.Images.Media.IS_PENDING, 1)
            }
            val uri = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values) ?: return null
            try {
                resolver.openOutputStream(uri)?.use { out ->
                    FileInputStream(sourceFile).use { input ->
                        input.copyTo(out)
                    }
                    out.flush()
                } ?: return null
                val done = ContentValues().apply { put(MediaStore.Images.Media.IS_PENDING, 0) }
                resolver.update(uri, done, null, null)
                uri
            } catch (_: Exception) {
                resolver.delete(uri, null, null)
                null
            }
        } else {
            exportLegacyPublicFile(
                sourceFile = sourceFile,
                publicDirType = Environment.DIRECTORY_PICTURES,
                fileName = fileName,
                mimeType = "image/jpeg"
            )
        }
    }

    fun getShareableUri(file: File): Uri =
        FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", file)

    @Suppress("DEPRECATION")
    private fun exportLegacyPublicFile(
        sourceFile: File,
        publicDirType: String,
        fileName: String,
        mimeType: String
    ): Uri? {
        return try {
            val baseDir = Environment.getExternalStoragePublicDirectory(publicDirType)
            val targetDir = File(baseDir, EXPORT_SUBDIR).apply { mkdirs() }
            val destFile = resolveUniqueFile(targetDir, fileName)
            sourceFile.copyTo(destFile, overwrite = true)
            MediaScannerConnection.scanFile(context, arrayOf(destFile.absolutePath), arrayOf(mimeType), null)
            Uri.fromFile(destFile)
        } catch (_: Exception) {
            null
        }
    }

    private fun resolveUniqueFile(dir: File, fileName: String): File {
        val candidate = File(dir, fileName)
        if (!candidate.exists()) return candidate
        val dot = fileName.lastIndexOf('.')
        val stem = if (dot > 0) fileName.substring(0, dot) else fileName
        val ext = if (dot > 0) fileName.substring(dot) else ""
        var index = 1
        while (true) {
            val next = File(dir, "${stem}_$index$ext")
            if (!next.exists()) return next
            index++
        }
    }

    private fun copyIntoDocDirIfNeeded(src: File, dest: File): String {
        if (!src.exists()) {
            return if (dest.exists()) dest.absolutePath else src.absolutePath
        }
        if (src.canonicalPath == dest.canonicalPath) {
            return dest.absolutePath
        }
        src.copyTo(dest, overwrite = true)
        return dest.absolutePath
    }

    private fun indexFile(): File = File(getScansDir(), INDEX_FILE_NAME)

    private fun readIndexLocked(): List<SavedDocument> {
        val file = indexFile()
        if (!file.exists() || file.length() == 0L) return emptyList()
        return try {
            val raw = file.readText(Charsets.UTF_8)
            val arr = JSONArray(raw)
            val result = ArrayList<SavedDocument>(arr.length())
            for (i in 0 until arr.length()) {
                val obj = arr.optJSONObject(i) ?: continue
                result.add(jsonToDocument(obj))
            }
            result
        } catch (_: Exception) {
            emptyList()
        }
    }

    private fun writeIndexLocked(docs: List<SavedDocument>) {
        val arr = JSONArray()
        for (doc in docs) {
            arr.put(documentToJson(doc))
        }
        val target = indexFile()
        val tmp = File(getScansDir(), "$INDEX_FILE_NAME.tmp")
        tmp.writeText(arr.toString(2), Charsets.UTF_8)
        if (target.exists()) {
            target.delete()
        }
        if (!tmp.renameTo(target)) {
            tmp.copyTo(target, overwrite = true)
            tmp.delete()
        }
    }

    private fun documentToJson(doc: SavedDocument): JSONObject {
        val pagesArr = JSONArray()
        for (page in doc.pages) {
            pagesArr.put(pageToJson(page))
        }
        return JSONObject().apply {
            put("id", doc.id)
            put("title", doc.title)
            put("pdfPath", doc.pdfPath)
            put("thumbnailPath", doc.thumbnailPath)
            put("pageCount", doc.pageCount)
            put("createdAtMillis", doc.createdAtMillis)
            put("fileSizeBytes", doc.fileSizeBytes)
            put("pages", pagesArr)
        }
    }

    private fun jsonToDocument(obj: JSONObject): SavedDocument {
        val pagesArr = obj.optJSONArray("pages") ?: JSONArray()
        val pages = ArrayList<ScannedPage>(pagesArr.length())
        for (i in 0 until pagesArr.length()) {
            val pObj = pagesArr.optJSONObject(i) ?: continue
            pages.add(jsonToPage(pObj))
        }
        return SavedDocument(
            id = obj.optString("id"),
            title = obj.optString("title", "Scanned Document"),
            pdfPath = obj.optString("pdfPath"),
            thumbnailPath = obj.optString("thumbnailPath"),
            pageCount = obj.optInt("pageCount", pages.size),
            createdAtMillis = obj.optLong("createdAtMillis", 0L),
            fileSizeBytes = obj.optLong("fileSizeBytes", 0L),
            pages = pages
        )
    }

    private fun pageToJson(page: ScannedPage): JSONObject {
        val q = page.quad
        val quadObj = JSONObject().apply {
            put("tlX", q.topLeft.x.toDouble())
            put("tlY", q.topLeft.y.toDouble())
            put("trX", q.topRight.x.toDouble())
            put("trY", q.topRight.y.toDouble())
            put("brX", q.bottomRight.x.toDouble())
            put("brY", q.bottomRight.y.toDouble())
            put("blX", q.bottomLeft.x.toDouble())
            put("blY", q.bottomLeft.y.toDouble())
            put("confidence", q.confidence.toDouble())
        }
        val adjObj = JSONObject().apply {
            put("filter", page.adjustments.filter.id)
            put("brightness", page.adjustments.brightness.toDouble())
            put("contrast", page.adjustments.contrast.toDouble())
            put("rotationDegrees", page.adjustments.rotationDegrees)
        }
        return JSONObject().apply {
            put("id", page.id)
            put("originalImagePath", page.originalImagePath)
            put("processedImagePath", page.processedImagePath)
            put("quad", quadObj)
            put("adjustments", adjObj)
        }
    }

    private fun jsonToPage(obj: JSONObject): ScannedPage {
        val qObj = obj.optJSONObject("quad")
        val quad = if (qObj != null) {
            DocumentQuad(
                topLeft = NormalizedPoint(qObj.optDouble("tlX", 0.05).toFloat(), qObj.optDouble("tlY", 0.05).toFloat()),
                topRight = NormalizedPoint(qObj.optDouble("trX", 0.95).toFloat(), qObj.optDouble("trY", 0.05).toFloat()),
                bottomRight = NormalizedPoint(qObj.optDouble("brX", 0.95).toFloat(), qObj.optDouble("brY", 0.95).toFloat()),
                bottomLeft = NormalizedPoint(qObj.optDouble("blX", 0.05).toFloat(), qObj.optDouble("blY", 0.95).toFloat()),
                confidence = qObj.optDouble("confidence", 1.0).toFloat()
            )
        } else {
            DocumentQuad.fullFrame()
        }

        val adjObj = obj.optJSONObject("adjustments")
        val adjustments = if (adjObj != null) {
            FilterAdjustments(
                filter = ScanFilter.fromId(adjObj.optString("filter", ScanFilter.MAGIC_COLOR.id)),
                brightness = adjObj.optDouble("brightness", 0.0).toFloat(),
                contrast = adjObj.optDouble("contrast", 1.0).toFloat(),
                rotationDegrees = adjObj.optInt("rotationDegrees", 0)
            )
        } else {
            FilterAdjustments()
        }

        return ScannedPage(
            id = obj.optString("id"),
            originalImagePath = obj.optString("originalImagePath"),
            processedImagePath = obj.optString("processedImagePath"),
            quad = quad,
            adjustments = adjustments
        )
    }

    private fun sanitizeFileSegment(raw: String): String =
        raw.replace(Regex("[^a-zA-Z0-9._ -]"), "_")
            .trim()
            .replace(Regex("\\s+"), "_")
            .take(80)

    companion object {
        private const val SCANS_DIR_NAME = "scans"
        private const val SCANNER_CACHE_DIR_NAME = "scanner_cache"
        private const val INDEX_FILE_NAME = "scans_index.json"
        private const val EXPORT_SUBDIR = "RajvarshithStudio"
    }
}
