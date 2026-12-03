(function () {

  const inHtmlFolder = window.location.pathname.includes("/html/");
  const root = inHtmlFolder ? "../" : "";

  const GNOME_IMAGES = [
    root + "images/logos/noma.png",
    root + "images/noma.png"
  ];

  const GNOME_SIZE = 150;
  const GNOME_REWARD = 100;       // coins given when a gnome is clicked
  const FIRST_WAIT = 2000;
  const MIN_WAIT = 10000;
  const MAX_WAIT = 25000;
  const MIN_RUN = 6000;
  const MAX_RUN = 11000;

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
  `;
  document.head.appendChild(style);

  // remember how many gnomes were caught, and pay the reward
  function collect() {
    if (window.Store) Store.update("gnomes", function (n) { return n + 1; });
    if (window.Coins) Coins.add(GNOME_REWARD);
    else console.warn("gnome.js: load js/coins.js so gnomes can give coins.");
  }

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  function buildPicture() {
    const img = document.createElement("img");
    img.alt = "";
    let attempt = 0;

    img.addEventListener("error", function () {
      attempt++;
      if (attempt < GNOME_IMAGES.length) {
        img.src = GNOME_IMAGES[attempt];
      } else {
        const fallback = document.createElement("span");
        fallback.className = "gnome-fallback";
        fallback.textContent = "gnom";
        img.replaceWith(fallback);
        console.warn("gnome.js: no gnome image found. Tried: " + GNOME_IMAGES.join(", "));
      }
    });

    img.src = GNOME_IMAGES[0];
    return img;
  }

  let running = false;

  function spawn() {
    if (running) return;
    running = true;
    console.log("gnome.js: a gnome is running!");

    const goingRight = Math.random() < 0.5;
    const duration = rand(MIN_RUN, MAX_RUN);
    const startX = goingRight ? -GNOME_SIZE : window.innerWidth;
    const endX = goingRight ? window.innerWidth : -GNOME_SIZE;
    const flip = goingRight ? 1 : -1;

    const gnome = document.createElement("button");
    gnome.className = "gnome";
    gnome.type = "button";
    gnome.setAttribute("aria-label", "Collect the gnome (+" + GNOME_REWARD + " coins)");
    gnome.style.bottom = rand(40, Math.max(60, window.innerHeight * 0.45)) + "px";
    gnome.appendChild(buildPicture());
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
      collect();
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

  window.spawnGnome = spawn;

})();
