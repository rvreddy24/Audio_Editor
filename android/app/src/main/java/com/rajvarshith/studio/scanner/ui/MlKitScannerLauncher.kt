package com.rajvarshith.studio.scanner.ui

import android.app.Activity
import android.content.Context
import android.content.ContextWrapper
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.IntentSenderRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.platform.LocalContext
import com.google.mlkit.vision.documentscanner.GmsDocumentScannerOptions
import com.google.mlkit.vision.documentscanner.GmsDocumentScanning
import com.google.mlkit.vision.documentscanner.GmsDocumentScanningResult

/**
 * Creates a remember-scoped launcher callback that starts Google ML Kit's full-featured
 * Document Scanner flow via [ActivityResultContracts.StartIntentSenderForResult].
 *
 * Gracefully handles missing/outdated Google Play Services or unavailable scanner modules
 * by invoking [onUnavailable] so the caller can show a snackbar and keep the user in the
 * built-in CameraX scanner.
 */
@Composable
fun rememberMlKitScannerLauncher(
    onPagesScanned: (List<Uri>) -> Unit,
    onCancelled: () -> Unit = {},
    onUnavailable: (String) -> Unit
): () -> Unit {
    val context = LocalContext.current
    val currentOnPagesScanned by rememberUpdatedState(onPagesScanned)
    val currentOnCancelled by rememberUpdatedState(onCancelled)
    val currentOnUnavailable by rememberUpdatedState(onUnavailable)

    val scannerClient = remember {
        val options = GmsDocumentScannerOptions.Builder()
            .setGalleryImportAllowed(true)
            .setPageLimit(20)
            .setResultFormats(GmsDocumentScannerOptions.RESULT_FORMAT_JPEG)
            .setScannerMode(GmsDocumentScannerOptions.SCANNER_MODE_FULL)
            .build()
        GmsDocumentScanning.getClient(options)
    }

    val intentSenderLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.StartIntentSenderForResult()
    ) { activityResult ->
        if (activityResult.resultCode != Activity.RESULT_OK) {
            currentOnCancelled()
            return@rememberLauncherForActivityResult
        }
        val result = GmsDocumentScanningResult.fromActivityResultIntent(activityResult.data)
        val uris = result?.pages?.map { it.imageUri }.orEmpty()
        if (uris.isNotEmpty()) {
            currentOnPagesScanned(uris)
        } else {
            currentOnCancelled()
        }
    }

    return remember(context, scannerClient, intentSenderLauncher) {
        {
            val activity = context.findActivity()
            if (activity == null) {
                currentOnUnavailable(
                    "ML Kit scanner requires an active window. Using built-in CameraX scanner."
                )
            } else {
                try {
                    scannerClient.getStartScanIntent(activity)
                        .addOnSuccessListener { intentSender ->
                            try {
                                intentSenderLauncher.launch(
                                    IntentSenderRequest.Builder(intentSender).build()
                                )
                            } catch (e: Exception) {
                                currentOnUnavailable(
                                    "Could not open ML Kit scanner (${e.localizedMessage ?: "error"}). Using built-in CameraX scanner."
                                )
                            }
                        }
                        .addOnFailureListener { error ->
                            val reason = error.localizedMessage
                                ?.takeIf { it.isNotBlank() }
                                ?: "Google Play Services unavailable"
                            currentOnUnavailable(
                                "ML Kit Quick Scan unavailable ($reason). Using built-in CameraX scanner."
                            )
                        }
                } catch (e: Exception) {
                    currentOnUnavailable(
                        "ML Kit Quick Scan unavailable on this device. Using built-in CameraX scanner."
                    )
                }
            }
        }
    }
}

private tailrec fun Context.findActivity(): Activity? = when (this) {
    is Activity -> this
    is ContextWrapper -> baseContext.findActivity()
    else -> null
}
