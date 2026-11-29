
/* =========================================
   MELLO - MAIN APPLICATION
   app.js | Version 1.0
========================================= */

(() => {

    "use strict";

    // =====================================
    // 1. APPLICATION STATE
    // =====================================

    const App = {

        currentScreen: "home",

        initialized: false,

        screens: [
            "home",
            "tasks",
            "shopping",
            "notes",
            "reminders",
            "backup"
        ]

    };


    // =====================================
    // 2. DOM HELPERS
    // =====================================

    function getElement(selector) {

        return document.querySelector(selector);

    }


    function getElements(selector) {

        return document.querySelectorAll(selector);

    }


    // =====================================
    // 3. SHOW APPLICATION MESSAGE
    // =====================================

    function showMessage(message) {

        let toast = getElement("#mello-toast");

        if (!toast) {

            toast = document.createElement("div");

            toast.id = "mello-toast";

            toast.setAttribute("role", "status");

            toast.setAttribute("aria-live", "polite");

            document.body.appendChild(toast);

        }

        toast.textContent = message;

        toast.classList.add("show");

        clearTimeout(toast._hideTimer);

        toast._hideTimer = setTimeout(() => {

            toast.classList.remove("show");

        }, 2800);

    }


    // =====================================
    // 4. NAVIGATION
    // =====================================

    function navigateTo(screenName) {

        if (!App.screens.includes(screenName)) {

            console.warn(
                "Unknown Mello screen:",
                screenName
            );

            return;

        }

        const target = getElement(
            `[data-screen="${screenName}"]`
        );

        if (!target) {

            console.error(
                `Screen "${screenName}" was not found.`
            );

            return;

        }

        // Hide all screens.

        getElements("[data-screen]").forEach(screen => {

            screen.hidden = true;

        });

        // Show selected screen.

        target.hidden = false;

        // Update navigation buttons.

        getElements("[data-view]").forEach(button => {

            const isActive =
                button.dataset.view === screenName;

            button.classList.toggle(
                "active",
                isActive
            );

            button.setAttribute(
                "aria-current",
                isActive ? "page" : "false"
            );

        });

        App.currentScreen = screenName;

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }


    // =====================================
    // 5. CONNECT NAVIGATION
    // =====================================

    function connectNavigation() {

        getElements("[data-view]").forEach(button => {

            button.addEventListener("click", () => {

                navigateTo(button.dataset.view);

            });

        });

        // Profile button opens Backup & Restore.

        const profileButton = getElement(
            ".profile-button"
        );

        if (profileButton) {

            profileButton.addEventListener(
                "click",
                () => navigateTo("backup")
            );

            profileButton.setAttribute(
                "aria-label",
                "Open backup and restore"
            );

        }

    }


    // =====================================
    // 6. CONNECT FEATURE MODULES
    // =====================================

    function connectFeatures() {

        Tasks.connectForm();

        Tasks.connectFilters();

        Shopping.connectForm();

        Notes.connectForm();

        Notes.connectSearch();

        Reminders.connectForm();

        Backup.connect();

    }


    // =====================================
    // 7. INITIALISE DATABASE
    // =====================================

    async function initialiseDatabase() {

        await MelloDB.init();

    }


    // =====================================
    // 8. INITIALISE ALL MODULES
    // =====================================

    async function initialiseModules() {

        await Tasks.init();

        await Shopping.init();

        await Notes.init();

        await Reminders.init();

    }


    // =====================================
    // 9. INITIALISE APPLICATION
    // =====================================

    async function initialiseApp() {

        if (App.initialized) return;

        try {

            document.body.classList.add(
                "app-loading"
            );

            // Start database first.

            await initialiseDatabase();

            // Load saved information.

            await initialiseModules();

            // Connect all forms and buttons.

            connectFeatures();

            // Connect screen navigation.

            connectNavigation();

            // Open home screen.

            navigateTo("home");

            App.initialized = true;

            document.body.classList.remove(
                "app-loading"
            );

            document.body.classList.add(
                "app-ready"
            );

            console.log("Mello is ready.");

        } catch (error) {

            console.error(
                "Mello initialisation failed:",
                error
            );

            document.body.classList.remove(
                "app-loading"
            );

            showStartupError();

        }

    }


    // =====================================
    // 10. STARTUP ERROR
    // =====================================

    function showStartupError() {

        const errorBox = document.createElement("div");

        errorBox.className = "mello-error";

        errorBox.setAttribute("role", "alert");

        errorBox.innerHTML = `
            <h2>Something went wrong</h2>
            <p>Mello couldn't start properly.</p>
            <p>Please reload the app and try again.</p>
            <button type="button" id="mello-retry">
                Try again
            </button>
        `;

        document.body.prepend(errorBox);

        const retryButton = getElement("#mello-retry");

        retryButton.addEventListener("click", () => {

            errorBox.remove();

            initialiseApp();

        });

    }


    // =====================================
    // 11. PUBLIC APPLICATION API
    // =====================================

    window.Mello = {

        navigate: navigateTo,

        showMessage,

        getCurrentScreen() {

            return App.currentScreen;

        },

        isReady() {

            return App.initialized;

        }

    };


    // =====================================
    // 12. START WHEN HTML IS READY
    // =====================================

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initialiseApp,
            { once: true }
        );

    } else {

        initialiseApp();

    }

})();
