/*
 * Saved progress in localStorage: `pearl.save.v1`, or `pearl.save.test` with ?test in the address (so tests never
 * touch the owner's own save). Nothing here ever removes the real key: `wipe()` refuses unless this is the test slot.
 */
export const REAL_KEY = 'pearl.save.v1';
export const TEST_KEY = 'pearl.save.test';

export function makeSave(test) {
  const key = test ? TEST_KEY : REAL_KEY;
  let data = {};
  try {
    data = JSON.parse(localStorage.getItem(key) || '{}') || {};
  } catch {}
  const write = () => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {}
  };
  return {
    key,
    get data() {
      return data;
    },
    get: (k, d) => (k in data ? data[k] : d),
    set: (k, v) => {
      data[k] = v;
      write();
    },
    /** Empties the test slot. Does nothing outside ?test. */
    wipe: () => {
      if (key !== TEST_KEY) return false;
      data = {};
      try {
        localStorage.removeItem(TEST_KEY);
      } catch {}
      return true;
    },
  };
}
