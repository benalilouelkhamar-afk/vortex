import { STORE, CATEGORIES, PRODUCTS, findProduct, money } from './data.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// ---------------------------------------------------------------- icons
const I = {
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  arrow: '<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1.2 12H6.2L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.7-.7 1.9-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3ZM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Z"/></svg>',
  ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
  mouse: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round"><rect x="6" y="3" width="12" height="18" rx="6"/><path d="M12 3v6"/></svg>',
  keyboard: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/></svg>',
  headset: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/></svg>',
  gamepad: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round"><path d="M7 7h10a5 5 0 0 1 4.8 6.4l-1 3.4a2.4 2.4 0 0 1-4.1.9L15 16H9l-1.7 1.7a2.4 2.4 0 0 1-4.1-.9l-1-3.4A5 5 0 0 1 7 7Z"/><path d="M8 10v3M6.5 11.5h3M15.5 11h.01M17.5 13h.01"/></svg>',
  pad: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round"><rect x="2" y="7" width="20" height="10" rx="2"/><path d="M6 11c2-2 4 2 6 0s4 2 6 0"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 8h16M4 16h10"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
};

// ---------------------------------------------------------------- layout shell
const page = document.body.dataset.page;

function shell() {
  const links = [
    ['index.html', 'Accueil', 'home'],
    ['boutique.html', 'Boutique', 'shop'],
    ['index.html#setup', 'Setup Builder', 'setup'],
    ['index.html#contact', 'Contact', 'contact'],
  ];
  document.body.insertAdjacentHTML('afterbegin', `
    <div class="cursor-glow" aria-hidden="true"></div>
    <header class="nav" id="nav">
      <div class="container">
        <a href="index.html" class="logo" aria-label="Vortex MA — accueil">
          <span class="logo-word">VORTEX</span>
          <span class="logo-sub"><b>MA</b> GAMING STORE</span>
        </a>
        <nav class="nav-links">${links.map(([h, l, k]) => `<a href="${h}" class="${k === page ? 'active' : ''}">${l}</a>`).join('')}</nav>
        <div class="nav-actions">
          <a class="icon-btn" href="https://instagram.com/${STORE.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${I.ig}</a>
          <button class="icon-btn" id="cart-btn" aria-label="Panier">${I.bag}<span class="cart-count" id="cart-count">0</span></button>
          <button class="icon-btn burger" id="burger" aria-label="Menu">${I.menu}</button>
        </div>
      </div>
    </header>
    <div class="mobile-menu" id="mobile-menu">${links.map(([h, l]) => `<a href="${h}">${l}</a>`).join('')}</div>
  `);

  document.body.insertAdjacentHTML('beforeend', `
    <footer class="footer" id="contact">
      <div class="container">
        <div class="footer-grid">
          <div>
            <a href="index.html" class="logo"><span class="logo-word">VORTEX</span><span class="logo-sub"><b>MA</b> GAMING STORE</span></a>
            <p class="muted" style="max-width:340px;margin-top:18px">${STORE.tagline}. Level up your game — ${STORE.delivery.toLowerCase()}.</p>
          </div>
          <div><h5>Boutique</h5><ul>${CATEGORIES.map((c) => `<li><a href="boutique.html?cat=${c.id}">${c.label}</a></li>`).join('')}</ul></div>
          <div><h5>Commander</h5><ul>
            <li><a href="https://wa.me/${STORE.whatsapp}" target="_blank" rel="noopener">WhatsApp</a></li>
            <li><a href="https://ig.me/m/${STORE.instagram}" target="_blank" rel="noopener">DM Instagram</a></li>
            <li><a href="https://instagram.com/${STORE.instagram}" target="_blank" rel="noopener">@${STORE.instagram}</a></li>
            <li class="muted">${STORE.delivery} 🇲🇦</li>
          </ul></div>
        </div>
        <div class="footer-bottom"><span>© ${new Date().getFullYear()} Vortex MA — Gaming Store</span><span>Level Up Your Game ⚡</span></div>
      </div>
    </footer>
    <div class="scrim" id="scrim"></div>
    <aside class="drawer" id="drawer" aria-label="Panier">
      <div class="drawer-head"><h3>Ton panier</h3><button class="icon-btn" id="drawer-close" aria-label="Fermer">${I.x}</button></div>
      <div class="drawer-body" id="drawer-body"></div>
      <div class="drawer-foot" id="drawer-foot"></div>
    </aside>
    <div class="toast" id="toast"></div>
  `);

  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const menu = $('#mobile-menu');
  $('#burger').addEventListener('click', () => menu.classList.toggle('on'));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => menu.classList.remove('on')));

  $('#cart-btn').addEventListener('click', () => openCart(true));
  $('#drawer-close').addEventListener('click', () => openCart(false));
  $('#scrim').addEventListener('click', () => openCart(false));

  const glow = $('.cursor-glow');
  if (matchMedia('(pointer:fine)').matches) {
    addEventListener('pointermove', (e) => { glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; }, { passive: true });
  }
}

