package com.rajvarshith.studio

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import com.rajvarshith.studio.ui.navigation.StudioNavHost
import com.rajvarshith.studio.ui.theme.RajvarshithStudioTheme
import com.rajvarshith.studio.ui.theme.ThemePreference
import com.rajvarshith.studio.ui.theme.ThemePreferenceStore

class MainActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        val themeStore = ThemePreferenceStore(this)

        setContent {
            var themePreference by remember { mutableStateOf(themeStore.getPreference()) }
            val systemDark = isSystemInDarkTheme()
            val isDarkTheme = when (themePreference) {
                ThemePreference.SYSTEM -> systemDark
                ThemePreference.DARK -> true
                ThemePreference.LIGHT -> false
            }

            RajvarshithStudioTheme(darkTheme = isDarkTheme) {
                StudioNavHost(
                    themePreference = themePreference,
                    isDarkTheme = isDarkTheme,
                    onCycleTheme = {
                        val next = themePreference.next()
                        themePreference = next
                        themeStore.setPreference(next)
                    }
                )
            }
        }
    }
}
