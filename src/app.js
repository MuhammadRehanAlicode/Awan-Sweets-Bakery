/* ==========================================================================
   APP — state, routing, rendering and interactions.
   Routes (hash): home, menu, shop, about, contact, cart, checkout, product-<id>
   ========================================================================== */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => 'Rs ' + Math.round(n).toLocaleString('en-US');
  const byId = id => PRODUCTS.find(p => p.id === id);
  const catOf = id => CATEGORIES.find(c => c.id === id);
  const wa = text => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
  const app = $('#app');
  const lineKey = (id, size, note) => [id, size || '', note || ''].join('|');

  /* ---------- storage (safe) ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('awan:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('awan:' + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };
  const savedCart = store.get('cart', []);
  let cart = (Array.isArray(savedCart) ? savedCart : [])
    .filter(l => l && byId(l.id) && Number.isFinite(Number(l.qty)) && Number(l.qty) > 0)
    .map(l => {
      const qty = Math.max(1, Math.min(99, Math.floor(Number(l.qty))));
      const size = byId(l.id).sizes && CAKE_SIZES.some(s => s.id === l.size) ? l.size : '';
      const note = typeof l.note === 'string' ? l.note : '';
      return { ...l, key: lineKey(l.id, size, note), size, note, qty };
    });
  const savedWish = store.get('wish', []);
  let wish = (Array.isArray(savedWish) ? savedWish : []).filter(id => typeof id === 'string' && byId(id));
  let promo = store.get('promo', '') === CONFIG.promo.code ? CONFIG.promo.code : '';
  const saveCart = () => { store.set('cart', cart); updateCounts(); };
  const saveWish = () => { store.set('wish', wish); updateCounts(); };

  /* ---------- pricing ---------- */
  const sizeOf = id => CAKE_SIZES.find(s => s.id === id) || CAKE_SIZES[1];
  const unitPrice = (p, size) => p.sizes ? Math.round(p.price * sizeOf(size).mult / 50) * 50 : p.price;
  function totals() {
    const subtotal = cart.reduce((a, l) => a + unitPrice(byId(l.id), l.size) * l.qty, 0);
    const discount = promo === CONFIG.promo.code ? Math.round(subtotal * CONFIG.promo.pct / 100) : 0;
    const after = subtotal - discount;
    const delivery = after >= CONFIG.freeDeliveryOver || after === 0 ? 0 : CONFIG.deliveryFee;
    return { subtotal, discount, after, delivery, count: cart.reduce((a, l) => a + l.qty, 0) };
  }

  /* ---------- icons ---------- */
  const icons = () => { try { if (window.lucide) window.lucide.createIcons({ attrs: { 'stroke-width': 1.75 } }); } catch (e) { /* icons optional */ } };
  const ic = n => `<i data-lucide="${n}"></i>`;

  /* ---------- shared bits ---------- */
  const STAR = 'M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z';
  function stars(r, sz = 14, num = true) {
    let s = '';
    for (let i = 1; i <= 5; i++) {
      const f = r >= i - .25 ? '#C49A55' : r >= i - .75 ? 'url(#star-half)' : 'none';
      s += `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR}" fill="${f}" stroke="#C49A55" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
    }
    return `<span class="rating" role="img" aria-label="Rated ${r} out of 5">${s}${num ? `<span>${r.toFixed(1)}</span>` : ''}</span>`;
  }
  const pic = (p, alt = false, opts = {}) => p.photo
    ? `<img src="${esc(p.photo)}" alt="${esc(p.name + (alt ? ', alternate view' : ''))}" loading="lazy">`
    : ART.art(alt ? ART.altSpec(p.art) : p.art, { label: opts.label === false ? '' : p.name + (alt ? ', second view' : ''), ...opts });
  const priceLabel = p => (p.from ? 'from ' : '') + money(p.price);
  const isWished = id => wish.includes(id);
  const wishBtn = (p, cls = 'wish-btn') => `<button type="button" class="${cls}" data-action="wish" data-id="${p.id}" aria-pressed="${isWished(p.id)}" aria-label="${isWished(p.id) ? 'Remove' : 'Save'} ${esc(p.name)} ${isWished(p.id) ? 'from' : 'to'} wishlist">${ic('heart')}</button>`;

  function productCard(p) {
    const c = catOf(p.cat);
    const action = p.custom
      ? `<a href="#product-${p.id}" class="add-btn">${ic('pencil-line')}Plan it</a>`
      : `<button type="button" class="add-btn" data-action="add" data-id="${p.id}">${ic('plus')}Add to cart</button>`;
    return `<article class="pcard">
      <div class="pcard-media">
        <a href="#product-${p.id}" aria-label="View ${esc(p.name)}">
          <div class="art art-main">${pic(p, false, { label: false })}</div>
          <div class="art art-alt">${pic(p, true, { label: false })}</div>
        </a>
        ${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ''}
        ${wishBtn(p)}
      </div>
      <div class="pcard-body">
        <div class="pcard-meta"><span class="cat-name">${esc(c.name)}</span>${stars(p.rating, 13)}</div>
        <h3><a href="#product-${p.id}">${esc(p.name)}</a></h3>
        <p class="desc">${esc(p.desc)}</p>
        <div class="pcard-foot"><div><span class="price">${priceLabel(p)}</span><span class="unit">/ ${esc(p.unit)}</span></div>${action}</div>
      </div>
    </article>`;
  }
  const skeletonCards = n => Array.from({ length: n }, () => `<div class="pcard" aria-hidden="true"><div class="skeleton" style="aspect-ratio:1/1"></div><div class="skeleton sk-line" style="width:40%"></div><div class="skeleton sk-line" style="width:80%;height:18px"></div><div class="skeleton sk-line" style="width:95%"></div><div class="skeleton sk-line" style="width:55%"></div></div>`).join('');
  const sampleNote = txt => `<span class="sample-note">${ic('info')}${txt}</span>`;
  const emptyArt = () => ART.art({ k: 'empty', bg: '#F4E5C8' }, { label: 'An empty cake plate with a few crumbs' });

  /* ---------- toasts ---------- */
  function toast(msg, link) {
    const box = $('#toasts');
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `${ic('check')}<span>${msg}</span>${link ? (link.href ? `<a href="${link.href}">${link.label}</a>` : `<button type="button" data-action="${link.action}" data-key="${esc(link.key || '')}">${link.label}</button>`) : ''}`;
    box.appendChild(t); icons();
    while (box.children.length > 2) box.firstChild.remove();
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 320); }, 3600);
  }

  /* ---------- counts ---------- */
  function updateCounts() {
    const n = totals().count, cc = $('#cart-count'), wc = $('#wish-count');
    cc.textContent = n; cc.hidden = n === 0;
    wc.textContent = wish.length; wc.hidden = wish.length === 0;
    $('[aria-label="Open cart"]').setAttribute('aria-label', 'Open cart'); // label stays constant
  }
  const bump = el => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); };

  /* ---------- cart ops ---------- */
  let lastRemoved = null;
  function addToCart(id, qty = 1, size = '', note = '') {
    const p = byId(id); if (!p || p.custom) return;
    if (p.sizes && !size) size = '2lb';
    const key = lineKey(id, size, note);
    const line = cart.find(l => l.key === key);
    if (line) line.qty = Math.min(99, line.qty + qty); else cart.push({ key, id, size, note, qty });
    saveCart(); bump($('#cart-count'));
    toast(`${esc(p.name)}${p.sizes ? ` (${sizeOf(size).label})` : ''} added`, { href: '#cart', label: 'View cart' });
  }
  function setQty(key, delta) {
    const l = cart.find(x => x.key === key); if (!l) return;
    l.qty = Math.max(1, Math.min(99, l.qty + delta)); saveCart();
  }
  function removeLine(key) {
    const i = cart.findIndex(x => x.key === key); if (i < 0) return;
    lastRemoved = { line: cart[i], index: i };
    cart.splice(i, 1); saveCart();
    toast(`${esc(byId(lastRemoved.line.id).name)} removed`, { action: 'undo', label: 'Undo' });
  }
  function toggleWish(id) {
    const p = byId(id); if (!p) return;
    const on = !isWished(id);
    wish = on ? [...wish, id] : wish.filter(x => x !== id);
    saveWish(); bump($('#wish-count'));
    $$(`[data-action="wish"][data-id="${id}"]`).forEach(b => { b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', `${on ? 'Remove' : 'Save'} ${p.name} ${on ? 'from' : 'to'} wishlist`); });
    toast(on ? `Saved ${esc(p.name)} to your wishlist` : `Removed ${esc(p.name)} from your wishlist`, on ? { action: 'open-wish', label: 'View' } : null);
    if (!$('#wish').hidden) renderWish();
  }

  /* ---------- WhatsApp messages ---------- */
  function cartMessage(extra = '') {
    const t = totals();
    const lines = cart.map(l => { const p = byId(l.id); return `• ${p.name}${p.sizes ? ` (${sizeOf(l.size).label})` : ''} × ${l.qty} = ${money(unitPrice(p, l.size) * l.qty)}${l.note ? `\n   Message on cake: "${l.note}"` : ''}`; }).join('\n');
    return `Assalam-o-Alaikum ${CONFIG.brand}! I'd like to order:\n${lines}\n\nSubtotal: ${money(t.subtotal)}${t.discount ? `\nDiscount (${CONFIG.promo.code}): −${money(t.discount)}` : ''}${extra}`;
  }
  function setWaLinks() {
    $$('[data-wa]').forEach(a => { a.href = wa(`Assalam-o-Alaikum ${CONFIG.brand}! I'd like to place an order.`); });
  }

  /* ======================================================================
     PAGES
     ====================================================================== */
  const jali = () => `<svg aria-hidden="true"><defs><pattern id="jali" width="56" height="56" patternUnits="userSpaceOnUse"><g fill="none" stroke="#C49A55" stroke-width="1" opacity=".55"><path d="M28 6 L34 22 L50 28 L34 34 L28 50 L22 34 L6 28 L22 22Z"/><rect x="18" y="18" width="20" height="20" transform="rotate(45 28 28)"/><path d="M0 0 L6 6 M56 0 L50 6 M0 56 L6 50 M56 56 L50 50"/><circle cx="28" cy="28" r="3"/></g></pattern></defs><rect width="100%" height="100%" fill="url(#jali)"/></svg>`;
  const seal = () => `<svg viewBox="0 0 140 140"><defs><path id="seal-c" d="M70 70 m-52 0 a52 52 0 1 1 104 0 a52 52 0 1 1 -104 0"/></defs><circle cx="70" cy="70" r="68" fill="#40251F"/><g class="ring"><text font-family="DM Sans, sans-serif" font-size="11.5" font-weight="600" letter-spacing="3.6" fill="#F4E5C8"><textPath href="#seal-c">FRESH FROM THE OVEN · EVERY MORNING ·</textPath></text></g><circle cx="70" cy="70" r="36" fill="none" stroke="#C49A55" stroke-width="1"/><text x="70" y="80" text-anchor="middle" font-family="Playfair Display, Georgia, serif" font-style="italic" font-size="30" fill="#C49A55">G</text></svg>`;

  function homePage() {
    const best = PRODUCTS.filter(p => p.best);
    const cats = CATEGORIES.map(c => {
      const items = PRODUCTS.filter(p => p.cat === c.id), min = Math.min(...items.map(p => p.price));
      const cls = c.id === 'cakes' ? 'is-feature' : c.id === 'custom' ? 'is-wide' : '';
      return `<a href="#shop" data-cat="${c.id}" class="cat-tile ${cls} reveal"><img src="${esc(c.photo)}" alt="${esc(c.name)}" loading="lazy" decoding="async">
        <div class="cat-label"><div class="min-w-0"><h3>${esc(c.name)}</h3><p class="blurb">${esc(c.blurb)}</p><p>${items.length} ${items.length === 1 ? 'item' : 'items'}<span class="cat-from"> · from ${money(min)}</span></p></div><span class="cat-go">${ic('arrow-up-right')}</span></div></a>`;
    }).join('');
    const [feat, ...rest] = REVIEWS;
    const avatarBg = ['#782F3A', '#8A6A2F', '#40251F', '#9C5A48'];
    const person = (r, i) => `<div class="review-person"><span class="avatar" style="background:${avatarBg[i % 4]}" aria-hidden="true">${esc(r.name[0])}</span><div><b>${esc(r.name)}</b><span>${esc(r.area)} · ordered ${esc(r.item)}</span></div></div>`;
    return `
    <section class="hero">
      <div class="hero-jali">${jali()}</div>
      <div class="wrap hero-grid">
        <div class="hero-copy min-w-0">
          <p class="eyebrow load-in" style="--d:0">Baked fresh every morning in Lahore</p>
          <h1 class="hero-title load-in" style="--d:1">Freshly Baked.<br><em>Made with Love.</em></h1>
          <p class="hero-lead load-in" style="--d:2">Cakes, pastries, breads and traditional mithai, made in small batches with real butter, fresh cream and whole spices. Everything on our counter was baked today.</p>
          <div class="hero-ctas load-in" style="--d:3">
            <a href="#menu" class="btn btn-primary">Explore Our Menu ${ic('arrow-right')}</a>
            <a href="#shop" class="btn btn-outline">Order Now</a>
          </div>
          <ul class="hero-proof load-in" style="--d:4">
            <li>${ic('clock')}<span><b>Out of the oven by 7 am</b>Bread, patties and croissants</span></li>
            <li>${ic('wheat')}<span><b>Real butter, fresh cream</b>No premixes, no margarine</span></li>
            <li>${ic('truck')}<span><b>Same-day delivery</b>Across Lahore, 11 am – 10 pm</span></li>
          </ul>
        </div>
        <div class="hero-visual load-in" style="--d:2">
          <div class="arch-outline" aria-hidden="true"></div>
          <div class="arch"><img src="${esc(byId('chocolate-fudge-cake').photo)}" alt="Chocolate fudge cake" fetchpriority="high" decoding="async"></div>
          <div class="seal" aria-hidden="true">${seal()}</div>
          <a class="hero-tag" href="#product-chocolate-fudge-cake"><span class="t1">Today's favourite</span><b>Chocolate Fudge Cake</b><span class="t3">${money(3200)} · 2 lb</span></a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="sec-head"><div><p class="eyebrow">The counter today</p><h2 class="h2">Shop by category</h2></div><a href="#menu" class="link-arrow">See the full menu ${ic('arrow-right')}</a></div>
        <div class="cat-grid">${cats}</div>
      </div>
    </section>

    <section class="section" style="background:#FCF3E6;border-block:1px solid var(--line)">
      <div class="wrap">
        <div class="sec-head"><div><p class="eyebrow">Most ordered this month</p><h2 class="h2">Best sellers</h2></div><a href="#shop" class="link-arrow">Shop all products ${ic('arrow-right')}</a></div>
        <div class="pgrid">${best.map(productCard).join('')}</div>
      </div>
    </section>

    <section class="section">
      <div class="wrap about-grid">
        <div class="about-visual reveal">
          <div class="arch-outline" aria-hidden="true"></div>
          <div class="arch"><img src="${esc(byId('sourdough-loaf').photo)}" alt="Freshly baked sourdough loaf" loading="lazy" decoding="async"></div>
          <div class="about-note"><span class="big num">4:30</span><span class="small">am, when the first ovens go on</span></div>
        </div>
        <div class="reveal min-w-0">
          <p class="eyebrow">Our story</p>
          <h2 class="h2 mt-3">A family recipe book, baked fresh every day</h2>
          <p class="lead mt-5">Golden Crumb Bakery began with a handwritten book of family recipes: the nankhatai made for Eid, the fresh cream cakes everyone asked for at birthdays. Our bakers still work from those pages, in small batches, starting before sunrise.</p>
          <ul class="pillars">
            <li><span class="ic">${ic('leaf')}</span><div><h3>Fresh ingredients</h3><p>Fresh cream, real butter, desi ghee and seasonal fruit. No premixes and no margarine.</p></div></li>
            <li><span class="ic">${ic('hand-heart')}</span><div><h3>Handmade every day</h3><p>Every croissant is laminated by hand and every cake is decorated to order.</p></div></li>
            <li><span class="ic">${ic('badge-check')}</span><div><h3>Quality you can count on</h3><p>If something isn't right, tell us and we'll bake it again.</p></div></li>
          </ul>
          <a href="#about" class="btn btn-outline mt-8">Read Our Story ${ic('arrow-right')}</a>
        </div>
      </div>
    </section>

    <section class="custom-band">
      <div class="wrap custom-grid">
        <div class="custom-visual reveal">
          <div class="arch-outline" aria-hidden="true"></div>
          <div class="arch"><img src="${esc(byId('wedding-cake').photo)}" alt="Wedding cake" loading="lazy" decoding="async"></div>
        </div>
        <div class="reveal min-w-0">
          <p class="eyebrow">Made to order</p>
          <h2 class="h2 mt-3">Your Celebration, Our Creation.</h2>
          <p class="lead mt-5">Tell us the occasion, the flavour and the feeling. Our cake designers will sketch it, quote it and bake it fresh for your day.</p>
          <ul class="occasions">
            <li><h3>${ic('cake')}Birthday cakes</h3><p>Themes, names, numbers and photo prints for every age.</p><span class="from">from ${money(5500)}</span></li>
            <li><h3>${ic('gem')}Wedding cakes</h3><p>Tiered cakes for mehndi, barat and walima.</p><span class="from">from ${money(18000)}</span></li>
            <li><h3>${ic('heart')}Anniversary cakes</h3><p>Elegant designs with roses and gold detailing.</p><span class="from">from ${money(6500)}</span></li>
            <li><h3>${ic('palette')}Customised designs</h3><p>Corporate logos, dessert tables and themed cupcakes.</p><span class="from">quoted on request</span></li>
          </ul>
          <div class="flex flex-wrap gap-3 mt-8">
            <a class="btn btn-gold" target="_blank" rel="noopener" href="${wa(`Assalam-o-Alaikum ${CONFIG.brand}! I'd like to order a custom cake.\nOccasion:\nDate:\nServings:\nFlavour:\nDesign idea:`)}">${ic('message-circle')}Order on WhatsApp</a>
            <a class="btn btn-ghost-light" href="#product-custom-birthday-cake">Plan your cake online</a>
          </div>
          <p class="lead-time">${ic('calendar-clock')}Order 48 hours ahead. Wedding cakes need 7 days.</p>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="sec-head"><div><p class="eyebrow">Reviews</p><h2 class="h2">Kind words from our customers</h2></div>${sampleNote('Sample reviews for this preview')}</div>
        <div class="reviews-grid">
          <figure class="review-feature reveal"><span class="qmark" aria-hidden="true">“</span>${stars(feat.rating, 18, false)}<blockquote>${esc(feat.text)}</blockquote><figcaption>${person(feat, 0)}</figcaption></figure>
          <div class="review-list">${rest.map((r, i) => `<figure class="review-item reveal">${stars(r.rating, 14, false)}<blockquote>“${esc(r.text)}”</blockquote><figcaption>${person(r, i + 1)}</figcaption></figure>`).join('')}</div>
        </div>
      </div>
    </section>

    <section class="section" style="padding-top:0">
      <div class="wrap">
        <div class="sec-head"><div><p class="eyebrow">${esc(CONFIG.handle)}</p><h2 class="h2">From our kitchen</h2></div><a href="${CONFIG.instagram}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">${ic('instagram')}Follow on Instagram</a></div>
        <div class="ig-grid">${GALLERY.map(gx => `<a class="ig-tile reveal" href="${CONFIG.instagram}" target="_blank" rel="noopener" aria-label="${esc(gx.cap)} (opens Instagram)"><img src="${esc(byId(gx.product).photo)}" alt="${esc(gx.cap)}" loading="lazy" decoding="async"><span class="ig-over">${ic('instagram')}<span>${esc(gx.cap)}</span></span></a>`).join('')}</div>
      </div>
    </section>`;
  }

  /* ---------- menu ---------- */
  function menuPage() {
    const index = CATEGORIES.map(c => `<li><button type="button" data-action="scroll-to" data-target="m-${c.id}">${esc(c.name)} <span>${PRODUCTS.filter(p => p.cat === c.id).length}</span></button></li>`).join('');
    const secs = CATEGORIES.map(c => {
      const items = PRODUCTS.filter(p => p.cat === c.id);
      return `<section class="menu-sec" id="m-${c.id}">
        <header><div class="menu-thumb"><img src="${esc(c.photo)}" alt="" loading="lazy" decoding="async"></div><div class="min-w-0"><h2>${esc(c.name)}</h2><p>${esc(c.blurb)}</p></div></header>
        <ul class="menu-items">${items.map(p => `<li class="mi">
          <div class="mi-top"><a class="mi-name" href="#product-${p.id}">${esc(p.name)}</a><span class="leader" aria-hidden="true"></span><span class="mi-price">${priceLabel(p)}</span></div>
          <div class="mi-bottom"><p>${esc(p.desc)} <span class="unit">${esc(p.unit)}</span></p>${p.custom ? `<a class="mini-add" href="#product-${p.id}" aria-label="Plan ${esc(p.name)}">${ic('arrow-right')}</a>` : `<button type="button" class="mini-add" data-action="add" data-id="${p.id}" aria-label="Add ${esc(p.name)} to cart">${ic('plus')}</button>`}</div>
        </li>`).join('')}</ul></section>`;
    }).join('');
    return `<section class="page-head"><div class="wrap">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="#home">Home</a>${ic('chevron-right')}<span>Our Menu</span></nav>
        <p class="eyebrow">Our Menu</p><h1 class="h1">Everything we bake</h1>
        <p class="lead">Prices in PKR. Cakes are priced for 2 lb and can be ordered in 1 lb and 3 lb. Tap + to add to your cart, or call the counter to reserve.</p>
      </div></section>
      <div class="wrap menu-layout"><nav class="menu-index" aria-label="Menu sections"><ul>${index}</ul></nav><div class="min-w-0">${secs}</div></div>`;
  }

  /* ---------- shop ---------- */
  const shop = { cat: 'all', q: '', sort: 'featured' };
  function shopPage() {
    const chips = [{ id: 'all', name: 'All' }, ...CATEGORIES].map(c => `<button type="button" class="chip" data-action="set-cat" data-cat="${c.id}" aria-pressed="${shop.cat === c.id}">${esc(c.name)} <span class="n">${c.id === 'all' ? PRODUCTS.length : PRODUCTS.filter(p => p.cat === c.id).length}</span></button>`).join('');
    return `<section class="page-head"><div class="wrap">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="#home">Home</a>${ic('chevron-right')}<span>Shop</span></nav>
        <p class="eyebrow">Shop</p><h1 class="h1">Order fresh, delivered today</h1>
        <p class="lead">Order by 6 pm for same-day delivery across Lahore. Delivery is ${money(CONFIG.deliveryFee)}, free on orders over ${money(CONFIG.freeDeliveryOver)}.</p>
      </div></section>
      <section class="wrap" style="padding-bottom:6rem">
        <div class="shop-bar">
          <div class="search-field">${ic('search')}<input id="shop-q" class="input" type="search" placeholder="Search the shop" value="${esc(shop.q)}" aria-label="Search the shop"></div>
          <label class="sort-wrap" for="shop-sort">Sort by <select id="shop-sort" class="select">
            ${[['featured', 'Featured'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['rating', 'Top rated'], ['name', 'Name A–Z']].map(([v, l]) => `<option value="${v}" ${shop.sort === v ? 'selected' : ''}>${l}</option>`).join('')}
          </select></label>
        </div>
        <div class="chips" role="group" aria-label="Filter by category">${chips}</div>
        <p class="result-count" id="shop-count" aria-live="polite"></p>
        <div class="pgrid cols-4" id="shop-grid"></div>
      </section>`;
  }
  let shopTimer = 0;
  function fillShop(withSkeleton = true) {
    const grid = $('#shop-grid'); if (!grid) return;
    const q = shop.q.trim().toLowerCase();
    let list = PRODUCTS.filter(p => (shop.cat === 'all' || p.cat === shop.cat) && (!q || [p.name, p.desc, catOf(p.cat).name, p.unit].join(' ').toLowerCase().includes(q)));
    const sorters = { 'price-asc': (a, b) => a.price - b.price, 'price-desc': (a, b) => b.price - a.price, rating: (a, b) => b.rating - a.rating, name: (a, b) => a.name.localeCompare(b.name) };
    if (sorters[shop.sort]) list = [...list].sort(sorters[shop.sort]);
    const draw = () => {
      const catName = shop.cat === 'all' ? '' : ` in ${catOf(shop.cat).name}`;
      $('#shop-count').textContent = `${list.length} ${list.length === 1 ? 'product' : 'products'}${catName}${q ? ` matching “${shop.q.trim()}”` : ''}`;
      grid.innerHTML = list.length ? list.map(productCard).join('') : `<div class="empty" style="grid-column:1/-1"><div class="empty-art">${emptyArt()}</div><h2>Nothing matches that search</h2><p>Try another word, or browse everything we bake today.</p><button type="button" class="btn btn-primary" data-action="clear-filters">Clear filters</button></div>`;
      icons();
    };
    clearTimeout(shopTimer);
    if (withSkeleton) { grid.innerHTML = skeletonCards(Math.min(8, Math.max(list.length, 2))); grid.setAttribute('aria-busy', 'true'); shopTimer = setTimeout(() => { grid.removeAttribute('aria-busy'); draw(); }, 320); }
    else draw();
  }

  /* ---------- product ---------- */
  const pd = { size: '2lb', qty: 1, view: 0 };
  function productPage(p) {
    const c = catOf(p.cat);
    const related = PRODUCTS.filter(x => x.cat === p.cat && x.id !== p.id).concat(PRODUCTS.filter(x => x.best && x.cat !== p.cat)).slice(0, 4);
    const facts = `<dl class="facts">
      <div><dt>Size</dt><dd id="pd-serves">${p.sizes ? `${sizeOf(pd.size).label} · serves ${sizeOf(pd.size).serves}` : esc(p.unit)}</dd></div>
      <div><dt>Freshness</dt><dd>${esc(p.keeps)}</dd></div>
      <div><dt>Allergens</dt><dd>${esc(p.allergens)}</dd></div>
      <div><dt>Delivery</dt><dd>${p.custom ? 'Delivered and set up across Lahore' : `Same day across Lahore if ordered by 6 pm`}</dd></div></dl>`;
    const buy = p.custom ? customForm(p) : `
      ${p.sizes ? `<fieldset><legend class="opt-label">Choose a size</legend><div class="sizes">${CAKE_SIZES.map(s => `<label><input type="radio" name="pd-size" value="${s.id}" ${pd.size === s.id ? 'checked' : ''}><span class="sz"><b>${s.label}</b><span>${money(unitPrice(p, s.id))} · ${s.serves}</span></span></label>`).join('')}</div></fieldset>
      <div class="field"><label for="pd-note">Message on the cake <span class="opt">(optional, up to 30 characters)</span></label><input id="pd-note" class="input" maxlength="30" placeholder="Happy Birthday Sara"></div>` : ''}
      <div class="flex flex-wrap items-center gap-3">
        <div class="stepper" role="group" aria-label="Quantity"><button type="button" data-action="pd-qty" data-delta="-1" aria-label="Decrease quantity">${ic('minus')}</button><output id="pd-qty" aria-live="polite">${pd.qty}</output><button type="button" data-action="pd-qty" data-delta="1" aria-label="Increase quantity">${ic('plus')}</button></div>
        <button type="button" class="btn btn-primary flex-1" style="min-width:200px" data-action="add-detail" data-id="${p.id}">${ic('shopping-bag')}Add to cart · <span id="pd-total" class="num">${money(unitPrice(p, pd.size) * pd.qty)}</span></button>
        ${wishBtn(p, 'wish-lg')}
      </div>
      <a class="wa-link" id="pd-wa" target="_blank" rel="noopener" href="#">${ic('message-circle')}Order this on WhatsApp instead</a>`;
    return `<div class="wrap">
      <nav class="crumbs" style="padding-top:1.5rem" aria-label="Breadcrumb"><a href="#home">Home</a>${ic('chevron-right')}<a href="#shop" data-cat="${c.id}">${esc(c.name)}</a>${ic('chevron-right')}<span>${esc(p.name)}</span></nav>
      <div class="pd">
        <div class="pd-gallery">
          <div class="pd-main" id="pd-main">${pic(p, pd.view === 1)}</div>
          <div class="pd-thumbs" role="group" aria-label="Product views">
            <button type="button" data-action="pd-view" data-view="0" aria-pressed="${pd.view === 0}" aria-label="Main view">${pic(p, false, { label: false })}</button>
            <button type="button" data-action="pd-view" data-view="1" aria-pressed="${pd.view === 1}" aria-label="Second view">${pic(p, true, { label: false })}</button>
          </div>
        </div>
        <div class="pd-info">
          <p class="eyebrow">${esc(c.name)}</p>
          <h1 class="h2">${esc(p.name)}</h1>
          <div class="flex items-center gap-3 flex-wrap">${stars(p.rating, 16)}<span class="text-sm muted">Sample rating</span>${p.badge ? `<span class="sample-note" style="background:var(--blush);color:var(--burgundy);font-weight:600">${esc(p.badge)}</span>` : ''}</div>
          <p class="pd-price"><span id="pd-price" class="num">${p.from ? 'from ' : ''}${money(unitPrice(p, pd.size))}</span><small id="pd-unit">/ ${p.sizes ? sizeOf(pd.size).label : esc(p.unit)}</small></p>
          <p class="lead" style="max-width:none">${esc(p.long)}</p>
          ${buy}
          ${facts}
        </div>
      </div>
      <section style="padding-bottom:6rem">
        <div class="sec-head"><div><p class="eyebrow">Goes well with</p><h2 class="h2">You might also like</h2></div></div>
        <div class="pgrid cols-4">${related.map(productCard).join('')}</div>
      </section>
    </div>`;
  }
  function customForm(p) {
    const d = new Date(); d.setDate(d.getDate() + (p.id === 'wedding-cake' ? 7 : 2));
    const min = ymd(d);
    return `<form class="form-card" id="custom-form" novalidate data-id="${p.id}">
      <h2 class="h3" style="margin-bottom:.35rem">Plan your cake</h2>
      <p class="muted text-sm" style="margin-bottom:1.25rem">Share the details and send them to our cake team on WhatsApp. We reply with a sketch and a quote, usually within a few hours.</p>
      <div class="fgrid two">
        <div class="field"><label for="cf-occasion">Occasion</label><select id="cf-occasion" class="select">${['Birthday', 'Wedding / Walima', 'Mehndi', 'Anniversary', 'Engagement', 'Aqiqa', 'Corporate event', 'Other'].map(o => `<option ${(p.id === 'wedding-cake' && o.startsWith('Wedding')) || (p.id === 'anniversary-cake' && o === 'Anniversary') ? 'selected' : ''}>${o}</option>`).join('')}</select></div>
        <div class="field"><label for="cf-date">Date needed</label><input id="cf-date" type="date" class="input" min="${min}" aria-describedby="cf-date-err"><p class="err" id="cf-date-err" hidden></p></div>
        <div class="field"><label for="cf-serves">Guests to serve</label><select id="cf-serves" class="select">${['10–15', '15–25', '25–40', '40–80', '80–150', '150+'].map(o => `<option>${o}</option>`).join('')}</select></div>
        <div class="field"><label for="cf-flavour">Flavour</label><select id="cf-flavour" class="select">${['Chocolate fudge', 'Lotus Biscoff', 'Red velvet', 'Pineapple fresh cream', 'Vanilla & strawberry', 'Tres leches', 'Mixed tiers'].map(o => `<option>${o}</option>`).join('')}</select></div>
        <div class="field full"><label for="cf-idea">Design idea</label><textarea id="cf-idea" class="textarea" placeholder="Colours, theme, name or message, any reference you have in mind" aria-describedby="cf-idea-err"></textarea><p class="err" id="cf-idea-err" hidden></p></div>
        <div class="field"><label for="cf-name">Your name</label><input id="cf-name" class="input" autocomplete="name" aria-describedby="cf-name-err"><p class="err" id="cf-name-err" hidden></p></div>
        <div class="field"><label for="cf-phone">Mobile number</label><input id="cf-phone" class="input" inputmode="tel" autocomplete="tel" placeholder="0300 1234567" aria-describedby="cf-phone-err"><p class="err" id="cf-phone-err" hidden></p></div>
      </div>
      <button type="submit" class="btn btn-primary btn-block" style="margin-top:1.25rem">${ic('send')}Prepare my enquiry</button>
      <div id="cf-done" class="success" style="margin-top:1.25rem" hidden></div>
    </form>`;
  }
  function refreshPd(p) {
    const up = unitPrice(p, pd.size);
    const set = (id, v) => { const el = $('#' + id); if (el) el.textContent = v; };
    set('pd-price', money(up)); set('pd-unit', '/ ' + (p.sizes ? sizeOf(pd.size).label : p.unit));
    set('pd-total', money(up * pd.qty)); set('pd-qty', pd.qty);
    if (p.sizes) set('pd-serves', `${sizeOf(pd.size).label} · serves ${sizeOf(pd.size).serves}`);
    const w = $('#pd-wa');
    if (w) { const note = $('#pd-note')?.value.trim(); w.href = wa(`Assalam-o-Alaikum ${CONFIG.brand}! I'd like to order ${p.name}${p.sizes ? ` (${sizeOf(pd.size).label})` : ''} × ${pd.qty}${note ? `, message on cake: "${note}"` : ''}. Total ${money(up * pd.qty)}.`); }
  }

  /* ---------- about ---------- */
  function aboutPage() {
    return `<div class="wrap about-hero">
        <div class="min-w-0">
          <nav class="crumbs" aria-label="Breadcrumb"><a href="#home">Home</a>${ic('chevron-right')}<span>About Us</span></nav>
          <p class="eyebrow mt-6">About us</p>
          <h1 class="h1 mt-3">Baked by hand, the way our family always has</h1>
          <p class="lead mt-6">We are a neighbourhood bakery in Gulberg with one simple rule: bake it fresh, bake it properly, and never put anything on the counter we wouldn't serve at our own table.</p>
          <div class="flex flex-wrap gap-3 mt-8"><a href="#menu" class="btn btn-primary">Explore Our Menu ${ic('arrow-right')}</a><a href="#contact" class="btn btn-outline">Visit the bakery</a></div>
        </div>
        <div class="about-visual"><div class="arch-outline" aria-hidden="true"></div><div class="arch"><img src="${esc(byId('sourdough-loaf').photo)}" alt="Freshly baked sourdough loaf" loading="lazy" decoding="async"></div></div>
      </div>
      <section class="section" style="padding-top:2rem"><div class="wrap">
        <div class="grid gap-10 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] items-start">
          <p class="pull reveal">“If we wouldn't serve it at our own table, it doesn't go on the counter.”</p>
          <div class="story-cols reveal">
            <p>Golden Crumb Bakery started in a family kitchen, with a recipe book passed between generations: nankhatai for Eid mornings, rasmalai for guests, and the fresh cream pineapple cake that appeared at every birthday.</p>
            <p>When friends and neighbours kept asking for those recipes, we opened a small counter. The menu has grown to croissants, sourdough and Lotus cakes, but the method hasn't changed. Small batches, real butter and fresh cream, and bakers who taste everything.</p>
            <p>Our mithai is still made the slow way, with fresh khoya, desi ghee and whole cardamom ground in the morning. Our breads ferment overnight, and our croissants take two days from dough to oven.</p>
            <p>Today we bake for breakfast tables, office chai, Eid boxes and weddings across Lahore. Every order is still checked by hand before it leaves the kitchen.</p>
          </div>
        </div>
      </div></section>
      <section class="section" style="background:#FCF3E6;border-block:1px solid var(--line)"><div class="wrap">
        <div class="sec-head"><div><p class="eyebrow">Behind the counter</p><h2 class="h2">A day at the bakery</h2></div></div>
        <ol class="day">
          <li><span class="time">4:30<small>am</small></span><div><h3>Ovens on</h3><p>Sourdough and milk bread go in first, then the croissants.</p></div></li>
          <li><span class="time">7:00<small>am</small></span><div><h3>Counter opens</h3><p>Warm bread, patties and croissants for breakfast and school runs.</p></div></li>
          <li><span class="time">11:00<small>am</small></span><div><h3>Cakes decorated</h3><p>Same-day orders are finished and the first deliveries leave.</p></div></li>
          <li><span class="time">4:00<small>pm</small></span><div><h3>Chai time</h3><p>Fresh trays of patties, nankhatai and donuts.</p></div></li>
          <li><span class="time">11:00<small>pm</small></span><div><h3>Last orders</h3><p>Prep for tomorrow: dough folded and resting overnight.</p></div></li>
        </ol>
      </div></section>
      <section class="section"><div class="wrap">
        <div class="sec-head"><div><p class="eyebrow">What we promise</p><h2 class="h2">The way we bake</h2></div></div>
        <ul class="values">
          <li class="reveal">${ic('leaf')}<h3>Fresh ingredients</h3><p>Fresh cream, real butter, desi ghee and fruit bought the same week.</p></li>
          <li class="reveal">${ic('hand-heart')}<h3>Handmade daily</h3><p>Laminated, piped and decorated by hand. Nothing frozen, nothing reheated.</p></li>
          <li class="reveal">${ic('scale')}<h3>Honest pricing</h3><p>Clear prices by weight and size, with no surprise charges at checkout.</p></li>
          <li class="reveal">${ic('badge-check')}<h3>Made right, or remade</h3><p>If an order isn't right, tell us within a day and we'll bake it again.</p></li>
        </ul>
        <div class="cta-band mt-14 reveal">
          <div class="min-w-0"><h2 class="h2" style="font-size:clamp(1.7rem,1.3rem + 1.4vw,2.4rem)">Come and say hello</h2><p class="muted mt-2">${esc(CONFIG.address)} · open daily from 7 am</p></div>
          <div class="flex flex-wrap gap-3"><a class="btn btn-primary" href="${CONFIG.mapsUrl}" target="_blank" rel="noopener">${ic('map-pin')}Get directions</a><a class="btn btn-outline" href="#shop">Order online</a></div>
        </div>
      </div></section>`;
  }

  /* ---------- contact ---------- */
  function contactPage() {
    const today = new Date().getDay();
    return `<section class="page-head"><div class="wrap">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="#home">Home</a>${ic('chevron-right')}<span>Contact Us</span></nav>
        <p class="eyebrow">Contact us</p><h1 class="h1">Visit, call or message us</h1>
        <p class="lead">For orders and quick questions, WhatsApp is fastest. For catering, events and anything else, send us a note below.</p>
      </div></section>
      <div class="wrap contact-grid">
        <div class="min-w-0">
          <div class="cblock"><span class="ic">${ic('map-pin')}</span><div><h3>Visit the bakery</h3><p>${esc(CONFIG.address)}</p><div class="copy-row"><a class="link-arrow" href="${CONFIG.mapsUrl}" target="_blank" rel="noopener">Get directions ${ic('arrow-up-right')}</a></div></div></div>
          <div class="cblock"><span class="ic">${ic('phone')}</span><div><h3>Call or WhatsApp</h3><p>Orders, delivery questions and custom cakes.</p><div class="copy-row"><span class="val">${esc(CONFIG.phone)}</span><button type="button" class="copy-btn" data-action="copy" data-copy="${esc(CONFIG.phone)}">${ic('copy')}Copy</button><a class="wa-link" target="_blank" rel="noopener" href="${wa(`Assalam-o-Alaikum ${CONFIG.brand}!`)}">${ic('message-circle')}Open WhatsApp</a></div></div></div>
          <div class="cblock"><span class="ic">${ic('mail')}</span><div><h3>Email</h3><p>Catering, corporate orders and feedback.</p><div class="copy-row"><span class="val">${esc(CONFIG.email)}</span><button type="button" class="copy-btn" data-action="copy" data-copy="${esc(CONFIG.email)}">${ic('copy')}Copy</button></div></div></div>
          <div class="cblock"><span class="ic">${ic('clock')}</span><div class="min-w-0"><h3>Opening hours</h3><p>Closed for Jumu'ah prayers on Fridays.</p>
            <table class="hours-light"><tbody>${[1, 2, 3, 4, 5, 6, 0].map(i => `<tr class="${i === today ? 'today' : ''}"><td>${CONFIG.hours[i][0]}${i === today ? ' (today)' : ''}</td><td>${CONFIG.hours[i][1]}</td></tr>`).join('')}</tbody></table></div></div>
        </div>
        <form class="form-card" id="contact-form" novalidate>
          <h2 class="h3">Send us a message</h2>
          <p class="muted text-sm" style="margin:.35rem 0 1.4rem">We reply within one working day.</p>
          <div class="fgrid two">
            <div class="field"><label for="ct-name">Full name</label><input id="ct-name" class="input" autocomplete="name" aria-describedby="ct-name-err"><p class="err" id="ct-name-err" hidden></p></div>
            <div class="field"><label for="ct-phone">Mobile number</label><input id="ct-phone" class="input" inputmode="tel" autocomplete="tel" placeholder="0300 1234567" aria-describedby="ct-phone-err"><p class="err" id="ct-phone-err" hidden></p></div>
            <div class="field full"><label for="ct-email">Email <span class="opt">(optional)</span></label><input id="ct-email" class="input" type="email" autocomplete="email" placeholder="you@example.com" aria-describedby="ct-email-err"><p class="err" id="ct-email-err" hidden></p></div>
            <div class="field full"><label for="ct-subject">What is it about?</label><select id="ct-subject" class="select">${['General question', 'An existing order', 'Custom cake', 'Catering and events', 'Corporate gifting', 'Feedback'].map(o => `<option>${o}</option>`).join('')}</select></div>
            <div class="field full"><label for="ct-msg">Message</label><textarea id="ct-msg" class="textarea" placeholder="How can we help?" aria-describedby="ct-msg-err"></textarea><p class="err" id="ct-msg-err" hidden></p></div>
          </div>
          <button type="submit" class="btn btn-primary btn-block" style="margin-top:1.25rem">${ic('send')}Send message</button>
          <div id="ct-done" class="success" style="margin-top:1.25rem" hidden></div>
        </form>
      </div>`;
  }

  /* ---------- cart ---------- */
  function cartEmpty(title, text) {
    return `<div class="empty"><div class="empty-art">${emptyArt()}</div><h2>${title}</h2><p>${text}</p><div class="flex flex-wrap gap-3 justify-center"><a href="#shop" class="btn btn-primary">Browse the shop</a><a href="#menu" class="btn btn-outline">See the menu</a></div></div>`;
  }
  function summaryRows(t, withDelivery) {
    const left = CONFIG.freeDeliveryOver - t.after;
    return `<dl class="sum-rows">
      <div><dt>Subtotal</dt><dd>${money(t.subtotal)}</dd></div>
      ${t.discount ? `<div style="color:var(--ok)"><dt>Discount (${CONFIG.promo.code})</dt><dd>−${money(t.discount)}</dd></div>` : ''}
      <div><dt>Delivery</dt><dd>${withDelivery === 'pickup' ? 'Pickup · free' : t.delivery ? money(t.delivery) : 'Free'}</dd></div>
    </dl>
    ${withDelivery !== 'pickup' && left > 0 ? `<div><p class="text-sm muted" style="margin-bottom:.4rem">Add ${money(left)} more for free delivery.</p><div class="progress"><i style="width:${Math.min(100, t.after / CONFIG.freeDeliveryOver * 100)}%"></i></div></div>` : ''}`;
  }
  function cartPage() {
    const t = totals();
    const head = `<section class="page-head"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="#home">Home</a>${ic('chevron-right')}<span>Cart</span></nav><h1 class="h1">Your cart</h1>${cart.length ? `<p class="lead">${t.count} ${t.count === 1 ? 'item' : 'items'}, baked fresh for your delivery date.</p>` : ''}</div></section>`;
    if (!cart.length) return head + `<div class="wrap">${cartEmpty('Your cart is empty', 'Nothing in here yet. Our counter is full, though.')}</div>`;
    const lines = cart.map(l => {
      const p = byId(l.id), up = unitPrice(p, l.size);
      return `<li class="line">
        <a class="line-thumb" href="#product-${p.id}" aria-label="${esc(p.name)}">${pic(p, false, { label: false })}</a>
        <div class="min-w-0">
          <a class="line-name" href="#product-${p.id}">${esc(p.name)}</a>
          <p class="line-meta">${p.sizes ? sizeOf(l.size).label : esc(p.unit)} · ${money(up)} each${l.note ? `<br>Message: “${esc(l.note)}”` : ''}</p>
          <div class="line-actions">
            <div class="stepper sm" role="group" aria-label="Quantity of ${esc(p.name)}"><button type="button" data-action="qty" data-key="${esc(l.key)}" data-delta="-1" aria-label="Decrease quantity" ${l.qty <= 1 ? 'disabled style="opacity:.35"' : ''}>${ic('minus')}</button><span aria-live="polite">${l.qty}</span><button type="button" data-action="qty" data-key="${esc(l.key)}" data-delta="1" aria-label="Increase quantity">${ic('plus')}</button></div>
            <button type="button" class="remove-btn" data-action="remove" data-key="${esc(l.key)}">${ic('trash-2')}Remove</button>
          </div>
        </div>
        <p class="line-total" style="grid-column:2">${money(up * l.qty)}</p>
      </li>`;
    }).join('');
    return head + `<div class="wrap cart-layout">
      <div class="min-w-0"><ul class="cart-lines">${lines}</ul><a href="#shop" class="link-arrow mt-6">${ic('arrow-left')}Continue shopping</a></div>
      <aside class="summary" aria-label="Order summary">
        <h2>Order summary</h2>
        ${summaryRows(t)}
        <form class="promo-row" id="promo-form" novalidate>
          <label for="promo" class="sr-only">Promo code</label>
          <input id="promo" class="input" placeholder="Promo code" value="${esc(promo)}" autocomplete="off">
          ${promo ? `<button type="button" class="btn btn-outline btn-sm" data-action="remove-promo">Remove</button>` : `<button type="submit" class="btn btn-outline btn-sm">Apply</button>`}
        </form>
        <p class="text-xs muted" id="promo-msg">${promo ? `${CONFIG.promo.code} applied: ${CONFIG.promo.pct}% off.` : `Preview code: ${CONFIG.promo.code} takes ${CONFIG.promo.pct}% off.`}</p>
        <div class="sum-total"><span>Total</span><span class="price">${money(t.after + t.delivery)}</span></div>
        <a href="#checkout" class="btn btn-primary btn-block">Checkout ${ic('arrow-right')}</a>
        <a class="btn btn-outline btn-block" target="_blank" rel="noopener" href="${wa(cartMessage(`\nTotal: ${money(t.after + t.delivery)} (incl. delivery)`))}">${ic('message-circle')}Order on WhatsApp</a>
        <p class="text-xs muted flex items-center gap-2">${ic('shield-check')}Pay cash on delivery, by bank transfer or by mobile wallet.</p>
      </aside>
    </div>`;
  }

  /* ---------- checkout ---------- */
  const co = { method: 'delivery' };
  function ymd(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
  function checkoutPage() {
    const head = `<section class="page-head"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="#home">Home</a>${ic('chevron-right')}<a href="#cart">Cart</a>${ic('chevron-right')}<span>Checkout</span></nav><h1 class="h1">Checkout</h1></div></section>`;
    if (!cart.length) return head + `<div class="wrap">${cartEmpty('There is nothing to check out', 'Add a few things to your cart first, then come back here.')}</div>`;
    const hasCake = cart.some(l => byId(l.id).sizes);
    const minDate = new Date(); if (hasCake && new Date().getHours() >= 18) minDate.setDate(minDate.getDate() + 1);
    return head + `<div class="wrap cart-layout">
      <form id="checkout-form" class="min-w-0 grid gap-6" novalidate>
        <div class="form-card">
          <h2 class="form-step"><span class="n">1</span>Your details</h2>
          <div class="fgrid two">
            <div class="field"><label for="co-name">Full name</label><input id="co-name" class="input" autocomplete="name" aria-describedby="co-name-err"><p class="err" id="co-name-err" hidden></p></div>
            <div class="field"><label for="co-phone">Mobile number</label><input id="co-phone" class="input" inputmode="tel" autocomplete="tel" placeholder="0300 1234567" aria-describedby="co-phone-err"><p class="err" id="co-phone-err" hidden></p></div>
            <div class="field full"><label for="co-email">Email <span class="opt">(optional, for your receipt)</span></label><input id="co-email" type="email" class="input" autocomplete="email" aria-describedby="co-email-err"><p class="err" id="co-email-err" hidden></p></div>
          </div>
        </div>
        <div class="form-card">
          <h2 class="form-step"><span class="n">2</span>Delivery or pickup</h2>
          <div class="choice-row" role="radiogroup" aria-label="Delivery method">
            <label class="choice"><input type="radio" name="method" value="delivery" ${co.method === 'delivery' ? 'checked' : ''}><span class="box">${ic('truck')}<span><b>Home delivery</b><span>Across Lahore · ${money(CONFIG.deliveryFee)}, free over ${money(CONFIG.freeDeliveryOver)}</span></span></span></label>
            <label class="choice"><input type="radio" name="method" value="pickup" ${co.method === 'pickup' ? 'checked' : ''}><span class="box">${ic('store')}<span><b>Pick up from the bakery</b><span>${esc(CONFIG.address)}</span></span></span></label>
          </div>
          <div class="fgrid two" style="margin-top:1rem">
            <div class="field" data-delivery ${co.method === 'pickup' ? 'hidden' : ''}><label for="co-area">Area</label><select id="co-area" class="select" aria-describedby="co-area-err"><option value="">Choose your area</option>${['Gulberg', 'DHA', 'Model Town', 'Johar Town', 'Garden Town', 'Bahria Town', 'Cantt', 'Faisal Town', 'Wapda Town', 'Other'].map(a => `<option>${a}</option>`).join('')}</select><p class="err" id="co-area-err" hidden></p></div>
            <div class="field full" data-delivery ${co.method === 'pickup' ? 'hidden' : ''}><label for="co-address">Full address</label><input id="co-address" class="input" autocomplete="street-address" placeholder="House, street, block" aria-describedby="co-address-err"><p class="err" id="co-address-err" hidden></p></div>
            <div class="field"><label for="co-date">Date</label><input id="co-date" type="date" class="input" min="${ymd(minDate)}" value="${ymd(minDate)}" aria-describedby="co-date-err"><p class="err" id="co-date-err" hidden></p></div>
            <div class="field"><label for="co-slot">Time</label><select id="co-slot" class="select">${['11 am – 1 pm', '1 pm – 3 pm', '3 pm – 5 pm', '5 pm – 7 pm', '7 pm – 9 pm', '9 pm – 10 pm'].map(s => `<option>${s}</option>`).join('')}</select></div>
            <div class="field full"><label for="co-notes">Notes <span class="opt">(optional)</span></label><input id="co-notes" class="input" placeholder="Gate code, nearest landmark, or a surprise to keep"></div>
          </div>
        </div>
        <div class="form-card">
          <h2 class="form-step"><span class="n">3</span>Payment</h2>
          <div class="choice-row" role="radiogroup" aria-label="Payment method">
            <label class="choice"><input type="radio" name="pay" value="Cash on delivery" checked><span class="box">${ic('banknote')}<span><b>Cash on delivery</b><span>Pay when your order arrives</span></span></span></label>
            <label class="choice"><input type="radio" name="pay" value="Bank transfer"><span class="box">${ic('landmark')}<span><b>Bank transfer</b><span>Account details sent on WhatsApp</span></span></span></label>
            <label class="choice"><input type="radio" name="pay" value="JazzCash / Easypaisa"><span class="box">${ic('smartphone')}<span><b>JazzCash / Easypaisa</b><span>Wallet number sent on WhatsApp</span></span></span></label>
          </div>
        </div>
        <button type="submit" class="btn btn-primary btn-block" id="co-submit" style="height:54px">${ic('lock')}Place order · <span id="co-total" class="num"></span></button>
        <p class="text-xs muted text-center">You'll confirm the order with the bakery on WhatsApp in the next step.</p>
      </form>
      <aside class="summary" aria-label="Order summary">
        <h2>Your order</h2>
        <div class="sum-items">${cart.map(l => { const p = byId(l.id); return `<div class="sum-item"><span class="th">${pic(p, false, { label: false })}<span class="q">${l.qty}</span></span><span class="min-w-0"><b class="font-medium block">${esc(p.name)}</b><span class="muted">${p.sizes ? sizeOf(l.size).label : esc(p.unit)}${l.note ? ` · “${esc(l.note)}”` : ''}</span></span><span class="num">${money(unitPrice(p, l.size) * l.qty)}</span></div>`; }).join('')}</div>
        <div id="co-sum"></div>
        <a href="#cart" class="link-arrow">${ic('pencil')}Edit cart</a>
      </aside>
    </div>`;
  }
  function refreshCheckoutSum() {
    const box = $('#co-sum'); if (!box) return;
    const t = totals(), del = co.method === 'pickup' ? 0 : t.delivery;
    box.innerHTML = summaryRows(t, co.method) + `<div class="sum-total" style="margin-top:1rem"><span>Total</span><span class="price">${money(t.after + del)}</span></div>`;
    $('#co-total').textContent = money(t.after + del);
  }

  /* ======================================================================
     ROUTER
     ====================================================================== */
  const TITLES = { home: '', menu: 'Our Menu', shop: 'Shop', about: 'About Us', contact: 'Contact Us', cart: 'Cart', checkout: 'Checkout' };
  let current = '';
  function route() {
    let h = decodeURIComponent(location.hash.slice(1)) || 'home';
    let html, title, product;
    if (h.startsWith('product-') && byId(h.slice(8))) {
      product = byId(h.slice(8));
      if (current !== h) { pd.size = '2lb'; pd.qty = 1; pd.view = 0; }
      html = productPage(product); title = product.name;
    } else {
      if (!(h in TITLES)) h = 'home';
      html = { home: homePage, menu: menuPage, shop: shopPage, about: aboutPage, contact: contactPage, cart: cartPage, checkout: checkoutPage }[h]();
      title = TITLES[h];
    }
    const changed = current !== h;
    current = h;
    app.innerHTML = html;
    app.classList.remove('page-enter'); void app.offsetWidth; app.classList.add('page-enter');
    document.title = title ? `${title} · ${CONFIG.brand}` : `${CONFIG.brand} · Freshly Baked. Made with Love.`;
    $$('[data-nav]').forEach(a => a.toggleAttribute('aria-current', false));
    $$(`[data-nav="${h}"]`).forEach(a => a.setAttribute('aria-current', 'page'));
    closeMenu(); closeOverlay('search'); closeOverlay('wish');
    if (changed) window.scrollTo({ top: 0, behavior: 'instant' });
    if (h === 'shop') fillShop(true);
    if (product && !product.custom) refreshPd(product);
    if (h === 'checkout') refreshCheckoutSum();
    icons(); reveal();
  }
  const rerender = () => { const y = window.scrollY; route(); window.scrollTo({ top: y, behavior: 'instant' }); };

  /* ---------- reveal (content is always visible; this only adds motion) ---------- */
  let io;
  function reveal() {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    io && io.disconnect();
    io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('revealed'); e.target.classList.remove('will-reveal'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal', app).forEach(el => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('will-reveal'); io.observe(el); } });
    setTimeout(() => $$('.will-reveal').forEach(el => { el.classList.add('revealed'); el.classList.remove('will-reveal'); }), 6000);
  }

  /* ---------- overlays ---------- */
  let lastFocus = null;
  function openOverlay(id) {
    lastFocus = document.activeElement;
    $('#' + id).hidden = false; document.body.style.overflow = 'hidden';
    if (id === 'search') { renderSearch(''); setTimeout(() => $('#site-search').focus(), 30); }
    if (id === 'wish') { renderWish(); setTimeout(() => $('#wish .icon-btn').focus(), 30); }
    icons();
  }
  function closeOverlay(id) {
    const el = $('#' + id); if (el.hidden) return;
    el.hidden = true; document.body.style.overflow = '';
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }
  function toggleMenu(force) {
    const nav = $('#mobile-nav'), btn = $('[data-action="toggle-menu"]');
    const open = force ?? nav.hidden;
    nav.hidden = !open; btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    btn.innerHTML = ic(open ? 'x' : 'menu'); icons();
  }
  const closeMenu = () => { if (!$('#mobile-nav').hidden) toggleMenu(false); };

  function renderSearch(q) {
    const box = $('#search-results'); q = q.trim().toLowerCase();
    if (!q) {
      box.innerHTML = `<div class="search-pop"><span>Popular:</span>${['Chocolate fudge', 'Croissant', 'Rasmalai', 'Cupcakes', 'Sourdough'].map(t => `<button type="button" class="chip" data-action="search-term" data-term="${t}">${t}</button>`).join('')}</div>`;
      return;
    }
    const hits = PRODUCTS.filter(p => [p.name, p.desc, catOf(p.cat).name].join(' ').toLowerCase().includes(q));
    box.innerHTML = hits.length
      ? `<div class="sresults" role="list">${hits.slice(0, 6).map(p => `<a role="listitem" class="sresult" href="#product-${p.id}"><span class="th">${pic(p, false, { label: false })}</span><span class="min-w-0"><b>${esc(p.name)}</b><small>${esc(catOf(p.cat).name)} · ${esc(p.unit)}</small></span><span class="price">${priceLabel(p)}</span></a>`).join('')}</div>
         <button type="button" class="link-arrow" style="margin-top:1rem" data-action="search-all">See all ${hits.length} ${hits.length === 1 ? 'result' : 'results'} in the shop ${ic('arrow-right')}</button>`
      : `<p class="muted" style="padding:1.25rem .25rem">No products match “${esc(q)}”. Try “cake”, “bread” or “mithai”.</p>`;
    icons();
  }
  function renderWish() {
    const body = $('#wish-body');
    if (!wish.length) { body.innerHTML = `<div class="empty" style="padding:2rem .5rem"><div class="empty-art" style="width:180px">${emptyArt()}</div><h2 style="font-size:1.4rem">No saved treats yet</h2><p>Tap the heart on anything you like and it will wait for you here.</p><a href="#shop" class="btn btn-primary btn-sm">Browse the shop</a></div>`; icons(); return; }
    body.innerHTML = wish.map(id => { const p = byId(id); return `<div class="witem"><a class="th" href="#product-${p.id}" aria-label="${esc(p.name)}">${pic(p, false, { label: false })}</a><div class="min-w-0"><b>${esc(p.name)}</b><span class="text-sm muted">${priceLabel(p)} / ${esc(p.unit)}</span><div class="row">${p.custom ? `<a class="add-btn" href="#product-${p.id}">Plan it</a>` : `<button type="button" class="add-btn" data-action="add" data-id="${p.id}">${ic('plus')}Add to cart</button>`}<button type="button" class="remove-btn" data-action="wish" data-id="${p.id}">${ic('trash-2')}Remove</button></div></div></div>`; }).join('');
    icons();
  }

  /* ======================================================================
     VALIDATION
     ====================================================================== */
  const isPhone = v => /^(\+92|92|0)3\d{9}$/.test(v.replace(/[\s-]/g, ''));
  const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
  function setErr(id, msg) {
    const el = $('#' + id), e = $('#' + id + '-err');
    if (msg) { e.innerHTML = ic('circle-alert') + esc(msg); e.hidden = false; el.setAttribute('aria-invalid', 'true'); }
    else { e.hidden = true; el.removeAttribute('aria-invalid'); }
    return !msg;
  }
  function firstInvalid(form) { const el = $('[aria-invalid="true"]', form); if (el) { el.focus(); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } icons(); }
  const val = id => ($('#' + id)?.value || '').trim();

  /* ======================================================================
     EVENTS
     ====================================================================== */
  document.addEventListener('click', e => {
    const catLink = e.target.closest('a[data-cat]');
    if (catLink) { shop.cat = catLink.dataset.cat; shop.q = ''; if (location.hash === '#shop') { e.preventDefault(); route(); } return; }
    const t = e.target.closest('[data-action]'); if (!t) return;
    const a = t.dataset.action, id = t.dataset.id;
    switch (a) {
      case 'add': addToCart(id); t.classList.add('added'); setTimeout(() => t.classList.remove('added'), 1200); break;
      case 'wish': toggleWish(id); break;
      case 'qty': setQty(t.dataset.key, +t.dataset.delta); rerender(); break;
      case 'remove': removeLine(t.dataset.key); rerender(); break;
      case 'undo': if (lastRemoved) { cart.splice(lastRemoved.index, 0, lastRemoved.line); lastRemoved = null; saveCart(); if (current === 'cart' || current === 'checkout') rerender(); } t.closest('.toast')?.remove(); break;
      case 'set-cat': shop.cat = t.dataset.cat; $$('.chip[data-action="set-cat"]').forEach(c => c.setAttribute('aria-pressed', c.dataset.cat === shop.cat)); fillShop(true); break;
      case 'clear-filters': shop.cat = 'all'; shop.q = ''; shop.sort = 'featured'; route(); break;
      case 'open-search': openOverlay('search'); break;
      case 'close-search': closeOverlay('search'); break;
      case 'open-wish': t.closest('.toast')?.remove(); openOverlay('wish'); break;
      case 'close-wish': closeOverlay('wish'); break;
      case 'toggle-menu': toggleMenu(); break;
      case 'search-term': $('#site-search').value = t.dataset.term; renderSearch(t.dataset.term); $('#site-search').focus(); break;
      case 'search-all': shop.q = $('#site-search').value; shop.cat = 'all'; closeOverlay('search'); if (location.hash === '#shop') route(); else location.hash = 'shop'; break;
      case 'scroll-to': { const el = $('#' + t.dataset.target); el && el.scrollIntoView({ behavior: 'smooth', block: 'start' }); $$('.menu-index button').forEach(b => b.classList.toggle('on', b === t)); break; }
      case 'pd-view': { const p = byId(current.slice(8)); pd.view = +t.dataset.view; $('#pd-main').innerHTML = pic(p, pd.view === 1); $$('.pd-thumbs button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.view === pd.view)); break; }
      case 'pd-qty': { const p = byId(current.slice(8)); pd.qty = Math.max(1, Math.min(20, pd.qty + +t.dataset.delta)); refreshPd(p); break; }
      case 'add-detail': { const p = byId(id); const note = (val('pd-note') || '').slice(0, 30); addToCart(id, pd.qty, p.sizes ? pd.size : '', note); break; }
      case 'copy': {
        const txt = t.dataset.copy, done = () => { t.innerHTML = ic('check') + 'Copied'; icons(); setTimeout(() => { t.innerHTML = ic('copy') + 'Copy'; icons(); }, 1600); };
        const fallback = () => { const v = t.parentElement.querySelector('.val'); const r = document.createRange(); r.selectNodeContents(v); const s = getSelection(); s.removeAllRanges(); s.addRange(r); toast('Selected. Press Ctrl+C or Cmd+C to copy'); };
        try { navigator.clipboard.writeText(txt).then(done, fallback); } catch (err) { fallback(); }
        break;
      }
      case 'remove-promo': promo = ''; store.set('promo', ''); rerender(); break;
    }
  });

  document.addEventListener('change', e => {
    const t = e.target;
    if (t.name === 'pd-size') { pd.size = t.value; refreshPd(byId(current.slice(8))); }
    if (t.id === 'shop-sort') { shop.sort = t.value; fillShop(false); }
    if (t.name === 'method') { co.method = t.value; $$('[data-delivery]').forEach(el => el.hidden = co.method === 'pickup'); refreshCheckoutSum(); }
  });
  let qTimer = 0;
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'shop-q') { shop.q = t.value; clearTimeout(qTimer); qTimer = setTimeout(() => fillShop(false), 160); }
    if (t.id === 'site-search') renderSearch(t.value);
    if (t.id === 'pd-note') refreshPd(byId(current.slice(8)));
    if (t.getAttribute('aria-invalid') === 'true' && $('#' + t.id + '-err')) setErr(t.id, '');
  });

  document.addEventListener('submit', e => {
    const f = e.target; e.preventDefault();
    if (f.id === 'search-form') { const q = $('#site-search').value; if (!q.trim()) return; shop.q = q; shop.cat = 'all'; closeOverlay('search'); if (location.hash === '#shop') route(); else location.hash = 'shop'; }

    if (f.id === 'news-form') {
      const v = $('#news-email').value.trim(), m = $('#news-msg');
      if (!v) { m.className = 'msg err'; m.textContent = 'Enter your email address to subscribe.'; $('#news-email').setAttribute('aria-invalid', 'true'); return; }
      if (!isEmail(v)) { m.className = 'msg err'; m.textContent = 'That email doesn\'t look right. Check for a missing @ or dot.'; $('#news-email').setAttribute('aria-invalid', 'true'); return; }
      const savedSubs = store.get('subs', []);
      const subs = Array.isArray(savedSubs) ? savedSubs : [];
      $('#news-email').removeAttribute('aria-invalid');
      if (subs.includes(v.toLowerCase())) { m.className = 'msg ok'; m.textContent = 'You\'re already on the list. Thank you!'; return; }
      store.set('subs', [...subs, v.toLowerCase()]);
      m.className = 'msg ok'; m.textContent = `Subscribed. The next newsletter goes to ${v}.`; f.reset();
    }

    if (f.id === 'contact-form') {
      const ok = [
        setErr('ct-name', val('ct-name').length < 2 ? 'Enter your name.' : ''),
        setErr('ct-phone', !val('ct-phone') ? 'Enter a mobile number so we can reach you.' : !isPhone(val('ct-phone')) ? 'Use a Pakistani mobile number, like 0300 1234567.' : ''),
        setErr('ct-email', val('ct-email') && !isEmail(val('ct-email')) ? 'Check the email address, or leave it blank.' : ''),
        setErr('ct-msg', val('ct-msg').length < 10 ? 'Write a little more so we can help (at least 10 characters).' : '')
      ].every(Boolean);
      if (!ok) return firstInvalid(f);
      const msg = `Assalam-o-Alaikum ${CONFIG.brand}!\nName: ${val('ct-name')}\nPhone: ${val('ct-phone')}${val('ct-email') ? `\nEmail: ${val('ct-email')}` : ''}\nTopic: ${val('ct-subject')}\n\n${val('ct-msg')}`;
      store.set('lastMessage', { at: Date.now(), name: val('ct-name') });
      const done = $('#ct-done');
      done.innerHTML = `<span class="tick">${ic('check')}</span><h3 class="h3">Thank you, ${esc(val('ct-name').split(' ')[0])}.</h3><p class="muted">Your message is ready. This preview has no mail server, so send it to the bakery on WhatsApp and we'll reply there.</p><a class="btn btn-primary" target="_blank" rel="noopener" href="${wa(msg)}">${ic('message-circle')}Send on WhatsApp</a>`;
      done.hidden = false; $$('.fgrid, button[type="submit"]', f).forEach(el => el.hidden = true); icons();
    }

    if (f.id === 'custom-form') {
      const p = byId(f.dataset.id), minD = $('#cf-date').min;
      const ok = [
        setErr('cf-date', !val('cf-date') ? 'Choose the date you need the cake.' : val('cf-date') < minD ? `Choose ${minD} or later so we have time to bake it.` : ''),
        setErr('cf-idea', val('cf-idea').length < 5 ? 'Describe the design in a few words.' : ''),
        setErr('cf-name', val('cf-name').length < 2 ? 'Enter your name.' : ''),
        setErr('cf-phone', !isPhone(val('cf-phone')) ? 'Use a Pakistani mobile number, like 0300 1234567.' : '')
      ].every(Boolean);
      if (!ok) return firstInvalid(f);
      const msg = `Assalam-o-Alaikum ${CONFIG.brand}! Custom cake enquiry (${p.name}):\nOccasion: ${val('cf-occasion')}\nDate: ${val('cf-date')}\nGuests: ${val('cf-serves')}\nFlavour: ${val('cf-flavour')}\nDesign: ${val('cf-idea')}\nName: ${val('cf-name')}\nPhone: ${val('cf-phone')}`;
      const done = $('#cf-done');
      done.innerHTML = `<span class="tick">${ic('check')}</span><h3 class="h3">Your enquiry is ready</h3><p class="muted">Send it to our cake team on WhatsApp. We'll reply with a sketch and a price.</p><a class="btn btn-primary" target="_blank" rel="noopener" href="${wa(msg)}">${ic('message-circle')}Send on WhatsApp</a>`;
      done.hidden = false; icons(); done.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    if (f.id === 'promo-form') {
      const v = $('#promo').value.trim().toUpperCase(), m = $('#promo-msg');
      if (v === CONFIG.promo.code) { promo = v; store.set('promo', v); rerender(); toast(`${v} applied: ${CONFIG.promo.pct}% off`); }
      else { m.textContent = v ? `“${v}” isn't a valid code.` : 'Enter a promo code first.'; m.style.color = 'var(--err)'; $('#promo').setAttribute('aria-invalid', 'true'); }
    }

    if (f.id === 'checkout-form') {
      const del = co.method === 'delivery', minD = $('#co-date').min;
      const ok = [
        setErr('co-name', val('co-name').length < 2 ? 'Enter your full name.' : ''),
        setErr('co-phone', !val('co-phone') ? 'Enter a mobile number for the rider.' : !isPhone(val('co-phone')) ? 'Use a Pakistani mobile number, like 0300 1234567.' : ''),
        setErr('co-email', val('co-email') && !isEmail(val('co-email')) ? 'Check the email address, or leave it blank.' : ''),
        del ? setErr('co-area', !val('co-area') ? 'Choose your area.' : '') : setErr('co-area', ''),
        del ? setErr('co-address', val('co-address').length < 8 ? 'Enter your house number, street and block.' : '') : setErr('co-address', ''),
        setErr('co-date', !val('co-date') ? 'Choose a date.' : val('co-date') < minD ? `Choose ${minD} or later.` : '')
      ].every(Boolean);
      if (!ok) return firstInvalid(f);
      const btn = $('#co-submit'); btn.disabled = true; btn.innerHTML = `<span class="spinner" aria-hidden="true"></span>Placing your order…`;
      setTimeout(() => placeOrder(), 900);
    }
  });

  function placeOrder() {
    const t = totals(), del = co.method === 'pickup' ? 0 : t.delivery, total = t.after + del;
    const order = { no: 'AWN-' + Math.floor(10000 + Math.random() * 90000), at: Date.now(), name: val('co-name'), total, method: co.method };
    const pay = $('input[name="pay"]:checked').value;
    const extra = `\nDelivery: ${co.method === 'pickup' ? 'Pickup from bakery' : money(del)}\nTotal: ${money(total)}\n\nOrder no: ${order.no}\nName: ${val('co-name')}\nPhone: ${val('co-phone')}\n${co.method === 'pickup' ? 'Pickup' : `Address: ${val('co-address')}, ${val('co-area')}, Lahore`}\nDate: ${val('co-date')}, ${val('co-slot')}\nPayment: ${pay}${val('co-notes') ? `\nNotes: ${val('co-notes')}` : ''}`;
    const link = wa(cartMessage(extra));
    store.set('lastOrder', order);
    cart = []; promo = ''; store.set('promo', ''); saveCart();
    app.innerHTML = `<section class="page-head"><div class="wrap"><p class="eyebrow">Order ${order.no}</p><h1 class="h1">Thank you, ${esc(order.name.split(' ')[0])}.</h1></div></section>
      <div class="wrap" style="padding-block:3rem 6rem">
        <div class="form-card success" style="max-width:640px">
          <span class="tick">${ic('check')}</span>
          <h2 class="h3">One last step: confirm on WhatsApp</h2>
          <p class="muted">Your order is ready to send. This preview has no payment or order server, so tap below to send the full order to the bakery. We'll confirm it there within a few minutes${pay !== 'Cash on delivery' ? ` and share ${pay.toLowerCase()} details` : ''}.</p>
          <dl class="sum-rows" style="width:100%;margin-block:.5rem">
            <div><dt>Order number</dt><dd class="num">${order.no}</dd></div>
            <div><dt>${co.method === 'pickup' ? 'Pickup' : 'Delivery'}</dt><dd>${esc(val('co-date'))}, ${esc(val('co-slot'))}</dd></div>
            <div><dt>Payment</dt><dd>${esc(pay)}</dd></div>
            <div><dt>Total</dt><dd class="num" style="font-weight:700">${money(total)}</dd></div>
          </dl>
          <div class="flex flex-wrap gap-3"><a class="btn btn-primary" target="_blank" rel="noopener" href="${link}">${ic('message-circle')}Send order on WhatsApp</a><a class="btn btn-outline" href="#shop">Keep shopping</a></div>
        </div>
      </div>`;
    window.scrollTo({ top: 0, behavior: 'instant' }); icons();
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeOverlay('search'); closeOverlay('wish'); closeMenu(); }
    if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName) && $('#search').hidden) { e.preventDefault(); openOverlay('search'); }
  });
  window.addEventListener('hashchange', route);
  window.addEventListener('storage', e => {
    if (e.key === 'awan:cart' || e.key === 'awan:wish') {
      const nextCart = store.get('cart', []), nextWish = store.get('wish', []);
      if (e.key === 'awan:cart') cart = (Array.isArray(nextCart) ? nextCart : []).filter(l => l && byId(l.id) && Number.isFinite(Number(l.qty)) && Number(l.qty) > 0);
      if (e.key === 'awan:wish') wish = (Array.isArray(nextWish) ? nextWish : []).filter(id => typeof id === 'string' && byId(id));
      updateCounts();
    }
  });

  /* ---------- static footer bits ---------- */
  $('#foot-cats').innerHTML = CATEGORIES.map(c => `<li><a href="#shop" data-cat="${c.id}">${esc(c.name)}</a></li>`).join('');
  $('#foot-contact').innerHTML = `<li>${ic('map-pin')}<span>${esc(CONFIG.address)}</span></li><li>${ic('phone')}<span class="num">${esc(CONFIG.phone)}</span></li><li>${ic('mail')}<span>${esc(CONFIG.email)}</span></li><li>${ic('message-circle')}<a data-wa="footer-line" href="#" target="_blank" rel="noopener" class="underline underline-offset-4 hover:text-gold">Order on WhatsApp</a></li>`;
  $('#foot-hours').innerHTML = [['Mon – Thu', '7 am – 11 pm'], ['Friday', '7 am – 11:30 pm*'], ['Sat – Sun', '8 am – 11:30 pm']].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('') + `<tr><td colspan="2" style="border:0;font-size:.78rem;color:#BBA68B">*Closed 12:30 – 2:30 pm for Jumu'ah</td></tr>`;

  setWaLinks(); updateCounts(); route();
  if (!window.lucide) window.addEventListener('load', icons);
})();
