Mello 🌱

A little help, every day.

Mello is a little personal organiser I built to make everyday things easier to keep track of.

Sometimes it's a task you don't want to forget, something you need to buy, a note you want to save, or a reminder for later. I wanted a simple place where all of these things could live together.

That's how Mello started.

What can you do with Mello?

- Tasks – Add everyday tasks, set due dates and keep track of what needs to get done.
- Shopping – Make a shopping list and keep track of items and quantities.
- Notes – Write down thoughts, ideas or anything you want to remember.
- Reminders – Set reminders for things you don't want to miss.
- Backup & Restore – Create a backup of your information and restore it when needed.

Made to work offline

One thing I wanted for Mello was the ability to use it without always needing an internet connection.

Mello is built as an offline-first Progressive Web App (PWA). It uses IndexedDB to store information locally on the device and service workers to support offline access.

You can also install it on supported devices and use it like an app.

Built with

- HTML
- CSS
- JavaScript
- IndexedDB
- Service Workers
- Web App Manifest

Project structure

Mello/
├── index.html
├── manifest.json
├── service-worker.js
├── version.json
├── css/
│   └── style.css
├── js/
│   ├── database.js
│   ├── tasks.js
│   ├── shopping.js
│   ├── notes.js
│   ├── reminders.js
│   ├── backup.js
│   ├── app.js
│   ├── install.js
│   └── updates.js
└── assets/
    └── icons/
        ├── icon-192.png
        └── icon-512.png

Running Mello locally

Want to try it out?

1. Clone or download this repository.
2. Open the project folder in a code editor.
3. Start a local development server.
4. Open the local URL in your browser.

A local server is recommended because features like service workers and PWA installation require HTTPS or localhost.

A little about the project

Mello is built around a simple idea: everyday organisation doesn't need to be complicated.

I wanted the app to feel comfortable to use, with a clean interface, soft colours and straightforward features.

It's a project I've enjoyed building, experimenting with and improving along the way.

Thanks for checking out Mello! 🌱

---

Mello — A little help, every day.