package com.rajvarshith.studio.ui.home

import android.content.res.Configuration
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material.icons.automirrored.rounded.MenuBook
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.BrightnessAuto
import androidx.compose.material.icons.rounded.Calculate
import androidx.compose.material.icons.rounded.DarkMode
import androidx.compose.material.icons.rounded.Description
import androidx.compose.material.icons.rounded.DocumentScanner
import androidx.compose.material.icons.rounded.FlashOn
import androidx.compose.material.icons.rounded.FolderCopy
import androidx.compose.material.icons.rounded.GraphicEq
import androidx.compose.material.icons.rounded.Image
import androidx.compose.material.icons.rounded.LightMode
import androidx.compose.material.icons.rounded.PictureAsPdf
import androidx.compose.material.icons.rounded.Share
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilledTonalIconButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.produceState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.rajvarshith.studio.scanner.engine.SavedDocument
import com.rajvarshith.studio.ui.theme.PureWhite
import com.rajvarshith.studio.ui.theme.RajvarshithStudioTheme
import com.rajvarshith.studio.ui.theme.Slate300
import com.rajvarshith.studio.ui.theme.Slate700
import com.rajvarshith.studio.ui.theme.Slate800
import com.rajvarshith.studio.ui.theme.Slate900
import com.rajvarshith.studio.ui.theme.Slate950
import com.rajvarshith.studio.ui.theme.StudioEmerald
import com.rajvarshith.studio.ui.theme.StudioIndigo
import com.rajvarshith.studio.ui.theme.StudioOrange
import com.rajvarshith.studio.ui.theme.StudioRose
import com.rajvarshith.studio.ui.theme.StudioSky
import com.rajvarshith.studio.ui.theme.StudioViolet
import com.rajvarshith.studio.ui.theme.ThemePreference
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File

private data class WorkstationCardItem(
    val title: String,
    val badge: String,
    val subtitle: String,
    val icon: ImageVector,
    val accentColor: Color,
    val onClick: () -> Unit
)

@Composable
fun HomeScreen(
    themePreference: ThemePreference,
    isDarkTheme: Boolean,
    recentScans: List<SavedDocument>,
    totalScansCount: Int,
    onCycleTheme: () -> Unit,
    onAutoScanClick: () -> Unit,
    onMlKitScanClick: () -> Unit,
    onOpenToolPath: (String) -> Unit,
    onOpenScansTab: () -> Unit,
    onOpenScanInPdfStudio: (SavedDocument) -> Unit,
    onShareScan: (SavedDocument) -> Unit,
    onEditScan: (SavedDocument) -> Unit,
    modifier: Modifier = Modifier
) {
    val workstations = listOf(
        WorkstationCardItem(
            title = "PDF Workstation",
            badge = "33 Tools",
            subtitle = "Merge, compress, sign & OCR",
            icon = Icons.Rounded.PictureAsPdf,
            accentColor = StudioRose,
            onClick = { onOpenToolPath("/pdf") }
        ),
        WorkstationCardItem(
            title = "Image Studio",
            badge = "22 Tools",
            subtitle = "Convert, resize, upscale & crop",
            icon = Icons.Rounded.Image,
            accentColor = StudioIndigo,
            onClick = { onOpenToolPath("/image") }
        ),
        WorkstationCardItem(
            title = "Audio & Video",
            badge = "FFmpeg Studio",
            subtitle = "Trim, master, denoise & transcode",
            icon = Icons.Rounded.GraphicEq,
            accentColor = StudioOrange,
            onClick = { onOpenToolPath("/audio") }
        ),
        WorkstationCardItem(
            title = "Calculators",
            badge = "22 Engines",
            subtitle = "Finance, acoustics & engineering",
            icon = Icons.Rounded.Calculate,
            accentColor = StudioEmerald,
            onClick = { onOpenToolPath("/calc") }
        ),
        WorkstationCardItem(
            title = "Technical Guides",
            badge = "6 Deep Guides",
            subtitle = "In-depth workflows & references",
            icon = Icons.AutoMirrored.Rounded.MenuBook,
            accentColor = StudioSky,
            onClick = { onOpenToolPath("/guides") }
        ),
        WorkstationCardItem(
            title = "My Scans",
            badge = if (totalScansCount == 1) "1 Saved" else "$totalScansCount Saved",
            subtitle = "Offline multi-page PDF library",
            icon = Icons.Rounded.FolderCopy,
            accentColor = StudioViolet,
            onClick = onOpenScansTab
        )
    )

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(18.dp)
    ) {
        item(key = "header") {
            StudioBrandHeader(
                themePreference = themePreference,
                isDarkTheme = isDarkTheme,
                onCycleTheme = onCycleTheme
            )
        }

        item(key = "scanner_hero") {
            DocumentScannerHeroCard(
                onAutoScanClick = onAutoScanClick,
                onMlKitScanClick = onMlKitScanClick
            )
        }

        if (recentScans.isNotEmpty()) {
            item(key = "recent_scans") {
                RecentScansSection(
                    recentScans = recentScans.take(8),
                    onViewAllClick = onOpenScansTab,
                    onEditScan = onEditScan,
                    onOpenInPdfStudio = onOpenScanInPdfStudio,
                    onShareScan = onShareScan
                )
            }
        }

        item(key = "workstations_heading") {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = "Studio Workstations",
                        style = MaterialTheme.typography.titleLarge,
                        color = MaterialTheme.colorScheme.onBackground
                    )
                    Text(
                        text = "80+ fast web & offline tools synced with rajvarshith.com",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }

        items(
            items = workstations.chunked(2),
            key = { row -> row.joinToString("_") { it.title } }
        ) { rowItems ->
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                rowItems.forEach { item ->
                    WorkstationCard(
                        item = item,
                        modifier = Modifier.weight(1f)
                    )
                }
                if (rowItems.size == 1) {
                    Spacer(modifier = Modifier.weight(1f))
                }
            }
        }

        item(key = "bottom_spacer") {
            Spacer(modifier = Modifier.height(8.dp))
        }
    }
}

