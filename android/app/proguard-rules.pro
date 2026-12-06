# Keep WebView @JavascriptInterface methods for BlobDownloadBridge
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keepattributes *Annotation*

# Keep CameraX & ML Kit Document Scanner classes
-keep class com.google.mlkit.** { *; }
-dontwarn com.google.mlkit.**
