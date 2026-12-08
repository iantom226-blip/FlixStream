# FlixStream Android TV App

A Kotlin Android TV / Google TV WebView wrapper configured for 16:9 widescreen televisions and D-pad remote control navigation.

## Customizing Your App Details

1. **Website URL** (`android-tv/app/src/main/java/com/flixstream/tvapp/MainActivity.kt`):
   Update `WEBSITE_URL` inside `companion object` to your live URL (already set to your app's URL).
2. **App Name** (`android-tv/app/src/main/res/values/strings.xml`):
   Change `<string name="app_name">FlixStream</string>` to your preferred app name.
3. **Package Name** (`android-tv/app/build.gradle.kts` & `MainActivity.kt`):
   - Update `namespace` and `applicationId` in `android-tv/app/build.gradle.kts`.
   - Move `MainActivity.kt` into the matching package folder and update its `package` line at the top.
4. **Replace the 320×180 TV Launcher Banner**:
   - Create a **320×180 px PNG** image (horizontal widescreen logo/banner).
   - Replace `android-tv/app/src/main/res/mipmap-xhdpi/tv_banner.png` with your file (keep the exact filename `tv_banner.png`).
   - Optionally replace `android-tv/app/src/main/res/mipmap-xhdpi/ic_launcher.png` with a **192×192 px PNG** square icon.

---

## Step-by-Step: Build the APK Automatically on GitHub

### 1. Push this project to GitHub
1. Create a new repository on [github.com](https://github.com/new) (for example, `flixstream-tv`).
2. In your project folder, run:
   ```bash
   git init
   git add .
   git commit -m "Initial Android TV app"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/flixstream-tv.git
   git push -u origin main
   ```

### 2. Run the Automated Build Workflow
1. Open your repository on GitHub and click the **Actions** tab at the top.
2. You will see **Build Android TV APK** running automatically (you can also click **Run workflow** anytime).
3. Wait ~2–3 minutes until the green checkmark appears.
4. You now have **two ways** to get the `.apk` link:
   - **Direct Download Link (Best for QR codes):** Click **Releases** on the right side of your GitHub repository page → open **FlixStream TV Latest APK** → right-click **`FlixStream-TV.apk`** and select **Copy link address**.
     Your direct URL looks like:
     `https://github.com/YOUR_USERNAME/flixstream-tv/releases/latest/download/FlixStream-TV.apk`
   - **Workflow Artifact:** Inside the completed workflow run, scroll down to **Artifacts** and download **`FlixStream-TV-APK`**.

---

## Step-by-Step: Download to Your Phone via QR Code & Install on Android TV

### 1. Generate a QR Code for Your Phone
1. Copy the direct release URL from GitHub:
   `https://github.com/YOUR_USERNAME/flixstream-tv/releases/latest/download/FlixStream-TV.apk`
2. Paste that link into any free QR generator (for example, **qr-code-generator.com**, **goqr.me**, or Chrome's built-in **Share → Create QR Code** button in the address bar).
3. Open your phone's **Camera** app, point it at the QR code, and tap the link to download `FlixStream-TV.apk` onto your phone.

### 2. Transfer & Install on Your Android TV / Google TV
1. On your Android TV, open the Google Play Store and install **Send Files to TV** (install it on your phone as well) **or** install **Downloader by AFTVnews** on your TV.
   - **Option A (Phone → TV via Send Files to TV):**
     Open **Send Files to TV** on both devices (same Wi-Fi), choose **Send** on your phone → pick `FlixStream-TV.apk` → choose **Receive** on your TV.
   - **Option B (Direct on TV via Downloader):**
     Open **Downloader** on your TV and enter the GitHub direct download URL directly.
2. On your TV, go to **Settings → Apps → Security & restrictions → Unknown sources** and allow installation from the file manager / Downloader app you used.
3. Open the transferred `FlixStream-TV.apk` file on your TV and select **Install**.
4. Open **FlixStream** directly from your Android TV home screen!
