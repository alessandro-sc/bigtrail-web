{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
document.querySelectorAll(".yr").forEach(e => e.textContent = new Date().getFullYear());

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

// Aparición al hacer scroll
const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), {threshold: .12}) : null;
document.querySelectorAll(".reveal").forEach(el => io ? io.observe(el) : el.classList.add("in"));

// Home: 10 productos aleatorios
const feat = $("feat");
if (feat && window.BT_PRODUCTS) {
  const all = window.BT_PRODUCTS.slice();
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  feat.innerHTML = all.slice(0, 8).map(([brand, name, img, slug, cat, wa]) => `<article class="card"><a class="ph" href="producto/${esc(slug)}.html" tabindex="-1" aria-hidden="true"><img loading="lazy" src="${esc(window.BT_IMG + img)}" alt="" onerror="this.parentNode.classList.add('noimg')"><span class="fb"><b>${esc(brand)}</b><i>${esc(cat)}</i></span></a><div class="cb"><span class="brand">${esc(brand)}</span><h4><a href="producto/${esc(slug)}.html">${esc(name)}</a></h4><a class="btn btn-wa" href="${esc(wa)}" target="_blank" rel="noopener" aria-label="Cotizar ${esc(brand + " " + name)} por WhatsApp"><svg><use href="#wa"/></svg>Cotizar</a></div></article>`).join("");
}

// Catálogo: búsqueda y filtros
const q = $("q"), chips = $("chips");
if (q && chips) {
  let cur = "all";
  const cards = [...document.querySelectorAll("#cats .card")].map(c => [c, norm(c.querySelector(".brand").textContent + " " + c.querySelector("h4").textContent)]);
  const run = () => {
    const t = norm(q.value.trim()); let n = 0;
    cards.forEach(([c, txt]) => { const ok = !t || txt.includes(t); c.hidden = !ok; });
    document.querySelectorAll("#cats .sec").forEach(s => {
      const vis = s.querySelectorAll(".card:not([hidden])").length;
      const show = (cur === "all" || s.dataset.cat === cur || s.dataset.group === cur) && vis > 0;
      s.hidden = !show; if (show) n += vis;
    });
    document.querySelectorAll("#cats .grp").forEach(g => { g.hidden = !g.querySelector(".sec:not([hidden])"); });
    $("count").textContent = n + (n === 1 ? " producto" : " productos");
    $("empty").hidden = n > 0;
  };
  chips.addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    cur = b.dataset.k;
    chips.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", c === b));
    run();
  });
  q.addEventListener("input", run);
  const fromHash = () => {
    const h = location.hash.slice(1);
    const pre = h && chips.querySelector(`[data-k="${CSS.escape(h)}"]`);
    if (pre) { pre.click(); pre.scrollIntoView({block: "nearest", inline: "center"}); }
  };
  addEventListener("hashchange", fromHash); fromHash();
}
}