// ---------------------------------------------------------------- cart
const KEY = 'vortex-cart';
let cart = JSON.parse(localStorage.getItem(KEY) || '[]').filter((l) => findProduct(l.id));
const save = () => { localStorage.setItem(KEY, JSON.stringify(cart)); renderCart(); };
const cartTotal = () => cart.reduce((s, l) => s + findProduct(l.id).price * l.qty, 0);
const cartQty = () => cart.reduce((s, l) => s + l.qty, 0);

function addToCart(id, qty = 1, silent = false) {
  const l = cart.find((x) => x.id === id);
  if (l) l.qty += qty; else cart.push({ id, qty });
  save();
  const c = $('#cart-count');
  c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
  if (!silent) toast(findProduct(id));
}

function toast(p, text) {
  const t = $('#toast');
  t.innerHTML = p ? `<img src="${p.img}" alt=""> <span><b>${p.name}</b> ajouté au panier</span>` : `<span style="padding-left:8px">${text}</span>`;
  t.classList.add('on');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('on'), 2400);
}

function openCart(on) {
  $('#drawer').classList.toggle('on', on);
  $('#scrim').classList.toggle('on', on);
}

function orderText(form) {
  const lines = cart.map((l) => {
    const p = findProduct(l.id);
    return `• ${p.name} x${l.qty} — ${money(p.price * l.qty)}`;
  });
  const d = form ? Object.fromEntries(new FormData(form)) : {};
  return [
    'Salam VORTEX MA 👋, je veux commander :',
    '',
    ...lines,
    '',
    `Total : ${money(cartTotal())}`,
    '',
    d.name ? `Nom : ${d.name}` : '',
    d.phone ? `Téléphone : ${d.phone}` : '',
    d.city ? `Ville : ${d.city}` : '',
    d.address ? `Adresse : ${d.address}` : '',
  ].filter((x, i, a) => x !== '' || (a[i - 1] !== '' && i < a.length - 1)).join('\n').trim();
}

function renderCart() {
  const count = $('#cart-count');
  if (!count) return;
  count.textContent = cartQty();
  count.classList.toggle('on', cartQty() > 0);

  const body = $('#drawer-body'), foot = $('#drawer-foot');
  if (!cart.length) {
    body.innerHTML = `<div class="cart-empty">${I.bag}<p>Ton panier est vide.<br>Il est temps d'upgrader ton setup.</p><a class="btn" href="boutique.html">Voir la boutique</a></div>`;
    foot.innerHTML = '';
    return;
  }
  body.innerHTML = cart.map((l) => {
    const p = findProduct(l.id);
    return `<div class="line-item">
      <img src="${p.img}" alt="">
      <div><h4>${p.name}</h4><span class="mini-qty"><button data-dec="${p.id}">−</button>${l.qty}<button data-inc="${p.id}">+</button></span></div>
      <div><span class="price" style="font-size:15px">${money(p.price * l.qty)}</span><button class="rm" data-rm="${p.id}">Retirer</button></div>
    </div>`;
  }).join('');
  foot.innerHTML = `
    <div class="drawer-total"><span class="muted">Total</span><strong>${money(cartTotal())}</strong></div>
    <form class="checkout-form" id="checkout">
      <input name="name" placeholder="Nom complet" required autocomplete="name">
      <div class="row2"><input name="phone" placeholder="Téléphone" required inputmode="tel" autocomplete="tel"><input name="city" placeholder="Ville" required></div>
      <textarea name="address" placeholder="Adresse de livraison"></textarea>
      <button class="btn btn-wa btn-block" type="submit">${I.wa} Commander sur WhatsApp</button>
    </form>
    <button class="small-link" id="dm-order">ou commander en DM Instagram (le message est copié)</button>`;

  $('#checkout').addEventListener('submit', (e) => {
    e.preventDefault();
    window.open(`https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(orderText(e.target))}`, '_blank');
  });
  $('#dm-order').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(orderText($('#checkout'))); } catch (e) { /* ignore */ }
    toast(null, 'Commande copiée — colle-la dans le DM ✨');
    setTimeout(() => window.open(`https://ig.me/m/${STORE.instagram}`, '_blank'), 600);
  });
}

