
/* =========================================
   MELLO - NOTES MANAGER
   notes.js | Version 1.0
========================================= */

const Notes = (() => {

    const STORE = "notes";

    let notes = [];
    let searchQuery = "";

    let initialized = false;


    // =====================================
    // 1. INITIALIZE NOTES
    // =====================================

    async function init() {

        if (initialized) return;

        if (!window.MelloDB) {
            throw new Error("MelloDB is not available.");
        }

        notes = await MelloDB.getAll(STORE);

        initialized = true;

        render();

    }


    // =====================================
    // 2. SAVE NOTE
    // =====================================

    async function save(note) {

        await MelloDB.put(STORE, note);

    }


    // =====================================
    // 3. CREATE NOTE
    // =====================================

    async function add(title, content) {

        title = String(title || "").trim();

        content = String(content || "").trim();

        if (!title) {
            throw new Error("Please enter a note title.");
        }

        if (!content) {
            throw new Error("Please enter some note content.");
        }

        const note = {

            id: crypto.randomUUID(),

            title,

            content,

            pinned: false,

            createdAt: new Date().toISOString(),

            updatedAt: new Date().toISOString()

        };

        await save(note);

        notes.unshift(note);

        render();

        return note;

    }


    // =====================================
    // 4. EDIT NOTE
    // =====================================

    async function update(id, title, content) {

        const note = notes.find(
            item => item.id === id
        );

        if (!note) return false;

        title = String(title || "").trim();

        content = String(content || "").trim();

        if (!title) {
            throw new Error("Please enter a note title.");
        }

        if (!content) {
            throw new Error("Please enter some note content.");
        }

        const updatedNote = {

            ...note,

            title,

            content,

            updatedAt: new Date().toISOString()

        };

        await save(updatedNote);

        notes = notes.map(item =>
            item.id === id ? updatedNote : item
        );

        render();

        return true;

    }


    // =====================================
    // 5. DELETE NOTE
    // =====================================

    async function remove(id) {

        const index = notes.findIndex(
            item => item.id === id
        );

        if (index === -1) return false;

        await MelloDB.remove(STORE, id);

        notes.splice(index, 1);

        render();

        return true;

    }


    // =====================================
    // 6. PIN / UNPIN NOTE
    // =====================================

    async function togglePin(id) {

        const note = notes.find(
            item => item.id === id
        );

        if (!note) return false;

        const updatedNote = {

            ...note,

            pinned: !note.pinned,

            updatedAt: new Date().toISOString()

        };

        await save(updatedNote);

        notes = notes.map(item =>
            item.id === id ? updatedNote : item
        );

        render();

        return true;

    }


    // =====================================
    // 7. SEARCH NOTES
    // =====================================

    function search(query) {

        searchQuery = String(query || "")
            .trim()
            .toLowerCase();

        render();

    }


    // =====================================
    // 8. GET FILTERED NOTES
    // =====================================

    function getFilteredNotes() {

        let filtered = [...notes];

        if (searchQuery) {

            filtered = filtered.filter(note => {

                return (
                    note.title.toLowerCase().includes(searchQuery) ||
                    note.content.toLowerCase().includes(searchQuery)
                );

            });

        }

        // Pinned notes first, then most recently updated.

        filtered.sort((a, b) => {

            if (a.pinned !== b.pinned) {
                return Number(b.pinned) - Number(a.pinned);
            }

            return new Date(b.updatedAt) -
                new Date(a.updatedAt);

        });

        return filtered;

    }


    // =====================================
    // 9. FORMAT DATE
    // =====================================

    function formatDate(dateString) {

        const date = new Date(dateString);

        if (Number.isNaN(date.getTime())) {
            return "";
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
    // 10. CREATE NOTE ELEMENT
    // =====================================

    function createNoteElement(note) {

        const card = document.createElement("article");

        card.className = "note-card";

        card.dataset.noteId = note.id;


        // Title

        const title = document.createElement("h3");

        title.textContent = note.title;


        // Content

        const content = document.createElement("p");

        content.textContent = note.content;


        // Date

        const date = document.createElement("p");

        date.className = "note-date";

        date.textContent = "Updated " +
            formatDate(note.updatedAt);


        // Actions

        const actions = document.createElement("div");

        actions.className = "note-card-actions";


        // Pin button

        const pinButton = document.createElement("button");

        pinButton.type = "button";

        pinButton.textContent = note.pinned
            ? "Unpin"
            : "Pin";

        pinButton.setAttribute(
            "aria-pressed",
            String(note.pinned)
        );

        pinButton.addEventListener("click", async () => {

            try {

                await togglePin(note.id);

            } catch (error) {

                console.error("Could not pin note:", error);

                alert("Couldn't update this note. Please try again.");

            }

        });


        // Edit button

        const editButton = document.createElement("button");

        editButton.type = "button";

        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {

            startEditing(note);

        });


        // Delete button

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", async () => {

            const confirmed = confirm(
                `Delete "${note.title}"?`
            );

            if (!confirmed) return;

            try {

                await remove(note.id);

            } catch (error) {

                console.error("Could not delete note:", error);

                alert("Couldn't delete this note. Please try again.");

            }

        });


        actions.append(
            pinButton,
            editButton,
            deleteButton
        );

        card.append(
            title,
            content,
            date,
            actions
        );

        return card;

    }


    // =====================================
    // 11. RENDER NOTES
    // =====================================

    function render() {

        const list = document.getElementById(
            "notes-list"
        );

        if (!list) return;

        list.replaceChildren();

        const filteredNotes = getFilteredNotes();

        if (filteredNotes.length === 0) {

            const empty = document.createElement("div");

            empty.className = "empty-state";

            empty.textContent = searchQuery
                ? "No notes match your search."
                : "No notes yet. Create your first note.";

            list.appendChild(empty);

            return;

        }

        filteredNotes.forEach(note => {

            list.appendChild(
                createNoteElement(note)
            );

        });

    }


    // =====================================
    // 12. START EDITING
    // =====================================

    function startEditing(note) {

        const idInput = document.getElementById(
            "note-id"
        );

        const titleInput = document.getElementById(
            "note-title"
        );

        const contentInput = document.getElementById(
            "note-content"
        );

        const saveButton = document.getElementById(
            "save-note"
        );

        const cancelButton = document.getElementById(
            "cancel-note-edit"
        );

        if (
            !idInput ||
            !titleInput ||
            !contentInput ||
            !saveButton ||
            !cancelButton
        ) {
            return;
        }

        idInput.value = note.id;

        titleInput.value = note.title;

        contentInput.value = note.content;

        saveButton.textContent = "Update note";

        cancelButton.hidden = false;

        titleInput.focus();

        const form = document.getElementById("note-form");

        if (form) {
            form.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        }

    }


    // =====================================
    // 13. RESET NOTE FORM
    // =====================================

    function resetForm() {

        const form = document.getElementById(
            "note-form"
        );

        const idInput = document.getElementById(
            "note-id"
        );

        const saveButton = document.getElementById(
            "save-note"
        );

        const cancelButton = document.getElementById(
            "cancel-note-edit"
        );

        if (form) form.reset();

        if (idInput) idInput.value = "";

        if (saveButton) {
            saveButton.textContent = "Save note";
        }

        if (cancelButton) {
            cancelButton.hidden = true;
        }

    }


    // =====================================
    // 14. CONNECT NOTE FORM
    // =====================================

    function connectForm() {

        const form = document.getElementById(
            "note-form"
        );

        if (!form) return;

        form.addEventListener("submit", async event => {

            event.preventDefault();

            const idInput = document.getElementById(
                "note-id"
            );

            const titleInput = document.getElementById(
                "note-title"
            );

            const contentInput = document.getElementById(
                "note-content"
            );

            if (!titleInput || !contentInput) return;

            const id = idInput ? idInput.value : "";

            const title = titleInput.value;

            const content = contentInput.value;

            const submitButton = document.getElementById(
                "save-note"
            );

            if (submitButton) {
                submitButton.disabled = true;
            }

            try {

                if (id) {

                    await update(id, title, content);

                } else {

                    await add(title, content);

                }

                resetForm();

            } catch (error) {

                console.error("Could not save note:", error);

                alert(error.message || "Couldn't save your note.");

            } finally {

                if (submitButton) {
                    submitButton.disabled = false;
                }

            }

        });


        // Cancel editing

        const cancelButton = document.getElementById(
            "cancel-note-edit"
        );

        if (cancelButton) {

            cancelButton.addEventListener(
                "click",
                resetForm
            );

        }

    }


    // =====================================
    // 15. CONNECT SEARCH
    // =====================================

    function connectSearch() {

        const searchInput = document.getElementById(
            "notes-search"
        );

        if (!searchInput) return;

        searchInput.addEventListener("input", event => {

            search(event.target.value);

        });

    }


    // =====================================
    // 16. PUBLIC API
    // =====================================

    return {

        init,

        add,

        update,

        remove,

        togglePin,

        search,

        getFilteredNotes,

        render,

        connectForm,

        connectSearch,

        resetForm

    };

})();


// Make Notes available to other scripts

window.Notes = Notes;
