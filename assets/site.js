{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const slugify = s => norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const BASE = new URL("../", (document.currentScript && document.currentScript.src) || location.href).href;
const WA_NUM = "51966406202";
document.querySelectorAll(".yr").forEach(e => e.textContent = new Date().getFullYear());

// Imágenes que no cargan: muestran la tarjeta de marca en su lugar (sin atributos onerror, por la CSP)
const imgFail = img => { const ph = img.closest(".ph"); if (ph) ph.classList.add("noimg"); else if (img.closest(".ci")) img.remove(); };
addEventListener("error", e => { if (e.target && e.target.tagName === "IMG") imgFail(e.target); }, true);
document.querySelectorAll("img").forEach(img => { if (img.complete && !img.naturalWidth && img.getAttribute("src")) imgFail(img); });

// Header sólido al hacer scroll
const hd = $("top");
const onScroll = () => hd && hd.classList.toggle("solid", scrollY > 40);
addEventListener("scroll", onScroll, {passive: true}); onScroll();

// Menú móvil
const burger = $("burger"), menu = $("menu");
if (burger) {
  burger.addEventListener("click", () => { const o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o); });
  menu.addEventListener("click", e => { if (e.target.closest("a")) { menu.classList.remove("open"); burger.setAttribute("aria-expanded", false); } });
}

// Categorías: mostrar la categoría actual dentro de su fila de chips
document.querySelectorAll(".chip-row .chip[aria-current]").forEach(c => { const r = c.parentNode; r.scrollLeft = c.offsetLeft - r.offsetLeft - 16; });

// Botón flotante de WhatsApp: elegir ventas o taller
const fab = $("fab"), fabw = $("fabw");
if (fab && fabw) {
  fab.addEventListener("click", e => { e.preventDefault(); const o = fabw.classList.toggle("open"); fab.setAttribute("aria-expanded", o); });
  document.addEventListener("click", e => { if (!fabw.contains(e.target)) { fabw.classList.remove("open"); fab.setAttribute("aria-expanded", false); } });
}

// Menú: desplegable de Productos
document.querySelectorAll(".dd").forEach(dd => {
  const t = dd.querySelector(".dd-t");
  t.addEventListener("click", e => { e.stopPropagation(); const o = dd.classList.toggle("open"); t.setAttribute("aria-expanded", o); });
  dd.addEventListener("keydown", e => { if (e.key === "Escape") { dd.classList.remove("open"); t.setAttribute("aria-expanded", false); t.focus(); } });
});
document.addEventListener("click", e => document.querySelectorAll(".dd.open").forEach(dd => { if (!dd.contains(e.target)) { dd.classList.remove("open"); dd.querySelector(".dd-t").setAttribute("aria-expanded", false); } }));

// Aparición al hacer scroll
const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), {threshold: .12}) : null;
document.querySelectorAll(".reveal").forEach(el => io ? io.observe(el) : el.classList.add("in"));

// Home: 10 productos aleatorios
const feat = $("feat");
if (feat && window.BT_PRODUCTS) {
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Prioriza las marcas más vendidas y destacadas: 6 de ellas + 2 del resto del catálogo
  const TOP = ["SW-Motech", "Motoz", "Barkbusters", "EBC Brakes", "DoubleTake"];
  const top = shuffle(window.BT_PRODUCTS.filter(p => TOP.includes(p[0])));
  const rest = shuffle(window.BT_PRODUCTS.filter(p => !TOP.includes(p[0])));
  const pick = top.slice(0, 6).concat(rest.slice(0, 2));
  feat.innerHTML = pick.map(([brand, name, img, slug, cat, wa]) => `<article class="card"><a class="ph" href="producto/${esc(slug)}.html" tabindex="-1" aria-hidden="true"><img loading="lazy" src="${esc(window.BT_IMG + img)}" alt=""><span class="fb"><b>${esc(brand)}</b><i>${esc(cat)}</i></span></a><div class="cb"><span class="brand">${esc(brand)}</span><h4><a href="producto/${esc(slug)}.html">${esc(name)}</a></h4><a class="btn btn-wa" href="${esc(wa)}" target="_blank" rel="noopener" aria-label="Cotizar ${esc(brand + " " + name)} por WhatsApp"><svg><use href="#wa"/></svg>Cotizar</a></div></article>`).join("");
}

