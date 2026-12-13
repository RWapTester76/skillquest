/* Calendar history is authoritative in IndexedDB once its first transaction commits.
 * The legacy localStorage key is a read-only safety copy; never clear it.
 * A missing database record is different from an intentionally empty history.
 */
(() => {
  'use strict';
  const storeName = 'history';
  const recordKey = 'calendar-v1';
  let opening;

  function historyMap(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      throw new Error('Invalid calendar history');
    }
    return value;
  }

  function calendar(value) {
    historyMap(value?.completions);
    if (!Array.isArray(value.trainings) || !Array.isArray(value.fujiHistory)) throw new Error('Invalid calendar lists');
    return value.prs ? (historyMap(value.prs),value) : {...value,prs:historyMap(legacyValue('prs',{}))};
  }

  function legacyValue(key, fallback) {
    const raw = localStorage.getItem('as2_' + key);
    return raw === null ? fallback : JSON.parse(raw);
  }

  function legacyCalendar() {
    return calendar({
      completions:legacyValue('completions',{}),
      trainings:legacyValue('trainings',[]),
      fujiHistory:legacyValue('fujiHistory',[]),
      prs:legacyValue('prs',{})
    });
  }

  function database() {
    if (opening) return opening;
    opening = new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error('IndexedDB unavailable')); return; }
      const request = indexedDB.open('du-calendar-history', 1);
      let blocked = false;
      request.onupgradeneeded = () => request.result.createObjectStore(storeName);
      request.onblocked = () => { blocked = true; reject(new Error('Calendar database blocked')); };
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        if (blocked) { db.close(); return; }
        db.onversionchange = () => { db.close(); opening = null; };
        db.onclose = () => { opening = null; };
        resolve(db);
      };
    }).catch(error => { opening = null; throw error; });
    return opening;
  }

  async function access(edit) {
    const db = await database();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, edit ? 'readwrite' : 'readonly');
      const storage = transaction.objectStore(storeName);
      const request = storage.get(recordKey);
      let result, failure;
      transaction.oncomplete = () => resolve(result);
      transaction.onabort = () => reject(failure || transaction.error || new Error('Calendar transaction aborted'));
      request.onsuccess = () => {
        try {
          const fromDatabase = request.result !== undefined;
          const previous = fromDatabase ? calendar(request.result) : legacyCalendar();
          const next = edit ? edit(previous) : previous;
          if (edit && next !== previous) storage.put(calendar(next), recordKey);
          result = {value:next, changed:next !== previous};
        } catch (error) {
          failure = error;
          transaction.abort();
        }
      };
    });
  }

  window.duCalendarStorage = Object.freeze({read:() => access(null), update:access});
})();
