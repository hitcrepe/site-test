(function () {

  const inHtmlFolder = window.location.pathname.includes("/html/");
  const root = inHtmlFolder ? "../" : "";

  const GNOME_SIZE = 150;
  const FIRST_WAIT = 2000;
  const MIN_WAIT = 10000;
  const MAX_WAIT = 25000;

 
  const GNOME_TYPES = {
    normal: {
      chance: 90,
      reward: 100,
      minRun: 6000,
      maxRun: 11000,
      images: [
        root + "images/items/normal.png",
        root + "images/logos/noma.png",
        root + "images/noma.png"
      ],
      fallback: "gnom",
      glow: false,
      storeKey: "gnomes"
    },
    rare: {
      chance: 10,
      reward: 500,
      minRun: 3500,            // rare gnomes are faster, so harder to catch
      maxRun: 6000,
      images: [
        root + "images/items/rare.png"
      ],
      fallback: "rare gnom",
      glow: true,
      storeKey: "rareGnomes"
    }
  };

  // pick a type using the weights above
  function rollType() {
    const names = Object.keys(GNOME_TYPES);
    let total = 0;
    names.forEach(function (n) { total += GNOME_TYPES[n].chance; });

    let roll = Math.random() * total;
    for (let i = 0; i < names.length; i++) {
      roll -= GNOME_TYPES[names[i]].chance;
      if (roll < 0) return names[i];
    }
    return "normal";
  }

  const style = document.createElement("style");
  style.textContent = `
    .gnome {
      position: fixed;
      left: 0;
      z-index: 40;                 /* under the navbar and sidebar */
      width: ${GNOME_SIZE}px;
      height: ${GNOME_SIZE}px;
      padding: 0;
      border: none;
      background: none;
      cursor: pointer;
      transition: opacity 0.4s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: ${GNOME_SIZE * 0.8}px;
      line-height: 1;
    }
    .gnome img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      display: block;
      image-rendering: pixelated;
      animation: gnome-run 0.3s ease-in-out infinite alternate;
    }
    .gnome .gnome-fallback {
      animation: gnome-run 0.3s ease-in-out infinite alternate;
    }
    @keyframes gnome-run {
      from { transform: translateY(0) rotate(-5deg); }
      to   { transform: translateY(-7px) rotate(5deg); }
    }
    .gnome:hover img,
    .gnome:hover .gnome-fallback {
      filter: brightness(1.2);
    }
    .gnome.collected {
      opacity: 0;
    }

    /* rare gnome: soft golden glow */
    .gnome.rare img,
    .gnome.rare .gnome-fallback {
      filter: drop-shadow(0 0 8px #ffd95a) drop-shadow(0 0 16px #ffb830);
      animation: gnome-run 0.2s ease-in-out infinite alternate,
                 gnome-glow 1.2s ease-in-out infinite alternate;
    }
    .gnome.rare:hover img,
    .gnome.rare:hover .gnome-fallback {
      filter: drop-shadow(0 0 10px #ffd95a) drop-shadow(0 0 20px #ffb830) brightness(1.2);
    }
    @keyframes gnome-glow {
      from { opacity: 0.85; }
      to   { opacity: 1; }
    }
  `;
  document.head.appendChild(style);

  // remember how many gnomes were caught, and pay the reward
  function collect(type) {
    const cfg = GNOME_TYPES[type];
    if (window.Store) {
      Store.update(cfg.storeKey, function (n) { return (n || 0) + 1; });
    }
    if (window.Coins) Coins.add(cfg.reward);
    else console.warn("gnome.js: load js/coins.js so gnomes can give coins.");
  }

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  function buildPicture(cfg) {
    const img = document.createElement("img");
    img.alt = "";
    let attempt = 0;

    img.addEventListener("error", function () {
      attempt++;
      if (attempt < cfg.images.length) {
        img.src = cfg.images[attempt];
      } else {
        const fallback = document.createElement("span");
        fallback.className = "gnome-fallback";
        fallback.textContent = cfg.fallback;
        img.replaceWith(fallback);
        console.warn("gnome.js: no gnome image found. Tried: " + cfg.images.join(", "));
      }
    });

    img.src = cfg.images[0];
    return img;
  }

  let running = false;

  function spawn(forcedType) {
    if (running) return;
    running = true;

    const type = GNOME_TYPES[forcedType] ? forcedType : rollType();
    const cfg = GNOME_TYPES[type];
    console.log("gnome.js: a " + type + " gnome is running!");

    const goingRight = Math.random() < 0.5;
    const duration = rand(cfg.minRun, cfg.maxRun);
    const startX = goingRight ? -GNOME_SIZE : window.innerWidth;
    const endX = goingRight ? window.innerWidth : -GNOME_SIZE;
    const flip = goingRight ? 1 : -1;

    const gnome = document.createElement("button");
    gnome.className = "gnome" + (cfg.glow ? " rare" : "");
    gnome.type = "button";
    gnome.setAttribute(
      "aria-label",
      "Collect the " + (type === "rare" ? "rare " : "") + "gnome (+" + cfg.reward + " coins)"
    );
    gnome.style.bottom = rand(40, Math.max(60, window.innerHeight * 0.45)) + "px";
    gnome.appendChild(buildPicture(cfg));
    document.body.appendChild(gnome);

    const run = gnome.animate(
      [
        { transform: "translateX(" + startX + "px) scaleX(" + flip + ")" },
        { transform: "translateX(" + endX + "px) scaleX(" + flip + ")" }
      ],
      { duration: duration, easing: "linear", fill: "forwards" }
    );

    function cleanUp() {
      gnome.remove();
      running = false;
      scheduleNext();
    }

    run.onfinish = cleanUp;

    let collected = false;
    gnome.addEventListener("click", function () {
      if (collected) return;          // never pay twice for the same gnome
      collected = true;
      run.onfinish = null;
      run.pause();
      gnome.disabled = true;          // a gnome can only be collected once
      gnome.classList.add("collected");
      collect(type);
      setTimeout(cleanUp, 400);
    });
  }

  function scheduleNext() {
    setTimeout(function () {
      if (document.hidden) {
        scheduleNext();
      } else {
        spawn();
      }
    }, rand(MIN_WAIT, MAX_WAIT));
  }

  console.log("gnome.js loaded");

  setTimeout(spawn, FIRST_WAIT);

  // handy for testing in the browser console:
  //   spawnGnome()          -> random roll
  //   spawnGnome("rare")    -> force a rare gnome
  window.spawnGnome = spawn;

})();