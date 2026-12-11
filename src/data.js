/* ==========================================================================
   DATA — edit here: business details, categories, products, reviews.
   Prices are in PKR. Ratings and reviews are SAMPLE content for the preview.
   A product can take `photo: 'https://…'` to replace its illustration.
   ========================================================================== */
const CONFIG = {
  brand: 'Golden Crumb Bakery',
  whatsapp: '923001234567',            // international format, digits only
  phone: '+92 300 123 4567',
  email: 'hello@awansweets.pk',
  address: '24-C Main Boulevard, Gulberg III, Lahore',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Main+Boulevard+Gulberg+III+Lahore',
  instagram: 'https://www.instagram.com/',
  facebook: 'https://www.facebook.com/',
  handle: '@awansweets',
  deliveryFee: 250,
  freeDeliveryOver: 5000,
  promo: { code: 'FRESH10', pct: 10 },
  // index 0 = Sunday … 6 = Saturday
  hours: [
    ['Sunday', '8:00 am – 11:30 pm'],
    ['Monday', '7:00 am – 11:00 pm'],
    ['Tuesday', '7:00 am – 11:00 pm'],
    ['Wednesday', '7:00 am – 11:00 pm'],
    ['Thursday', '7:00 am – 11:00 pm'],
    ['Friday', '7:00 am – 12:30 pm, 2:30 – 11:30 pm'],
    ['Saturday', '8:00 am – 11:30 pm']
  ]
};

const CAKE_SIZES = [
  { id: '1lb', label: '1 lb', mult: .55, serves: '6–8 slices' },
  { id: '2lb', label: '2 lb', mult: 1, serves: '10–12 slices' },
  { id: '3lb', label: '3 lb', mult: 1.45, serves: '16–18 slices' }
];

const CATEGORIES = [
  { id: 'cakes', name: 'Fresh Cakes', blurb: 'Layered, frosted and finished the same morning.', icon: 'cake' },
  { id: 'cupcakes', name: 'Cupcakes', blurb: 'Boxes of six, piped to order.', icon: 'cake-slice' },
  { id: 'pastries', name: 'Pastries', blurb: 'Hand-laminated croissants and tea-time patties.', icon: 'croissant' },
  { id: 'donuts', name: 'Donuts', blurb: 'Soft yeast donuts, glazed every afternoon.', icon: 'circle' },
  { id: 'bread', name: 'Fresh Bread', blurb: 'Sourdough, milk bread and seeded loaves.', icon: 'wheat' },
  { id: 'cookies', name: 'Cookies', blurb: 'Brown-butter cookies and ghee nankhatai.', icon: 'cookie' },
  { id: 'desserts', name: 'Desserts', blurb: 'Rasmalai, gulab jamun and dessert jars.', icon: 'ice-cream-bowl' },
  { id: 'custom', name: 'Custom Cakes', blurb: 'Birthdays, weddings and anniversaries, designed with you.', icon: 'sparkles' }
];