document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-add],[data-inc],[data-dec],[data-rm]');
  if (!t) return;
  e.preventDefault();
  if (t.dataset.add) addToCart(t.dataset.add);
  if (t.dataset.inc) { cart.find((l) => l.id === t.dataset.inc).qty++; save(); }
  if (t.dataset.dec) { const l = cart.find((l) => l.id === t.dataset.dec); l.qty--; if (!l.qty) cart = cart.filter((x) => x !== l); save(); }
  if (t.dataset.rm) { cart = cart.filter((l) => l.id !== t.dataset.rm); save(); }
});

// ---------------------------------------------------------------- cards
export function card(p) {
  return `<article class="card reveal">
    <a href="produit.html?id=${p.id}" class="card-media">
      ${p.badge ? `<span class="badge ${p.badge === 'Best-seller' ? 'hot' : ''}">${p.badge}</span>` : ''}
      <span class="color-dot" style="--c:${p.color}"></span>
      <img src="${p.img}" alt="${p.name}" loading="lazy">
    </a>
    <div class="card-body">
      <div class="card-brand">${p.brand}</div>
      <a href="produit.html?id=${p.id}"><h3 class="card-name">${p.name}</h3></a>
      <div class="card-foot"><span class="price">${p.price}<small>${STORE.currency}</small></span>
        <button class="add-btn" data-add="${p.id}" aria-label="Ajouter ${p.name} au panier">${I.plus}</button></div>
    </div>
  </article>`;
}

function tilt(root = document) {
  if (!matchMedia('(pointer:fine)').matches) return;
  $$('.card', root).forEach((c) => {
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', x * 100 + '%');
      c.style.setProperty('--my', y * 100 + '%');
      c.style.transform = `perspective(900px) rotateY(${(x - 0.5) * 10}deg) rotateX(${(0.5 - y) * 10}deg) translateY(-4px)`;
    });
    c.addEventListener('pointerleave', () => (c.style.transform = ''));
  });
}

let io;
function reveal(root = document) {
  io ||= new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal:not(.in)', root).forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
}

