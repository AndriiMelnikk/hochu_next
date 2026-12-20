/**
 * Фото чернетки запиту для гостя. Бекенд приймає фото лише від залогіненого користувача,
 * тож гість обирає файли, ми тримаємо їх в IndexedDB (вона, на відміну від sessionStorage,
 * вміщує файли) і завантажуємо на сервер одразу після входу.
 */
const DB_NAME = 'shukayu-drafts';
const STORE = 'files';
const KEY = 'create-request-images';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>) {
  const db = await openDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const req = action(db.transaction(STORE, mode).objectStore(STORE));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}

export async function saveDraftImages(files: File[]): Promise<void> {
  try {
    if (files.length) await run('readwrite', (s) => s.put(files, KEY));
    else await run('readwrite', (s) => s.delete(KEY));
  } catch {
    // IndexedDB недоступна (приватний режим) — фото доведеться обрати ще раз
  }
}

export async function readDraftImages(): Promise<File[]> {
  if (typeof indexedDB === 'undefined') return [];
  try {
    const files = await run<File[] | undefined>('readonly', (s) => s.get(KEY));
    return Array.isArray(files) ? files : [];
  } catch {
    return [];
  }
}

export const clearDraftImages = () => saveDraftImages([]);