const PRODUCTS = [
  /* ---- cakes ---- */
  { id: 'chocolate-fudge-cake', cat: 'cakes', name: 'Chocolate Fudge Cake', price: 3200, unit: '2 lb', sizes: true, rating: 4.9, best: true, badge: 'Bestseller',
    desc: 'Moist cocoa sponge layered with dark fudge and finished with a glossy ganache drip.',
    long: 'Our most ordered cake. Three layers of cocoa sponge, each brushed with chocolate syrup and filled with a thick fudge of dark chocolate and fresh cream. Finished with a ganache drip, chocolate shards and a few flakes of gold.',
    allergens: 'Gluten, egg, dairy, soy', keeps: 'Best within 2 days, refrigerated',
    art: { k: 'cake', bg: '#F4E5C8', frost: '#4B2A20', drip: '#2B1510', top: '#2E1712', rosette: '#5A3327', deco: 'choc', comb: true, sponge: '#4A2A1F', cream: '#2B1510' } },
  { id: 'lotus-biscoff-cake', cat: 'cakes', name: 'Lotus Biscoff Cake', price: 3800, unit: '2 lb', sizes: true, rating: 4.9, best: true, badge: 'Bestseller',
    desc: 'Vanilla sponge with Biscoff cream, crushed Lotus biscuits and a caramel drip.',
    long: 'Soft vanilla sponge layered with whipped Biscoff cream and crushed Lotus biscuits, then finished with a warm caramel drip and whole biscuits set into every rosette.',
    allergens: 'Gluten, egg, dairy, soy', keeps: 'Best within 2 days, refrigerated',
    art: { k: 'cake', bg: '#F0D9CB', frost: '#F3E0C4', drip: '#A9652A', top: '#B87236', rosette: '#F7EAD6', deco: 'biscoff', beads: '#F7EAD6', sponge: '#E8C48A', cream: '#B87236' } },
  { id: 'red-velvet-cake', cat: 'cakes', name: 'Red Velvet Cake', price: 3400, unit: '2 lb', sizes: true, rating: 4.8, best: true,
    desc: 'Buttermilk red velvet with whipped cream-cheese frosting and fresh strawberries.',
    long: 'A gently cocoa-scented buttermilk sponge in deep red, layered with tangy cream-cheese frosting. The sides are dressed with red velvet crumbs and the top with fresh strawberries.',
    allergens: 'Gluten, egg, dairy', keeps: 'Best within 2 days, refrigerated',
    art: { k: 'cake', bg: '#F4E5C8', frost: '#FBF4EA', rosette: '#FFFDF8', deco: 'redvelvet', crumbs: '#9B2335', sponge: '#9B2335', cream: '#FBF4EA', top: '#FBF4EA' } },
  { id: 'pineapple-cream-cake', cat: 'cakes', name: 'Pineapple Fresh Cream Cake', price: 2600, unit: '2 lb', sizes: true, rating: 4.7,
    desc: 'Light vanilla sponge, fresh cream and pineapple, crowned with cherries.',
    long: 'The Pakistani birthday classic, made properly: a light vanilla sponge soaked in pineapple syrup, layered with fresh whipped cream and pineapple chunks, and finished with cherries.',
    allergens: 'Gluten, egg, dairy', keeps: 'Best within 1 day, refrigerated',
    art: { k: 'cake', bg: '#F0D9CB', frost: '#FFFDF7', rosette: '#FFFFFF', deco: 'pineapple', beads: '#FFFFFF', comb: true, sponge: '#F1D59A', cream: '#FFF8E8' } },
  { id: 'tres-leches-cake', cat: 'cakes', name: 'Tres Leches Cake', price: 3000, unit: '2 lb', sizes: true, rating: 4.8, badge: 'New',
    desc: 'Sponge soaked in three milks, topped with whipped cream and cinnamon.',
    long: 'A feather-light sponge soaked overnight in fresh milk, condensed milk and cream, topped with lightly sweetened whipped cream, a dusting of cinnamon and halved strawberries.',
    allergens: 'Gluten, egg, dairy', keeps: 'Best within 2 days, refrigerated',
    art: { k: 'cake', bg: '#F4E5C8', frost: '#FFF9EF', deco: 'tres', beads: '#FFFFFF', sponge: '#F2D7A0', cream: '#FFF6E6' } },

  /* ---- cupcakes ---- */
  { id: 'strawberry-cupcakes', cat: 'cupcakes', name: 'Strawberry Cupcakes', price: 1500, unit: 'box of 6', rating: 4.8, best: true, badge: 'Bestseller',
    desc: 'Vanilla cupcakes with fresh strawberry buttercream and a whole berry on top.',
    long: 'Buttery vanilla cupcakes piped high with buttercream made from fresh strawberry purée, each finished with a whole strawberry. Sold in a gift box of six.',
    allergens: 'Gluten, egg, dairy', keeps: 'Best on the day, keep cool',
    art: { k: 'cupcake', bg: '#F0D9CB', liner: '#E9B9A4', frost: '#F4B9C1', sponge: '#E7BE84', topping: 'strawberry' } },
  { id: 'red-velvet-cupcakes', cat: 'cupcakes', name: 'Red Velvet Cupcakes', price: 1600, unit: 'box of 6', rating: 4.7,
    desc: 'Red velvet with cream-cheese frosting and a chocolate heart.',
    long: 'Our red velvet sponge baked as cupcakes, crowned with cream-cheese frosting, red velvet crumbs and a small chocolate heart.',
    allergens: 'Gluten, egg, dairy', keeps: 'Best within 1 day, refrigerated',
    art: { k: 'cupcake', bg: '#F4E5C8', liner: '#782F3A', frost: '#FBF4EA', sponge: '#9B2335', topping: 'redcrumbs' } },
  { id: 'nutella-cupcakes', cat: 'cupcakes', name: 'Nutella Cupcakes', price: 1700, unit: 'box of 6', rating: 4.8,
    desc: 'Chocolate cupcakes with a Nutella centre, hazelnut buttercream and a toasted hazelnut.',
    long: 'Dark chocolate cupcakes with a spoonful of Nutella baked into the middle, hazelnut buttercream, a chocolate drizzle and a toasted hazelnut.',
    allergens: 'Gluten, egg, dairy, tree nuts', keeps: 'Best within 2 days',
    art: { k: 'cupcake', bg: '#F4E5C8', liner: '#C49A55', frost: '#7A4A35', sponge: '#5A3426', topping: 'hazelnut' } },

  /* ---- pastries ---- */
  { id: 'chocolate-croissant', cat: 'pastries', name: 'Chocolate Croissant', price: 450, unit: 'each', rating: 4.8, best: true, badge: 'Bestseller',
    desc: 'All-butter croissant with dark chocolate, baked fresh every morning.',
    long: 'Laminated by hand over two days with real butter, filled with dark chocolate batons and finished with a chocolate drizzle. Out of the oven by 7 am.',
    allergens: 'Gluten, egg, dairy, soy', keeps: 'Best on the day; warm for 3 minutes at 160°C',
    art: { k: 'croissant', bg: '#4A2C24', table: '#3A221C', choc: true } },
  { id: 'butter-croissant', cat: 'pastries', name: 'Butter Croissant', price: 380, unit: 'each', rating: 4.7,
    desc: 'Flaky, golden and laminated by hand with real butter.',
    long: 'Our plain croissant: 27 layers of butter and dough, proofed slowly overnight and baked until deep golden. Shatters at the edges, soft and honeycombed inside.',
    allergens: 'Gluten, egg, dairy', keeps: 'Best on the day',
    art: { k: 'croissant', bg: '#F4E5C8' } },
  { id: 'almond-croissant', cat: 'pastries', name: 'Almond Croissant', price: 520, unit: 'each', rating: 4.8,
    desc: 'Twice-baked with almond frangipane and toasted flaked almonds.',
    long: 'Yesterday\'s croissants, soaked in light syrup, filled and topped with almond frangipane and flaked almonds, then baked again and dusted with icing sugar.',
    allergens: 'Gluten, egg, dairy, tree nuts', keeps: 'Best within 1 day',
    art: { k: 'croissant', bg: '#F0D9CB', almond: true } },
  { id: 'chicken-patties', cat: 'pastries', name: 'Chicken Patties', price: 180, unit: 'each', rating: 4.7,
    desc: 'Puff pastry filled with spiced chicken. The tea-time favourite.',
    long: 'Crisp puff pastry around a filling of shredded chicken cooked with black pepper, green chilli and a little cream. Baked through the day so there is always a warm tray at chai time.',
    allergens: 'Gluten, dairy', keeps: 'Best on the day; reheat in an oven, not a microwave',
    art: { k: 'patty', bg: '#F4E5C8' } },

  /* ---- donuts ---- */
  { id: 'chocolate-donut', cat: 'donuts', name: 'Chocolate Donut', price: 350, unit: 'each', rating: 4.8, best: true, badge: 'Bestseller',
    desc: 'Soft yeast donut dipped in dark chocolate glaze with chocolate sprinkles.',
    long: 'A soft, slow-proofed yeast donut, fried fresh in the afternoon and dipped in a dark chocolate glaze, then finished with chocolate and gold sprinkles.',
    allergens: 'Gluten, egg, dairy, soy', keeps: 'Best on the day',
    art: { k: 'donut', bg: '#F0D9CB', glaze: '#3E2119', sprinkles: ['#C49A55', '#FFF9F0', '#E9B9A4'] } },
  { id: 'strawberry-sprinkle-donut', cat: 'donuts', name: 'Strawberry Sprinkle Donut', price: 350, unit: 'each', rating: 4.6,
    desc: 'Pink strawberry glaze with colourful sprinkles. A children\'s favourite.',
    long: 'Our yeast donut with a glaze made from real strawberry purée and a generous scatter of sprinkles.',
    allergens: 'Gluten, egg, dairy', keeps: 'Best on the day',
    art: { k: 'donut', bg: '#F4E5C8', glaze: '#EFA3B2', sprinkles: ['#FFF9F0', '#C49A55', '#782F3A', '#8DAA4E'] } },
  { id: 'salted-caramel-donut', cat: 'donuts', name: 'Salted Caramel Donut', price: 380, unit: 'each', rating: 4.7,
    desc: 'Caramel glaze, a white chocolate drizzle and a pinch of sea salt.',
    long: 'Glazed with a slow-cooked salted caramel and drizzled with white chocolate. Sweet, salty and a little bitter.',
    allergens: 'Gluten, egg, dairy', keeps: 'Best on the day',
    art: { k: 'donut', bg: '#F0D9CB', glaze: '#C98A3E', drizzle: '#FFF4E0' } },

  /* ---- bread ---- */
  { id: 'sourdough-loaf', cat: 'bread', name: 'Sourdough Loaf', price: 1100, unit: '800 g', rating: 4.8,
    desc: 'Naturally leavened over 48 hours with a crackling, blistered crust.',
    long: 'Made with our own starter, a little wholewheat and a long, cold fermentation. Open crumb, deep crust and a gentle tang. Baked Tuesday to Sunday.',
    allergens: 'Gluten', keeps: 'Up to 4 days in a cloth bag',
    art: { k: 'bread', type: 'boule', bg: '#F4E5C8' } },
  { id: 'milk-bread', cat: 'bread', name: 'Milk Bread (Doodh Double Roti)', price: 320, unit: 'large loaf', rating: 4.7,
    desc: 'Soft, lightly sweet milk bread for breakfast tables and sandwiches.',
    long: 'The soft white loaf every breakfast table needs, made with fresh milk and butter and baked every morning. Sliced on request.',
    allergens: 'Gluten, dairy', keeps: 'Up to 3 days, sealed',
    art: { k: 'bread', type: 'pan', bg: '#F0D9CB' } },
  { id: 'multigrain-loaf', cat: 'bread', name: 'Multigrain Loaf', price: 650, unit: '700 g', rating: 4.6,
    desc: 'Wholewheat loaf with oats, flaxseed and sunflower seeds.',
    long: 'A hearty wholewheat loaf packed with rolled oats, flaxseed, sunflower and sesame seeds. Toasts beautifully.',
    allergens: 'Gluten, sesame', keeps: 'Up to 4 days, sealed',
    art: { k: 'bread', type: 'pan', seeds: true, crust: '#8E5328', bg: '#F4E5C8' } },

  /* ---- cookies ---- */
  { id: 'chocolate-chip-cookies', cat: 'cookies', name: 'Chocolate Chunk Cookies', price: 900, unit: 'box of 6', rating: 4.8,
    desc: 'Brown-butter cookies with dark chocolate chunks and flaky salt.',
    long: 'Brown butter, dark brown sugar and chopped dark chocolate, rested overnight and baked so the edges crisp and the middle stays soft. Finished with flaky sea salt.',
    allergens: 'Gluten, egg, dairy, soy', keeps: 'Up to 5 days in a tin',
    art: { k: 'cookie', bg: '#F0D9CB', dough: '#D49A55', chips: '#3A1F17', salt: true } },
  { id: 'nankhatai', cat: 'cookies', name: 'Nankhatai', price: 700, unit: 'box of 12', rating: 4.9, badge: 'Classic',
    desc: 'Traditional ghee shortbread with cardamom and pistachio.',
    long: 'Melt-in-the-mouth biscuits made with desi ghee, gram flour, semolina and green cardamom, each topped with a sliver of pistachio. The one to dunk in chai.',
    allergens: 'Gluten, dairy, tree nuts', keeps: 'Up to 2 weeks in a tin',
    art: { k: 'cookie', bg: '#F4E5C8', dough: '#EAC88E', nank: true } },
  { id: 'double-chocolate-cookies', cat: 'cookies', name: 'Double Chocolate Cookies', price: 1000, unit: 'box of 6', rating: 4.7,
    desc: 'Dark cocoa dough loaded with chocolate chunks.',
    long: 'A deep cocoa cookie with dark and milk chocolate chunks. Chewy, rich and best slightly warm.',
    allergens: 'Gluten, egg, dairy, soy', keeps: 'Up to 5 days in a tin',
    art: { k: 'cookie', bg: '#F4E5C8', dough: '#6A3E2C', chips: '#24110C' } },

  /* ---- desserts ---- */
  { id: 'tiramisu-cup', cat: 'desserts', name: 'Tiramisu Jar', price: 650, unit: 'each', rating: 4.8,
    desc: 'Coffee-soaked sponge, mascarpone cream and cocoa, layered in a jar.',
    long: 'Sponge fingers dipped in strong coffee, layered with whipped mascarpone cream and finished with cocoa and a coffee bean. Alcohol-free.',
    allergens: 'Gluten, egg, dairy', keeps: 'Up to 2 days, refrigerated',
    art: { k: 'jar', bg: '#F4E5C8', layers: [['#B98250', 2], ['#F6EBD9', 2], ['#B98250', 2], ['#F6EBD9', 2.4]], top: 'cocoa' } },
  { id: 'rasmalai', cat: 'desserts', name: 'Rasmalai', price: 1200, unit: '6 pieces', rating: 4.9, badge: 'Mithai',
    desc: 'Soft cheese dumplings in saffron and cardamom milk with pistachio.',
    long: 'Soft chenna dumplings poached and soaked in reduced milk flavoured with saffron and green cardamom, finished with pistachio slivers and silver leaf.',
    allergens: 'Dairy, tree nuts', keeps: 'Up to 2 days, refrigerated',
    art: { k: 'bowl', bg: '#F0D9CB', type: 'rasmalai', liquid: '#F1DCA2' } },
  { id: 'gulab-jamun', cat: 'desserts', name: 'Gulab Jamun', price: 1400, unit: '1 kg', rating: 4.8, badge: 'Mithai',
    desc: 'Khoya dumplings fried slowly and soaked in rose and cardamom syrup.',
    long: 'Made with fresh khoya, fried slowly in desi ghee until deep brown and soaked in a light syrup of rose water and cardamom. Ordered by the kilo for weddings and Eid.',
    allergens: 'Gluten, dairy', keeps: 'Up to 5 days, refrigerated',
    art: { k: 'bowl', bg: '#F4E5C8', type: 'gulab', liquid: '#B9772F' } },
  { id: 'strawberry-cheesecake-jar', cat: 'desserts', name: 'Strawberry Cheesecake Jar', price: 750, unit: 'each', rating: 4.7,
    desc: 'Biscuit base, baked vanilla cheesecake and fresh strawberry compote.',
    long: 'A buttery digestive base, creamy baked vanilla cheesecake and a layer of fresh strawberry compote, topped with a whole berry.',
    allergens: 'Gluten, egg, dairy', keeps: 'Up to 2 days, refrigerated',
    art: { k: 'jar', bg: '#F0D9CB', layers: [['#C8955A', 2], ['#FBF1DC', 4], ['#C2344A', 1]], top: 'berry' } },

  /* ---- custom cakes (made to order, enquiry via WhatsApp) ---- */
  { id: 'custom-birthday-cake', cat: 'custom', name: 'Custom Birthday Cake', price: 5500, from: true, unit: 'from 3 lb', custom: true, rating: 4.9,
    desc: 'Your theme, flavour and message, designed with our cake team.',
    long: 'Tell us the age, the theme and the flavour. We sketch a design, confirm the price and bake it fresh for your day. Names, numbers, edible photo prints and toppers available.',
    allergens: 'Depends on flavour', keeps: 'Best on the day',
    art: { k: 'tiered', bg: '#F4E5C8', tiers: 2, frost: '#F6D3C4', band: '#782F3A', topper: 'candles', flowers: '#FFF9F0' } },
  { id: 'wedding-cake', cat: 'custom', name: 'Wedding Cake', price: 18000, from: true, unit: 'from 3 tiers', custom: true, rating: 5.0,
    desc: 'Tiered cakes for mehndi, barat and walima, with sugar flowers and gold leaf.',
    long: 'Three or more tiers in your choice of flavours, finished with sugar flowers, pearls and gold leaf to match your colours. Includes a tasting box and delivery and set-up at your venue in Lahore.',
    allergens: 'Depends on flavour', keeps: 'Serve on the day',
    art: { k: 'tiered', bg: '#F0D9CB', tiers: 3, frost: '#FFFBF4', band: '#C49A55', topper: 'gold', flowers: '#E9B9A4' } },
  { id: 'anniversary-cake', cat: 'custom', name: 'Anniversary Cake', price: 6500, from: true, unit: 'from 3 lb', custom: true, rating: 4.9,
    desc: 'Elegant two-tier designs with fresh flowers and a personal message.',
    long: 'A refined two-tier cake for milestones, finished with roses, gold detailing and your message. Popular in red velvet and Lotus Biscoff.',
    allergens: 'Depends on flavour', keeps: 'Best on the day',
    art: { k: 'tiered', bg: '#F4E5C8', tiers: 2, frost: '#FFF9F0', band: '#C49A55', topper: 'heart', flowers: '#782F3A' } }
];

