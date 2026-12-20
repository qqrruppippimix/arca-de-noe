// Caché sencilla en IndexedDB: guarda cada respuesta de API con fecha de caducidad.
// Si el navegador no permite IndexedDB, la web funciona igual, solo que sin caché.

const DB_NAME = 'arca-de-noe-cache';
const STORE = 'kv';
let dbPromise;

function openDB() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    }).catch(() => null);
  }
  return dbPromise;
}

export async function cacheGet(key) {
  try {
    const db = await openDB();
    if (!db) return null;
    return await new Promise(resolve => {
      const req = db.transaction(STORE).objectStore(STORE).get(key);
      req.onsuccess = () => {
        const v = req.result;
        resolve(v && v.exp > Date.now() ? v.data : null);
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function cacheSet(key, data, ttlMs) {
  try {
    const db = await openDB();
    if (!db) return;
    db.transaction(STORE, 'readwrite').objectStore(STORE).put({ data, exp: Date.now() + ttlMs }, key);
  } catch { /* sin caché */ }
}

export async function cacheClear() {
  try {
    const db = await openDB();
    if (!db) return;
    await new Promise(resolve => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).clear();
      tx.oncomplete = resolve;
      tx.onerror = resolve;
    });
  } catch { /* nada */ }
}
