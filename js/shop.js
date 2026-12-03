/* =====================================================================
   Shop Page Logic (js/shop.js)
   Requires: storage.js, items.js, coins.js
   ===================================================================== */
(function () {
  if (!window.Store || !window.ITEMS) {
    console.warn('shop.js: load storage.js and items.js before this file.');
    return;
  }

  const grid = document.getElementById('shop-grid');
  if (!grid) return;

  const root = window.location.pathname.includes('/html/') ? '../' : '';
  const COIN_ICON = root + 'images/coin.png';

  // Only show paid shop items (price > 0).
  // Tip: Remove `.filter(...)` if you want free starter items shown as "OWNED!" too!
  const shopItems = window.ITEMS.filter(function (item) {
    return item.price > 0;
  });

  function renderShop() {
    const currentCoins = Store.get('coins');
    grid.innerHTML = ''; // Clear previous cards before redrawing

    shopItems.forEach(function (item) {
      const isOwned = Store.owns(item);
      const isExpensive = !isOwned && currentCoins < item.price;

      // 1. Create the card button
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'shop-card';
      if (isOwned) card.classList.add('is-owned');
      if (isExpensive) card.classList.add('is-expensive');

      card.setAttribute(
        'aria-label',
        isOwned
          ? item.name + ' (Owned)'
          : item.name + ' - ' + item.price + ' coins'
      );

      // 2. Top-right price row
      const priceRow = document.createElement('div');
      priceRow.className = 'card-price';

      const coinImg = document.createElement('img');
      coinImg.src = COIN_ICON;
      coinImg.alt = '';
      // Hide broken coin icon cleanly if file path differs
      coinImg.addEventListener('error', function () {
        coinImg.style.display = 'none';
      });

      const priceText = document.createElement('span');
      priceText.textContent = item.price;

      priceRow.append(coinImg, priceText);

      // 3. Center item thumbnail (+ OWNED! stamp if owned)
      const thumb = document.createElement('div');
      thumb.className = 'card-thumb';

      const itemImg = document.createElement('img');
      itemImg.src = window.ITEM_SRC(item, root);
      itemImg.alt = item.name;

      thumb.appendChild(itemImg);

      if (isOwned) {
        const badge = document.createElement('span');
        badge.className = 'owned-badge';
        badge.textContent = 'OWNED!';
        thumb.appendChild(badge);
      }

      // 4. Bottom item name
      const label = document.createElement('div');
      label.className = 'card-label';
      label.textContent = item.name;

      // 5. Assemble card & attach click handler
      card.append(priceRow, thumb, label);

      card.addEventListener('click', function () {
        handlePurchase(item);
      });

      grid.appendChild(card);
    });
  }

  function handlePurchase(item) {
    const result = Store.buy(item);

    if (!result.ok) {
      if (result.reason === 'owned') {
        console.info(item.name + ' is already owned.');
      } else if (result.reason === 'coins') {
        alert('Not enough coins to buy ' + item.name + '!');
      }
      return;
    }

    // Update the floating coin counter in the top-right
    if (window.Coins) {
      window.Coins.refresh();
    }

    // Re-render all cards so this one becomes OWNED! and unaffordable ones turn red
    renderShop();
  }

  // Initial draw
  renderShop();
})();