const PRODUCT_PHOTOS = {
  'chocolate-fudge-cake': 'chocolate-fudge-cake.jpg',
  'lotus-biscoff-cake': 'petite-chocolate-cake.jpg',
  'red-velvet-cake': 'red-velvet-cake.jpg',
  'pineapple-cream-cake': 'birthday-fruit-cake.jpg',
  'tres-leches-cake': 'tres-leches-cup.jpg',
  'strawberry-cupcakes': 'strawberry-cupcakes.jpg',
  'red-velvet-cupcakes': 'red-velvet-slice.jpg',
  'nutella-cupcakes': 'chocolate-layer-cake.jpg',
  'chocolate-croissant': 'croissant-single.jpg',
  'butter-croissant': 'croissants-pair.jpg',
  'almond-croissant': 'almond-croissant.jpg',
  'chicken-patties': 'savory-pastries.jpg',
  'chocolate-donut': 'chocolate-donut.jpg',
  'strawberry-sprinkle-donut': 'strawberry-donuts.jpg',
  'salted-caramel-donut': 'glazed-donuts.jpg',
  'sourdough-loaf': 'sourdough-closeup.jpg',
  'milk-bread': 'sourdough-rack.jpg',
  'multigrain-loaf': 'sourdough-dark.jpg',
  'chocolate-chip-cookies': 'chocolate-cookies.jpg',
  'nankhatai': 'cookies-rack.jpg',
  'double-chocolate-cookies': 'cookies-milk.jpg',
  'tiramisu-cup': 'tiramisu.jpg',
  'rasmalai': 'rasmalai.jpg',
  'gulab-jamun': 'gulab-jamun.jpg',
  'strawberry-cheesecake-jar': 'strawberry-cheesecake.jpg',
  'custom-birthday-cake': 'candles-birthday-cake.jpg',
  'wedding-cake': 'wedding-cake.jpg',
  'anniversary-cake': 'tres-leches-slice.jpg'
};
PRODUCTS.forEach(p => { p.photo = `assets/products/${PRODUCT_PHOTOS[p.id]}`; });

