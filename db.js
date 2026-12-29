/*
 * IndexedDB storage layer for Dongola Vehicle Registry
 * Supports tens of thousands of vehicles and offline sync queue,
 * with automatic migration from legacy localStorage and graceful fallback.
 */
(function (global) {
  const DB_NAME = 'dongola_vehicles_idb';
  const DB_VERSION = 1;
  const LEGACY_LS_KEY = 'dongola_vehicle_registry_pwa_v1';

  let dbInstance = null;
  let useFallback = false;
  const mem = { vehicles: new Map(), passages: new Map(), meta: new Map(), syncQueue: [] };
  let memQid = 1;

  function openDB() {
    if (dbInstance) return Promise.resolve(dbInstance);
    if (useFallback) return Promise.resolve(null);
    return new Promise((resolve) => {
      if (!('indexedDB' in global)) {
        useFallback = true;
        resolve(null);
        return;
      }
      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains('vehicles')) {
            const vs = db.createObjectStore('vehicles', { keyPath: 'id' });
            vs.createIndex('updatedAt', 'updatedAt', { unique: false });
            vs.createIndex('status', 'status', { unique: false });
          }
          if (!db.objectStoreNames.contains('passages')) {
            const ps = db.createObjectStore('passages', { keyPath: 'id' });
            ps.createIndex('vehicleId', 'vehicleId', { unique: false });
            ps.createIndex('timestamp', 'timestamp', { unique: false });
            ps.createIndex('checkpoint', 'checkpoint', { unique: false });
          }
          if (!db.objectStoreNames.contains('meta')) {
            db.createObjectStore('meta', { keyPath: 'key' });
          }
          if (!db.objectStoreNames.contains('syncQueue')) {
            db.createObjectStore('syncQueue', { keyPath: 'qid', autoIncrement: true });
          }
        };
        req.onsuccess = () => {
          dbInstance = req.result;
          resolve(dbInstance);
        };
        req.onerror = () => {
          useFallback = true;
          resolve(null);
        };
      } catch (err) {
        useFallback = true;
        resolve(null);
      }
    });
  }

  function txPromise(storeName, mode, fn) {
    return openDB().then((db) => {
      if (!db) return null;
      return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        let result;
        try {
          result = fn(store, tx);
        } catch (err) {
          reject(err);
          return;
        }
        tx.oncomplete = () => resolve(result && 'result' in result ? result.result : result);
        tx.onerror = () => reject(tx.error);
      });
    });
  }

  const DongolaDB = {
    async init() {
      await openDB();
      return !useFallback;
    },

    isIndexedDB() {
      return !useFallback;
    },

    async getAll(storeName) {
      if (useFallback) {
        if (storeName === 'syncQueue') return [...mem.syncQueue];
        return Array.from(mem[storeName].values());
      }
      const res = await txPromise(storeName, 'readonly', (s) => s.getAll());
      return res || [];
    },

    async put(storeName, item) {
      if (useFallback) {
        if (storeName === 'syncQueue') {
          const copy = { ...item, qid: item.qid || memQid++ };
          mem.syncQueue.push(copy);
          return copy.qid;
        }
        const key = storeName === 'meta' ? item.key : item.id;
        mem[storeName].set(key, item);
        return key;
      }
      return txPromise(storeName, 'readwrite', (s) => s.put(item));
    },

    async putMany(storeName, items) {
      if (!items || !items.length) return;
      if (useFallback) {
        items.forEach((item) => {
          const key = storeName === 'meta' ? item.key : item.id;
          mem[storeName].set(key, item);
        });
        return;
      }
      return openDB().then((db) => {
        if (!db) return;
        return new Promise((resolve, reject) => {
          const tx = db.transaction(storeName, 'readwrite');
          const store = tx.objectStore(storeName);
          for (let i = 0; i < items.length; i++) store.put(items[i]);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      });
    },

    async del(storeName, key) {
      if (useFallback) {
        if (storeName === 'syncQueue') {
          mem.syncQueue = mem.syncQueue.filter((q) => q.qid !== key);
          return;
        }
        mem[storeName].delete(key);
        return;
      }
      return txPromise(storeName, 'readwrite', (s) => s.delete(key));
    },

    async clear(storeName) {
      if (useFallback) {
        if (storeName === 'syncQueue') mem.syncQueue = [];
        else mem[storeName].clear();
        return;
      }
      return txPromise(storeName, 'readwrite', (s) => s.clear());
    },

    async getMeta(key, defaultVal = null) {
      if (useFallback) {
        const hit = mem.meta.get(key);
        return hit ? hit.value : defaultVal;
      }
      const res = await txPromise('meta', 'readonly', (s) => s.get(key));
      return res ? res.value : defaultVal;
    },

    async setMeta(key, value) {
      return this.put('meta', { key, value });
    },

    async enqueue(entry) {
      return this.put('syncQueue', {
        ...entry,
        createdAt: new Date().toISOString()
      });
    },

    async getQueue() {
      const items = await this.getAll('syncQueue');
      return items.sort((a, b) => (a.qid || 0) - (b.qid || 0));
    },

    async removeQueueItem(qid) {
      return this.del('syncQueue', qid);
    },

    async count(storeName) {
      if (useFallback) {
        if (storeName === 'syncQueue') return mem.syncQueue.length;
        return mem[storeName].size;
      }
      const res = await txPromise(storeName, 'readonly', (s) => s.count());
      return res || 0;
    },

    async migrateLegacyLocalStorage() {
      try {
        const migrated = await this.getMeta('migratedFromLS', false);
        if (migrated) return false;
        const raw = localStorage.getItem(LEGACY_LS_KEY);
        if (!raw) {
          await this.setMeta('migratedFromLS', true);
          return false;
        }
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.vehicles)) {
          const now = new Date().toISOString();
          const vs = parsed.vehicles.map((v) => ({ ...v, updatedAt: v.updatedAt || v.createdAt || now }));
          const ls = (parsed.logs || []).map((l) => ({ ...l, updatedAt: l.updatedAt || l.timestamp || now }));
          if (vs.length) await this.putMany('vehicles', vs);
          if (ls.length) await this.putMany('passages', ls);
          if (Array.isArray(parsed.checkpoints) && parsed.checkpoints.length) {
            await this.setMeta('checkpoints', parsed.checkpoints);
          }
          if (parsed.activeCheckpoint) {
            await this.setMeta('activeCheckpoint', parsed.activeCheckpoint);
          }
          await this.setMeta('migratedFromLS', true);
          return true;
        }
      } catch (e) {
        // ignore migration failure
      }
      await this.setMeta('migratedFromLS', true);
      return false;
    }
  };

  global.DongolaDB = DongolaDB;
})(window);