// Catálogo: búsqueda, filtros por categoría/grupo y por marca (#marca-<slug>)
const q = $("q"), chips = $("chips");
if (q && chips) {
  let cur = "all", brand = "";
  const cards = [...document.querySelectorAll("#cats .card")].map(c => { const b = c.querySelector(".brand").textContent; return [c, norm(b + " " + c.querySelector("h4").textContent), slugify(b), b]; });
  const run = () => {
    const t = norm(q.value.trim()); let n = 0;
    cards.forEach(([c, txt, bs]) => { c.hidden = !((!t || txt.includes(t)) && (!brand || bs === brand)); });
    document.querySelectorAll("#cats .sec").forEach(s => {
      const vis = s.querySelectorAll(".card:not([hidden])").length;
      const show = (cur === "all" || s.dataset.cat === cur || s.dataset.group === cur) && vis > 0;
      s.hidden = !show; if (show) n += vis;
    });
    document.querySelectorAll("#cats .grp").forEach(g => { g.hidden = !g.querySelector(".sec:not([hidden])"); });
    $("count").textContent = n + (n === 1 ? " producto" : " productos");
    $("empty").hidden = n > 0;
    const bb = $("brandbar");
    if (bb) { bb.hidden = !brand; const hit = cards.find(x => x[2] === brand); $("brandName").textContent = hit ? hit[3] : brand; }
  };
  const pick = b => { cur = b.dataset.k; chips.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", c === b)); };
  chips.addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; pick(b); run(); });
  q.addEventListener("input", run);
  const clr = $("brandClear");
  if (clr) clr.addEventListener("click", () => { brand = ""; history.replaceState(null, "", location.pathname); run(); });
  const fromHash = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h.startsWith("marca-")) { brand = h.slice(6); pick(chips.querySelector('[data-k="all"]')); }
    else { const pre = h && chips.querySelector(`[data-k="${CSS.escape(h)}"]`); if (pre) { pick(pre); pre.scrollIntoView({block: "nearest", inline: "center"}); } }
    run();
  };
  addEventListener("hashchange", fromHash); fromHash();
}

// Carrito de cotización (se guarda en este navegador y se envía por WhatsApp)
const KEY = "bt_cart_v1";
const SAFE_SLUG = /^[a-z0-9-]{1,120}$/;
const load = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (!Array.isArray(raw)) return [];
    // Solo se aceptan artículos con forma válida (evita datos manipulados en localStorage)
    return raw.filter(i => i && typeof i === "object" && SAFE_SLUG.test(i.s) && typeof i.b === "string" && typeof i.n === "string")
      .slice(0, 100)
      .map(i => ({s: i.s, b: i.b.slice(0, 80), n: i.n.slice(0, 160), i: /^https?:\/\//.test(i.i) || /^img\//.test(i.i) ? String(i.i) : "", u: typeof i.u === "string" && /^[a-z0-9\/._#-]+$/i.test(i.u) && !/^\/\/|:/.test(i.u) ? i.u : undefined, q: Math.min(99, Math.max(1, parseInt(i.q, 10) || 1))}));
  } catch (e) { return []; }
};
let cart = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} paint(); };
const has = s => cart.some(i => i.s === s);
const ICON_CART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2.5l2.2 11h10.6l2-8H7" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9.5" cy="19.5" r="1.6" fill="currentColor"/><circle cx="17" cy="19.5" r="1.6" fill="currentColor"/></svg>';
const addLabel = (btn, s) => { const inC = has(s); btn.classList.toggle("in", inC); btn.innerHTML = ICON_CART + (inC ? "En el carrito" : (btn.dataset.long ? "Agregar al carrito" : "Agregar")); btn.setAttribute("aria-label", (inC ? "Ver carrito: " : "Agregar al carrito: ") + btn.dataset.name); };
const add = item => { const f = cart.find(i => i.s === item.s); if (f) f.q++; else cart.push({...item, q: 1}); save(); toast(item.b + " " + item.n); const n = $("cartN"); if (n) { n.classList.remove("bump"); void n.offsetWidth; n.classList.add("bump"); } };
const slugOf = href => (href.split("/").pop() || "").replace(/\.html.*$/, "");

// Botón "Agregar" en cada tarjeta de producto
const enhanceCard = c => {
  if (c.dataset.cart) return; c.dataset.cart = 1;
  const a = c.querySelector(".ph"), wa = c.querySelector(".cb > .btn-wa"); if (!a || !wa) return;
  const item = {s: slugOf(a.getAttribute("href")), b: c.querySelector(".brand").textContent, n: c.querySelector("h4").textContent, i: (c.querySelector(".ph img") || {}).src || ""};
  const row = document.createElement("div"); row.className = "card-act";
  const btn = document.createElement("button"); btn.type = "button"; btn.className = "btn btn-add"; btn.dataset.s = item.s; btn.dataset.name = item.b + " " + item.n;
  btn.addEventListener("click", () => has(item.s) ? openCart() : add(item));
  wa.replaceWith(row); row.append(btn, wa); wa.innerHTML = '<svg><use href="#wa"/></svg>'; wa.title = "Cotizar solo este producto por WhatsApp";
  addLabel(btn, item.s);
};
document.querySelectorAll(".card").forEach(enhanceCard);
if (feat) new MutationObserver(() => feat.querySelectorAll(".card").forEach(enhanceCard)).observe(feat, {childList: true});

// Botón en la ficha de producto
const pd = document.querySelector(".pd");
if (pd) {
  const cta = pd.querySelector(".cta");
  const item = {s: slugOf(location.pathname), b: pd.querySelector(".brand").textContent, n: pd.querySelector("h1").textContent, i: (pd.querySelector(".ph img") || {}).src || ""};
  const btn = document.createElement("button"); btn.type = "button"; btn.className = "btn btn-add"; btn.dataset.s = item.s; btn.dataset.long = 1; btn.dataset.name = item.b + " " + item.n;
  btn.addEventListener("click", () => has(item.s) ? openCart() : add(item));
  cta.prepend(btn); addLabel(btn, item.s);
}