@Composable
private fun StudioBrandHeader(
    themePreference: ThemePreference,
    isDarkTheme: Boolean,
    onCycleTheme: () -> Unit
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Box(
                modifier = Modifier
                    .size(44.dp)
                    .clip(RoundedCornerShape(14.dp))
                    .background(
                        Brush.linearGradient(
                            colors = listOf(StudioOrange, StudioIndigo)
                        )
                    ),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Rounded.AutoAwesome,
                    contentDescription = "Rajvarshith Studio",
                    tint = PureWhite,
                    modifier = Modifier.size(24.dp)
                )
            }
            Column {
                Text(
                    text = "Rajvarshith Studio",
                    style = MaterialTheme.typography.titleLarge,
                    color = MaterialTheme.colorScheme.onBackground
                )
                Text(
                    text = "rajvarshith.com",
                    style = MaterialTheme.typography.labelMedium,
                    color = StudioOrange
                )
            }
        }

        Surface(
            onClick = onCycleTheme,
            shape = RoundedCornerShape(50),
            color = MaterialTheme.colorScheme.surfaceVariant,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
        ) {
            Row(
                modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                val icon = when (themePreference) {
                    ThemePreference.DARK -> Icons.Rounded.DarkMode
                    ThemePreference.LIGHT -> Icons.Rounded.LightMode
                    ThemePreference.SYSTEM -> if (isDarkTheme) Icons.Rounded.DarkMode else Icons.Rounded.BrightnessAuto
                }
                Icon(
                    imageVector = icon,
                    contentDescription = "Switch theme",
                    tint = MaterialTheme.colorScheme.onSurface,
                    modifier = Modifier.size(18.dp)
                )
                Text(
                    text = themePreference.label,
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onSurface
                )
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun DocumentScannerHeroCard(
    onAutoScanClick: () -> Unit,
    onMlKitScanClick: () -> Unit
) {
    val heroGradient = Brush.linearGradient(
        colors = listOf(
            Slate900,
            Color(0xFF1A1F3C),
            Slate950
        )
    )

    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(24.dp),
        border = BorderStroke(1.dp, Slate700.copy(alpha = 0.7f)),
        colors = CardDefaults.cardColors(containerColor = Color.Transparent),
        elevation = CardDefaults.cardElevation(defaultElevation = 4.dp)
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(heroGradient)
                .padding(20.dp)
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Surface(
                        shape = RoundedCornerShape(50),
                        color = StudioOrange.copy(alpha = 0.18f),
                        border = BorderStroke(1.dp, StudioOrange.copy(alpha = 0.45f))
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(5.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.DocumentScanner,
                                contentDescription = null,
                                tint = StudioOrange,
                                modifier = Modifier.size(14.dp)
                            )
                            Text(
                                text = "NATIVE DOCUMENT SCANNER",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = StudioOrange
                            )
                        }
                    }
                }

                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(
                        text = "Scan Paper to Crisp PDF",
                        style = MaterialTheme.typography.headlineMedium,
                        color = PureWhite
                    )
                    Text(
                        text = "Real-time edge detection, automatic shutter capture, studio filters, and instant handoff to PDF Workstation.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = Slate300
                    )
                }

                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    listOf(
                        "Auto Edge & Corners",
                        "Auto Capture",
                        "6 Filters",
                        "Multi-Page PDF"
                    ).forEach { feature ->
                        Surface(
                            shape = RoundedCornerShape(50),
                            color = Slate800.copy(alpha = 0.9f),
                            border = BorderStroke(1.dp, Slate700)
                        ) {
                            Text(
                                text = feature,
                                style = MaterialTheme.typography.labelSmall,
                                color = PureWhite.copy(alpha = 0.92f),
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)
                            )
                        }
                    }
                }

                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Button(
                        onClick = onAutoScanClick,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(52.dp),
                        shape = RoundedCornerShape(16.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = StudioOrange,
                            contentColor = PureWhite
                        )
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.DocumentScanner,
                            contentDescription = null,
                            modifier = Modifier.size(20.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = "Auto Scan Document",
                            style = MaterialTheme.typography.labelLarge
                        )
                    }

                    OutlinedButton(
                        onClick = onMlKitScanClick,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(46.dp),
                        shape = RoundedCornerShape(14.dp),
                        border = BorderStroke(1.dp, StudioIndigo.copy(alpha = 0.65f)),
                        colors = ButtonDefaults.outlinedButtonColors(
                            containerColor = StudioIndigo.copy(alpha = 0.14f),
                            contentColor = PureWhite
                        )
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.FlashOn,
                            contentDescription = null,
                            tint = Color(0xFFA5B4FC),
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(
                            text = "ML Kit Quick Scan",
                            style = MaterialTheme.typography.labelLarge
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun WorkstationCard(
    item: WorkstationCardItem,
    modifier: Modifier = Modifier
) {
    Card(
        modifier = modifier
            .height(148.dp)
            .clickable(onClick = item.onClick),
        shape = RoundedCornerShape(20.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(14.dp),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.Top
            ) {
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(item.accentColor.copy(alpha = 0.14f)),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = item.icon,
                        contentDescription = item.title,
                        tint = item.accentColor,
                        modifier = Modifier.size(22.dp)
                    )
                }

                Surface(
                    shape = RoundedCornerShape(50),
                    color = item.accentColor.copy(alpha = 0.12f)
                ) {
                    Text(
                        text = item.badge,
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.SemiBold,
                        color = item.accentColor,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                    )
                }
            }

            Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                Text(
                    text = item.title,
                    style = MaterialTheme.typography.titleMedium,
                    color = MaterialTheme.colorScheme.onSurface,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Text(
                    text = item.subtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }
    }
}

@Composable
private fun RecentScansSection(
    recentScans: List<SavedDocument>,
    onViewAllClick: () -> Unit,
    onEditScan: (SavedDocument) -> Unit,
    onOpenInPdfStudio: (SavedDocument) -> Unit,
    onShareScan: (SavedDocument) -> Unit
) {
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "Recent Scans",
                style = MaterialTheme.typography.titleLarge,
                color = MaterialTheme.colorScheme.onBackground
            )
            TextButton(onClick = onViewAllClick) {
                Text(
                    text = "View All",
                    style = MaterialTheme.typography.labelLarge
                )
                Spacer(modifier = Modifier.width(4.dp))
                Icon(
                    imageVector = Icons.AutoMirrored.Rounded.ArrowForward,
                    contentDescription = null,
                    modifier = Modifier.size(16.dp)
                )
            }
        }

        LazyRow(
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            items(items = recentScans, key = { it.id }) { doc ->
                RecentScanCard(
                    document = doc,
                    onClick = { onEditScan(doc) },
                    onOpenInPdfStudio = { onOpenInPdfStudio(doc) },
                    onShare = { onShareScan(doc) }
                )
            }
        }
    }
}

