const DB_NAME = 'folio-library-db';
const DB_VERSION = 1;
const STORE_NAME = 'files';

export interface StoredLibraryFile {
    id: string;
    name: string;
    size: number;
    type: string;
    blob: Blob;
    addedAt: number;
}

function openLibraryDb(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        if (typeof indexedDB === 'undefined') {
            reject(new Error('IndexedDB is unavailable'));
            return;
        }
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME, { keyPath: 'id' });
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
    });
}

export async function loadLibraryFiles(): Promise<StoredLibraryFile[]> {
    try {
        const db = await openLibraryDb();
        return await new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readonly');
            const store = tx.objectStore(STORE_NAME);
            const request = store.getAll();
            request.onsuccess = () => {
                const items = (request.result as StoredLibraryFile[]) ?? [];
                items.sort((a, b) => a.addedAt - b.addedAt);
                resolve(items);
            };
            request.onerror = () => reject(request.error ?? new Error('Failed to read library files'));
        });
    } catch {
        return [];
    }
}

export async function saveLibraryFiles(items: StoredLibraryFile[]): Promise<void> {
    if (items.length === 0) return;
    try {
        const db = await openLibraryDb();
        await new Promise<void>((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            const store = tx.objectStore(STORE_NAME);
            for (const item of items) {
                store.put(item);
            }
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error ?? new Error('Failed to save library files'));
        });
    } catch {
        // Ignore storage quota errors gracefully
    }
}

export async function deleteLibraryFile(id: string): Promise<void> {
    try {
        const db = await openLibraryDb();
        await new Promise<void>((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            tx.objectStore(STORE_NAME).delete(id);
            tx.oncomplete = () => {
                db.close();
                resolve();
            };
            tx.onerror = () => {
                db.close();
                reject(tx.error ?? new Error('Failed to delete library file'));
            };
        });
    } catch {
        // Ignore storage errors gracefully
    }
}