// ---------------------------------------------------------------- home
function explodedKeyboard() {
  const sec = $('#explode');
  if (!sec) return;
  const steps = $$('.explode-steps li');
  let raw = 0;
  const update = () => {
    const r = sec.getBoundingClientRect();
    raw = Math.min(1, Math.max(0, -r.top / (sec.offsetHeight - innerHeight)));
    sec.style.setProperty('--p', raw.toFixed(4));
    // même découpage que l'animation 3D : 01 keycaps … 04 PCB, puis 05 boîtier
    const active = Math.min(steps.length - 1, Math.max(0, Math.floor((raw - 0.06) / 0.2)));
    steps.forEach((s, i) => s.classList.toggle('on', i === active));
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
  import('./keyboard3d.js')
    .then((m) => document.fonts.ready.then(() => m.initKeyboard($('#kb3d'), () => raw)))
    .catch((e) => console.error(e));
}

function setupBuilder() {
  const root = $('#builder');
  if (!root) return;
  const slots = [
    ['souris', 'Souris'],
    ['claviers', 'Clavier'],
    ['casques', 'Casque'],
  ];
  const pick = { souris: 'attack-shark-x11-black', claviers: 'attack-shark-x68-pro-he', casques: 'razer-blackshark-v2-x' };
  $('#builder-slots').innerHTML = slots.map(([cat, label]) => `
    <div class="slot"><h4>${label} <em data-slot-price="${cat}"></em></h4>
      <div class="chips">${PRODUCTS.filter((p) => p.cat === cat).map((p) => `<button class="chip" data-pick="${cat}:${p.id}">${p.name.replace(/ — .*/, '')}</button>`).join('')}
        <button class="chip" data-pick="${cat}:">Aucun</button></div>
    </div>`).join('');

  const draw = () => {
    $$('.chip', root).forEach((c) => { const [cat, id] = c.dataset.pick.split(':'); c.classList.toggle('on', (pick[cat] || '') === id); });
    slots.forEach(([cat]) => { const p = findProduct(pick[cat]); $(`[data-slot-price="${cat}"]`).textContent = p ? money(p.price) : '—'; });
    $('#bp-stack').innerHTML = slots.map(([cat]) => {
      const p = findProduct(pick[cat]);
      return `<div class="bp-item ${p ? '' : 'empty'}"><img src="${p ? p.img : PRODUCTS.find((x) => x.cat === cat).img}" alt=""></div>`;
    }).join('');
    const sum = slots.reduce((s, [cat]) => s + (findProduct(pick[cat])?.price || 0), 0);
    $('#bp-total').textContent = money(sum);
    $('#bp-count').textContent = slots.filter(([c]) => pick[c]).length + ' / 3 pièces';
  };
  root.addEventListener('click', (e) => {
    const c = e.target.closest('[data-pick]');
    if (!c) return;
    const [cat, id] = c.dataset.pick.split(':');
    pick[cat] = id;
    draw();
  });
  $('#bp-add').addEventListener('click', () => {
    const ids = slots.map(([c]) => pick[c]).filter(Boolean);
    if (!ids.length) return;
    ids.forEach((id) => addToCart(id, 1, true));
    toast(null, `Setup ajouté au panier (${ids.length} pièces) 🔥`);
    setTimeout(() => openCart(true), 500);
  });
  draw();
}

function heroVisual() {
  const box = $('#hero-visual');
  const allowed = ['vortex', 'clavier', 'galerie', 'cinema'];
  const q = new URLSearchParams(location.search).get('hero');
  const hero = allowed.includes(q) ? q : STORE.hero;
  document.body.dataset.hero = hero;

  if (hero === 'vortex') {
    box.innerHTML = '<canvas id="vortex-canvas"></canvas>';
    import('./vortex.js').then((m) => m.initVortex($('#vortex-canvas'))).catch(() => {});
  }

  if (hero === 'clavier') {
    box.innerHTML = '<canvas id="hero3d"></canvas>';
    import('./keyboard3d.js').then((m) => document.fonts.ready.then(() => m.initKeyboard($('#hero3d'), () => 0, { hero: true }))).catch(() => {});
  }

  if (hero === 'galerie') {
    const items = PRODUCTS.slice(0, 10);
    box.innerHTML = `<div class="ring-stage"><div class="ring" style="--n:${items.length}">${items.map((p, i) => `
      <a class="ring-item" href="produit.html?id=${p.id}" style="--i:${i}"><img src="${p.img}" alt=""><span>${p.name.replace(/ — .*/, '')}<b>${money(p.price)}</b></span></a>`).join('')}</div></div>`;
    const ring = $('.ring', box);
    let rot = 0, vel = 0.12, tx = 0, ty = 0, mx = 0, my = 0;
    addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; }, { passive: true });
    (function loop() {
      mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
      rot += vel + mx * 0.25;
      ring.style.transform = `rotateX(${-8 - my * 8}deg) rotateY(${rot}deg)`;
      requestAnimationFrame(loop);
    })();
  }

  if (hero === 'cinema') {
    const items = ['attack-shark-x68-pro-he', 'razer-blackshark-v2-x', 'gamesir-kaleid', 'raiku-gk68', 'attack-shark-x11-red', 'attack-shark-l80-pro'].map(findProduct);
    box.innerHTML = `<div class="cine">${items.map((p, i) => `<div class="cine-slide ${i ? '' : 'on'}"><img src="${p.img}" alt=""></div>`).join('')}
      <div class="cine-info"><span class="cine-count">01 / ${String(items.length).padStart(2, '0')}</span><a class="cine-name" href="produit.html?id=${items[0].id}">${items[0].name}</a><span class="cine-price">${money(items[0].price)}</span></div>
      <div class="cine-bars">${items.map(() => '<i><b></b></i>').join('')}</div></div>`;
    let i = 0;
    const slides = $$('.cine-slide', box), bars = $$('.cine-bars i', box);
    const show = (n) => {
      slides.forEach((s, k) => s.classList.toggle('on', k === n));
      bars.forEach((b, k) => { b.classList.toggle('done', k < n); b.classList.toggle('on', k === n); });
      $('.cine-count', box).textContent = `${String(n + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
      const name = $('.cine-name', box);
      name.textContent = items[n].name; name.href = `produit.html?id=${items[n].id}`;
      $('.cine-price', box).textContent = money(items[n].price);
    };
    show(0);
    setInterval(() => { i = (i + 1) % items.length; show(i); }, 5000);
  }
}

function home() {
  heroVisual();
  $('#cats').innerHTML = CATEGORIES.map((c) => `
    <a class="cat reveal" href="boutique.html?cat=${c.id}">${I[c.icon]}${I.arrow}
      <h3>${c.label}</h3><span>${PRODUCTS.filter((p) => p.cat === c.id).length} produit(s)</span></a>`).join('');
  const featured = ['attack-shark-x68-pro-he', 'attack-shark-x11-black', 'razer-blackshark-v2-x', 'gamesir-kaleid', 'raiku-gk68', 'attack-shark-x11-red', 'attack-shark-l80-pro', 'ziyoulang-t8'];
  $('#featured').innerHTML = featured.map((id) => card(findProduct(id))).join('');
  $('#insta').innerHTML = PRODUCTS.slice(0, 12).map((p) => `<a href="https://instagram.com/${STORE.instagram}" target="_blank" rel="noopener" class="reveal"><img src="${p.img}" alt="${p.name}" loading="lazy"></a>`).join('');
  explodedKeyboard();
  setupBuilder();
}

// ---------------------------------------------------------------- shop
function shop() {
  const params = new URLSearchParams(location.search);
  const state = { cat: params.get('cat') || 'all', q: '', sort: 'featured' };
  $('#filters').innerHTML = [['all', 'Tout'], ...CATEGORIES.map((c) => [c.id, c.label])]
    .map(([id, l]) => `<button class="chip" data-cat="${id}">${l}</button>`).join('');

  const draw = () => {
    $$('#filters .chip').forEach((c) => c.classList.toggle('on', c.dataset.cat === state.cat));
    let list = PRODUCTS.filter((p) => (state.cat === 'all' || p.cat === state.cat) &&
      (p.name + p.brand).toLowerCase().includes(state.q.toLowerCase()));
    if (state.sort === 'asc') list = [...list].sort((a, b) => a.price - b.price);
    if (state.sort === 'desc') list = [...list].sort((a, b) => b.price - a.price);
    $('#shop-grid').innerHTML = list.length ? list.map(card).join('') : '<p class="empty-state">Aucun produit trouvé. Essaie une autre recherche.</p>';
    $('#shop-count').textContent = `${list.length} produit${list.length > 1 ? 's' : ''}`;
    reveal($('#shop-grid'));
    tilt($('#shop-grid'));
  };
  $('#filters').addEventListener('click', (e) => {
    const c = e.target.closest('[data-cat]');
    if (!c) return;
    state.cat = c.dataset.cat;
    history.replaceState(null, '', state.cat === 'all' ? 'boutique.html' : `?cat=${state.cat}`);
    draw();
  });
  $('#q').addEventListener('input', (e) => { state.q = e.target.value; draw(); });
  $('#sort').addEventListener('change', (e) => { state.sort = e.target.value; draw(); });
  draw();
}

// ---------------------------------------------------------------- product
function product() {
  const p = findProduct(new URLSearchParams(location.search).get('id')) || PRODUCTS[0];
  document.title = `${p.name} — Vortex MA`;
  const cat = CATEGORIES.find((c) => c.id === p.cat);
  let qty = 1;
  $('#pdp').innerHTML = `
    <div class="crumbs"><a href="index.html">Accueil</a>/<a href="boutique.html?cat=${cat.id}">${cat.label}</a>/<span>${p.name}</span></div>
    <div class="pdp-grid">
      <div class="pdp-media"><div class="pdp-ring"></div>
        <div class="pdp-frame" id="frame" style="--c:${p.color}"><img src="${p.img}" alt="${p.name}"><div class="shine"></div></div>
      </div>
      <div class="pdp-info">
        <div class="card-brand">${p.brand} · ${cat.label}</div>
        <h1>${p.name}</h1>
        <div class="pdp-price"><span class="price">${money(p.price)}</span><span class="stock">Disponible</span></div>
        <p class="pdp-desc">${p.short}</p>
        <ul class="specs">${p.specs.map((s) => `<li>${s}</li>`).join('')}</ul>
        <div class="buy-row">
          <div class="qty"><button id="qm" aria-label="Moins">−</button><span id="qv">1</span><button id="qp" aria-label="Plus">+</button></div>
          <button class="btn" id="add">${I.bag} Ajouter au panier</button>
        </div>
        <a class="btn btn-wa btn-block" id="wa-direct" target="_blank" rel="noopener">${I.wa} Commander direct sur WhatsApp</a>
        <div class="perks">
          <div><b>🚚 Livraison</b>Partout au Maroc</div>
          <div><b>📩 Commande</b>WhatsApp ou DM</div>
          <div><b>🎮 Testé</b>En vrai setup gaming</div>
        </div>
      </div>
    </div>`;
  const waLink = () => {
    $('#wa-direct').href = `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(`Salam VORTEX MA 👋, je veux commander : ${p.name} x${qty} — ${money(p.price * qty)}`)}`;
  };
  $('#qm').onclick = () => { qty = Math.max(1, qty - 1); $('#qv').textContent = qty; waLink(); };
  $('#qp').onclick = () => { qty++; $('#qv').textContent = qty; waLink(); };
  $('#add').onclick = () => { addToCart(p.id, qty); };
  waLink();

  const frame = $('#frame');
  if (matchMedia('(pointer:fine)').matches) {
    frame.addEventListener('pointermove', (e) => {
      const r = frame.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      frame.style.transform = `rotateY(${(x - 0.5) * 14}deg) rotateX(${(0.5 - y) * 14}deg)`;
      frame.style.setProperty('--mx', x * 100 + '%');
      frame.style.setProperty('--my', y * 100 + '%');
    });
    frame.addEventListener('pointerleave', () => (frame.style.transform = ''));
  }

  const related = PRODUCTS.filter((x) => x.id !== p.id).sort((a, b) => (b.cat === p.cat) - (a.cat === p.cat)).slice(0, 4);
  $('#related').innerHTML = related.map(card).join('');
}

// ---------------------------------------------------------------- smooth scroll
async function smoothScroll() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(pointer:fine)').matches) return;
  try {
    const { default: Lenis } = await import('../assets/vendor/lenis.mjs');
    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95 });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href*="#"]');
      if (!a) return;
      const url = new URL(a.href);
      if (url.pathname !== location.pathname || !url.hash) return;
      const el = document.querySelector(url.hash);
      if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: -20, duration: 1.6 }); }
    });
  } catch (e) { /* le scroll natif reste */ }
}

// ---------------------------------------------------------------- boot
shell();
smoothScroll();
renderCart();
if (page === 'home') home();
if (page === 'shop') shop();
if (page === 'product') product();
reveal();
tilt();
