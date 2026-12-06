package com.rajvarshith.studio.ui.theme

import android.app.Activity
import android.content.Context
import android.content.ContextWrapper
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.SideEffect
import androidx.compose.ui.platform.LocalView
import androidx.core.view.WindowCompat

enum class ThemePreference(val storageValue: String, val label: String) {
    SYSTEM("system", "System"),
    DARK("dark", "Dark"),
    LIGHT("light", "Light");

    fun next(): ThemePreference = when (this) {
        SYSTEM -> DARK
        DARK -> LIGHT
        LIGHT -> SYSTEM
    }

    companion object {
        fun fromStorageValue(value: String?): ThemePreference =
            entries.firstOrNull { it.storageValue == value } ?: SYSTEM
    }
}

class ThemePreferenceStore(context: Context) {
    private val prefs = context.applicationContext.getSharedPreferences(
        PREFS_NAME,
        Context.MODE_PRIVATE
    )

    fun getPreference(): ThemePreference {
        return ThemePreference.fromStorageValue(prefs.getString(KEY_THEME, ThemePreference.SYSTEM.storageValue))
    }

    fun setPreference(preference: ThemePreference) {
        prefs.edit().putString(KEY_THEME, preference.storageValue).apply()
    }

    companion object {
        private const val PREFS_NAME = "rajvarshith_studio_prefs"
        private const val KEY_THEME = "theme_preference"
    }
}

private val DarkColorScheme = darkColorScheme(
    primary = StudioOrange,
    onPrimary = PureWhite,
    primaryContainer = StudioOrangeContainerDark,
    onPrimaryContainer = StudioOrangeLight,
    secondary = StudioIndigoLight,
    onSecondary = Slate950,
    secondaryContainer = StudioIndigoContainerDark,
    onSecondaryContainer = StudioIndigoContainerLight,
    tertiary = StudioEmeraldLight,
    onTertiary = Slate950,
    tertiaryContainer = StudioEmeraldContainerDark,
    onTertiaryContainer = StudioEmeraldContainerLight,
    error = StudioRoseLight,
    onError = Slate950,
    errorContainer = StudioRoseContainerDark,
    onErrorContainer = StudioRoseContainerLight,
    background = Slate950,
    onBackground = Slate50,
    surface = Slate900,
    onSurface = Slate50,
    surfaceVariant = Slate800,
    onSurfaceVariant = Slate300,
    surfaceContainerLowest = Slate950,
    surfaceContainerLow = Slate900,
    surfaceContainer = Slate900,
    surfaceContainerHigh = Slate800,
    surfaceContainerHighest = Slate700,
    outline = Slate700,
    outlineVariant = Slate800
)

private val LightColorScheme = lightColorScheme(
    primary = StudioOrange,
    onPrimary = PureWhite,
    primaryContainer = StudioOrangeContainerLight,
    onPrimaryContainer = StudioOrangeDark,
    secondary = StudioIndigo,
    onSecondary = PureWhite,
    secondaryContainer = StudioIndigoContainerLight,
    onSecondaryContainer = StudioIndigoDark,
    tertiary = StudioEmerald,
    onTertiary = PureWhite,
    tertiaryContainer = StudioEmeraldContainerLight,
    onTertiaryContainer = StudioEmeraldDark,
    error = StudioRose,
    onError = PureWhite,
    errorContainer = StudioRoseContainerLight,
    onErrorContainer = StudioRoseDark,
    background = Slate50,
    onBackground = Slate900,
    surface = PureWhite,
    onSurface = Slate900,
    surfaceVariant = Slate100,
    onSurfaceVariant = Slate600,
    surfaceContainerLowest = PureWhite,
    surfaceContainerLow = Slate50,
    surfaceContainer = Slate100,
    surfaceContainerHigh = Slate200,
    surfaceContainerHighest = Slate300,
    outline = Slate300,
    outlineVariant = Slate200
)

@Composable
fun RajvarshithStudioTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    val colorScheme = if (darkTheme) DarkColorScheme else LightColorScheme
    val view = LocalView.current

    if (!view.isInEditMode) {
        SideEffect {
            val activity = view.context.findActivity()
            if (activity != null) {
                val controller = WindowCompat.getInsetsController(activity.window, view)
                controller.isAppearanceLightStatusBars = !darkTheme
                controller.isAppearanceLightNavigationBars = !darkTheme
            }
        }
    }

    MaterialTheme(
        colorScheme = colorScheme,
        typography = StudioTypography,
        content = content
    )
}

private tailrec fun Context.findActivity(): Activity? = when (this) {
    is Activity -> this
    is ContextWrapper -> baseContext.findActivity()
    else -> null
}
