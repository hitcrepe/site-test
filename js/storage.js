/* =====================================================================
   Displayd storage helper  (js/storage.js)
   Remembers things in the browser (localStorage) so pages can share them.

     Store.get('coins')              read a value
     Store.set('coins', 50)          save a value (true if it worked)
     Store.update('x', fn)           read, change, save
     Store.owns(item) / Store.buy(item)   shop and inventory
   ===================================================================== */
(function () {
  const PREFIX = 'displayd_';

  // what each key holds, and what a brand-new user starts with
  const defaults = () => ({
    onboarding:  null,                      // { skipped, answers, completedAt } once finished
    first_visit: false,
    profile:     { displayName: '', bio: '', email: '' },
    settings:    { notifyComments: true, notifyFriends: true, notifyNews: false, allowComments: true },
    shelf:       [null, null, null, null, null, null],   // item ids, one per slot
    inventory:   [],                        // ids of items bought in the shop
    coins:       0,
    gnomes:      0,
    comments:    {}                         // { shelfId: [ {user, text, time}, ... ] }
  });

  function get(key) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw === null ? defaults()[key] : JSON.parse(raw);
    } catch (err) {
      return defaults()[key];               // storage blocked or data damaged: start fresh
    }
  }

  function set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  function update(key, fn) {
    const next = fn(get(key));
    set(key, next);
    return next;
  }

  // ---------- shop / inventory ----------
  function owns(item) {
    return item.price === 0 || get('inventory').includes(item.id);
  }

  /** Returns { ok:true, coins } or { ok:false, reason:'owned' | 'coins' } */
  function buy(item) {
    if (get('inventory').includes(item.id)) return { ok: false, reason: 'owned' };
    const coins = get('coins');
    if (coins < item.price) return { ok: false, reason: 'coins' };
    set('coins', coins - item.price);
    update('inventory', function (list) { list.push(item.id); return list; });
    return { ok: true, coins: coins - item.price };
  }

  window.Store = { get: get, set: set, update: update, owns: owns, buy: buy };

  // ---------- page guard (runs while the <head> loads, before the page shows) ----------
  //   <html data-guard="needs-onboarding">   new users are sent to new_shelf.html
  //   <html data-guard="skip-if-onboarded">  finished users are sent to myshelf.html
  const mode = document.documentElement.getAttribute('data-guard');
  if (mode) {
    const done = !!get('onboarding');
    if (mode === 'needs-onboarding' && !done) location.replace('new_shelf.html');
    if (mode === 'skip-if-onboarded' && done) location.replace('myshelf.html');
  }
})();
