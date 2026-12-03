/* =====================================================================
   Coin counter  (js/coins.js)

   Add this script to ANY page and a coin counter appears at the top right,
   reading the same saved amount on every page. Needs storage.js loaded first.

   Other scripts can use:
     Coins.add(100)    give coins (counter animates)
     Coins.get()       current amount
     Coins.refresh()   redraw after something else changed the coins (e.g. a shop purchase)
   ===================================================================== */
(function () {
  if (!window.Store) {
    console.warn('coins.js: load js/storage.js before this file.');
    return;
  }

  const root = window.location.pathname.includes("/html/") ? "../" : "";
  const COIN_IMAGE = root + "images/coin.png";

  const style = document.createElement('style');
  style.textContent = `
    .coin-counter {
      position: fixed;
      top: calc(var(--nav-height, 100px) + 12px);   /* just under the navbar */
      right: 20px;
      z-index: 30;                                   /* under the sidebar (50) */
      display: flex;
      align-items: center;
      gap: 0.6rem;
      padding: 0.4rem 1.1rem 0.4rem 0.5rem;
      border-radius: 30px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.18);
      backdrop-filter: blur(10px);
      color: aliceblue;
      font-size: 1.15rem;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      transition: transform 0.2s ease;
    }
    .coin-counter .coin-icon {
      width: 26px;
      height: 26px;
      flex-shrink: 0;
      display: block;
      object-fit: contain;
      image-rendering: pixelated;   /* delete this line for smooth, non-pixel images */
    }
    .coin-counter .coin-icon.fallback {
      border-radius: 50%;
      background: radial-gradient(circle at 35% 30%, #fff3b0, #f2b705 60%, #b8860b);
      border: 2px solid #8a6508;
    }
    .coin-counter.bump { transform: scale(1.15); }
    .coin-gain {
      position: absolute;
      right: 1rem;
      top: 100%;
      color: #ffe066;
      font-weight: 700;
      pointer-events: none;
      animation: coin-float 1.1s ease-out forwards;
    }
    @keyframes coin-float {
      from { opacity: 1; transform: translateY(0); }
      to   { opacity: 0; transform: translateY(-22px); }
    }
  `;
  document.head.appendChild(style);

  const counter = document.createElement('div');
  counter.className = 'coin-counter';
  counter.setAttribute('role', 'status');
  counter.setAttribute('aria-label', 'Your coins');

  const icon = document.createElement('img');
  icon.className = 'coin-icon';
  icon.alt = '';
  icon.addEventListener('error', function () {
    console.warn('coins.js: could not load ' + COIN_IMAGE);
    const fallback = document.createElement('span');
    fallback.className = 'coin-icon fallback';
    icon.replaceWith(fallback);
  });
  icon.src = COIN_IMAGE;

  const amountEl = document.createElement('span');
  amountEl.className = 'coin-amount';
  amountEl.textContent = '0';

  counter.append(icon, amountEl);

  let shown = Store.get('coins');
  let frame = null;

  function draw(n) { amountEl.textContent = Math.round(n).toLocaleString(); }

  function animateTo(target) {
    cancelAnimationFrame(frame);
    const from = shown;
    const start = performance.now();
    const duration = 600;
    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      shown = from + (target - from) * t;
      draw(shown);
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }

  function refresh() {
    shown = Store.get('coins');
    cancelAnimationFrame(frame);
    draw(shown);
  }

  function add(amount) {
    amount = Math.floor(Number(amount));
    if (!amount) return;
    const total = Math.max(0, Store.get('coins') + amount);
    Store.set('coins', total);
    animateTo(total);

    counter.classList.add('bump');
    setTimeout(function () { counter.classList.remove('bump'); }, 250);

    const gain = document.createElement('span');
    gain.className = 'coin-gain';
    gain.textContent = (amount > 0 ? '+' : '') + amount;
    counter.appendChild(gain);
    setTimeout(function () { gain.remove(); }, 1100);
  }

  function mount() {
    draw(shown);
    document.body.appendChild(counter);
  }
  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount);

  window.addEventListener('storage', function (e) {
    if (e.key === 'displayd_coins') refresh();
  });
  window.addEventListener('pageshow', refresh);

  window.Coins = { add: add, get: function () { return Store.get('coins'); }, refresh: refresh };
})();
