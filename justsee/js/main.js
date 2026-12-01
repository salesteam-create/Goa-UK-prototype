/* Justsee Eyewear — shared behaviour (header, footer, cart, wishlist, search, scroll effects) */
(function () {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const money = (n) => '£' + n.toLocaleString('en-GB');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
  };
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Icons ---------- */
  const I = {
    insta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20s-7-4.4-9-9.1C1.7 7.7 3.9 4.5 7.2 4.5c2 0 3.6 1.1 4.8 2.8 1.2-1.7 2.8-2.8 4.8-2.8 3.3 0 5.5 3.2 4.2 6.4C19 15.6 12 20 12 20z"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M6.5 18.2c1.3-2 3.2-3 5.5-3s4.2 1 5.5 3"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 4h2.2l2.2 11.2h10.8L20.5 8H6.4"/><circle cx="9" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    left: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M19 12H5m6-6-6 6 6 6"/></svg>',
    right: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m6 9 6 6 6-6"/></svg>',
    yt: '<svg viewBox="0 0 24 24" width="18" height="18"><rect x="2" y="5" width="20" height="14" rx="4" fill="currentColor"/><path d="m10 9 5 3-5 3z" fill="#fff"/></svg>',
    ig: '<svg viewBox="0 0 24 24" width="17" height="17"><rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="currentColor"/><circle cx="12" cy="12" r="4" fill="none" stroke="#fff" stroke-width="1.8"/></svg>',
    fb: '<svg viewBox="0 0 24 24" width="19" height="19"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M13.2 20v-6.2h2.1l.3-2.4h-2.4V9.9c0-.7.2-1.2 1.2-1.2h1.3V6.6a17 17 0 0 0-1.9-.1c-1.9 0-3.2 1.2-3.2 3.3v1.6H8.5v2.4h2.1V20" fill="#fff"/></svg>',
    quote: '<svg viewBox="0 0 46 40"><path d="M0 0h19v19L11 40H2l6-21H0zM27 0h19v19l-8 21h-9l6-21h-8z" fill="#111"/></svg>',
    // simple glasses glyphs for the marquee
    g1: '<svg viewBox="0 0 68 26"><path d="M1 3h66v3l-2 1-4 13c-1 3-3 4-6 4h-9c-3 0-5-2-6-5l-3-8h-6l-3 8c-1 3-3 5-6 5H3c-3 0-5-1-6-4" fill="#0b0b0b" transform="translate(4 0)"/></svg>',
    g2: '<svg viewBox="0 0 68 26" fill="none" stroke="#0b0b0b" stroke-width="3"><path d="M3 4c8-2 54-2 62 0M5 5l3 14c1 3 3 4 6 4h8c3 0 5-2 6-5l2-8h4l2 8c1 3 3 5 6 5h8c3 0 5-1 6-4l3-14"/><path d="M10 9l14 10M42 9l14 10" stroke-width="2"/></svg>',
    g3: '<svg viewBox="0 0 68 26"><path d="M2 4c10-3 54-3 64 0l-3 13c-1 4-4 6-8 6h-9c-3 0-5-2-6-5l-2-6h-8l-2 6c-1 3-3 5-6 5h-9c-4 0-7-2-8-6z" fill="#0b0b0b"/><path d="M12 8l10 12M44 8l10 12" stroke="#fff" stroke-width="2.4"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 3 4 7v10l8 4 8-4V7z"/><path d="m4 7 8 4 8-4M12 11v10"/></svg>',
    cam: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 4 7.5 6H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3.5L15 4zm3 4.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9z"/></svg>',
    cube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 7c4-3 12-3 16 0M4 17c4 3 12 3 16 0M7 4c-3 4-3 12 0 16M17 4c3 4 3 12 0 16"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 3 4 7v10l8 4 8-4V7z"/><path d="m4 7 8 4 8-4"/></svg>',
    ret: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 8v8M8 12h8"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M7 7l10 10M17 7 7 17"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  };
  window.JS_ICONS = I;

  const logo = (cls = 'logo-sm') => `<img class="logo ${cls}" src="assets/logo.svg" width="965" height="325" alt="JustSee">`;

  /* ---------- Header / footer / overlays ---------- */
  function renderChrome() {
    const header = $('#site-header');
    if (header) {
      header.className = 'site-header';
      header.innerHTML = `
      <div class="topbar">
        <a class="logo-link" href="index.html">${logo()}</a>
        <nav class="topnav" aria-label="Primary">
          <a href="index.html#collection">Explore</a>
          <a href="index.html#story">Our Story</a>
          <a href="product.html#faq">Customer support</a>
        </nav>
        <div class="tools">
          <a class="icon-btn hide-s" href="#" data-toast="Instagram coming soon" aria-label="Instagram">${I.insta}</a>
          <span class="sep"></span>
          <button class="icon-btn" data-open="search" aria-label="Search">${I.search}</button>
          <button class="icon-btn" data-open="wish" aria-label="Wishlist">${I.heart}<span class="badge" data-badge="wish"></span></button>
          <button class="icon-btn hide-s" data-toast="Accounts are not enabled in this prototype" aria-label="Account">${I.user}</button>
          <span class="sep"></span>
          <button class="icon-btn" data-open="cart" aria-label="Basket">${I.cart}<span class="badge" data-badge="cart"></span></button>
        </div>
      </div>
      <div class="catbar">
        <button class="burger" data-open="menu" aria-label="Open menu"><i></i><i></i><i></i></button>
        <nav aria-label="Categories">
          <a href="index.html#sunglasses">Sunglasses</a>
          <a href="index.html#sport">Sport Glasses</a>
          <a href="index.html#tinted">Tinted Lenses</a>
          <a href="index.html#story">The Story</a>
          <a href="product.html?id=gi44-porto-cervo-fusion-olive">Limited Edition</a>
        </nav>
      </div>`;
    }

    const footer = $('#site-footer');
    if (footer) {
      footer.className = 'footer';
      footer.innerHTML = `
      <div class="footer-top">
        <div class="footer-brand">
          <a class="footer-logo" href="index.html">${logo('logo-xl')}</a>
          <p>Premium, unbreakable eyewear for Norway. Timeless design, exceptional craftsmanship and lenses built for every kind of light.</p>
          <div class="socials">
            <a href="#" data-toast="YouTube coming soon" aria-label="YouTube">${I.yt}</a>
            <a href="#" data-toast="Instagram coming soon" aria-label="Instagram">${I.ig}</a>
            <a href="#" data-toast="Facebook coming soon" aria-label="Facebook">${I.fb}</a>
          </div>
        </div>
        <nav class="footer-cols" aria-label="Footer">
          <div><h4>Shop</h4><a href="index.html#sunglasses">Sunglasses</a><a href="index.html#sport">Sport Glasses</a><a href="index.html#tinted">Tinted Lenses</a><a href="product.html?id=gi44-porto-cervo-fusion-olive">Limited Edition</a></div>
          <div><h4>Customer Service</h4><a href="product.html#faq">Help Center</a><a href="product.html#faq">Shipping info</a><a href="product.html#faq">Returns &amp; withdrawals</a></div>
          <div><h4>About</h4><a href="index.html#story">About Justsee Eyewear</a><a href="index.html#reviews">Reviews</a></div>
        </nav>
      </div>
      <div class="footer-bottom">
        <span>© Justsee eyewear 2026</span>
        <div class="footer-legal"><button data-toast="Cookie preferences saved">Cookie settings</button><span>Powered by Kilowott</span></div>
      </div>`;
    }

    document.body.insertAdjacentHTML('beforeend', `
      <div class="scrim" data-close></div>
      <aside class="drawer right" id="cart" aria-label="Basket">
        <div class="drawer-head"><h3>Your basket</h3><button class="close-x" data-close aria-label="Close">${I.close}</button></div>
        <div class="drawer-body" data-cart-items></div>
        <div class="drawer-foot">
          <div class="row"><span>Subtotal</span><b data-cart-total>£0</b></div>
          <p class="note">Shipping and taxes calculated at checkout.</p>
          <button class="btn btn-orange" data-checkout>Checkout</button>
        </div>
      </aside>
      <aside class="drawer right" id="wish" aria-label="Wishlist">
        <div class="drawer-head"><h3>Wishlist</h3><button class="close-x" data-close aria-label="Close">${I.close}</button></div>
        <div class="drawer-body" data-wish-items></div>
      </aside>
      <aside class="drawer left" id="menu" aria-label="Menu">
        <div class="drawer-head">${logo()}<button class="close-x" data-close aria-label="Close">${I.close}</button></div>
        <div class="drawer-body">
          <nav class="menu-links">
            <a href="index.html#sunglasses">Sunglasses</a>
            <a href="index.html#sport">Sport Glasses</a>
            <a href="index.html#tinted">Tinted Lenses</a>
            <a href="product.html?id=gi44-porto-cervo-fusion-olive">Limited Edition</a>
            <a href="index.html#story">The Story</a>
          </nav>
          <div class="menu-sub">
            <a href="index.html#collection">Explore</a>
            <a href="index.html#story">Our Story</a>
            <a href="product.html#faq">Customer support</a>
          </div>
        </div>
      </aside>
      <div class="search-panel" id="search" role="dialog" aria-label="Search">
        <div class="search-row">${I.search}<input type="search" placeholder="Search frames, lenses, colours…" aria-label="Search products"><button class="close-x" data-close aria-label="Close">${I.close}</button></div>
        <div class="search-results"></div>
      </div>
      <div class="modal" id="modal" role="dialog" aria-modal="true"><div class="modal-card"><button class="close-x" data-close aria-label="Close">${I.close}</button><div data-modal-body></div></div></div>
      <div class="toast" role="status" aria-live="polite"></div>`);
  }

  /* ---------- Overlay control ---------- */
  let openId = null;
  function open(id) {
    close();
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('on');
    $('.scrim').classList.add('on');
    document.body.classList.add('lock');
    openId = id;
    if (id === 'search') setTimeout(() => $('#search input').focus(), 200);
  }
  function close() {
    $$('.drawer.on, .search-panel.on, .modal.on').forEach((e) => e.classList.remove('on'));
    $('.scrim') && $('.scrim').classList.remove('on');
    document.body.classList.remove('lock');
    $$('#modal video').forEach((v) => v.pause());
    openId = null;
  }
  window.JS_open = open;

  let toastT;
  function toast(msg) {
    const t = $('.toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('on'), 2600);
  }
  window.JS_toast = toast;

  function modal(html) {
    $('[data-modal-body]').innerHTML = html;
    open('modal');
  }
  window.JS_modal = modal;

  /* ---------- Cart & wishlist ---------- */
  const Cart = {
    items: store.get('justsee_cart', []),
    save() { store.set('justsee_cart', this.items); renderCart(); },
    add(id, qty = 1) {
      const it = this.items.find((i) => i.id === id);
      it ? (it.qty += qty) : this.items.push({ id, qty });
      this.save();
      bump('cart');
    },
    setQty(id, qty) {
      const it = this.items.find((i) => i.id === id);
      if (!it) return;
      it.qty = Math.max(0, qty);
      if (!it.qty) this.items = this.items.filter((i) => i.id !== id);
      this.save();
    },
    count() { return this.items.reduce((a, b) => a + b.qty, 0); },
    total() { return this.items.reduce((a, b) => a + (getProduct(b.id)?.price || 0) * b.qty, 0); },
  };
  window.JS_cart = Cart;

  const Wish = {
    ids: store.get('justsee_wish', []),
    has(id) { return this.ids.includes(id); },
    toggle(id) {
      this.ids = this.has(id) ? this.ids.filter((i) => i !== id) : [...this.ids, id];
      store.set('justsee_wish', this.ids);
      renderWish();
      bump('wish');
      return this.has(id);
    },
  };

  function bump(k) {
    const b = $(`[data-badge="${k}"]`);
    if (!b) return;
    b.classList.remove('bump');
    void b.offsetWidth;
    b.classList.add('bump');
  }

  function renderCart() {
    const n = Cart.count();
    const b = $('[data-badge="cart"]');
    if (b) { b.textContent = n; b.classList.toggle('on', n > 0); }
    const box = $('[data-cart-items]');
    if (!box) return;
    box.innerHTML = Cart.items.length ? Cart.items.map((i) => {
      const p = getProduct(i.id);
      if (!p) return '';
      return `<div class="line-item">
        <a href="product.html?id=${p.id}"><img src="${p.images.perspective}" alt=""></a>
        <div><h4>${esc(p.name)}</h4><small>${esc(p.code)} · ${esc(p.lens)}</small><br>
          <span class="mini-qty"><button data-q="${p.id}" data-d="-1" aria-label="Decrease">−</button>${i.qty}<button data-q="${p.id}" data-d="1" aria-label="Increase">+</button></span></div>
        <div style="text-align:right"><b>${money(p.price * i.qty)}</b><br><button class="remove" data-rm="${p.id}">Remove</button></div>
      </div>`;
    }).join('') : '<p class="empty">Your basket is empty.</p>';
    $('[data-cart-total]').textContent = money(Cart.total());
  }

  function renderWish() {
    const n = Wish.ids.length;
    const b = $('[data-badge="wish"]');
    if (b) { b.textContent = n; b.classList.toggle('on', n > 0); }
    $$('.heart[data-wish]').forEach((h) => {
      const on = Wish.has(h.dataset.wish);
      h.classList.toggle('on', on);
      h.setAttribute('aria-pressed', on);
    });
    const box = $('[data-wish-items]');
    if (!box) return;
    box.innerHTML = n ? Wish.ids.map((id) => {
      const p = getProduct(id);
      if (!p) return '';
      return `<div class="line-item">
        <a href="product.html?id=${p.id}"><img src="${p.images.perspective}" alt=""></a>
        <div><h4>${esc(p.name)}</h4><small>${money(p.price)}</small></div>
        <div style="text-align:right"><button class="btn btn-dark btn-sm" data-add="${p.id}">Add</button><br><button class="remove" data-unwish="${p.id}">Remove</button></div>
      </div>`;
    }).join('') : '<p class="empty">No saved frames yet. Tap the heart on any frame to save it.</p>';
  }

  /* ---------- Search ---------- */
  function renderSearch(q) {
    const box = $('#search .search-results');
    const t = q.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => !t || [p.name, p.model, p.lens, p.frame, p.cat, p.tinted ? 'tinted' : ''].join(' ').toLowerCase().includes(t));
    box.innerHTML = list.length ? list.map((p) => `<a href="product.html?id=${p.id}"><img src="${p.images.perspective}" alt=""><span>${esc(p.name)}<br><small>${money(p.price)}</small></span></a>`).join('') : '<p class="empty">No frames match that search.</p>';
  }

  /* ---------- Product card ---------- */
  window.JS_card = function (p, opts = {}) {
    return `<a class="pcard" href="product.html?id=${p.id}">
      <span class="pcard-code">${esc(p.code)}</span>
      ${p.limited && !opts.noTag ? '<span class="pcard-tag">Limited</span>' : ''}
      <button class="heart" data-wish="${p.id}" aria-label="Save ${esc(p.name)} to wishlist" aria-pressed="false">${I.heart}</button>
      <span class="pcard-media"><img src="${p.images.perspective}" alt="${esc(p.name)} sunglasses" loading="lazy"><img src="${p.images.side}" alt="" loading="lazy"></span>
      <span class="pcard-foot"><span>${esc(opts.name || p.name)}</span><b>${money(p.price)}</b></span>
    </a>`;
  };

  /* ---------- Global click handling ---------- */
  function bindGlobal() {
    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-open],[data-close],[data-toast],[data-wish],[data-add],[data-rm],[data-q],[data-unwish],[data-checkout]');
      if (!t) return;
      if (t.dataset.open) { e.preventDefault(); return open(t.dataset.open); }
      if (t.hasAttribute('data-close')) { e.preventDefault(); return close(); }
      if (t.dataset.toast) { e.preventDefault(); return toast(t.dataset.toast); }
      if (t.dataset.wish) {
        e.preventDefault(); e.stopPropagation();
        const on = Wish.toggle(t.dataset.wish);
        return toast(on ? 'Saved to your wishlist' : 'Removed from your wishlist');
      }
      if (t.dataset.add) { e.preventDefault(); Cart.add(t.dataset.add, 1); return open('cart'); }
      if (t.dataset.rm) return Cart.setQty(t.dataset.rm, 0);
      if (t.dataset.q) { const it = Cart.items.find((i) => i.id === t.dataset.q); return it && Cart.setQty(t.dataset.q, it.qty + +t.dataset.d); }
      if (t.dataset.unwish) return Wish.toggle(t.dataset.unwish);
      if (t.hasAttribute('data-checkout')) return toast(Cart.count() ? 'Checkout will connect to the live store at launch' : 'Your basket is empty');
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && openId) close(); });
    const si = $('#search input');
    si.addEventListener('input', () => renderSearch(si.value));
    renderSearch('');
    // close menu when following an in-page link
    $$('#menu a').forEach((a) => a.addEventListener('click', () => close()));
  }

  /* ---------- Carousel arrows ---------- */
  window.JS_carousel = function (section) {
    const track = $('.track', section);
    const [prev, next] = $$('.arrows button', section);
    if (!track || !prev) return;
    const step = () => { const c = track.firstElementChild; return c ? c.getBoundingClientRect().width + 20 : 300; };
    const sync = () => {
      prev.disabled = track.scrollLeft < 4;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    };
    prev.addEventListener('click', () => track.scrollBy({ left: -step() }));
    next.addEventListener('click', () => track.scrollBy({ left: step() }));
    track.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  };

  /* ---------- Marquee: auto-scroll, speeds up and reverses with page scroll ---------- */
  function initMarquees() {
    const ms = $$('.marquee');
    if (!ms.length) return;
    const items = [['Sunglasses', '#sunglasses', 'g1'], ['Sport Glasses', '#sport', 'g2'], ['Tinted Lenses', '#tinted', 'g3'], ['Limited Edition Glasses', 'product.html?id=gi44-porto-cervo-fusion-olive', 'g1'], ['Justsee', '#story', 'g2']];
    const one = items.map(([t, h, g]) => `<span class="marquee-item"><a href="${h.startsWith('#') ? 'index.html' + h : h}">${t}</a>${I[g]}</span>`).join('');
    const state = ms.map((m) => {
      const tr = document.createElement('div');
      tr.className = 'marquee-track';
      tr.innerHTML = one + one + one + one;
      m.appendChild(tr);
      return { tr, x: 0, w: 0 };
    });
    let lastY = scrollY, dir = 1, boost = 0;
    const measure = () => state.forEach((s) => { s.w = s.tr.scrollWidth / 4; });
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', () => {
      const dy = scrollY - lastY;
      lastY = scrollY;
      if (Math.abs(dy) > 0) dir = dy > 0 ? 1 : -1;
      boost = Math.min(18, boost + Math.abs(dy) * 0.12);
    }, { passive: true });
    let last = performance.now();
    (function tick(now) {
      const dt = Math.min(50, now - last); last = now;
      boost *= 0.92;
      const v = reduced ? 0 : (0.045 + boost * 0.02) * dt * dir;
      state.forEach((s) => {
        if (!s.w) return;
        s.x -= v;
        if (s.x <= -s.w) s.x += s.w;
        if (s.x > 0) s.x -= s.w;
        s.tr.style.transform = `translate3d(${s.x}px,0,0)`;
      });
      requestAnimationFrame(tick);
    })(last);
  }

  /* ---------- Word-by-word reveal ---------- */
  function initRevealText() {
    $$('.reveal-text').forEach((el) => {
      const words = [];
      const walk = (node) => {
        Array.from(node.childNodes).forEach((n) => {
          if (n.nodeType === 3) {
            const frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach((part) => {
              if (!part) return;
              if (/^\s+$/.test(part)) return frag.appendChild(document.createTextNode(part));
              const s = document.createElement('span'); s.className = 'w'; s.textContent = part; words.push(s); frag.appendChild(s);
            });
            n.replaceWith(frag);
          } else walk(n);
        });
      };
      walk(el);
      const update = () => {
        const r = el.getBoundingClientRect();
        const vh = innerHeight;
        const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
        const k = Math.round(p * words.length);
        words.forEach((w, i) => w.classList.toggle('on', i < k));
      };
      window.addEventListener('scroll', update, { passive: true });
      update();
    });
  }

  /* ---------- Generic reveal on scroll ---------- */
  function initReveal() {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.15 });
    $$('.rv, .advanced').forEach((el) => io.observe(el));
  }

  /* ---------- Stack: section pins while the next one slides over it ---------- */
  function initStacks() {
    const set = () => $$('.stack > .pin').forEach((el) => {
      const h = el.offsetHeight;
      el.style.top = Math.min(0, innerHeight - h) + 'px';
    });
    set();
    window.addEventListener('resize', set);
    window.addEventListener('load', set);
  }

  /* ---------- Advanced Design parallax ---------- */
  function initParallax() {
    const els = $$('[data-parallax]');
    if (!els.length || reduced) return;
    const run = () => els.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      el.style.transform = `translate3d(0, ${p * -parseFloat(el.dataset.parallax)}px, 0) scale(${el.dataset.scale || 1})`;
    });
    window.addEventListener('scroll', run, { passive: true });
    run();
  }

  /* ---------- Testimonials: drag + progress ---------- */
  window.JS_reviews = function (root) {
    const track = $('.reviews-track', root);
    const bar = $('.progress i', root);
    if (!track) return;
    const sync = () => {
      const max = track.scrollWidth - track.clientWidth;
      const ratio = track.clientWidth / track.scrollWidth;
      const w = Math.max(12, ratio * 100);
      bar.style.width = w + '%';
      bar.style.left = (max > 0 ? (track.scrollLeft / max) * (100 - w) : 0) + '%';
    };
    track.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    sync();
    let down = false, sx = 0, sl = 0, moved = false;
    track.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = track.scrollLeft; track.classList.add('drag'); });
    window.addEventListener('pointermove', (e) => { if (!down) return; const d = e.clientX - sx; if (Math.abs(d) > 3) moved = true; track.scrollLeft = sl - d; });
    window.addEventListener('pointerup', () => { if (!down) return; down = false; track.classList.remove('drag'); });
    track.addEventListener('click', (e) => { if (moved) e.preventDefault(); }, true);
    // progress bar click
    root.querySelector('.progress').addEventListener('click', (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      track.scrollTo({ left: ((e.clientX - r.left) / r.width) * (track.scrollWidth - track.clientWidth), behavior: 'smooth' });
    });
  };

  window.JS_reviewsHTML = function () {
    const data = [
      ['assets/brand/cat-male-lifestyle.webp', 'The quality is exceptional. The frames feel incredibly premium, and the lenses offer crystal-clear vision throughout the day. Easily the best pair of glasses I\'ve owned.', 'Verified buyer · Oslo'],
      ['assets/brand/cat-female-lifestyle.webp', 'Stylish, lightweight, and unbelievably comfortable. I\'ve received countless compliments, and they perform just as well as they look. Justsee exceeded every expectation.', 'Verified buyer · Bergen'],
      ['assets/brand/hero-hike.webp', 'I dropped them on rocks on day two of a hiking trip and there isn\'t a scratch. Unbreakable really means unbreakable.', 'Verified buyer · Tromsø'],
      ['assets/brand/men.webp', 'Sharp contrast on the water and on the trail. The fit stays put all day and I forget I\'m even wearing them.', 'Verified buyer · Stavanger'],
      ['assets/brand/cat-male-sport.webp', 'My go-to for long rides. Wide view, no fogging, and the mirror lens handles low winter sun perfectly.', 'Verified buyer · Trondheim'],
    ];
    return `<h2 class="rv">What our<br>customers say<br>&amp; so will you!</h2>
      <div class="reviews-track">${data.map(([src, q, c]) => `<figure class="review" style="margin:0"><img src="${src}" alt="Customer wearing Justsee sunglasses" loading="lazy"><blockquote>${I.quote}${q}<cite>${c}</cite></blockquote></figure>`).join('')}</div>
      <div class="progress"><i></i></div>`;
  };

  window.JS_advancedHTML = function () {
    return `<video data-parallax="120" src="assets/video/advanced.mp4" poster="assets/video/advanced-poster.jpg" autoplay muted loop playsinline></video>
      <h2 class="js-up">Advanced Design,<span>Everyday Control</span></h2>
      <p class="js-up">Each frame combines advanced lens technology with premium materials for exceptional clarity, comfort, and durability. Designed to balance performance with bold personal style, the Justsee Eyewear Collection delivers confidence in every moment.</p>`;
  };

  window.JS_shelfHTML = function (title, sub, list, id) {
    return `<div class="shelf-head" ${id ? `id="${id}"` : ''}>
        <h2>${title}</h2><p>${sub}</p>
        <div class="arrows"><button aria-label="Previous">${I.left}</button><button aria-label="Next">${I.right}</button></div>
      </div>
      <div class="track">${list.map((p) => JS_card(p)).join('')}</div>
      <div class="cta"><a class="btn btn-line" href="index.html#collection">Explore</a></div>`;
  };

  /* ---------- Pause off-screen videos ---------- */
  function initVideos() {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const v = e.target;
      if (e.isIntersecting) { if (v.dataset.manual !== '1') v.play().catch(() => {}); } else v.pause();
    }), { threshold: 0.05 });
    $$('video[autoplay]').forEach((v) => io.observe(v));
  }

  /* ---------- Boot ---------- */
  window.JS_boot = function (pageInit) {
    renderChrome();
    bindGlobal();
    if (pageInit) pageInit();
    renderCart();
    renderWish();
    initMarquees();
    initRevealText();
    initReveal();
    initStacks();
    initParallax();
    initVideos();
    // hash links to sections offset for sticky header
    if (location.hash) setTimeout(() => { const t = document.getElementById(location.hash.slice(1)); t && t.scrollIntoView(); }, 150);
  };
  window.JS_money = money;
  window.JS_esc = esc;
})();
