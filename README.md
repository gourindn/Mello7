# Mello

A simple offline personal organizer that saves everything locally in your browser. No accounts, no backend, and it works without internet once loaded.

- **Live App:** https://gourindn.github.io/Mello7/
- **Repo:** https://github.com/gourindn/Mello7

## Features

- **Tasks:** Create to-do items with due dates and mark them complete.
- **Shopping List:** Track grocery items along with quantities.
- **Notes:** Create, edit, and search local notes.
- **Reminders:** Set date and time reminders.
- **Backup & Restore:** Export your data as a file and import it back when switching devices or clearing browser data.
- **Offline Support:** Works as an installable PWA using a service worker (`mello-cache-v3`) and IndexedDB.

## Tech Stack

- Vanilla HTML, CSS, and JavaScript (no frameworks or external dependencies)
- Service Worker & Web App Manifest for offline caching and installation
- IndexedDB for local storage
- Hosted on GitHub Pages

## File Structure

```text
Mello/
├── index.html          # Main UI and views
├── manifest.json       # PWA install config
├── service-worker.js   # Offline asset caching
├── version.json        # Version tracking
├── css/
│   └── style.css       # Styling and responsive layout
├── js/
│   ├── app.js          # Initialization, navigation, and event listeners
│   ├── database.js     # IndexedDB wrapper
│   ├── tasks.js        # Tasks module
│   ├── shopping.js     # Shopping list module
│   ├── notes.js        # Notes module
│   ├── reminders.js    # Reminders module
│   ├── backup.js       # JSON export and import
│   └── install.js      # PWA install prompt handling
└── assets/
    └── icons/          # App icons (192x192, 512x512)
```

## How to Run

### Use the hosted version
Open https://gourindn.github.io/Mello7/ in Chrome (or any modern browser) and select **Install app** / **Add to Home Screen** from the browser menu.

### Run locally
1. Clone the repository:
   ```bash
   git clone [https://github.com/gourindn/Mello7.git](https://github.com/gourindn/Mello7.git)
   ```
2. Serve the project folder with a local HTTP server (such as Acode Local Server, VS Code Live Server, or `npx serve`). Opening `index.html` directly via `file://` will not work because Service Workers and IndexedDB require `http://` or `https://`.

## License

MIT
