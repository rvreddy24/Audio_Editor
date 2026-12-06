package com.rajvarshith.studio.webview

import android.content.ContentValues
import android.content.Context
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.os.Handler
import android.os.Looper
import android.provider.MediaStore
import android.util.Base64
import android.webkit.JavascriptInterface
import android.webkit.MimeTypeMap
import androidx.core.content.FileProvider
import org.json.JSONObject
import java.io.ByteArrayInputStream
import java.io.File
import java.io.FileOutputStream
import java.io.IOException
import java.io.InputStream
import java.util.concurrent.Executors

data class DownloadedFileResult(
    val fileName: String,
    val mimeType: String,
    val uri: Uri,
    val sizeBytes: Long
)

/**
 * JavaScript bridge exposed to the WebView as `window.AndroidStudioBridge` to receive
 * exported `blob:` / `data:` downloads from rajvarshith.com tools and persist them to Android Downloads.
 */
class BlobDownloadBridge(
    context: Context,
    private val onSaved: (DownloadedFileResult) -> Unit,
    private val onError: (String) -> Unit
) {
    private val appContext = context.applicationContext
    private val mainHandler = Handler(Looper.getMainLooper())
    private val ioExecutor = Executors.newSingleThreadExecutor()

    @JavascriptInterface
    fun saveBase64File(base64Data: String?, fileName: String?, mimeType: String?) {
        if (base64Data.isNullOrBlank()) {
            postError("Downloaded file was empty.")
            return
        }

        ioExecutor.execute {
            try {
                val resolvedMime = normalizeMimeType(mimeType, base64Data)
                val pureBase64 = stripDataUrlPrefix(base64Data)
                val bytes = Base64.decode(pureBase64, Base64.DEFAULT)
                if (bytes.isEmpty()) {
                    postError("Downloaded file contained no data.")
                    return@execute
                }
                val safeName = sanitizeFileName(fileName, resolvedMime)
                val result = saveStreamToDownloads(
                    context = appContext,
                    inputStream = ByteArrayInputStream(bytes),
                    fileName = safeName,
                    mimeType = resolvedMime
                )
                mainHandler.post { onSaved(result) }
            } catch (e: Exception) {
                postError(e.localizedMessage ?: "Unable to save exported file.")
            }
        }
    }

    @JavascriptInterface
    fun onDownloadFailed(reason: String?) {
        postError(reason?.takeIf { it.isNotBlank() } ?: "Export failed in WebView.")
    }

    fun shutdown() {
        ioExecutor.shutdown()
    }

    private fun postError(message: String) {
        mainHandler.post { onError(message) }
    }

    companion object {
        const val BRIDGE_NAME = "AndroidStudioBridge"

        /**
         * Generates a small JS snippet that fetches a `blob:` or `data:` URL in the page context,
         * converts it to base64 via FileReader, and hands it to [BlobDownloadBridge.saveBase64File].
         */
        fun buildBlobFetchScript(
            blobUrl: String,
            suggestedFileName: String,
            mimeType: String
        ): String {
            val quotedUrl = JSONObject.quote(blobUrl)
            val quotedName = JSONObject.quote(suggestedFileName)
            val quotedMime = JSONObject.quote(mimeType)
            return """
                (function() {
                  try {
                    var targetUrl = $quotedUrl;
                    var fileName = $quotedName;
                    var mimeType = $quotedMime;
                    if (targetUrl.indexOf('data:') === 0) {
                      window.$BRIDGE_NAME.saveBase64File(targetUrl, fileName, mimeType);
                      return;
                    }
                    fetch(targetUrl)
                      .then(function(response) {
                        if (!response.ok) throw new Error('HTTP ' + response.status);
                        var contentType = response.headers.get('Content-Type') || mimeType || 'application/octet-stream';
                        return response.blob().then(function(blob) {
                          return { blob: blob, contentType: blob.type || contentType };
                        });
                      })
                      .then(function(payload) {
                        var reader = new FileReader();
                        reader.onloadend = function() {
                          if (typeof reader.result === 'string') {
                            window.$BRIDGE_NAME.saveBase64File(reader.result, fileName, payload.contentType);
                          } else {
                            window.$BRIDGE_NAME.onDownloadFailed('Could not read exported blob.');
                          }
                        };
                        reader.onerror = function() {
                          window.$BRIDGE_NAME.onDownloadFailed('FileReader failed on exported blob.');
                        };
                        reader.readAsDataURL(payload.blob);
                      })
                      .catch(function(err) {
                        window.$BRIDGE_NAME.onDownloadFailed(err && err.message ? err.message : 'Blob fetch failed');
                      });
                  } catch (e) {
                    window.$BRIDGE_NAME.onDownloadFailed(e && e.message ? e.message : 'Download bridge error');
                  }
                })();
            """.trimIndent()
        }

        /**
         * Persists an [InputStream] to Android Downloads via MediaStore on API 29+ or
         * public/app Downloads directory on API 26-28, returning a shareable [Uri].
         */
        @Throws(IOException::class)
        fun saveStreamToDownloads(
            context: Context,
            inputStream: InputStream,
            fileName: String,
            mimeType: String
        ): DownloadedFileResult {
            val resolvedMime = mimeType.ifBlank { "application/octet-stream" }
            val safeName = sanitizeFileName(fileName, resolvedMime)

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                val resolver = context.contentResolver
                val values = ContentValues().apply {
                    put(MediaStore.Downloads.DISPLAY_NAME, safeName)
                    put(MediaStore.Downloads.MIME_TYPE, resolvedMime)
                    put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS)
                    put(MediaStore.Downloads.IS_PENDING, 1)
                }
                val itemUri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
                    ?: throw IOException("Failed to create MediaStore download entry.")

                var writtenBytes = 0L
                try {
                    resolver.openOutputStream(itemUri)?.use { out ->
                        writtenBytes = inputStream.copyTo(out)
                        out.flush()
                    } ?: throw IOException("Failed to open output stream for download.")

                    val completedValues = ContentValues().apply {
                        put(MediaStore.Downloads.IS_PENDING, 0)
                    }
                    resolver.update(itemUri, completedValues, null, null)
                    return DownloadedFileResult(
                        fileName = safeName,
                        mimeType = resolvedMime,
                        uri = itemUri,
                        sizeBytes = writtenBytes
                    )
                } catch (e: Exception) {
                    resolver.delete(itemUri, null, null)
                    throw e
                }
            } else {
                @Suppress("DEPRECATION")
                val publicDownloads = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS)
                val targetDir = if (publicDownloads != null && (publicDownloads.exists() || publicDownloads.mkdirs()) && publicDownloads.canWrite()) {
                    publicDownloads
                } else {
                    context.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS)
                        ?: File(context.filesDir, "downloads").apply { mkdirs() }
                }

                val targetFile = uniqueFile(targetDir, safeName)
                var writtenBytes = 0L
                FileOutputStream(targetFile).use { out ->
                    writtenBytes = inputStream.copyTo(out)
                    out.flush()
                }
                val uri = try {
                    FileProvider.getUriForFile(
                        context,
                        "${context.packageName}.fileprovider",
                        targetFile
                    )
                } catch (_: IllegalArgumentException) {
                    Uri.fromFile(targetFile)
                }
                return DownloadedFileResult(
                    fileName = targetFile.name,
                    mimeType = resolvedMime,
                    uri = uri,
                    sizeBytes = writtenBytes
                )
            }
        }

        private fun stripDataUrlPrefix(raw: String): String {
            val commaIndex = raw.indexOf(',')
            return if (raw.startsWith("data:") && commaIndex in 0 until raw.length - 1) {
                raw.substring(commaIndex + 1)
            } else {
                raw
            }
        }

        private fun normalizeMimeType(mimeType: String?, rawDataUrl: String): String {
            if (!mimeType.isNullOrBlank() && mimeType != "application/octet-stream") {
                return mimeType.substringBefore(';').trim()
            }
            if (rawDataUrl.startsWith("data:")) {
                val header = rawDataUrl.substringAfter("data:").substringBefore(',')
                val extracted = header.substringBefore(';').trim()
                if (extracted.isNotEmpty()) return extracted
            }
            return mimeType?.substringBefore(';')?.trim()?.ifBlank { "application/octet-stream" }
                ?: "application/octet-stream"
        }

        fun sanitizeFileName(rawName: String?, mimeType: String): String {
            val cleaned = rawName
                ?.trim()
                ?.replace(Regex("""[\\/:*?"<>|]"""), "_")
                ?.trim('.')
                ?.takeIf { it.isNotBlank() && it != "downloadfile" && it != "download" }

            val extension = MimeTypeMap.getSingleton().getExtensionFromMimeType(mimeType)
            if (cleaned != null) {
                return if (cleaned.contains('.') || extension.isNullOrBlank()) {
                    cleaned
                } else {
                    "$cleaned.$extension"
                }
            }

            val timestamp = System.currentTimeMillis()
            val ext = extension ?: "bin"
            return "rajvarshith-studio-$timestamp.$ext"
        }

        private fun uniqueFile(dir: File, fileName: String): File {
            val dotIndex = fileName.lastIndexOf('.')
            val base = if (dotIndex > 0) fileName.substring(0, dotIndex) else fileName
            val ext = if (dotIndex > 0) fileName.substring(dotIndex) else ""
            var candidate = File(dir, fileName)
            var index = 1
            while (candidate.exists()) {
                candidate = File(dir, "${base}_$index$ext")
                index++
            }
            return candidate
        }
    }
}
