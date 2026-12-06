package com.rajvarshith.studio.ui.navigation

import android.content.Context
import android.content.Intent
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Build
import androidx.compose.material.icons.rounded.DocumentScanner
import androidx.compose.material.icons.rounded.FolderCopy
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.rajvarshith.studio.scanner.engine.SavedDocument
import com.rajvarshith.studio.scanner.engine.ScanRepository
import com.rajvarshith.studio.scanner.ui.DocumentScannerFlow
import com.rajvarshith.studio.ui.home.HomeScreen
import com.rajvarshith.studio.ui.library.ScansLibraryScreen
import com.rajvarshith.studio.ui.theme.StudioOrange
import com.rajvarshith.studio.ui.theme.ThemePreference
import com.rajvarshith.studio.webview.StudioWebViewScreen
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File

private object StudioRoute {
    const val HOME = "home"
    const val TOOLS = "tools"
    const val SCANS = "scans"
    const val SCANNER = "scanner"
}

@Composable
fun StudioNavHost(
    themePreference: ThemePreference,
    isDarkTheme: Boolean,
    onCycleTheme: () -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val navController = rememberNavController()
    val snackbarHostState = remember { SnackbarHostState() }

    val repository = remember(context) { ScanRepository(context.applicationContext) }
    var documents by remember { mutableStateOf<List<SavedDocument>>(emptyList()) }

    var pendingUploadFile by remember { mutableStateOf<File?>(null) }
    var toolsTargetPath by remember { mutableStateOf("/pdf") }
    var toolsNavRequestId by remember { mutableIntStateOf(0) }

    var scannerInitialDocument by remember { mutableStateOf<SavedDocument?>(null) }
    var scannerLaunchMlKit by remember { mutableStateOf(false) }

    fun refreshDocuments() {
        scope.launch {
            val loaded = withContext(Dispatchers.IO) {
                runCatching { repository.listDocuments() }.getOrDefault(emptyList())
            }
            documents = loaded
        }
    }

    LaunchedEffect(repository) {
        refreshDocuments()
    }

    fun navigateToTab(route: String) {
        navController.navigate(route) {
            popUpTo(navController.graph.findStartDestination().id) {
                saveState = true
            }
            launchSingleTop = true
            restoreState = true
        }
    }

    fun launchScanner(initialDocument: SavedDocument? = null, launchMlKit: Boolean = false) {
        scannerInitialDocument = initialDocument
        scannerLaunchMlKit = launchMlKit
        navController.navigate(StudioRoute.SCANNER) {
            launchSingleTop = true
        }
    }

    fun openToolsAt(path: String) {
        toolsTargetPath = path
        toolsNavRequestId += 1
        navigateToTab(StudioRoute.TOOLS)
    }

    fun openDocumentInPdfStudio(document: SavedDocument, popScannerFirst: Boolean = false) {
        val pdfFile = File(document.pdfPath)
        if (!pdfFile.exists()) {
            scope.launch {
                snackbarHostState.showSnackbar("PDF file not found on device.")
            }
            return
        }
        pendingUploadFile = pdfFile
        toolsTargetPath = "/pdf"
        toolsNavRequestId += 1
        if (popScannerFirst) {
            navController.popBackStack()
        }
        navigateToTab(StudioRoute.TOOLS)
    }

    fun shareDocument(document: SavedDocument) {
        val pdfFile = File(document.pdfPath)
        if (!pdfFile.exists()) {
            scope.launch {
                snackbarHostState.showSnackbar("PDF file not found on device.")
            }
            return
        }
        sharePdfFile(context, repository, document.title, pdfFile)
    }

    fun exportToDownloads(document: SavedDocument) {
        scope.launch {
            val uri = withContext(Dispatchers.IO) {
                runCatching { repository.exportPdfToDownloads(document) }.getOrNull()
            }
            if (uri != null) {
                snackbarHostState.showSnackbar("Saved \"${document.title}.pdf\" to Downloads")
            } else {
                snackbarHostState.showSnackbar("Could not export PDF to Downloads.")
            }
        }
    }

    fun renameDocument(document: SavedDocument, newTitle: String) {
        scope.launch {
            withContext(Dispatchers.IO) {
                runCatching { repository.renameDocument(document.id, newTitle) }
            }
            refreshDocuments()
            snackbarHostState.showSnackbar("Renamed to \"$newTitle\"")
        }
    }

    fun deleteDocument(document: SavedDocument) {
        scope.launch {
            val deleted = withContext(Dispatchers.IO) {
                runCatching { repository.deleteDocument(document.id) }.getOrDefault(false)
            }
            if (deleted) {
                if (pendingUploadFile?.absolutePath == File(document.pdfPath).absolutePath) {
                    pendingUploadFile = null
                }
                refreshDocuments()
                snackbarHostState.showSnackbar("Deleted \"${document.title}\"")
            } else {
                snackbarHostState.showSnackbar("Could not delete scan.")
            }
        }
    }

    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = navBackStackEntry?.destination?.route ?: StudioRoute.HOME
    val isScannerFullscreen = currentRoute == StudioRoute.SCANNER

    Scaffold(
        modifier = Modifier.fillMaxSize(),
        containerColor = MaterialTheme.colorScheme.background,
        contentWindowInsets = if (isScannerFullscreen) WindowInsets(0.dp) else WindowInsets.safeDrawing,
        snackbarHost = {
            if (!isScannerFullscreen) {
                SnackbarHost(hostState = snackbarHostState)
            }
        },
        bottomBar = {
            if (!isScannerFullscreen) {
                StudioBottomBar(
                    currentRoute = currentRoute,
                    scansCount = documents.size,
                    onSelectHome = { navigateToTab(StudioRoute.HOME) },
                    onSelectScan = { launchScanner(initialDocument = null, launchMlKit = false) },
                    onSelectTools = { navigateToTab(StudioRoute.TOOLS) },
                    onSelectScans = { navigateToTab(StudioRoute.SCANS) }
                )
            }
        }
    ) { innerPadding ->
        NavHost(
            navController = navController,
            startDestination = StudioRoute.HOME,
            modifier = Modifier
                .fillMaxSize()
                .then(
                    if (isScannerFullscreen) Modifier else Modifier.padding(innerPadding)
                )
        ) {
            composable(StudioRoute.HOME) {
                HomeScreen(
                    themePreference = themePreference,
                    isDarkTheme = isDarkTheme,
                    recentScans = documents,
                    totalScansCount = documents.size,
                    onCycleTheme = onCycleTheme,
                    onAutoScanClick = { launchScanner(initialDocument = null, launchMlKit = false) },
                    onMlKitScanClick = { launchScanner(initialDocument = null, launchMlKit = true) },
                    onOpenToolPath = { path -> openToolsAt(path) },
                    onOpenScansTab = { navigateToTab(StudioRoute.SCANS) },
                    onOpenScanInPdfStudio = { doc -> openDocumentInPdfStudio(doc) },
                    onShareScan = { doc -> shareDocument(doc) },
                    onEditScan = { doc -> launchScanner(initialDocument = doc, launchMlKit = false) }
                )
            }

            composable(StudioRoute.TOOLS) {
                StudioWebViewScreen(
                    targetPath = toolsTargetPath,
                    navigationRequestId = toolsNavRequestId,
                    isDarkTheme = isDarkTheme,
                    pendingUploadFile = pendingUploadFile,
                    resolveShareableUri = { file -> repository.getShareableUri(file) },
                    onClearPendingUpload = { pendingUploadFile = null },
                    onLaunchScanner = { launchScanner(initialDocument = null, launchMlKit = false) },
                    onCurrentPathChanged = { path -> toolsTargetPath = path }
                )
            }

            composable(StudioRoute.SCANS) {
                ScansLibraryScreen(
                    documents = documents,
                    onStartNewScan = { launchScanner(initialDocument = null, launchMlKit = false) },
                    onOpenInPdfStudio = { doc -> openDocumentInPdfStudio(doc) },
                    onShareDocument = { doc -> shareDocument(doc) },
                    onSaveToDownloads = { doc -> exportToDownloads(doc) },
                    onEditDocument = { doc -> launchScanner(initialDocument = doc, launchMlKit = false) },
                    onRenameDocument = { doc, newTitle -> renameDocument(doc, newTitle) },
                    onDeleteDocument = { doc -> deleteDocument(doc) }
                )
            }

            composable(StudioRoute.SCANNER) {
                DocumentScannerFlow(
                    repository = repository,
                    initialDocument = scannerInitialDocument,
                    launchMlKitImmediately = scannerLaunchMlKit,
                    onClose = {
                        refreshDocuments()
                        scannerInitialDocument = null
                        scannerLaunchMlKit = false
                        navController.popBackStack()
                    },
                    onSaved = {
                        refreshDocuments()
                    },
                    onOpenInPdfStudio = { savedDoc ->
                        refreshDocuments()
                        scannerInitialDocument = null
                        scannerLaunchMlKit = false
                        openDocumentInPdfStudio(savedDoc, popScannerFirst = true)
                    }
                )
            }
        }
    }
}

