/* =====================================================================
   Displayd storage helper  (js/storage.js)

   The ONE place that knows how the site remembers things in the browser.
   Every page loads this file in the <head>, then uses Store.get / Store.set.
   Moving to a real database later means changing only this file.
   ===================================================================== */
(function () {
  const PREFIX = 'displayd_';   // every key is saved as displayd_<name>
  const SHELF_SLOTS = 6;        // number of slots on the shelf picture

  // What each key holds, and what a brand-new user starts with.
  const DEFAULTS = {
    onboarding:    null,        // { skipped, answers:{media,mood,style}, completedAt }
    first_visit:   false,       // true until the My Shelf welcome has been shown
    profile:       { displayName: '', bio: '', email: '' },
    settings:      {
      notifyComments: true,
      notifyFriends: true,
      notifyNews: false,
      shelfVisibility: 'public',   // public | friends | private
      allowComments: true
    },
    shelf:         new Array(SHELF_SLOTS).fill(null),  // item ids, one per slot
    inventory:     [],          // ids of items bought in the shop
    coins:         0,           // currency; gnomes give +100 each
    gnomes:        0,           // how many gnomes the user has caught
    saved_shelves: [],          // ids of community shelves the user saved
    liked_posts:   [],          // ids of community shelves the user liked
    comments:      {}           // { shelfId: [ {user, text, time}, ... ] }
  };

  const clone = (v) => (v === null || typeof v !== 'object') ? v : JSON.parse(JSON.stringify(v));
  const kind  = (v) => Array.isArray(v) ? 'array' : (v === null ? 'null' : typeof v);

  // Is browser storage usable at all? (private mode / blocked cookies can break it)
  const available = (function () {
    try {
      localStorage.setItem(PREFIX + '_test', '1');
      localStorage.removeItem(PREFIX + '_test');
      return true;
    } catch (err) { return false; }
  })();

  /** Read a value. Missing, corrupted or wrong-shaped data gives the default. */
  function get(key) {
    if (!(key in DEFAULTS)) console.warn('Store.get: unknown key "' + key + '"');
    const fallback = clone(DEFAULTS[key]);
    if (!available) return fallback;
    try {
      const raw = localStorage.getItem(PREFIX + key);
      if (raw === null) return fallback;
      const value = JSON.parse(raw);
      if (DEFAULTS[key] !== null && kind(value) !== kind(DEFAULTS[key])) return fallback;
      // objects: fill in fields added to the site after this was saved
      if (kind(fallback) === 'object') return Object.assign(fallback, value);
      return value;
    } catch (err) {
      return fallback;
    }
  }

  /** Save a value. Returns true if it worked, false if storage is blocked/full. */
  function set(key, value) {
    if (!available) return false;
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
      return true;
    } catch (err) { return false; }
  }

  /** Read, change, save:  Store.update('comments', c => { ...; return c; }) */
  function update(key, fn) {
    const next = fn(get(key));
    set(key, next);
    return next;
  }

  function remove(key) {
    if (!available) return;
    try { localStorage.removeItem(PREFIX + key); } catch (err) { /* ignore */ }
  }

  /** Add the id to a list if missing, remove it if present. Returns true if now in the list. */
  function toggle(key, id) {
    let present = false;
    update(key, function (list) {
      const i = list.indexOf(id);
      if (i === -1) { list.push(id); present = true; } else { list.splice(i, 1); }
      return list;
    });
    return present;
  }

  /** Forget everything (handy while testing as a brand-new user). */
  function resetAll() {
    if (!available) return;
    Object.keys(DEFAULTS).forEach(remove);
    try { localStorage.removeItem('myshelf'); } catch (err) { /* old key from earlier version */ }
  }

  // ---------- onboarding ----------
  function isOnboarded() { return !!get('onboarding'); }

  // ---------- shop / inventory ----------
  function owns(item) { return item.price === 0 || get('inventory').indexOf(item.id) !== -1; }

  /** Buy an item: { ok:true, coins } or { ok:false, reason:'owned'|'coins' } */
  function buy(item) {
    if (get('inventory').indexOf(item.id) !== -1) return { ok: false, reason: 'owned' };
    const coins = get('coins');
    if (coins < item.price) return { ok: false, reason: 'coins' };
    set('coins', coins - item.price);
    update('inventory', function (list) { list.push(item.id); return list; });
    return { ok: true, coins: coins - item.price };
  }

  // ---------- page guard ----------
  // <html data-guard="needs-onboarding">    -> new users are sent to new_shelf.html
  // <html data-guard="skip-if-onboarded">   -> finished users are sent to myshelf.html
  function guardTarget() {
    if (!available) return null;                 // can't remember anything, so don't redirect
    const mode = document.documentElement.getAttribute('data-guard');
    const done = isOnboarded();
    if (mode === 'needs-onboarding' && !done) return 'new_shelf.html';
    if (mode === 'skip-if-onboarded' && done) return 'myshelf.html';
    return null;
  }

  window.Store = {
    get: get, set: set, update: update, remove: remove, toggle: toggle,
    resetAll: resetAll, isOnboarded: isOnboarded, owns: owns, buy: buy,
    guardTarget: guardTarget, available: available, SHELF_SLOTS: SHELF_SLOTS
  };

  // runs immediately (this script sits in <head>), before the page paints
  const target = guardTarget();
  if (target) location.replace(target);
})();