@Composable
private fun RecentScanCard(
    document: SavedDocument,
    onClick: () -> Unit,
    onOpenInPdfStudio: () -> Unit,
    onShare: () -> Unit
) {
    val thumbnail by produceState<Bitmap?>(initialValue = null, key1 = document.thumbnailPath) {
        value = withContext(Dispatchers.IO) {
            decodeSampledThumbnail(document.thumbnailPath, maxPx = 280)
        }
    }

    Card(
        modifier = Modifier
            .width(172.dp)
            .clickable(onClick = onClick),
        shape = RoundedCornerShape(18.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
    ) {
        Column {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(108.dp)
                    .background(MaterialTheme.colorScheme.surfaceVariant),
                contentAlignment = Alignment.Center
            ) {
                if (thumbnail != null) {
                    Image(
                        bitmap = thumbnail!!.asImageBitmap(),
                        contentDescription = document.title,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize()
                    )
                } else {
                    Icon(
                        imageVector = Icons.Rounded.Description,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.size(36.dp)
                    )
                }

                Surface(
                    modifier = Modifier
                        .align(Alignment.TopEnd)
                        .padding(8.dp),
                    shape = RoundedCornerShape(50),
                    color = Slate950.copy(alpha = 0.78f)
                ) {
                    Text(
                        text = "${document.pageCount}p",
                        style = MaterialTheme.typography.labelSmall,
                        color = PureWhite,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                    )
                }
            }

            Column(
                modifier = Modifier.padding(10.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Text(
                    text = document.title,
                    style = MaterialTheme.typography.titleSmall,
                    color = MaterialTheme.colorScheme.onSurface,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Surface(
                        onClick = onOpenInPdfStudio,
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(10.dp),
                        color = StudioOrange.copy(alpha = 0.14f)
                    ) {
                        Text(
                            text = "PDF Studio",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.SemiBold,
                            color = StudioOrange,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 6.dp)
                        )
                    }

                    FilledTonalIconButton(
                        onClick = onShare,
                        modifier = Modifier.size(30.dp),
                        shape = CircleShape,
                        colors = IconButtonDefaults.filledTonalIconButtonColors(
                            containerColor = MaterialTheme.colorScheme.surfaceVariant
                        )
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Share,
                            contentDescription = "Share PDF",
                            modifier = Modifier.size(15.dp)
                        )
                    }
                }
            }
        }
    }
}

