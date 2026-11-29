
/* =========================================
   MELLO - UPDATE MANAGER
   Version 1.1
========================================= */

(() => {
    "use strict";

    const CURRENT_VERSION = "1.0.0";

    let updateRegistration = null;
    let updateBanner = null;
    let updateButton = null;
    let isUpdating = false;
    let reloadOnControllerChange = false;

    // =====================================
    // CREATE NOTIFICATION
    // =====================================

    function createUpdateBanner() {

        updateBanner = document.createElement("div");

        updateBanner.id = "mello-update-banner";
        updateBanner.className = "mello-update-banner";
        updateBanner.hidden = true;

        updateBanner.innerHTML = `
            <div class="update-content">

                <strong id="update-title">
                    A new Mello update is available!
                </strong>

                <p id="update-message">
                    Update Mello to get the latest improvements.
                </p>

                <button
                    type="button"
                    id="update-button"
                >
                    Update Mello
                </button>

                <button
                    type="button"
                    id="update-dismiss"
                >
                    Later
                </button>

            </div>
        `;

        document.body.appendChild(updateBanner);

        updateButton = document.getElementById("update-button");

        document.getElementById("update-dismiss")
            .addEventListener("click", () => {

                updateBanner.hidden = true;

            });

        updateButton.addEventListener("click", installUpdate);
    }


    // =====================================
    // SHOW NOTIFICATION
    // =====================================

    function showUpdate(message) {

        if (!updateBanner) return;

        document.getElementById("update-message").textContent =
            message || "Update Mello to get the latest improvements.";

        updateBanner.hidden = false;
    }


    // =====================================
    // CHECK LATEST VERSION
    // =====================================

    async function checkForUpdates() {

        try {

            const response = await fetch("./version.json", {
                cache: "no-store"
            });
            console.log("Mello version response:", response.status);

            if (!response.ok) {
                throw new Error("Version check failed.");
            }

            const latest = await response.json();

            if (!latest.version) {
                throw new Error("Version number missing.");
            }

            if (latest.version !== CURRENT_VERSION) {

                showUpdate(
                    latest.message ||
                    "A newer version of Mello is available."
                );

            }

        } catch (error) {

            console.log("Mello update check:", error.message);

        }
    }


    // =====================================
    // WAIT FOR NEW SERVICE WORKER
    // =====================================

    function waitForInstallation(worker) {

        return new Promise(resolve => {

            if (
                worker.state === "installed" ||
                worker.state === "redundant"
            ) {
                resolve(worker.state);
                return;
            }

            worker.addEventListener("statechange", () => {

                if (
                    worker.state === "installed" ||
                    worker.state === "redundant"
                ) {
                    resolve(worker.state);
                }

            });

        });
    }


    // =====================================
    // INSTALL UPDATE
    // =====================================

    async function installUpdate() {

        if (isUpdating || !updateRegistration) {
            return;
        }

        isUpdating = true;

        updateButton.disabled = true;
        updateButton.textContent = "Checking...";

        try {

            await updateRegistration.update();

            let waitingWorker = updateRegistration.waiting;

            if (!waitingWorker && updateRegistration.installing) {

                const installingWorker =
                    updateRegistration.installing;

                const state = await waitForInstallation(
                    installingWorker
                );

                if (state === "redundant") {
                    throw new Error("Update installation failed.");
                }

                waitingWorker = updateRegistration.waiting;
            }

            if (!waitingWorker) {

                updateButton.disabled = false;
                updateButton.textContent = "Try again";

                document.getElementById("update-message").textContent =
                    "No new update was downloaded. Check your connection and try again.";

                isUpdating = false;
                return;
            }

            reloadOnControllerChange = true;

            updateButton.textContent = "Installing...";

            waitingWorker.postMessage({
                type: "SKIP_WAITING"
            });

        } catch (error) {

            console.error("Mello update error:", error);

            updateButton.disabled = false;
            updateButton.textContent = "Try again";

            document.getElementById("update-message").textContent =
                "Couldn't install the update. Please try again.";

            isUpdating = false;
            reloadOnControllerChange = false;

        }
    }


    // =====================================
    // WATCH FOR NEW SERVICE WORKER
    // =====================================

    function watchForUpdates() {

        updateRegistration.addEventListener(
            "updatefound",
            () => {

                const newWorker = updateRegistration.installing;

                if (!newWorker) return;

                newWorker.addEventListener("statechange", () => {

                    if (
                        newWorker.state === "installed" &&
                        navigator.serviceWorker.controller
                    ) {

                        showUpdate(
                            "A new version of Mello is ready to install."
                        );

                    }

                });

            }
        );

    }


    // =====================================
    // START UPDATE SYSTEM
    // =====================================

    async function init() {

        createUpdateBanner();
        showUpdate("Test notification — Mello update system.");

        if (!("serviceWorker" in navigator)) {
            return;
        }

        try {

            // Wait until the service worker is ready.

            updateRegistration = await navigator.serviceWorker.ready;

            // Reload only after the user chooses to update.

            navigator.serviceWorker.addEventListener(
                "controllerchange",
                () => {

                    if (reloadOnControllerChange) {
                        window.location.reload();
                    }

                }
            );

            watchForUpdates();

            // Check for an update already waiting.

            if (updateRegistration.waiting) {

                showUpdate(
                    "A new version of Mello is ready to install."
                );

            }

            // Check the published version.

            await checkForUpdates();

        } catch (error) {

            console.error("Mello update system:", error);

        }
    }


    // =====================================
    // INITIALIZE
    // =====================================

    if (document.readyState === "loading") {

        document.addEventListener("DOMContentLoaded", init);

    } else {

        init();

    }

})();
