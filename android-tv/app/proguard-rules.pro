# Keep WebView JavaScript interface classes if added later
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
