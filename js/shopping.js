
/* =========================================
   MELLO - SHOPPING MANAGER
   shopping.js | Version 1.0
========================================= */

const Shopping = (() => {

    const STORE = "shopping";

    let items = [];
    let initialized = false;


    // =====================================
    // 1. INITIALIZE SHOPPING LIST
    // =====================================

    async function init() {

        if (initialized) return;

        if (!window.MelloDB) {
            throw new Error("MelloDB is not available.");
        }

        items = await MelloDB.getAll(STORE);

        initialized = true;

        render();

    }


    // =====================================
    // 2. SAVE ITEM
    // =====================================

    async function save(item) {

        await MelloDB.put(STORE, item);

    }


    // =====================================
    // 3. ADD SHOPPING ITEM
    // =====================================

    async function add(name, quantity = 1) {

        name = String(name || "").trim();

        quantity = Number(quantity);

        if (!name) {
            throw new Error("Please enter an item name.");
        }

        if (
            !Number.isFinite(quantity) ||
            quantity < 1 ||
            !Number.isInteger(quantity)
        ) {
            throw new Error("Quantity must be a whole number of at least 1.");
        }

        const item = {

            id: crypto.randomUUID(),

            name: name,

            quantity: quantity,

            purchased: false,

            createdAt: new Date().toISOString()

        };

        await save(item);

        items.unshift(item);

        render();

        return item;

    }


    // =====================================
    // 4. TOGGLE PURCHASED STATUS
    // =====================================

    async function toggle(id) {

        const item = items.find(
            entry => entry.id === id
        );

        if (!item) return false;

        item.purchased = !item.purchased;

        await save(item);

        render();

        return true;

    }


    // =====================================
    // 5. DELETE ITEM
    // =====================================

    async function remove(id) {

        const index = items.findIndex(
            entry => entry.id === id
        );

        if (index === -1) return false;

        await MelloDB.remove(STORE, id);

        items.splice(index, 1);

        render();

        return true;

    }


    // =====================================
    // 6. GET SHOPPING COUNTS
    // =====================================

    function getCounts() {

        const purchased = items.filter(
            item => item.purchased
        ).length;

        return {

            total: items.length,

            purchased: purchased,

            remaining: items.length - purchased

        };

    }


    // =====================================
    // 7. CREATE SHOPPING ITEM ELEMENT
    // =====================================

    function createItemElement(item) {

        const element = document.createElement("article");

        element.className = "shopping-item";

        if (item.purchased) {
            element.classList.add("purchased");
        }


        // Checkbox

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";

        checkbox.checked = item.purchased;

        checkbox.setAttribute(
            "aria-label",
            `Mark ${item.name} as ${
                item.purchased ? "not purchased" : "purchased"
            }`
        );

        checkbox.addEventListener("change", async () => {

            try {

                await toggle(item.id);

            } catch (error) {

                console.error(
                    "Could not update shopping item:",
                    error
                );

                alert("Couldn't update this item. Please try again.");

                render();

            }

        });


        // Item information

        const content = document.createElement("div");

        content.className = "shopping-item-content";

        const title = document.createElement("h3");

        title.textContent = item.name;

        const quantity = document.createElement("p");

        quantity.textContent =
            `Quantity: ${item.quantity}`;

        content.append(title, quantity);


        // Delete button

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";

        deleteButton.className = "delete-button";

        deleteButton.textContent = "Delete";

        deleteButton.setAttribute(
            "aria-label",
            `Delete ${item.name}`
        );

        deleteButton.addEventListener("click", async () => {

            const confirmed = confirm(
                `Remove "${item.name}" from your shopping list?`
            );

            if (!confirmed) return;

            try {

                await remove(item.id);

            } catch (error) {

                console.error(
                    "Could not delete shopping item:",
                    error
                );

                alert("Couldn't delete this item. Please try again.");

            }

        });


        element.append(
            checkbox,
            content,
            deleteButton
        );

        return element;

    }


    // =====================================
    // 8. RENDER SHOPPING LIST
    // =====================================

    function render() {

        const list = document.getElementById(
            "shopping-list"
        );

        if (!list) return;

        list.replaceChildren();

        if (items.length === 0) {

            const empty = document.createElement("div");

            empty.className = "empty-state";

            empty.textContent =
                "Your shopping list is empty. Add your first item above.";

            list.appendChild(empty);

        } else {

            // Keep unfinished items above purchased items.

            const sortedItems = [...items].sort(
                (a, b) => Number(a.purchased) - Number(b.purchased)
            );

            sortedItems.forEach(item => {

                list.appendChild(
                    createItemElement(item)
                );

            });

        }

        updateCounts();

    }


    // =====================================
    // 9. UPDATE SUMMARY COUNTS
    // =====================================

    function updateCounts() {

        const counts = getCounts();

        const totalElement = document.getElementById(
            "shopping-total-count"
        );

        const purchasedElement = document.getElementById(
            "shopping-bought-count"
        );

        if (totalElement) {

            totalElement.textContent = counts.total;

        }

        if (purchasedElement) {

            purchasedElement.textContent = counts.purchased;

        }

    }


    // =====================================
    // 10. CONNECT SHOPPING FORM
    // =====================================

    function connectForm() {

        const form = document.getElementById(
            "shopping-form"
        );

        if (!form) return;

        form.addEventListener("submit", async event => {

            event.preventDefault();

            const nameInput = document.getElementById(
                "shopping-item"
            );

            const quantityInput = document.getElementById(
                "shopping-quantity"
            );

            if (!nameInput || !quantityInput) return;

            const name = nameInput.value.trim();

            const quantity = quantityInput.value;

            if (!name) {

                nameInput.focus();

                return;

            }

            const submitButton = form.querySelector(
                'button[type="submit"]'
            );

            if (submitButton) {
                submitButton.disabled = true;
            }

            try {

                await add(name, quantity);

                form.reset();

                quantityInput.value = "1";

                nameInput.focus();

            } catch (error) {

                console.error(
                    "Could not add shopping item:",
                    error
                );

                alert(error.message || "Couldn't save this item.");

            } finally {

                if (submitButton) {
                    submitButton.disabled = false;
                }

            }

        });

    }


    // =====================================
    // 11. PUBLIC API
    // =====================================

    return {

        init,

        add,

        toggle,

        remove,

        getCounts,

        render,

        connectForm

    };

})();


// Make Shopping available to other scripts

window.Shopping = Shopping;
