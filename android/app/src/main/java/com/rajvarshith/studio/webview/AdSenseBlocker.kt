package com.rajvarshith.studio.webview

import android.webkit.WebResourceResponse
import java.io.ByteArrayInputStream
import java.net.URI
import java.util.Locale

/**
 * Pure-Kotlin URL/host blocker preventing Google AdSense, DoubleClick, and related
 * ad networks from loading inside the Android WebView (complying with AdSense WebView policies).
 */
object AdSenseBlocker {

    private val blockedHosts = setOf(
        "pagead2.googlesyndication.com",
        "googlesyndication.com",
        "doubleclick.net",
        "googleadservices.com",
        "adservice.google.com",
        "fundingchoicesmessages.google.com",
        "googleads.g.doubleclick.net",
        "tpc.googlesyndication.com",
        "adtrafficquality.google",
        "ep1.adtrafficquality.google",
        "ep2.adtrafficquality.google"
    )

    private val blockedPathMarkers = listOf(
        "/pagead/js/adsbygoogle.js",
        "/pagead/show_ads.js",
        "/gpt/pubads_impl"
    )

    /**
     * Returns true when [url] belongs to a Google AdSense / DoubleClick / Google Ad Services
     * domain or known ad script path and must be blocked inside the WebView.
     */
    fun shouldBlockUrl(url: String?): Boolean {
        if (url.isNullOrBlank()) return false
        val trimmed = url.trim()
        val host = extractHost(trimmed) ?: return false

        val hostBlocked = blockedHosts.any { blocked ->
            host == blocked || host.endsWith(".$blocked")
        }
        if (hostBlocked) return true

        val lowerUrl = trimmed.lowercase(Locale.ROOT)
        if (host == "google.com" || host.endsWith(".google.com")) {
            if (blockedPathMarkers.any { lowerUrl.contains(it) }) {
                return true
            }
        }
        return false
    }

    /**
     * Extracts the lowercase host name using pure-JVM parsing (no Android Uri dependency)
     * so unit tests can execute on the JVM without Robolectric.
     */
    internal fun extractHost(rawUrl: String): String? {
        val candidate = if (rawUrl.startsWith("//")) "https:$rawUrl" else rawUrl
        try {
            val uri = URI(candidate)
            val parsedHost = uri.host
            if (!parsedHost.isNullOrBlank()) {
                return parsedHost.lowercase(Locale.ROOT).trimEnd('.')
            }
        } catch (_: Exception) {
            // Fall back to lightweight manual parsing for URLs with unescaped query characters.
        }

        val schemeIndex = candidate.indexOf("://")
        val afterScheme = if (schemeIndex >= 0) {
            candidate.substring(schemeIndex + 3)
        } else {
            return null
        }

        val authorityEnd = afterScheme.indexOfAny(charArrayOf('/', '?', '#'))
        val authority = if (authorityEnd >= 0) afterScheme.substring(0, authorityEnd) else afterScheme
        val withoutUserInfo = authority.substringAfterLast('@')
        val hostOnly = withoutUserInfo.substringBefore(':').trim().trimEnd('.')
        return hostOnly.takeIf { it.isNotEmpty() }?.lowercase(Locale.ROOT)
    }

    /**
     * Empty HTTP 204 response returned to WebView for blocked ad requests.
     */
    fun emptyBlockedResponse(): WebResourceResponse {
        return WebResourceResponse(
            "text/plain",
            "utf-8",
            204,
            "No Content",
            mapOf("Cache-Control" to "no-store"),
            ByteArrayInputStream(ByteArray(0))
        )
    }
}
