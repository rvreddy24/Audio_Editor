package com.rajvarshith.studio.webview

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class AdSenseBlockerTest {

    @Test
    fun blocksKnownAdSenseAndDoubleClickHosts() {
        val blockedUrls = listOf(
            "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1234567890",
            "https://googlesyndication.com/pagead/gen_204",
            "https://tpc.googlesyndication.com/simgad/12345",
            "https://googleads.g.doubleclick.net/pagead/ads?client=ca-pub-1234",
            "https://securepubads.g.doubleclick.net/tag/js/gpt.js",
            "https://doubleclick.net/pixel",
            "https://www.googleadservices.com/pagead/conversion.js",
            "https://adservice.google.com/adsid/integrator.js",
            "https://fundingchoicesmessages.google.com/i/pub-1234?ers=1",
            "https://ep1.adtrafficquality.google/getconfig/sodar",
            "//pagead2.googlesyndication.com/pagead/js/adsbygoogle.js",
            "HTTPS://PAGEAD2.GOOGLESYNDICATION.COM/pagead/js/adsbygoogle.js"
        )

        blockedUrls.forEach { url ->
            assertTrue("Expected ad URL to be blocked: $url", AdSenseBlocker.shouldBlockUrl(url))
        }
    }

    @Test
    fun allowsStudioSiteAndTrustedAssetCdns() {
        val allowedUrls = listOf(
            "https://rajvarshith.com/",
            "https://rajvarshith.com/pdf/compress",
            "https://www.rajvarshith.com/image",
            "https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap",
            "https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfAZ9hiA.woff2",
            "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.min.mjs",
            "https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm/ffmpeg-core.wasm",
            "https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js"
        )

        allowedUrls.forEach { url ->
            assertFalse("Expected app/CDN URL to be allowed: $url", AdSenseBlocker.shouldBlockUrl(url))
        }
    }

    @Test
    fun handlesNullBlankAndNonHttpSchemesSafely() {
        assertFalse(AdSenseBlocker.shouldBlockUrl(null))
        assertFalse(AdSenseBlocker.shouldBlockUrl(""))
        assertFalse(AdSenseBlocker.shouldBlockUrl("   "))
        assertFalse(AdSenseBlocker.shouldBlockUrl("blob:https://rajvarshith.com/1234-5678"))
        assertFalse(AdSenseBlocker.shouldBlockUrl("data:application/pdf;base64,JVBERi0="))
        assertFalse(AdSenseBlocker.shouldBlockUrl("mailto:hello@rajvarshith.com"))
    }
}
