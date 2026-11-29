
/* =========================================
   MELLO - TASK MANAGER
   tasks.js | Version 1.0
========================================= */

const Tasks = (() => {

    const STORE = "tasks";

    let tasks = [];
    let currentFilter = "all";

    let initialized = false;


    // =====================================
    // 1. LOAD TASKS FROM DATABASE
    // =====================================

    async function init() {

        if (initialized) return;

        if (!window.MelloDB) {
            throw new Error("MelloDB is not available.");
        }

        tasks = await MelloDB.getAll(STORE);

        initialized = true;

        render();

    }


    // =====================================
    // 2. SAVE TASKS
    // =====================================

    async function save(task) {

        await MelloDB.put(STORE, task);

    }


    // =====================================
    // 3. ADD TASK
    // =====================================

    async function add(title, dueDate = "") {

        title = String(title || "").trim();

        if (!title) {
            throw new Error("Please enter a task name.");
        }

        const task = {

            id: crypto.randomUUID(),

            title: title,

            dueDate: dueDate || "",

            completed: false,

            createdAt: new Date().toISOString()

        };

        await save(task);

        tasks.unshift(task);

        render();

        return task;

    }


    // =====================================
    // 4. COMPLETE / UNCOMPLETE TASK
    // =====================================

    async function toggle(id) {

        const task = tasks.find(item => item.id === id);

        if (!task) return false;

        task.completed = !task.completed;

        await save(task);

        render();

        return true;

    }


    // =====================================
    // 5. DELETE TASK
    // =====================================

    async function remove(id) {

        const index = tasks.findIndex(
            item => item.id === id
        );

        if (index === -1) return false;

        await MelloDB.remove(STORE, id);

        tasks.splice(index, 1);

        render();

        return true;

    }


    // =====================================
    // 6. FILTER TASKS
    // =====================================

    function setFilter(filter) {

        const allowedFilters = [
            "all",
            "pending",
            "completed"
        ];

        if (!allowedFilters.includes(filter)) {
            return;
        }

        currentFilter = filter;

        render();

    }


    function getFilteredTasks() {

        if (currentFilter === "pending") {

            return tasks.filter(
                task => !task.completed
            );

        }

        if (currentFilter === "completed") {

            return tasks.filter(
                task => task.completed
            );

        }

        return [...tasks];

    }


    // =====================================
    // 7. GET TASK COUNTS
    // =====================================

    function getCounts() {

        const completed = tasks.filter(
            task => task.completed
        ).length;

        const pending = tasks.length - completed;

        return {

            total: tasks.length,

            pending: pending,

            completed: completed

        };

    }


    // =====================================
    // 8. FORMAT DATE
    // =====================================

    function formatDate(dateString) {

        if (!dateString) return "No due date";

        const date = new Date(
            dateString + "T00:00:00"
        );

        if (Number.isNaN(date.getTime())) {
            return "Invalid date";
        }

        return date.toLocaleDateString(
            undefined,
            {
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        );

    }


    // =====================================
    // 9. CREATE TASK ELEMENT
    // =====================================

    function createTaskElement(task) {

        const item = document.createElement("article");

        item.className = "task-item";

        if (task.completed) {
            item.classList.add("completed");
        }

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.setAttribute(
            "aria-label",
            `Mark ${task.title} as ${
                task.completed ? "pending" : "completed"
            }`
        );

        checkbox.addEventListener("change", async () => {

            try {
                await toggle(task.id);
            } catch (error) {
                console.error("Could not update task:", error);
                alert("Couldn't update this task. Please try again.");
                render();
            }

        });


        const content = document.createElement("div");

        content.className = "task-item-content";


        const title = document.createElement("h3");

        title.textContent = task.title;


        const date = document.createElement("p");

        date.textContent = formatDate(task.dueDate);


        content.append(title, date);


        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-button";

        deleteButton.type = "button";

        deleteButton.textContent = "Delete";

        deleteButton.setAttribute(
            "aria-label",
            `Delete task ${task.title}`
        );

        deleteButton.addEventListener("click", async () => {

            const confirmed = confirm(
                `Delete "${task.title}"?`
            );

            if (!confirmed) return;

            try {
                await remove(task.id);
            } catch (error) {
                console.error("Could not delete task:", error);
                alert("Couldn't delete this task. Please try again.");
            }

        });


        item.append(
            checkbox,
            content,
            deleteButton
        );

        return item;

    }


    // =====================================
    // 10. RENDER TASK LIST
    // =====================================

    function render() {

        const list = document.getElementById("task-list");

        if (!list) return;

        list.replaceChildren();

        const filteredTasks = getFilteredTasks();

        if (filteredTasks.length === 0) {

            const empty = document.createElement("div");

            empty.className = "empty-state";

            if (currentFilter === "pending") {

                empty.textContent = "You're all caught up! No pending tasks.";

            } else if (currentFilter === "completed") {

                empty.textContent = "No completed tasks yet.";

            } else {

                empty.textContent = "No tasks yet. Add your first task above.";

            }

            list.appendChild(empty);

        } else {

            filteredTasks.forEach(task => {

                list.appendChild(
                    createTaskElement(task)
                );

            });

        }

        updateCounts();

        updateFilters();

    }


    // =====================================
    // 11. UPDATE COUNTERS
    // =====================================

    function updateCounts() {

        const counts = getCounts();

        const pendingElement = document.getElementById(
            "task-pending-count"
        );

        const completedElement = document.getElementById(
            "task-completed-count"
        );

        const totalElement = document.getElementById(
            "task-total-count"
        );

        if (pendingElement) {
            pendingElement.textContent = counts.pending;
        }

        if (completedElement) {
            completedElement.textContent = counts.completed;
        }

        if (totalElement) {
            totalElement.textContent = counts.total;
        }

    }


    // =====================================
    // 12. UPDATE FILTER BUTTONS
    // =====================================

    function updateFilters() {

        document
            .querySelectorAll("[data-task-filter]")
            .forEach(button => {

                const active =
                    button.dataset.taskFilter === currentFilter;

                button.classList.toggle("active", active);

                button.setAttribute(
                    "aria-pressed",
                    String(active)
                );

            });

    }


    // =====================================
    // 13. CONNECT TASK FORM
    // =====================================

    function connectForm() {

        const form = document.getElementById("task-form");

        if (!form) return;

        form.addEventListener("submit", async event => {

            event.preventDefault();

            const titleInput = document.getElementById(
                "task-title"
            );

            const dateInput = document.getElementById(
                "task-date"
            );

            if (!titleInput) return;

            const title = titleInput.value.trim();

            const dueDate = dateInput
                ? dateInput.value
                : "";

            if (!title) {
                titleInput.focus();
                return;
            }

            const submitButton = form.querySelector(
                'button[type="submit"]'
            );

            if (submitButton) {
                submitButton.disabled = true;
            }

            try {

                await add(title, dueDate);

                form.reset();

                titleInput.focus();

            } catch (error) {

                console.error("Could not add task:", error);

                alert(
                    "Couldn't save your task. Please try again."
                );

            } finally {

                if (submitButton) {
                    submitButton.disabled = false;
                }

            }

        });

    }


    // =====================================
    // 14. CONNECT FILTER BUTTONS
    // =====================================

    function connectFilters() {

        document
            .querySelectorAll("[data-task-filter]")
            .forEach(button => {

                button.addEventListener("click", () => {

                    setFilter(
                        button.dataset.taskFilter
                    );

                });

            });

    }


    // =====================================
    // 15. PUBLIC API
    // =====================================

    return {

        init,

        add,

        toggle,

        remove,

        setFilter,

        getCounts,

        getFilteredTasks,

        render,

        connectForm,

        connectFilters

    };

})();


// Make Tasks available to other scripts

window.Tasks = Tasks;
