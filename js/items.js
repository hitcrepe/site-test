/* =====================================================================
   Item catalog  (js/items.js)
   Every item a user can put on a shelf. The shelf stores the item's id
   (never its file path), so you can rename or move image files later
   without breaking anyone's saved shelf.
   file  = path inside the images/ folder
   price = shop price in coins (0 = free for everyone)
   ===================================================================== */
window.ITEMS = [
  // free items
  { id: 'angel',      name: 'Angel',      file: 'angel.png',        price: 0 },
  { id: 'book_1',     name: 'Book',       file: 'book_1.jpg',       price: 0 },
  { id: 'banner',     name: 'Banner',     file: 'fig-top-kv.png',   price: 0 },
  { id: 'fih',        name: 'Fih',        file: 'fih.png',          price: 0 },
  { id: 'game_1',     name: 'Game 1',     file: 'game_1.png',       price: 0 },
  { id: 'game_2',     name: 'Game 2',     file: 'game_2.png',       price: 0 },
  { id: 'kiss',       name: 'Kiss',       file: 'kiss.png',         price: 0 },
  { id: 'pinky',      name: 'Pinky',      file: 'pinky.png',        price: 0 },
  { id: 'trex_toy',   name: 'T-Rex toy',  file: 'trex_toy.png',     price: 0 },
  { id: 'spider', name: 'Spider', file: 'items/spider.png', price: 150 },
  { id: 'movie_1', name: 'Movie', file: 'movie1.png', price: 150 },

  // shop items (prices are placeholders: change them freely)
  { id: 'candle_1',        name: 'Candle (lit)',     file: 'items/candle_1.png',        price: 200 },
  { id: 'candle_2',        name: 'Candle 2 (lit)',   file: 'items/candle_2.png',        price: 200 },
  { id: 'candle_nofire_1', name: 'Candle (unlit)',   file: 'items/candle_nofire_1.png', price: 100 },
  { id: 'candle_nofire_2', name: 'Candle 2 (unlit)', file: 'items/candle_nofire_2.png', price: 100 },
  { id: 'earth',           name: 'Earth',            file: 'items/earth.png',           price: 400 },
  { id: 'plant',           name: 'Plant',            file: 'items/plant.png',           price: 300 },
  { id: 'red_potion',      name: 'Red potion',       file: 'items/red potion.png',      price: 250 },
  { id: 'dino',            name: 'Dinosaur',         file: 'items/trex_toy.png',        price: 300}
];

/** Turn an item into an image path. From html/ pages call ITEM_SRC(item, '../'). */
window.ITEM_SRC = function (item, root) {
  return root + 'images/' + item.file.split('/').map(encodeURIComponent).join('/');
};
