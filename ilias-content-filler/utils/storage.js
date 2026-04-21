// utils/storage.js
// Cross-browser storage wrapper (Chrome MV3 + Firefox MV2)

const ILIASFillerStorage = (() => {
  // Firefox exposes `browser`, Chrome exposes `chrome`
  const api = typeof browser !== 'undefined'
    ? browser.storage.local
    : chrome.storage.local;

  return {
    /**
     * Get a single value by key.
     * @param {string} key
     * @returns {Promise<any>}
     */
    async get(key) {
      return new Promise((resolve) => {
        api.get(key, (result) => resolve(result ? result[key] : undefined));
      });
    },

    /**
     * Get multiple values by array of keys.
     * @param {string[]} keys
     * @returns {Promise<object>}
     */
    async getMultiple(keys) {
      return new Promise((resolve) => {
        api.get(keys, (result) => resolve(result || {}));
      });
    },

    /**
     * Set a value.
     * @param {string} key
     * @param {any} value
     */
    async set(key, value) {
      return new Promise((resolve) => {
        api.set({ [key]: value }, resolve);
      });
    },

    /**
     * Set multiple values at once.
     * @param {object} obj
     */
    async setMultiple(obj) {
      return new Promise((resolve) => {
        api.set(obj, resolve);
      });
    },

    /**
     * Remove a key.
     * @param {string} key
     */
    async remove(key) {
      return new Promise((resolve) => {
        api.remove(key, resolve);
      });
    }
  };
})();

// Make globally available for content scripts
window.ILIASFillerStorage = ILIASFillerStorage;