// Botones de producto con datos propios (p. ej. la Dragster 300 del home)
document.querySelectorAll("button.btn-add[data-item]").forEach(btn => {
  const item = JSON.parse(btn.dataset.item); item.i = new URL(item.i, BASE).href;
  btn.dataset.s = item.s; btn.dataset.name = item.b + " " + item.n;
  btn.addEventListener("click", () => has(item.s) ? openCart() : add(item));
  addLabel(btn, item.s);
});

// Panel del carrito
const ui = document.createElement("div");
ui.innerHTML = `<div class="cart-bg" id="cartBg"></div>
<aside class="cart" id="cart" role="dialog" aria-modal="true" aria-labelledby="cartT">
  <div class="cart-h"><h2 id="cartT">Tu cotización</h2><button class="cart-x" id="cartX" type="button" aria-label="Cerrar carrito">×</button></div>
  <ul class="cart-list" id="cartL"></ul>
  <p class="cart-empty" id="cartE">Tu carrito está vacío. Agrega productos y te enviamos la cotización por WhatsApp.</p>
  <div class="cart-f" id="cartF">
    <label>Tu moto (opcional)<input id="cartMoto" placeholder="Marca, modelo y año" autocomplete="off"></label>
    <label>Tu nombre (opcional)<input id="cartName" autocomplete="name"></label>
    <a class="btn btn-wa" id="cartSend" href="#" target="_blank" rel="noopener"><svg><use href="#wa"/></svg>Pedir cotización por WhatsApp</a>
    <button class="cart-clear" id="cartClear" type="button">Vaciar carrito</button>
  </div>
</aside>
<div class="toast" id="toast" role="status" aria-live="polite"><span id="toastT"></span><button type="button" id="toastB">Ver carrito</button></div>`;
document.body.append(...ui.children);
let lastFocus = null, tt = 0;
const openCart = () => { lastFocus = document.activeElement; document.documentElement.classList.add("cart-on"); $("toast").classList.remove("show"); setTimeout(() => $("cartX").focus(), 50); };
const closeCart = () => { document.documentElement.classList.remove("cart-on"); if (lastFocus) lastFocus.focus(); };
const toast = name => { $("toastT").textContent = "Agregado: " + name; const t = $("toast"); t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 3500); };
const msg = () => {
  const lines = cart.map((i, k) => `${k + 1}. ${i.b} ${i.n}${i.q > 1 ? ` (x${i.q})` : ""}`);
  const moto = $("cartMoto").value.trim(), name = $("cartName").value.trim();
  return `Hola Big Trail, quisiera cotizar los siguientes productos:\n\n${lines.join("\n")}` + (moto ? `\n\nMi moto: ${moto}` : "") + (name ? `\nMi nombre: ${name}` : "") + `\n\n¿Tienen disponibilidad? Gracias.`;
};
const paint = () => {
  const n = cart.reduce((a, i) => a + i.q, 0), b = $("cartN");
  if (b) { b.textContent = n; b.hidden = !n; }
  $("cartL").innerHTML = cart.map((i, k) => `<li><span class="ci">${i.i ? `<img src="${esc(i.i)}" alt="" loading="lazy">` : ""}</span><div class="cn"><small>${esc(i.b)}</small><a href="${esc(BASE + (i.u || "producto/" + i.s + ".html"))}">${esc(i.n)}</a><button type="button" data-rm="${k}">Quitar</button></div><div class="qty"><button type="button" data-d="${k}" aria-label="Menos">−</button><span>${i.q}</span><button type="button" data-u="${k}" aria-label="Más">+</button></div></li>`).join("");
  $("cartE").hidden = !!cart.length; $("cartF").hidden = !cart.length;
  document.querySelectorAll(".btn-add").forEach(btn => addLabel(btn, btn.dataset.s));
};
$("cartL").addEventListener("click", e => {
  const t = e.target.closest("button"); if (!t) return;
  if (t.dataset.rm) cart.splice(+t.dataset.rm, 1);
  else if (t.dataset.u) cart[+t.dataset.u].q = Math.min(99, cart[+t.dataset.u].q + 1);
  else if (t.dataset.d) { const i = cart[+t.dataset.d]; if (--i.q < 1) cart.splice(+t.dataset.d, 1); }
  save();
});
$("cartSend").addEventListener("click", e => { if (!cart.length) { e.preventDefault(); return; } e.currentTarget.href = `https://wa.me/${WA_NUM}?text=${encodeURIComponent(msg())}`; });
$("cartClear").addEventListener("click", () => { cart = []; save(); });
$("cartX").addEventListener("click", closeCart); $("cartBg").addEventListener("click", closeCart);
$("toastB").addEventListener("click", openCart);
addEventListener("keydown", e => { if (e.key === "Escape" && document.documentElement.classList.contains("cart-on")) closeCart(); });
const ob = $("cartOpen"); if (ob) ob.addEventListener("click", openCart);
addEventListener("storage", e => { if (e.key === KEY) { cart = load(); paint(); } });
paint();
}