internal fun decodeSampledThumbnail(path: String, maxPx: Int): Bitmap? {
    if (path.isBlank()) return null
    val file = File(path)
    if (!file.exists() || !file.isFile) return null
    return try {
        val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        BitmapFactory.decodeFile(file.absolutePath, bounds)
        if (bounds.outWidth <= 0 || bounds.outHeight <= 0) return null

        var sampleSize = 1
        val maxDim = maxOf(bounds.outWidth, bounds.outHeight)
        while (maxDim / sampleSize > maxPx * 2) {
            sampleSize *= 2
        }
        val decodeOptions = BitmapFactory.Options().apply {
            inSampleSize = sampleSize
            inPreferredConfig = Bitmap.Config.RGB_565
        }
        BitmapFactory.decodeFile(file.absolutePath, decodeOptions)
    } catch (_: Exception) {
        null
    }
}

private val previewSampleDocs = listOf(
    SavedDocument(
        id = "preview-1",
        title = "Rental Agreement 2026",
        pdfPath = "",
        thumbnailPath = "",
        pageCount = 4,
        createdAtMillis = 1_760_000_000_000L,
        fileSizeBytes = 1_450_000L
    ),
    SavedDocument(
        id = "preview-2",
        title = "Invoice #4092",
        pdfPath = "",
        thumbnailPath = "",
        pageCount = 2,
        createdAtMillis = 1_759_900_000_000L,
        fileSizeBytes = 420_000L
    )
)

@Preview(name = "Home Light", showBackground = true, uiMode = Configuration.UI_MODE_NIGHT_NO)
@Composable
private fun HomeScreenLightPreview() {
    RajvarshithStudioTheme(darkTheme = false) {
        HomeScreen(
            themePreference = ThemePreference.LIGHT,
            isDarkTheme = false,
            recentScans = previewSampleDocs,
            totalScansCount = previewSampleDocs.size,
            onCycleTheme = {},
            onAutoScanClick = {},
            onMlKitScanClick = {},
            onOpenToolPath = {},
            onOpenScansTab = {},
            onOpenScanInPdfStudio = {},
            onShareScan = {},
            onEditScan = {}
        )
    }
}

@Preview(name = "Home Dark", showBackground = true, uiMode = Configuration.UI_MODE_NIGHT_YES)
@Composable
private fun HomeScreenDarkPreview() {
    RajvarshithStudioTheme(darkTheme = true) {
        HomeScreen(
            themePreference = ThemePreference.DARK,
            isDarkTheme = true,
            recentScans = previewSampleDocs,
            totalScansCount = previewSampleDocs.size,
            onCycleTheme = {},
            onAutoScanClick = {},
            onMlKitScanClick = {},
            onOpenToolPath = {},
            onOpenScansTab = {},
            onOpenScanInPdfStudio = {},
            onShareScan = {},
            onEditScan = {}
        )
    }
}
