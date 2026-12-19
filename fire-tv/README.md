# Odyssey for Fire TV & Fire Stick (Hosted WebView APK)

This isolated Android wrapper launches the live GitHub Pages site (`https://matthewfieleke-cmd.github.io/Odyssey-STEM/`) fullscreen with hardware-accelerated WebGL, automatic D-pad/Back handling, Home-button audio pause compliance, offline retry UI, and Fire TV launcher/banner art.

It is completely separate from the Vite web app so `npm run build` and GitHub Pages stay clean, and updates you push to GitHub automatically appear on every installed Fire Stick without rebuilding the APK.

## 1. Quick test build on GitHub (no local tools needed)
1. Sync/push this repo to GitHub.
2. Open your repo on GitHub → **Actions** tab → **Build Fire TV APK** → **Run workflow**.
3. If signing secrets aren't added yet, it builds **`odyssey-firetv-debug-apk`** (`app-debug.apk`). Download it from the completed workflow run's **Artifacts** section.
4. Sideload onto your Fire Stick to test:
   - Turn on **Settings → My Fire TV → Developer Options → Apps from Unknown Sources** (or **ADB Debugging**).
   - Install with `adb connect <FIRE_STICK_IP>:5555 && adb install -r app-debug.apk`.
   - Test: opening intro film, Great Hall 3D frame rate, remote D-pad + **Back** button (closes lessons/dialogs first, confirms Exit on root), **Home** button (immediately silences audio), and a paired Bluetooth controller (Xbox/Luna).

## 2. Create your release keystore (one-time, for Amazon Appstore)
Run this once on any computer with Java installed (macOS/Windows/Linux), and **save the `.jks` file and passwords somewhere safe** (you'll need the exact same keystore for every future APK update):

```bash
keytool -genkeypair -v -keystore odyssey-firetv-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias odyssey
```

Convert it to a single-line base64 string:
- **macOS/Linux:** `base64 -i odyssey-firetv-release.jks | tr -d '\n'`
- **Windows PowerShell:** `[Convert]::ToBase64String([IO.File]::ReadAllBytes("odyssey-firetv-release.jks"))`

Add these 4 secrets in GitHub (**Repo → Settings → Secrets and variables → Actions → New repository secret**):
- `ANDROID_KEYSTORE_BASE64` — the base64 text from above
- `ANDROID_KEYSTORE_PASSWORD` — keystore password you chose
- `ANDROID_KEY_ALIAS` — `odyssey`
- `ANDROID_KEY_PASSWORD` — key password you chose

Re-run **Actions → Build Fire TV APK → Run workflow**. It now outputs **`odyssey-firetv-release-apk`** (`app-release.apk`), signed and ready for Amazon Appstore upload!

## 3. Submit to the Amazon Appstore
1. Sign up free at **https://developer.amazon.com/apps-and-games**.
2. Create a new **Android** app listing:
   - **App title:** `Odyssey`
   - **Category:** Education
   - **Target Devices:** Fire TV (select Fire TV / Fire Stick devices)
   - **Privacy Policy URL:** `https://matthewfieleke-cmd.github.io/Odyssey-STEM/privacy.html`
3. Upload assets:
   - **Binary:** `app-release.apk` from the GitHub Actions artifact
   - **Icon (`512×512`):** `fire-tv/store-assets/app-icon-512x512.png`
   - **Fire TV Banner / Promotional Graphic (`1280×720`):** `fire-tv/store-assets/fire-tv-banner-1280x720.png`
   - **Screenshots:** Take 3+ `1920×1080` landscape screenshots from the running app (Great Hall, Room of Lessons, Interactive Lesson).
4. Submit for certification. Amazon typically reviews Fire TV apps in a few days, specifically checking remote D-pad navigation, Back button behavior, and Home-button audio pause.

## Optional: Verify GitHub Pages URL before building
Make sure GitHub Pages is enabled (**Repo → Settings → Pages → Source: GitHub Actions**) and that `https://matthewfieleke-cmd.github.io/Odyssey-STEM/` loads cleanly with your latest changes before running the APK workflow.
