
/* =========================================
   MELLO - BACKUP MANAGER
   backup.js | Version 1.0
========================================= */

const Backup = (() => {

    const VERSION = 1;

    const STORES = [
        "tasks",
        "shopping",
        "notes",
        "reminders"
    ];


    // =====================================
    // 1. CREATE BACKUP DATA
    // =====================================

    async function createBackup() {

        const data = {};

        for (const store of STORES) {

            data[store] = await MelloDB.getAll(store);

        }

        return {

            app: "Mello",

            version: VERSION,

            exportedAt: new Date().toISOString(),

            data

        };

    }


    // =====================================
    // 2. DOWNLOAD BACKUP FILE
    // =====================================

    async function exportBackup() {

        const backup = await createBackup();

        const json = JSON.stringify(
            backup,
            null,
            2
        );

        const blob = new Blob(
            [json],
            {
                type: "application/json"
            }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        const date = new Date()
            .toISOString()
            .slice(0, 10);

        link.href = url;

        link.download = `mello-backup-${date}.json`;

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);

        showStatus("Your Mello backup was exported successfully.");

        return true;

    }


    // =====================================
    // 3. VALIDATE BACKUP FILE
    // =====================================

    function validateBackup(backup) {

        if (
            !backup ||
            typeof backup !== "object" ||
            Array.isArray(backup)
        ) {
            throw new Error("Invalid backup file.");
        }

        if (backup.app !== "Mello") {

            throw new Error(
                "This file is not a Mello backup."
            );

        }

        if (
            !Number.isInteger(backup.version) ||
            backup.version !== VERSION
        ) {

            throw new Error(
                "This backup version is not supported."
            );

        }

        if (
            !backup.data ||
            typeof backup.data !== "object" ||
            Array.isArray(backup.data)
        ) {

            throw new Error(
                "Backup data is missing."
            );

        }

        for (const store of STORES) {

            if (!Array.isArray(backup.data[store])) {

                throw new Error(
                    `Invalid or missing ${store} data.`
                );

            }

            const ids = new Set();

            for (const record of backup.data[store]) {

                if (
                    !record ||
                    typeof record !== "object" ||
                    Array.isArray(record) ||
                    typeof record.id !== "string" ||
                    record.id.length === 0 ||
                    ids.has(record.id)
                ) {

                    throw new Error(
                        `Invalid record in ${store}.`
                    );

                }

                ids.add(record.id);

                if (
                    store === "tasks" &&
                    (
                        typeof record.title !== "string" ||
                        typeof record.completed !== "boolean" ||
                        typeof record.dueDate !== "string"
                    )
                ) {
                    throw new Error("Invalid task record.");
                }

                if (
                    store === "shopping" &&
                    (
                        typeof record.name !== "string" ||
                        !Number.isInteger(record.quantity) ||
                        record.quantity < 1 ||
                        typeof record.purchased !== "boolean"
                    )
                ) {
                    throw new Error("Invalid shopping record.");
                }

                if (
                    store === "notes" &&
                    (
                        typeof record.title !== "string" ||
                        typeof record.content !== "string" ||
                        typeof record.pinned !== "boolean"
                    )
                ) {
                    throw new Error("Invalid note record.");
                }

                if (
                    store === "reminders" &&
                    (
                        typeof record.title !== "string" ||
                        typeof record.dateTime !== "string" ||
                        Number.isNaN(Date.parse(record.dateTime)) ||
                        typeof record.description !== "string"
                    )
                ) {
                    throw new Error("Invalid reminder record.");
                }

            }

        }

        return true;

    }


    // =====================================
    // 4. READ BACKUP FILE
    // =====================================

    async function readBackupFile(file) {

        if (!file) {

            throw new Error(
                "Please select a backup file."
            );

        }

        if (!file.name.toLowerCase().endsWith(".json")) {

            throw new Error(
                "Please select a JSON backup file."
            );

        }

        if (file.size > 10 * 1024 * 1024) {

            throw new Error(
                "Backup file is too large. Maximum size is 10 MB."
            );

        }

        const text = await file.text();

        let backup;

        try {

            backup = JSON.parse(text);

        } catch {

            throw new Error(
                "The backup file contains invalid JSON."
            );

        }

        validateBackup(backup);

        return backup;

    }


    // =====================================
    // 5. RESTORE BACKUP
    // =====================================

    async function restoreBackup(file) {

        const backup = await readBackupFile(file);

        const confirmed = confirm(
            "Restoring this backup will replace your current Mello data. " +
            "Export a backup of your current data first if you want to keep it. " +
            "Continue?"
        );

        if (!confirmed) return false;

        // Save the current data in memory so a failed
        // restore can attempt to put it back.

        const previousData = {};

        for (const store of STORES) {

            previousData[store] = await MelloDB.getAll(store);

        }

        try {

            // Clear all stores.

            for (const store of STORES) {

                await MelloDB.clear(store);

            }

            // Import backup records.

            for (const store of STORES) {

                for (const record of backup.data[store]) {

                    await MelloDB.put(store, record);

                }

            }

        } catch (error) {

            console.error("Restore failed:", error);

            // Attempt to restore the previous data.

            try {

                for (const store of STORES) {

                    await MelloDB.clear(store);

                    for (const record of previousData[store]) {

                        await MelloDB.put(store, record);

                    }

                }

            } catch (rollbackError) {

                console.error(
                    "Could not restore previous data:",
                    rollbackError
                );

            }

            throw new Error(
                "Restore failed. Mello attempted to recover your previous data. Please check your data before continuing."
            );

        }

        // Refresh feature modules.

        if (window.Tasks) {
            await Tasks.init();
            Tasks.render();
        }

        if (window.Shopping) {
            await Shopping.init();
            Shopping.render();
        }

        if (window.Notes) {
            await Notes.init();
            Notes.render();
        }

        if (window.Reminders) {
            await Reminders.init();
            Reminders.render();
        }

        showStatus("Your Mello backup was restored successfully.");

        return true;

    }


    // =====================================
    // 6. STATUS MESSAGE
    // =====================================

    function showStatus(message, isError = false) {

        const status = document.getElementById(
            "backup-status"
        );

        if (!status) return;

        status.textContent = message;

        status.setAttribute(
            "role",
            "status"
        );

        status.style.color = isError
            ? "#B34C3E"
            : "#527C42";

    }


    // =====================================
    // 7. CONNECT EXPORT BUTTON
    // =====================================

    function connectExport() {

        const button = document.getElementById(
            "export-backup"
        );

        if (!button) return;

        button.addEventListener("click", async () => {

            button.disabled = true;

            try {

                await exportBackup();

            } catch (error) {

                console.error("Backup export failed:", error);

                showStatus(
                    error.message || "Backup export failed.",
                    true
                );

            } finally {

                button.disabled = false;

            }

        });

    }


    // =====================================
    // 8. CONNECT IMPORT BUTTON
    // =====================================

    function connectImport() {

        const input = document.getElementById(
            "import-backup"
        );

        const button = document.getElementById(
            "restore-backup"
        );

        if (!input || !button) return;

        button.addEventListener("click", async () => {

            const file = input.files[0];

            button.disabled = true;

            try {

                const restored = await restoreBackup(file);

                if (restored) {
                    input.value = "";
                }

            } catch (error) {

                console.error("Backup restore failed:", error);

                showStatus(
                    error.message || "Backup restore failed.",
                    true
                );

            } finally {

                button.disabled = false;

            }

        });

    }


    // =====================================
    // 9. CONNECT ALL BACKUP CONTROLS
    // =====================================

    function connect() {

        connectExport();

        connectImport();

    }


    // =====================================
    // 10. PUBLIC API
    // =====================================

    return {

        createBackup,

        exportBackup,

        validateBackup,

        readBackupFile,

        restoreBackup,

        connect,

        showStatus

    };

})();


// Make Backup available to other scripts

window.Backup = Backup;
