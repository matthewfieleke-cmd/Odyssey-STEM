# Odyssey for Microsoft Store (Windows 10 & Windows 11 — Best Graphics Tier)

This folder contains everything needed to publish the **full desktop-graphics version** of **Odyssey** (`https://matthewfieleke-cmd.github.io/Odyssey-STEM/`) to the **Microsoft Store**.

On Windows 10 and Windows 11 PCs, Odyssey automatically runs in its highest visual quality tier (`DESKTOP_DEFAULT_PROFILE`, `powerPreference: 'high-performance'` for discrete NVIDIA / AMD / Intel Arc GPUs):
- Full **`Odysseus-Explorer-v5-rev3.glb`** character rig (184,467 triangles, 11 animation clips, 14 GPU facial & robe morph targets)
- Full **195,792-triangle Gothic Great Hall** tracery, tierceron vaulting, and 46 floating candles
- Real-time **`2048×2048` soft directional shadows**, hardware **MSAA antialiasing**, **`16×` anisotropic filtering**, **`2048×2048` PBR textures** with `RoomEnvironment` image-based reflections, and **`2.0×` HiDPI / 4K pixel ratio**
- Windows 11 **Taskbar Jump List shortcuts** (right-click the taskbar icon to jump directly into the Great Hall, Chemistry, Physics, or Biology)
- **Automatic live updates**: just like the Fire TV wrapper, pushing updates to GitHub Pages updates every installed Windows PC automatically without needing to upload a new MSIX binary.

> **No keystore or certificate needed!** Unlike Amazon Appstore, Microsoft Partner Center **automatically signs** your uploaded `.msixbundle` with Microsoft’s official Store certificate.

---

## Step 1: Push Latest Changes & Wait for GitHub Pages Deploy
1. Sync/push this repository to GitHub so the upgraded `manifest.webmanifest`, `sw.js`, `privacy.html`, and `screenshots/` deploy to `https://matthewfieleke-cmd.github.io/Odyssey-STEM/`.
2. Wait ~1 minute for the **Deploy to GitHub Pages** workflow in your GitHub **Actions** tab to turn green.

---

