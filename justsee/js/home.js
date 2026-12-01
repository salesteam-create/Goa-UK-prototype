/* Justsee — home page behaviour */
JS_boot(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const by = (ids) => ids.map(getProduct);

  /* Shelves */
  const sun = PRODUCTS.filter((p) => p.cat === 'sunglasses');
  const sport = PRODUCTS.filter((p) => p.cat === 'sport');
  const s1 = $('[data-shelf="sunglasses"]');
  s1.innerHTML = JS_shelfHTML('Explore Sunglasses', 'The best of the best.', sun, 'sunglasses');
  JS_carousel(s1);
  const s2 = $('[data-shelf="sport"]');
  s2.innerHTML = JS_shelfHTML('Explore Sport Glasses', 'Built to perform.', sport);
  JS_carousel(s2);

  /* Hero: pinned stage; title rises from below and settles in the centre */
  const hero = $('.hero');
  const copy = $('.hero-copy');
  const vid = $('.hero-video');
  const heroUpdate = () => {
    // progress through the pinned range, measured from the first pixel of scroll
    const stage = copy.parentElement;
    const total = hero.offsetHeight - stage.offsetHeight;
    const p = Math.min(1, Math.max(0, (scrollY - hero.offsetTop + stage.offsetTop) / Math.max(1, total)));
    // starts fully below the bottom edge of the video, rises into the centre by ~45% of the pinned scroll
    const stageH = copy.parentElement.clientHeight;
    const start = stageH / 2 + copy.offsetHeight / 2 + 40; // px: just outside the frame
    const t = Math.min(1, p / 0.45);
    const k = 1 - Math.pow(1 - t, 3); // ease-out
    copy.style.transform = `translate(-50%, calc(-50% + ${((1 - k) * start).toFixed(1)}px))`;
    copy.style.opacity = '1';
    vid.style.transform = `scale(${1 + p * 0.08})`;
  };
  window.addEventListener('scroll', heroUpdate, { passive: true });
  window.addEventListener('resize', heroUpdate);
  heroUpdate();

  /* Countdown: persistent target so the timer keeps counting between visits */
  let target = 0;
  try { target = +localStorage.getItem('justsee_countdown') || 0; } catch (e) {}
  if (!target || target < Date.now()) {
    target = Date.now() + ((43 * 24 + 9) * 3600 + 27 * 60 + 20) * 1000;
    try { localStorage.setItem('justsee_countdown', target); } catch (e) {}
  }
  const T = { d: $('[data-t="d"]'), h: $('[data-t="h"]'), m: $('[data-t="m"]'), s: $('[data-t="s"]') };
  const pad = (n) => String(n).padStart(2, '0');
  const tick = () => {
    let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    const d = Math.floor(s / 86400); s %= 86400;
    const h = Math.floor(s / 3600); s %= 3600;
    const m = Math.floor(s / 60); s %= 60;
    T.d.textContent = pad(d); T.h.textContent = pad(h); T.m.textContent = pad(m); T.s.textContent = pad(s);
  };
  tick();
  setInterval(tick, 1000);

  /* Sticky split: left media follows the card in view */
  const splitList = by(['gi37-valencia-dusk', 'gi51-siena-bordeaux', 'gi31-amsterdam-green', 'gi37-valencia-rose-havanna']);
  const names = ['Valencia Dusk Edition', 'Siena Burgundy Edition', 'Amsterdam Green Edition', 'Valencia Rose Edition'];
  const cards = $('[data-split-cards]');
  cards.innerHTML = splitList.map((p, i) => JS_card(p, { name: names[i] })).join('');
  const media = $$('.split-media > *');
  let active = 0;
  const setActive = (i) => {
    if (i === active) return;
    media[active].classList.remove('on');
    if (media[active].tagName === 'VIDEO') media[active].pause();
    active = i;
    const m = media[i];
    m.classList.add('on');
    if (m.tagName === 'VIDEO') { m.currentTime = 0; m.play().catch(() => {}); }
  };
  const cardEls = $$('.pcard', cards);
  const splitUpdate = () => {
    const mid = innerHeight * 0.5;
    let best = 0, bd = Infinity;
    cardEls.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - mid);
      if (d < bd) { bd = d; best = i; }
    });
    setActive(best % media.length);
  };
  window.addEventListener('scroll', splitUpdate, { passive: true });
  splitUpdate();
  $('[data-open-video]').addEventListener('click', (e) => {
    e.preventDefault();
    JS_modal(`<h3>Built for clarity and precision</h3><p>Every Justsee frame is flexible, lightweight and unbreakable, with contrast-enhancing premium lenses.</p>
      <video src="assets/video/sport-unbreakable.mp4" controls autoplay muted playsinline style="width:100%;background:#000"></video>`);
  });

  /* Advanced Design + testimonials */
  $('#advanced').innerHTML = JS_advancedHTML();
  const rev = $('#reviews');
  rev.innerHTML = JS_reviewsHTML();
  JS_reviews(rev);

  /* Clarity tabs */
  const sets = {
    sunglasses: ['gi36-marseille-dark-green', 'gi44-porto-cervo-fusion-olive'],
    sport: ['g40-flatline-infrared', 'g42-smoke-grey'],
    tinted: ['gi51-siena-bordeaux', 'gi37-valencia-dusk'],
  };
  const tabNames = { 'gi51-siena-bordeaux': 'Amber Tinted', 'gi37-valencia-dusk': 'Gold Tinted' };
  const tc = $('.tab-cards');
  const showTab = (k) => {
    $$('.tabs button').forEach((b) => { const on = b.dataset.tab === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    tc.classList.remove('swap'); void tc.offsetWidth;
    tc.innerHTML = by(sets[k]).map((p) => JS_card(p, { name: k === 'tinted' ? tabNames[p.id] : p.name, noTag: true })).join('');
    tc.classList.add('swap');
  };
  $$('.tabs button').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.tab)));
  showTab('tinted');
  // deep links from the nav pick the matching tab
  const fromHash = () => { if (location.hash === '#tinted') showTab('tinted'); };
  window.addEventListener('hashchange', fromHash);
});
