
/* =========================================
   MELLO DATABASE
   IndexedDB Storage System
   Version 1.0
========================================= */

const MelloDB = (() => {

    const DB_NAME = "MelloDatabase";
    const DB_VERSION = 1;

    const STORES = [
        "tasks",
        "shopping",
        "notes",
        "reminders"
    ];

    let database = null;


    // =====================================
    // 1. OPEN DATABASE
    // =====================================

    function init() {

        return new Promise((resolve, reject) => {

            if (!("indexedDB" in window)) {
                reject(new Error(
                    "IndexedDB is not supported by this browser."
                ));
                return;
            }

            const request = indexedDB.open(
                DB_NAME,
                DB_VERSION
            );

            request.onupgradeneeded = (event) => {

                const db = event.target.result;

                STORES.forEach((storeName) => {

                    if (!db.objectStoreNames.contains(storeName)) {

                        db.createObjectStore(storeName, {
                            keyPath: "id"
                        });

                    }

                });

            };


            request.onsuccess = (event) => {

                database = event.target.result;

                database.onversionchange = () => {
                    database.close();
                    database = null;
                };

                resolve(database);

            };


            request.onerror = () => {

                reject(
                    request.error ||
                    new Error("Could not open Mello database.")
                );

            };


            request.onblocked = () => {

                console.warn(
                    "Mello database upgrade is blocked by another open tab."
                );

            };

        });

    }


    // =====================================
    // 2. CHECK DATABASE
    // =====================================

    function getDatabase() {

        if (!database) {
            throw new Error(
                "Mello database is not initialized. Call MelloDB.init() first."
            );
        }

        return database;

    }


    // =====================================
    // 3. VALIDATE STORE
    // =====================================

    function validateStore(storeName) {

        if (!STORES.includes(storeName)) {

            throw new Error(
                `Invalid Mello database store: ${storeName}`
            );

        }

    }


    // =====================================
    // 4. GET ALL RECORDS
    // =====================================

    function getAll(storeName) {

        validateStore(storeName);

        return new Promise((resolve, reject) => {

            let request;

            try {

                const db = getDatabase();

                const transaction = db.transaction(
                    storeName,
                    "readonly"
                );

                request = transaction
                    .objectStore(storeName)
                    .getAll();

            } catch (error) {

                reject(error);
                return;

            }

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = () => {
                reject(request.error);
            };

        });

    }


    // =====================================
    // 5. GET ONE RECORD
    // =====================================

    function get(storeName, id) {

        validateStore(storeName);

        return new Promise((resolve, reject) => {

            let request;

            try {

                const db = getDatabase();

                const transaction = db.transaction(
                    storeName,
                    "readonly"
                );

                request = transaction
                    .objectStore(storeName)
                    .get(id);

            } catch (error) {

                reject(error);
                return;

            }

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = () => {
                reject(request.error);
            };

        });

    }


    // =====================================
    // 6. SAVE OR UPDATE RECORD
    // =====================================

    function put(storeName, record) {

        validateStore(storeName);

        if (
            !record ||
            typeof record !== "object" ||
            record.id === undefined ||
            record.id === null
        ) {

            return Promise.reject(
                new Error("A record with an ID is required.")
            );

        }

        return new Promise((resolve, reject) => {

            let transaction;
            let request;

            try {

                const db = getDatabase();

                transaction = db.transaction(
                    storeName,
                    "readwrite"
                );

                request = transaction
                    .objectStore(storeName)
                    .put(record);

            } catch (error) {

                reject(error);
                return;

            }

            let result;

            request.onsuccess = () => {
                result = request.result;
            };

            transaction.oncomplete = () => {
                resolve(result);
            };

            transaction.onerror = () => {
                reject(
                    transaction.error ||
                    new Error("Could not save the record.")
                );
            };

            transaction.onabort = () => {
                reject(
                    transaction.error ||
                    new Error("Saving the record was cancelled.")
                );
            };

        });

    }


    // =====================================
    // 7. DELETE RECORD
    // =====================================

    function remove(storeName, id) {

        validateStore(storeName);

        return new Promise((resolve, reject) => {

            let transaction;

            try {

                const db = getDatabase();

                transaction = db.transaction(
                    storeName,
                    "readwrite"
                );

                transaction
                    .objectStore(storeName)
                    .delete(id);

            } catch (error) {

                reject(error);
                return;

            }

            transaction.oncomplete = () => {
                resolve(true);
            };

            transaction.onerror = () => {
                reject(transaction.error);
            };

            transaction.onabort = () => {
                reject(transaction.error);
            };

        });

    }


    // =====================================
    // 8. CLEAR A STORE
    // =====================================

    function clear(storeName) {

        validateStore(storeName);

        return new Promise((resolve, reject) => {

            let transaction;

            try {

                const db = getDatabase();

                transaction = db.transaction(
                    storeName,
                    "readwrite"
                );

                transaction
                    .objectStore(storeName)
                    .clear();

            } catch (error) {

                reject(error);
                return;

            }

            transaction.oncomplete = () => {
                resolve(true);
            };

            transaction.onerror = () => {
                reject(transaction.error);
            };

            transaction.onabort = () => {
                reject(transaction.error);
            };

        });

    }


    // =====================================
    // 9. COUNT RECORDS
    // =====================================

    function count(storeName) {

        validateStore(storeName);

        return new Promise((resolve, reject) => {

            let request;

            try {

                const db = getDatabase();

                const transaction = db.transaction(
                    storeName,
                    "readonly"
                );

                request = transaction
                    .objectStore(storeName)
                    .count();

            } catch (error) {

                reject(error);
                return;

            }

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = () => {
                reject(request.error);
            };

        });

    }


    // =====================================
    // 10. PUBLIC DATABASE API
    // =====================================

    return {

        init,
        getAll,
        get,
        put,
        remove,
        clear,
        count,

        stores: [...STORES]

    };

})();


// Make database available to other scripts

window.MelloDB = MelloDB;
