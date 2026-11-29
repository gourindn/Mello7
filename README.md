# Mello

**A little help, every day.**

Mello is a lightweight, offline-first personal organiser built for everyday life. Whether you're jotting down quick notes, keeping track of daily tasks, or making a grocery run, everything stays right on your device. There are no accounts to create, no cloud tracking, and no internet connection required once you open it.

**Try it live:** https://gourindn.github.io/Mello7/  
**Source code:** https://github.com/gourindn/Mello7

---

## What It Does

- **Tasks:** Add what you need to get done, set due dates, and check things off as you go.
- **Shopping:** Keep your shopping lists organized with item quantities.
- **Notes:** Write, edit, and search through your personal notes anytime.
- **Reminders:** Set reminders with specific dates and times so nothing slips through the cracks.
- **Backup & Restore:** Export your data to a file whenever you want, and restore it easily if you switch devices.
- **Works Offline:** Built as a Progressive Web App (PWA), so you can install it straight to your phone or desktop home screen and use it without internet access.

---

## Built With

- **HTML, CSS & Vanilla JavaScript** — Kept fast and dependency-free.
- **IndexedDB** — Stores all your tasks, notes, and lists locally in the browser.
- **Service Worker & Web Manifest** — Handles offline caching and home screen installation.
- **GitHub Pages** — Hosts the live web app.

---

## Project Layout

Mello/
├── index.html          # Main app interface and screens
├── manifest.json       # Home screen install settings
├── service-worker.js   # Offline caching logic
├── version.json        # Version tracking
├── css/
│   └── style.css       # Layout, themes, and responsive design
├── js/
│   ├── app.js          # App startup, navigation, and event wiring
│   ├── database.js     # Local IndexedDB storage helper
│   ├── tasks.js        # Tasks feature
│   ├── shopping.js     # Shopping list feature
│   ├── notes.js        # Notes feature
│   ├── reminders.js    # Reminders feature
│   ├── backup.js       # Data export and restore
│   └── install.js      # PWA install prompt
└── assets/
    └── icons/          # App icons (192x192 and 512x512)

---

## Running It Yourself

**On your phone or browser:**
Just visit https://gourindn.github.io/Mello7/ in Chrome or another modern browser. Tap **Install app** (or **Add to Home Screen** in your browser menu) to save it like a regular app.

**For local development:**
1. Clone the repo:
   git clone https://github.com/gourindn/Mello7.git
2. Serve the folder using a local server (like Acode Local Server on Android, VS Code Live Server, or `npx serve`).
3. Open the local URL in your browser. *(Service Workers and IndexedDB require `http://` or `https://` and won't work if you open `index.html` directly as a local file.)*

---

## Your Data Stays Yours

Everything you save in Mello lives inside your browser's IndexedDB storage. Nothing gets uploaded to a server. If you plan on clearing your browser data or switching phones, use the **Backup & Restore** option inside the app to save a copy first.

---

## License

Open source under the MIT License.
