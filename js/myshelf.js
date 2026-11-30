// every image the user can pick from (all from your images folder)
const items = [
    "../images/fig-top-kv.png",
    "../images/instagram-logo.png",
    "../images/linkedin-logo.webp",
    "../images/noma.png",
    "../images/pixil-frame-0_13.png",
    "../images/pixil-frame-0_22.png",
    "../images/x-logo.png",
    "../images/pinky.png"
];

const slots = document.querySelectorAll(".slot");
const picker = document.getElementById("picker");
const pickerItems = document.getElementById("picker-items");

let activeSlot = null;   // the slot that was clicked

// build one button per image inside the popup
items.forEach(function (src) {
    const btn = document.createElement("button");
    const img = document.createElement("img");
    img.src = src;
    img.alt = "item";
    btn.appendChild(img);

    btn.addEventListener("click", function () {
        if (!activeSlot) return;
        placeItem(activeSlot, src);
        closePicker();
    });

    pickerItems.appendChild(btn);
});

// put an image into a slot
function placeItem(slot, src) {
    slot.innerHTML = "";
    const img = document.createElement("img");
    img.src = src;
    img.alt = "item";
    slot.appendChild(img);
    saveShelf();
}

// open the popup when a slot is clicked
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

// click the dark background to close
picker.addEventListener("click", function (e) {
    if (e.target === picker) closePicker();
});

// Escape closes it
document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closePicker();
});

// remove the item from the clicked slot
document.getElementById("picker-remove").addEventListener("click", function () {
    if (!activeSlot) return;
    activeSlot.innerHTML = "";
    saveShelf();
    closePicker();
});

// ---------- save and load so items stay after refresh ----------
function saveShelf() {
    const data = Array.from(slots).map(function (slot) {
        const img = slot.querySelector("img");
        return img ? img.getAttribute("src") : null;
    });
    localStorage.setItem("myshelf", JSON.stringify(data));
}

function loadShelf() {
    let saved = [];
    try {
        saved = JSON.parse(localStorage.getItem("myshelf") || "[]");
    } catch (err) {
        saved = [];
    }

    saved.forEach(function (src, i) {
        if (src && slots[i]) {
            const img = document.createElement("img");
            img.src = src;
            img.alt = "item";
            slots[i].appendChild(img);
        }
    });
}

loadShelf();