## Step 2: Reserve Your App Name & Copy Your 3 Product Identity Values
1. Sign in to **[Microsoft Partner Center (Apps & Games)](https://partner.microsoft.com/dashboard/apps-and-games/overview)**.
2. Click **New product** → **MSIX or PWA app**.
3. Reserve your app name:
   - Try **`Odyssey`** first; if already claimed globally on Windows, reserve **`Odyssey STEM`** or **`Odyssey: Interactive STEM & Big History`** (remember the exact name you reserved).
4. In the left sidebar of your new app, open **Product management** → **Product Identity** and copy these 3 lines:
   - **`Package/Identity/Name`** *(e.g., `12345YourPublisher.Odyssey`)*
   - **`Package/Identity/Publisher`** *(e.g., `CN=XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX`)*
   - **`Package/Properties/PublisherDisplayName`** *(your Partner Center publisher display name)*

---

## Step 3: Build `Odyssey.msixbundle` on GitHub Actions (No Local Tools Needed)
1. Open your GitHub repository → **Actions** tab → **Build Microsoft Store MSIX** → **Run workflow**.
2. Paste your 3 values from Step 2:
   - **`package_id`** → `Package/Identity/Name`
   - **`publisher_id`** → `Package/Identity/Publisher` (`CN=...`)
   - **`publisher_display_name`** → `Package/Properties/PublisherDisplayName`
   - **`app_display_name`** → exact app name you reserved in Step 2 (default `Odyssey`)
3. Click **Run workflow**.
   - By default (`build_mode: auto`), the workflow waits up to 4 minutes for **PWABuilder** to warm up—and if PWABuilder’s cloud container is stuck warming up or offline, it **automatically falls back** to building **`Odyssey.msixbundle`** directly with Microsoft’s official **Windows SDK (`makeappx.exe` + `makepri.exe`)** on a Windows runner!
   - You can also choose `build_mode: native-windows` to skip PWABuilder completely for a fast, deterministic build.
   - Download the **`odyssey-microsoft-store-msix`** artifact ZIP and unzip it on your PC:
     - **`Odyssey.msixbundle`** — **upload this file to Partner Center** (modern Windows 10/11 Edge Hosted App/PWA package).
     - *(Optional, when built via PWABuilder)* **`Odyssey.classic.appxbundle`** — backward-compatible fallback for older Windows 10 releases.
     - *(Optional local test)* **`Odyssey.sideload.msix`** + **`install.ps1`** — lets you test locally on Windows 11 before submitting.

*(Alternative: You can also paste `https://matthewfieleke-cmd.github.io/Odyssey-STEM/` directly into **[PWABuilder.com](https://www.pwabuilder.com/)**, click **Package for stores → Windows → Generate Package**, and paste the exact same 3 Product Identity fields.)*

---

## Step 4: Upload Package & Store Assets in Partner Center
Start a new submission in Partner Center:

### 1. Pricing and availability
- **Markets:** All markets (or your chosen countries)
- **Base price:** Free

### 2. Properties
- **Category:** **Education** → Subcategory: **Science** (or **Instructional tools**)
- **Privacy Policy URL:** `https://matthewfieleke-cmd.github.io/Odyssey-STEM/privacy.html`
- **Website:** `https://matthewfieleke-cmd.github.io/Odyssey-STEM/`
- **System requirements (Recommended hardware notes):** Windows 10 version 19041.0 or higher / Windows 11; DirectX / WebGL 2 hardware-accelerated GPU; Keyboard & Mouse, Touch, or Xbox Controller.

### 3. Age ratings (IARC Questionnaire)
- Answer **No** to violence, fear, sexuality, gambling, profanity, user-to-user chat/sharing, location sharing, and in-app purchases. This yields **ESRB Everyone (E) / PEGI 3 / All Ages** automatically.

### 4. Packages
- Drag and drop **`Odyssey.msixbundle`** into the **Packages** upload box.
- Make sure **Windows 10/11 Desktop** is checked. (Uncheck Xbox / HoloLens unless you intend to test on them.)

### 5. Store listings → Images (Ready in `microsoft-store/store-assets/`)
Upload the pre-sized PNGs directly from this repository:

| Partner Center Slot | Dimensions | File in `microsoft-store/store-assets/` |
| :--- | :--- | :--- |
| **Store logos → 2:3 Poster Art** *(Required)* | `1440 × 2160` PNG | `poster-box-art-1440x2160.png` |
| **Store logos → 1:1 Box Art** | `1080 × 1080` PNG | `square-art-1080x1080.png` |
| **Store logos → App Tile / Icon** | `300 × 300` PNG | `store-logo-300x300.png` |
| **Supplemental Art → 16:9 Super Hero Art** *(No text)* | `1920 × 1080` PNG | `super-hero-art-1920x1080.png` |
| **Screenshots → Desktop** *(Upload all 6)* | `1920 × 1080` PNG | `screenshots/01-great-hall-pc.png` through `06-interactive-workbench-pc.png` |

---

## Step 5: Copy-Paste Microsoft Store Listing Text

### Short Description (≤ 200 characters)
```text
Step into a real-time 3D cathedral of science and explore 8 STEM & Big History worlds through hands-on interactive simulations and scroll-free visual lessons—with zero ads or tracking.
```

### Full Description
```text
Step inside Odyssey—an interactive 3D cathedral of science, engineering, mathematics, and cosmic history built for curious minds on Windows PC.

Walk freely through the sunlit Gothic Great Hall at full desktop 3D graphics quality—complete with real-time dynamic shadows, physically based reflections, and glowing portals leading into eight distinct worlds of discovery:

• Big History — Trace 13.8 billion years from the Big Bang and star formation to Earth, life, and human civilization.
• Biology — Step into the Gothic Botanical Glasshouse to explore cells, genetics, evolution, physiology, and ecosystems.
• Chemistry — Enter the Bioluminescent Crystal Sanctuary to test molecular motion, phase transitions, bonding, reactions, and equilibrium.
• Physics — Visit the Celestial Observatory to experiment with motion, forces, energy, waves, optics, and electromagnetism.
• Electrical Engineering — Probe voltage, current, logic gates, signals, and power inside an interactive circuit laboratory.
• Computer Engineering — Inspect binary logic, ALU datapaths, memory hierarchies, and processor architecture.
• Computer Science — Visualize algorithms, data structures, recursion, graphs, and computational thinking step by step.
• Mathematics — Build deep geometric and algebraic intuition across functions, calculus, probability, and linear transformations.

LEARN BY DOING — NEVER JUST PASSIVE READING
Every lesson in Odyssey is designed as a clean, scroll-free interactive workbench. Sweep temperatures across phases of matter, manipulate variables in real time, link particle models to symbolic equations, and check your understanding with immediate visual feedback.

BUILT FOR WINDOWS DESKTOP & PRIVACY
• Full Desktop 3D Graphics: Hardware-accelerated WebGL 2 with real-time soft shadows, PBR reflections, HiDPI/4K crispness, and smooth mouse, keyboard, touch, or Xbox controller navigation.
• Windows 11 Integration: Pin Odyssey to your Start menu or Taskbar and right-click for instant Jump List shortcuts straight into your favorite science chambers.
• Offline-Ready Progress: Your completed lessons and lab progress save automatically on your PC with local caching for fast launches.
• 100% Private & Ad-Free: No account required, no subscriptions, no ads, and zero personal data collection.
```

### Product Features / Key Bullets (up to 20 bullets, ≤ 200 chars each)
- Explore a real-time 3D Gothic Great Hall with full desktop shadows, PBR reflections, and portals into 8 STEM & Big History worlds
- Master Big History, Biology, Chemistry, Physics, Electrical Engineering, Computer Engineering, Computer Science, and Mathematics
- Hands-on interactive simulations and virtual lab workbenches inside every scroll-free lesson
- Seamless keyboard & mouse, touchscreen, and Xbox controller navigation on Windows 10 and Windows 11
- Windows 11 Taskbar Jump List shortcuts to launch straight into Chemistry, Physics, Biology, or the Great Hall
- Offline-capable local progress saving with zero accounts, zero ads, and zero personal data tracking

### Search Terms (up to 7 terms in Partner Center)
1. `STEM`
2. `Science`
3. `Physics`
4. `Chemistry`
5. `Mathematics`
6. `Biology`
7. `Computer Science`

### Notes for Certification (Optional box in Partner Center)
```text
Odyssey is a free, self-contained educational 3D STEM & Big History learning application. No sign-in or external hardware is required. Use mouse/scroll/WASD/arrow keys (or touch / Xbox controller) to walk through any glowing archway in the 3D Great Hall or use the top navigation bar to jump directly into any subject chamber and interactive lesson.
```