CATEGORIES.forEach(c => {
  const pick = { cakes: 'chocolate-fudge-cake', cupcakes: 'strawberry-cupcakes', pastries: 'butter-croissant', donuts: 'chocolate-donut', bread: 'sourdough-loaf', cookies: 'chocolate-chip-cookies', desserts: 'rasmalai', custom: 'wedding-cake' }[c.id];
  const p = PRODUCTS.find(x => x.id === pick);
  c.photo = p.photo;
  c.art = ['cupcakes', 'pastries', 'donuts', 'cookies'].includes(c.id) ? ART.altSpec(p.art) : { ...p.art };
  if (c.id === 'cupcakes' || c.id === 'donuts') c.art.bg = p.art.bg;
});

/* Sample reviews — replace with real customer feedback before launch. */
const REVIEWS = [
  { name: 'Ayesha K.', area: 'DHA, Lahore', item: 'Lotus Biscoff Cake', rating: 5,
    text: 'We ordered the Biscoff cake for my mother\'s birthday and there wasn\'t a crumb left. Not too sweet, the cream was light, and it arrived exactly on time.' },
  { name: 'Hamza R.', area: 'Model Town', item: 'Wedding cake', rating: 5,
    text: 'They matched our walima colours perfectly and set the cake up at the venue themselves.' },
  { name: 'Mehwish S.', area: 'Johar Town', item: 'Chocolate Croissant', rating: 5,
    text: 'The croissants are properly flaky. I stop by on the way to work most mornings.' },
  { name: 'Bilal A.', area: 'Gulberg', item: 'Rasmalai', rating: 4,
    text: 'Rasmalai tastes like it does at home in Eid week. Ordering on WhatsApp was quick.' }
];

const GALLERY = [
  { product: 'butter-croissant', cap: 'Freshly baked butter croissants' },
  { product: 'wedding-cake', cap: 'A three-tier celebration cake' },
  { product: 'sourdough-loaf', cap: 'Fresh sourdough loaf' },
  { product: 'chocolate-donut', cap: 'Chocolate glazed donuts' },
  { product: 'gulab-jamun', cap: 'Gulab jamun' },
  { product: 'red-velvet-cake', cap: 'Red velvet cake' },
  { product: 'strawberry-cupcakes', cap: 'Strawberry cupcakes' },
  { product: 'multigrain-loaf', cap: 'Fresh multigrain bread' }
];
