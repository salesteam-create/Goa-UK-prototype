/* Justsee — product page behaviour */
JS_boot(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const I = JS_ICONS;
  const esc = JS_esc;

  const id = new URLSearchParams(location.search).get('id') || 'gi37-valencia-dusk';
  const p = getProduct(id) || getProduct('gi37-valencia-dusk');
  document.title = `Justsee - ${p.name} | Justsee Eyewear`;

  /* Gallery: product shots stacked, with the lifestyle/sport film and on-model fitting */
  const g = $('[data-gallery]');
  const shots = [
    ['img', p.images.perspective, `${p.name}, three-quarter view`],
    ['img', p.images.front, `${p.name}, front view`],
    ['img', p.images.side, `${p.name}, side view`],
    ['video', p.videos[0], `${p.name} in use`],
    ['img', p.images.male, `${p.name} worn by a model`, 'cover'],
    ['img', p.images.back, `${p.name}, back view`],
    ['img', p.images.female, `${p.name} worn by a model`, 'cover'],
  ];
  g.insertAdjacentHTML('beforeend', shots.map(([t, src, alt, cls], i) =>
    `<figure class="${t === 'video' ? 'cover' : cls || ''}">${t === 'video'
      ? `<video src="${src}" autoplay muted loop playsinline aria-label="${esc(alt)}"></video>`
      : `<img src="${src}" alt="${esc(alt)}" ${i > 1 ? 'loading="lazy"' : ''}>`}</figure>`).join(''));

  $('[data-back]').addEventListener('click', (e) => {
    if (document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1) { e.preventDefault(); history.back(); }
  });

  /* Buy box */
  $('[data-crumb]').textContent = p.name;
  $('[data-title]').innerHTML = `Justsee -<br>${esc(p.name)}`;
  $('[data-dispatch]').innerHTML = `${I.box}<span>Dispatched within 1-2 weekdays</span>`;
  $('[data-tryon]').innerHTML = `${I.cam}Try online`;
  $('[data-view3d]').innerHTML = `${I.cube}View in 3D`;
  $('[data-price]').textContent = JS_money(p.price);
  $('[data-collection]').textContent = p.cat === 'sport' ? 'Justsee Sport Collection' : 'Justsee Eyewear Collection';

  const desc = $('[data-desc]');
  const tabs = {
    desc: `<p style="margin:0">${esc(p.desc)}</p>`,
    spec: `<dl><dt>Model</dt><dd>${esc(p.model)}</dd><dt>Reference</dt><dd>${esc(p.code)}</dd><dt>Frame</dt><dd>${esc(p.frame)}</dd><dt>Lens</dt><dd>${esc(p.lens)}${p.tinted ? ' (tinted)' : ''}</dd><dt>Protection</dt><dd>UV400, 100% UVA/UVB</dd><dt>Material</dt><dd>Unbreakable, flexible frame and lens</dd><dt>Category</dt><dd>${p.cat === 'sport' ? 'Sport glasses' : 'Sunglasses'}</dd></dl>`,
  };
  const showTab = (k) => { $$('[data-dtab]').forEach((b) => b.classList.toggle('on', b.dataset.dtab === k)); desc.innerHTML = tabs[k]; };
  $$('[data-dtab]').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.dtab)));
  showTab('desc');

  $('[data-perks]').innerHTML = `<li>${I.truck}Fast delivery</li><li>${I.ret}Free return - try at home at your Leisure</li><li>${I.x}Always 30-day right to withdrawal</li>`;

  /* Quantity + add to basket */
  const qin = $('.qty input');
  const clamp = (n) => Math.min(10, Math.max(1, n || 1));
  $$('[data-qty]').forEach((b) => b.addEventListener('click', () => { qin.value = clamp(+qin.value + +b.dataset.qty); }));
  qin.addEventListener('change', () => { qin.value = clamp(+qin.value); });
  $('[data-addbasket]').addEventListener('click', () => {
    JS_cart.add(p.id, clamp(+qin.value));
    JS_open('cart');
  });

  /* Other product: suggest a tinted frame (or a sunglass if this one is tinted) */
  const other = PRODUCTS.find((x) => x.id !== p.id && x.tinted) || PRODUCTS.find((x) => x.id !== p.id);
  $('[data-other]').innerHTML = `<div class="other-card">
      <a href="product.html?id=${other.id}"><img src="${other.images.perspective}" alt="${esc(other.name)}"></a>
      <div><h4>${other.tinted ? 'Tinted Lenses' : esc(other.name)}</h4><a class="link" href="product.html?id=${other.id}">${esc(other.name)} · ${JS_money(other.price)}</a></div>
      <button class="bag" data-add="${other.id}" aria-label="Add ${esc(other.name)} to basket">${I.bag}</button>
    </div>`;

  /* Try online: fitting photos on models */
  $('[data-tryon]').addEventListener('click', () => {
    JS_modal(`<h3>Try ${esc(p.name)} online</h3><p>See how the frame sits on different face shapes. Live camera try-on is coming at launch.</p>
      <div class="tryon-grid"><img src="${p.images.male}" alt="${esc(p.name)} on a male model"><img src="${p.images.female}" alt="${esc(p.name)} on a female model"></div>`);
  });

  /* View in 3D: drag or slide to rotate through the product angles */
  $('[data-view3d]').addEventListener('click', () => {
    const frames = [p.images.front, p.images.perspective, p.images.side, p.images.back];
    JS_modal(`<h3>${esc(p.name)} in 360°</h3><p>Drag the frame or use the slider to rotate.</p>
      <div class="viewer"><img src="${frames[1]}" alt="${esc(p.name)} rotating view"></div>
      <input type="range" min="0" max="${frames.length - 1}" step="1" value="1" aria-label="Rotate">`);
    frames.forEach((s) => { const im = new Image(); im.src = s; });
    const view = $('#modal .viewer'), img = $('img', view), range = $('#modal input[type=range]');
    const set = (i) => { i = ((i % frames.length) + frames.length) % frames.length; range.value = i; img.src = frames[i]; };
    range.addEventListener('input', () => set(+range.value));
    let down = false, sx = 0, start = 0;
    view.addEventListener('pointerdown', (e) => { down = true; sx = e.clientX; start = +range.value; view.setPointerCapture(e.pointerId); });
    view.addEventListener('pointermove', (e) => { if (down) set(start + Math.round((e.clientX - sx) / 60)); });
    view.addEventListener('pointerup', () => { down = false; });
  });

  /* FAQ accordions */
  $$('[data-chev]').forEach((c) => { c.outerHTML = I.chev; });
  $$('.acc button').forEach((b) => b.addEventListener('click', () => {
    const acc = b.parentElement;
    const open = !acc.classList.contains('open');
    acc.classList.toggle('open', open);
    b.setAttribute('aria-expanded', open);
  }));
  if (location.hash === '#faq') { $('.acc').classList.add('open'); $('.acc button').setAttribute('aria-expanded', 'true'); }

  /* Reviews, Advanced Design, related shelf */
  const rev = $('#reviews');
  rev.innerHTML = JS_reviewsHTML();
  JS_reviews(rev);
  $('#advanced').innerHTML = JS_advancedHTML();
  const shelf = $('[data-shelf]');
  const related = PRODUCTS.filter((x) => x.id !== p.id && x.cat === p.cat).concat(PRODUCTS.filter((x) => x.cat !== p.cat)).slice(0, 8);
  shelf.innerHTML = JS_shelfHTML(p.cat === 'sport' ? 'Explore Sport Glasses' : 'Explore Sunglasses', 'The best of the best.', related);
  JS_carousel(shelf);
});