@Composable
private fun StudioBottomBar(
    currentRoute: String,
    scansCount: Int,
    onSelectHome: () -> Unit,
    onSelectScan: () -> Unit,
    onSelectTools: () -> Unit,
    onSelectScans: () -> Unit
) {
    val itemColors = NavigationBarItemDefaults.colors(
        selectedIconColor = StudioOrange,
        selectedTextColor = StudioOrange,
        indicatorColor = StudioOrange.copy(alpha = 0.14f)
    )

    NavigationBar(
        containerColor = MaterialTheme.colorScheme.surface,
        tonalElevation = 3.dp
    ) {
        NavigationBarItem(
            selected = currentRoute == StudioRoute.HOME,
            onClick = onSelectHome,
            icon = { Icon(Icons.Rounded.Home, contentDescription = "Home") },
            label = { Text("Home") },
            colors = itemColors
        )

        NavigationBarItem(
            selected = currentRoute == StudioRoute.SCANNER,
            onClick = onSelectScan,
            icon = { Icon(Icons.Rounded.DocumentScanner, contentDescription = "Scan") },
            label = { Text("Scan") },
            colors = itemColors
        )

        NavigationBarItem(
            selected = currentRoute == StudioRoute.TOOLS,
            onClick = onSelectTools,
            icon = { Icon(Icons.Rounded.Build, contentDescription = "Tools") },
            label = { Text("Tools") },
            colors = itemColors
        )

        NavigationBarItem(
            selected = currentRoute == StudioRoute.SCANS,
            onClick = onSelectScans,
            icon = {
                if (scansCount > 0) {
                    BadgedBox(
                        badge = {
                            Badge(containerColor = StudioOrange) {
                                Text(if (scansCount > 99) "99+" else scansCount.toString())
                            }
                        }
                    ) {
                        Icon(Icons.Rounded.FolderCopy, contentDescription = "Scans")
                    }
                } else {
                    Icon(Icons.Rounded.FolderCopy, contentDescription = "Scans")
                }
            },
            label = { Text("Scans") },
            colors = itemColors
        )
    }
}

private fun sharePdfFile(
    context: Context,
    repository: ScanRepository,
    title: String,
    pdfFile: File
) {
    try {
        val uri = repository.getShareableUri(pdfFile)
        val shareIntent = Intent(Intent.ACTION_SEND).apply {
            type = "application/pdf"
            putExtra(Intent.EXTRA_STREAM, uri)
            putExtra(Intent.EXTRA_SUBJECT, title)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        context.startActivity(Intent.createChooser(shareIntent, "Share $title"))
    } catch (_: Exception) {
        // Ignore if no share target is available.
    }
}
