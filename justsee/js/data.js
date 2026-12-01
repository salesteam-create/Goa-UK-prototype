/* Justsee product catalogue: 10 Gloryfy frames (images + video sourced from gloryfy.com) */
(function () {
  const img = (h) => ({
    front: `assets/products/${h}/front.webp`,
    perspective: `assets/products/${h}/perspective.webp`,
    side: `assets/products/${h}/side.webp`,
    back: `assets/products/${h}/back.webp`,
    male: `assets/products/${h}/male.webp`,
    female: `assets/products/${h}/female.webp`,
  });

  const LIFESTYLE_VIDEOS = ['assets/video/lifestyle-street.mp4', 'assets/video/lifestyle-flex.mp4'];
  const SPORT_VIDEOS = ['assets/video/sport-ride.mp4', 'assets/video/sport-unbreakable.mp4'];

  const lifestyleCopy = (lens, extra) =>
    `${extra} Unbreakable, contrast-enhancing ${lens} lenses deliver outstanding clarity, while the lightweight frame and individually adjustable temples keep it comfortable from morning coffee to late-evening light. Made for everyday wear, travel and leisure. Lens function: Category 3, perfect for bright and sunny conditions. Blocks 100% of harmful UV rays (UV400).`;
  const sportCopy = (lens, extra) =>
    `${extra} The unbreakable ${lens} shield gives a wide field of vision, a secure fit and optimal ventilation, whether you are on a road bike, on the trail or out for a run. Shatterproof lenses guarantee top performance in every condition. Lens function: Category 3, built for high-glare outdoor use. Blocks 100% of harmful UV rays (UV400).`;

  window.PRODUCTS = [
    {
      id: 'gi37-valencia-dusk', name: 'Valencia Dusk', model: 'Gi37', code: 'JS Gi37 02 3M', price: 189,
      cat: 'sunglasses', tinted: true, lens: 'Gold tinted', frame: 'Translucent dusk',
      images: img('gi37-valencia-dusk'), videos: LIFESTYLE_VIDEOS,
      desc: lifestyleCopy('gold tinted', 'A soft cat-eye silhouette that works across both casual and refined looks. The warm gold tint enhances contrast in flat light and creates a relaxed, comfortable viewing experience.'),
    },
    {
      id: 'gi51-siena-bordeaux', name: 'Siena Burgundy', model: 'Gi51', code: 'JS Gi51 02 3L', price: 189,
      cat: 'sunglasses', tinted: true, lens: 'Amber tinted', frame: 'Burgundy',
      images: img('gi51-siena-bordeaux'), videos: LIFESTYLE_VIDEOS,
      desc: lifestyleCopy('amber tinted', 'A bold, squared statement frame in deep burgundy. The amber tint warms the world around you and sharpens detail on bright, hazy days.'),
    },
    {
      id: 'gi31-amsterdam-green', name: 'Amsterdam Green', model: 'Gi31', code: 'JS Gi31 01 3L', price: 179,
      cat: 'sunglasses', tinted: true, lens: 'Green mirror', frame: 'Smoke grey matte',
      images: img('gi31-amsterdam-green'), videos: LIFESTYLE_VIDEOS,
      desc: lifestyleCopy('green mirror', 'A clean, modern square frame with a striking green mirror lens. Understated from the front, unmistakable in the sun.'),
    },
    {
      id: 'gi37-valencia-rose-havanna', name: 'Valencia Rose Havana', model: 'Gi37', code: 'JS Gi37 03 3M', price: 179,
      cat: 'sunglasses', tinted: false, lens: 'Smoke grey', frame: 'Rose havana',
      images: img('gi37-valencia-rose-havanna'), videos: LIFESTYLE_VIDEOS,
      desc: lifestyleCopy('smoke grey', 'Our rose havana cat-eye pairs a soft tortoise pattern with a neutral grey lens for true-to-life colour.'),
    },
    {
      id: 'gi36-marseille-dark-green', name: 'Marseille Dark Green', model: 'Gi36', code: 'JS Gi36 04 3L', price: 169,
      cat: 'sunglasses', tinted: false, lens: 'Smoke grey', frame: 'Translucent dark green',
      images: img('gi36-marseille-dark-green'), videos: LIFESTYLE_VIDEOS,
      desc: lifestyleCopy('smoke grey', 'An oversized square frame in translucent forest green, inspired by long Nordic summer evenings.'),
    },
    {
      id: 'gi44-porto-cervo-fusion-olive', name: 'Porto Cervo Fusion Olive', model: 'Gi44', code: 'JS Gi44 03 3L', price: 239,
      cat: 'sunglasses', tinted: false, limited: true, lens: 'Smoke grey', frame: 'Fusion olive',
      images: img('gi44-porto-cervo-fusion-olive'), videos: LIFESTYLE_VIDEOS,
      desc: lifestyleCopy('smoke grey', 'Limited edition. A refined cat-eye with a hand-finished fusion olive front and black temples.'),
    },
    {
      id: 'g40-flatline-infrared', name: 'Flatline Infrared', model: 'G40', code: 'JS G40 01 00', price: 209,
      cat: 'sport', tinted: false, lens: 'Infrared mirror', frame: 'Black matte',
      images: img('g40-flatline-infrared'), videos: SPORT_VIDEOS,
      desc: sportCopy('infrared mirror', 'A frameless-look shield with a fiery infrared mirror for maximum coverage and speed.'),
    },
    {
      id: 'g15-blast-blue', name: 'Blast Blue', model: 'G15', code: 'JS G15 11 00', price: 179,
      cat: 'sport', tinted: false, lens: 'Blue mirror', frame: 'Black matte',
      images: img('g15-blast-blue'), videos: SPORT_VIDEOS,
      desc: sportCopy('blue mirror', 'A wraparound sport frame with high-contrast blue mirror lenses for bright days outdoors.'),
    },
    {
      id: 'g24-iceberg', name: 'Iceberg', model: 'G24', code: 'JS G24 01 00', price: 179,
      cat: 'sport', tinted: false, lens: 'Iceberg blue mirror', frame: 'Translucent grey',
      images: img('g24-iceberg'), videos: SPORT_VIDEOS,
      desc: sportCopy('iceberg blue mirror', 'A bold, full-coverage frame with excellent lateral closure, built for wind, snow and water.'),
    },
    {
      id: 'g42-smoke-grey', name: 'Smoke Grey', model: 'G42', code: 'JS G42 05 41', price: 219,
      cat: 'sport', tinted: false, lens: 'Red mirror', frame: 'Translucent smoke grey',
      images: img('g42-smoke-grey'), videos: SPORT_VIDEOS,
      desc: sportCopy('red mirror', 'Our newest shield: a translucent smoke frame with a vivid red mirror lens.'),
    },
  ];

  window.getProduct = (id) => window.PRODUCTS.find((p) => p.id === id);
})();
