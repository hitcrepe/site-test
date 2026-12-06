(function () {
  const slots = document.querySelectorAll(".slot");
  const picker = document.getElementById("picker");
  const pickerItems = document.getElementById("picker-items");

  if (!picker || !pickerItems) return;

  // needs js/storage.js and js/items.js loaded first
  const catalog = window.ITEMS || [];
  const byId = {};
  catalog.forEach(function (item) { byId[item.id] = item; });

  const ROOT = "../";            // this page lives in html/
  let activeSlot = null;         // the slot that was clicked

  function makeImg(item) {
    const img = document.createElement("img");
    img.src = ITEM_SRC(item, ROOT);
    img.alt = item.name;
    return img;
  }

  // build one button per item inside the popup
  catalog.forEach(function (item) {
    const btn = document.createElement("button");
    btn.title = item.name;
    btn.appendChild(makeImg(item));

    btn.addEventListener("click", function () {
      if (!activeSlot) return;
      placeItem(activeSlot, item);
      closePicker();
    });

    pickerItems.appendChild(btn);
  });

  function placeItem(slot, item) {
    slot.innerHTML = "";
    slot.dataset.item = item.id;
    slot.appendChild(makeImg(item));
    saveShelf();
  }

  function clearSlot(slot) {
    slot.innerHTML = "";
    delete slot.dataset.item;
  }

  slots.forEach(function (slot) {
    slot.addEventListener("click", function () {
      activeSlot = slot;
      picker.classList.add("open");
    });
  });

  function closePicker() {
    picker.classList.remove("open");
  }

  document.getElementById("picker-close").addEventListener("click", closePicker);

  picker.addEventListener("click", function (e) {
    if (e.target === picker) closePicker();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closePicker();
  });

  document.getElementById("picker-remove").addEventListener("click", function () {
    if (!activeSlot) return;
    clearSlot(activeSlot);
    saveShelf();
    closePicker();
  });

  // ---------- save and load so items stay after refresh ----------
  // saved as a list of item ids, one per slot:  ["plant", null, "candle_1", ...]
  function saveShelf() {
    const data = Array.from(slots).map(function (slot) {
      return slot.dataset.item || null;
    });
    Store.set("shelf", data);
  }

  // The old version saved image paths under the key "myshelf".
  // Convert them to ids once, then delete the old key.
  function migrateOldShelf() {
    let old = null;
    try { old = JSON.parse(localStorage.getItem("myshelf") || "null"); } catch (err) { return; }
    if (!Array.isArray(old)) return;

    if (!Store.get("shelf").some(Boolean)) {
      const converted = old.map(function (src) {
        if (!src) return null;
        const file = decodeURIComponent(src.split("/").pop());
        const match = catalog.find(function (item) {
          return item.file.split("/").pop() === file;
        });
        return match ? match.id : null;       // unknown images are dropped
      });
      Store.set("shelf", converted);
    }
    try { localStorage.removeItem("myshelf"); } catch (err) { /* ignore */ }
  }

  function loadShelf() {
    migrateOldShelf();
    const saved = Store.get("shelf");
    saved.forEach(function (id, i) {
      const item = byId[id];                  // unknown or removed ids are skipped
      if (item && slots[i]) {
        slots[i].dataset.item = item.id;
        slots[i].appendChild(makeImg(item));
      }
    });
  }

  loadShelf();
})();
