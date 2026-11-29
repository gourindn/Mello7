
/* =========================================
   MELLO - REMINDER MANAGER
   reminders.js | Version 1.0
========================================= */

const Reminders = (() => {

    const STORE = "reminders";

    let reminders = [];
    let initialized = false;


    // =====================================
    // 1. INITIALIZE REMINDERS
    // =====================================

    async function init() {

        if (initialized) return;

        if (!window.MelloDB) {
            throw new Error("MelloDB is not available.");
        }

        reminders = await MelloDB.getAll(STORE);

        initialized = true;error
        render();

    }


    // =====================================
    // 2. SAVE REMINDER
    // =====================================

    async function save(reminder) {

        await MelloDB.put(STORE, reminder);

    }


    // =====================================
    // 3. CREATE REMINDER
    // =====================================

    async function add(title, dateTime, description = "") {

        title = String(title || "").trim();

        description = String(description || "").trim();

        if (!title) {
            throw new Error("Please enter a reminder title.");
        }

        if (!dateTime) {
            throw new Error("Please select a reminder date and time.");
        }

        const date = new Date(dateTime);

        if (Number.isNaN(date.getTime())) {
            throw new Error("Please enter a valid date and time.");
        }

        const reminder = {

            id: crypto.randomUUID(),

            title,

            dateTime: date.toISOString(),

            description,

            notified: false,

            createdAt: new Date().toISOString()

        };

        await save(reminder);

        reminders.push(reminder);

        render();

        return reminder;

    }


    // =====================================
    // 4. DELETE REMINDER
    // =====================================

    async function remove(id) {

        const index = reminders.findIndex(
            reminder => reminder.id === id
        );

        if (index === -1) return false;

        await MelloDB.remove(STORE, id);

        reminders.splice(index, 1);

        render();

        return true;

    }


    // =====================================
    // 5. GET REMINDER COUNTS
    // =====================================

    function getCounts() {

        const now = Date.now();

        const upcoming = reminders.filter(
            reminder =>
                new Date(reminder.dateTime).getTime() >= now
        ).length;

        return {

            total: reminders.length,

            upcoming,

            past: reminders.length - upcoming

        };

    }


    // =====================================
    // 6. FORMAT DATE AND TIME
    // =====================================

    function formatDateTime(dateString) {

        const date = new Date(dateString);

        if (Number.isNaN(date.getTime())) {
            return "Invalid date";
        }

        return date.toLocaleString(
            undefined,
            {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "numeric",
                minute: "2-digit"
            }
        );

    }


    // =====================================
    // 7. CREATE REMINDER ELEMENT
    // =====================================

    function createReminderElement(reminder) {

        const element = document.createElement("article");

        element.className = "reminder-item";

        const title = document.createElement("h3");

        title.textContent = reminder.title;


        const date = document.createElement("p");

        date.textContent = "📅 " +
            formatDateTime(reminder.dateTime);


        const description = document.createElement("p");

        description.textContent =
            reminder.description || "No description";


        const deleteButton = document.createElement("button");

        deleteButton.type = "button";

        deleteButton.className = "delete-button";

        deleteButton.textContent = "Delete";

        deleteButton.setAttribute(
            "aria-label",
            `Delete reminder ${reminder.title}`
        );

        deleteButton.addEventListener("click", async () => {

            const confirmed = confirm(
                `Delete "${reminder.title}"?`
            );

            if (!confirmed) return;

            try {

                await remove(reminder.id);

            } catch (error) {

                console.error(
                    "Could not delete reminder:",
                    error
                );

                alert("Couldn't delete this reminder. Please try again.");

            }

        });


        element.append(
            title,
            date,
            description,
            deleteButton
        );

        return element;

    }


    // =====================================
    // 8. RENDER REMINDERS
    // =====================================

    function render() {

        const list = document.getElementById(
            "reminder-list"
        );

        if (!list) return;

        list.replaceChildren();

        const sortedReminders = [...reminders].sort(
            (a, b) =>
                new Date(a.dateTime) - new Date(b.dateTime)
        );

        if (sortedReminders.length === 0) {

            const empty = document.createElement("div");

            empty.className = "empty-state";

            empty.textContent =
                "No reminders yet. Add something you don't want to forget.";

            list.appendChild(empty);

            return;

        }

        sortedReminders.forEach(reminder => {

            list.appendChild(
                createReminderElement(reminder)
            );

        });

    }


    // =====================================
    // 9. CONNECT REMINDER FORM
    // =====================================

    function connectForm() {

        const form = document.getElementById(
            "reminder-form"
        );

        if (!form) return;

        form.addEventListener("submit", async event => {

            event.preventDefault();

            const titleInput = document.getElementById(
                "reminder-title"
            );

            const dateInput = document.getElementById(
                "reminder-date"
            );

            const descriptionInput = document.getElementById(
                "reminder-description"
            );

            if (!titleInput || !dateInput) return;

            const title = titleInput.value;

            const dateTime = dateInput.value;

            const description = descriptionInput
                ? descriptionInput.value
                : "";

            const submitButton = form.querySelector(
                'button[type="submit"]'
            );

            if (submitButton) {
                submitButton.disabled = true;
            }

            try {

                await add(
                    title,
                    dateTime,
                    description
                );

                form.reset();

                titleInput.focus();

            } catch (error) {

                console.error(
                    "Could not save reminder:",
                    error
                );

                alert(error.message || "Couldn't save reminder.");

            } finally {

                if (submitButton) {
                    submitButton.disabled = false;
                }

            }

        });

    }


    // =====================================
    // 10. REQUEST NOTIFICATION PERMISSION
    // =====================================

    async function requestNotificationPermission() {

        if (!("Notification" in window)) {

            return {
                supported: false,
                permission: "unsupported"
            };

        }

        if (Notification.permission === "granted") {

            return {
                supported: true,
                permission: "granted"
            };

        }

        if (Notification.permission === "denied") {

            return {
                supported: true,
                permission: "denied"
            };

        }

        const permission = await Notification.requestPermission();

        return {
            supported: true,
            permission
        };

    }


    // =====================================
    // 11. PUBLIC API
    // =====================================

    return {

        init,

        add,

        remove,

        getCounts,

        render,

        connectForm,

        requestNotificationPermission

    };

})();


// Make Reminders available to other scripts

window.Reminders = Reminders;
