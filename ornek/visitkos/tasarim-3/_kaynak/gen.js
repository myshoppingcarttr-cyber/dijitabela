// visitkos Tasarim 3 static site generator.  Run:  node _kaynak/gen.js
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "..");
const { AREAS, P, EVENTS, ITIN, POSTS } = require("./data");
const ICONS = require("./icons");
const LANGS = require("./i18n");
let IMGMETA = {}; try { IMGMETA = require("./images.json"); } catch (e) {}
const SITE = "https://visitkos.com";

const TYPES = {
  restaurant: { path: "restaurants", label: "Restaurants", one: "Restaurant", ic: "utensils", col: "#FF6A55", tone: "t-coral" },
  hotel: { path: "hotels", label: "Hotels", one: "Hotel", ic: "bed", col: "#1C6FD1", tone: "t-sea" },
  beach: { path: "beaches", label: "Beaches", one: "Beach", ic: "umbrella", col: "#0FB0A4", tone: "t-teal" },
  attraction: { path: "things-to-do", label: "Attractions", one: "Attraction", ic: "landmark", col: "#0E1B24", tone: "t-ink" },
  activity: { path: "things-to-do", label: "Activities", one: "Activity", ic: "waves", col: "#E09A00", tone: "t-sun" },
  boat: { path: "things-to-do", label: "Boat tours", one: "Boat tour", ic: "sailboat", col: "#0A8F86", tone: "t-teal" },
  nightlife: { path: "nightlife", label: "Nightlife", one: "Nightlife", ic: "martini", col: "#6D4AFF", tone: "t-ink" },
  beachbar: { path: "nightlife", label: "Beach bars & clubs", one: "Beach bar", ic: "palm", col: "#D6457A", tone: "t-coral" },
  shopping: { path: "shopping", label: "Shopping", one: "Shop", ic: "bag", col: "#B7791F", tone: "t-sun" },
  rental: { path: "car-rental", label: "Rentals", one: "Rental", ic: "car", col: "#475569", tone: "t-ink" }
};
const BIZ = /restaurant|hotel|activity|boat|beachbar|shopping|rental/;
const byId = {}; P.forEach((p, i) => { byId[p.id] = p; p.ord = i; });
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const ic = (n, cls) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"${cls ? ` class="${cls}"` : ""} aria-hidden="true">${ICONS[n] || ""}</svg>`;
function hav(a, b) { const R = 6371, t = x => x * Math.PI / 180, dl = t(b[0] - a[0]), dg = t(b[1] - a[1]); const h = Math.sin(dl / 2) ** 2 + Math.cos(t(a[0])) * Math.cos(t(b[0])) * Math.sin(dg / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); }
P.forEach(p => { p.dist = hav(AREAS["Kos Town"], p.ll); p.near = P.filter(q => q !== p).map(q => [hav(p.ll, q.ll), q.id]).sort((a, b) => a[0] - b[0]).slice(0, 6).map(x => x[1]); p.sample = BIZ.test(p.type) && !/Real place/.test((p.tags || []).join()); });
const url = (root, p) => `${root}${TYPES[p.type].path}/${p.id}/`;
const im = (root, k, s) => `${root}assets/img/${k}${s ? "-s" : ""}.jpg`;
const euro = n => "€".repeat(n || 1) + `<i>${"€".repeat(4 - (n || 1))}</i>`;
const fmtD = (d, o) => new Date(d + "T12:00:00").toLocaleDateString("en-GB", o || { day: "numeric", month: "short", year: "numeric" });
function write(rel, html) { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); pages.push(rel); }
const pages = [];

/* ---------------- chrome ---------------- */
const CAT_LINKS = root => [
  ["stay", "bed", "t-sea", root + "hotels/"], ["eat", "utensils", "t-coral", root + "restaurants/"], ["beaches", "umbrella", "t-teal", root + "beaches/"], ["todo", "compass", "t-sun", root + "things-to-do/"],
  ["attractions", "landmark", "t-ink", root + "things-to-do/?cat=attraction"], ["boats", "sailboat", "t-teal", root + "things-to-do/?cat=boat"], ["activities", "waves", "t-sun", root + "things-to-do/?cat=activity"], ["nightlife", "martini", "t-ink", root + "nightlife/"],
  ["beachbars", "palm", "t-coral", root + "nightlife/?cat=beachbar"], ["restaurants", "utensils", "t-coral", root + "restaurants/"], ["hotels", "bed", "t-sea", root + "hotels/"], ["events", "calendar", "t-coral", root + "events/"],
  ["rental", "car", "t-ink", root + "car-rental/"], ["ferries", "ship", "t-sea", root + "practical-info/#ferries"], ["shopping", "bag", "t-sun", root + "shopping/"], ["itineraries", "route", "t-teal", root + "itineraries/"], ["practical", "info", "t-ink", root + "practical-info/"]];

function header(T, root, langHome, cur) {
  const mega = (cols, feat) => `<div class="mega">${cols}<a class="mega-f" href="${feat[2]}"><img src="${im(root, feat[3], 1)}" alt="" loading="lazy"><div><small>${feat[0]}</small><b>${feat[1]}</b></div></a></div>`;
  const item = (k, i, t, h, sub) => `<a href="${h}"><span class="ic ${t}">${ic(i)}</span><span><b>${T.cats[k]}</b><small>${sub || T.catSub[k] || ""}</small></span></a>`;
  const C = CAT_LINKS(root), f = k => C.find(x => x[0] === k);
  const g = keys => `<div><div class="mega-l">${keys.map(k => { const c = f(k); return item(k, c[1], c[2], c[3]); }).join("")}</div></div>`;
  const langs = Object.values(LANGS).map(l => `<a href="${langHome(l.code)}" hreflang="${l.code}"${l.code === T.code ? ' aria-current="true"' : ""}>${l.name}<small>${l.code.toUpperCase()}</small></a>`).join("");
  return `<header class="hdr"><div class="wrap hdr-in">
<a class="logo" href="${langHome(T.code)}" aria-label="visitkos home"><span class="logo-mk"></span>visit<b>kos</b></a>
<ul class="mnav" role="list">
<li><button class="mnav-b" aria-expanded="false">${T.nav.stay}${ic("down")}</button>${mega(`<div><h4>${T.nav.stay}</h4>${g(["stay", "hotels", "rental", "ferries"])}</div><div><h4>${T.nav.eat}</h4>${g(["eat", "nightlife", "beachbars", "shopping"])}</div>`, [T.cats.stay, "Kefalos Cliff Villas", root + "hotels/kefalos-cliff-villas/", "kefalos"])}</li>
<li><button class="mnav-b" aria-expanded="false">${T.nav.explore}${ic("down")}</button>${mega(`<div><h4>${T.nav.explore}</h4>${g(["beaches", "todo", "attractions", "boats"])}</div><div><h4>&nbsp;</h4>${g(["activities", "events", "itineraries", "practical"])}</div>`, [T.cats.beaches, "Paradise Beach", root + "beaches/paradise-beach/", "paradise"])}</li>
<li><button class="mnav-b" aria-expanded="false">${T.nav.plan}${ic("down")}</button>${mega(`<div><h4>${T.nav.plan}</h4><div class="mega-l">${item("itineraries", "route", "t-teal", root + "itineraries/")}${item("events", "calendar", "t-coral", root + "events/")}<a href="${root}trip-planner/"><span class="ic t-coral">${ic("heart")}</span><span><b>Trip planner</b><small>Your saved places, day by day</small></span></a><a href="${root}map/"><span class="ic t-teal">${ic("map")}</span><span><b>Island map</b><small>Every place on one map</small></span></a></div></div><div><h4>${T.cats.practical}</h4><div class="mega-l"><a href="${root}practical-info/#airport"><span class="ic t-sea">${ic("plane")}</span><span><b>Airport transfers</b><small>Bus, taxi, car</small></span></a><a href="${root}practical-info/#ferries"><span class="ic t-sea">${ic("ship")}</span><span><b>${T.cats.ferries}</b><small>Islands & Bodrum</small></span></a><a href="${root}practical-info/#emergency"><span class="ic t-coral">${ic("alert")}</span><span><b>Emergency numbers</b><small>112, hospital, pharmacy</small></span></a><a href="${root}blog/"><span class="ic t-sun">${ic("book")}</span><span><b>Travel guides</b><small>Stories & local tips</small></span></a></div></div>`, [T.cats.itineraries, "One perfect day in Kos", root + "itineraries/", "zia"])}</li>
</ul>
<div class="hdr-r">
<button class="ibtn" data-search aria-label="${T.search}">${ic("search")}</button>
<a class="ibtn hide-s" href="${root}trip-planner/" aria-label="${T.saved}">${ic("heart")}<span class="cnt fav-cnt"></span></a>
<div class="lang"><button class="lang-b" aria-label="${T.lang}">${ic("globe")}<span>${T.code.toUpperCase()}</span></button><div class="lang-m">${langs}</div></div>
<a class="btn btn-p btn-s hdr-cta" href="${root}list-your-business/">${T.listBiz}</a>
<button class="ibtn hb" data-open="drawer" aria-label="${T.menu}">${ic("menu")}</button>
</div></div></header>
<div class="drw" role="dialog" aria-label="${T.menu}"><div class="drw-bg" data-close="drawer"></div><div class="drw-p"><div class="drw-h"><a class="logo" href="${langHome(T.code)}"><span class="logo-mk"></span>visit<b>kos</b></a><button class="ibtn" data-close="drawer" aria-label="Close">${ic("x")}</button></div>
<button class="srch" data-search style="width:100%;height:52px;margin-top:6px;color:var(--muted)">${ic("search")}<span>${T.hero.ph}</span></button>
<h4>${T.nav.explore}</h4><div class="drw-g">${C.map(c => `<a href="${c[3]}"><span class="ic ${c[2]}">${ic(c[1])}</span>${T.cats[c[0]]}</a>`).join("")}<a href="${root}map/"><span class="ic t-teal">${ic("map")}</span>Island map</a><a href="${root}blog/"><span class="ic t-sun">${ic("book")}</span>Travel guides</a></div>
<h4>${T.biz.eye}</h4><div class="drw-g"><a href="${root}list-your-business/"><span class="ic t-teal">${ic("store")}</span>${T.listBiz}</a><a href="${root}business-panel/"><span class="ic t-ink">${ic("chart")}</span>Business panel</a></div>
<h4>${T.lang}</h4><div class="drw-g">${Object.values(LANGS).map(l => `<a href="${langHome(l.code)}"${l.code === T.code ? ' style="box-shadow:0 0 0 2px var(--teal)"' : ""}>${l.name}</a>`).join("")}</div></div></div>`;
}
function bnav(T, root, langHome, cur) {
  const a = (k, h, i, lab, extra) => `<a href="${h}"${cur === k ? ' aria-current="page"' : ""}>${ic(i)}${lab}${extra || ""}</a>`;
  return `<nav class="bnav" aria-label="Quick navigation">${a("home", langHome(T.code), "compass", T.bnav.explore)}${a("map", root + "map/", "map", T.bnav.map)}${a("plan", root + "itineraries/", "route", T.bnav.plan)}${a("saved", root + "trip-planner/", "heart", T.bnav.saved, '<span class="cnt fav-cnt"></span>')}<button data-open="drawer">${ic("menu")}${T.bnav.menu}</button></nav>`;
}
function footer(T, root, langHome) {
  return `<footer class="ftr"><div class="wrap"><div class="ftr-g">
<div><a class="logo" href="${langHome(T.code)}"><span class="logo-mk"></span>visit<b>kos</b></a><p style="margin:14px 0 0;font-size:14.5px;max-width:40ch">${T.ftr.about}</p><div class="ftr-note">${T.ftr.note}</div></div>
<div><h4>${T.ftr.explore}</h4><ul><li><a href="${root}beaches/">${T.cats.beaches}</a></li><li><a href="${root}restaurants/">${T.cats.restaurants}</a></li><li><a href="${root}hotels/">${T.cats.hotels}</a></li><li><a href="${root}things-to-do/">${T.cats.todo}</a></li><li><a href="${root}nightlife/">${T.cats.nightlife}</a></li><li><a href="${root}shopping/">${T.cats.shopping}</a></li></ul></div>
<div><h4>${T.ftr.plan}</h4><ul><li><a href="${root}itineraries/">${T.cats.itineraries}</a></li><li><a href="${root}events/">${T.cats.events}</a></li><li><a href="${root}trip-planner/">Trip planner</a></li><li><a href="${root}map/">Island map</a></li><li><a href="${root}car-rental/">${T.cats.rental}</a></li><li><a href="${root}practical-info/">${T.cats.practical}</a></li></ul></div>
<div><h4>${T.ftr.biz}</h4><ul><li><a href="${root}list-your-business/">${T.listBiz}</a></li><li><a href="${root}list-your-business/#packages">${T.biz.pk}</a></li><li><a href="${root}business-panel/">Business panel</a></li></ul></div>
<div><h4>${T.ftr.info}</h4><ul><li><a href="${root}blog/">Travel guides</a></li><li><a href="${root}practical-info/#emergency">Emergency numbers</a></li><li><a href="${root}credits/">${T.ftr.credits}</a></li></ul></div>
</div><div class="ftr-b"><span>© 2027 ${T.ftr.rights}</span><span>${Object.values(LANGS).map(l => `<a href="${langHome(l.code)}" style="margin-left:10px">${l.code.toUpperCase()}</a>`).join("")}</span></div></div></footer>`;
}
function layout(o) {
  const rel = o.rel; const depth = rel.split("/").length - 1; const root = depth ? "../".repeat(depth) : "./";
  const T = LANGS[o.lang || "en"];
  const langHome = c => root + (c === "en" ? "" : c + "/");
  const canon = SITE + "/" + rel.replace(/index\.html$/, "");
  const alt = o.alts ? Object.keys(LANGS).map(c => `<link rel="alternate" hreflang="${c}" href="${SITE}/${c === "en" ? "" : c + "/"}">`).join("") + `<link rel="alternate" hreflang="x-default" href="${SITE}/">` : "";
  const body = typeof o.body === "function" ? o.body(root, T, langHome) : o.body;
  const ld = o.ld ? `<script type="application/ld+json">${JSON.stringify(o.ld)}</script>` : "";
  const html = `<!DOCTYPE html><html lang="${T.code}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(o.title)}</title><meta name="description" content="${esc(o.desc)}"><meta name="robots" content="noindex,nofollow"><link rel="canonical" href="${canon}">${alt}
<meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.desc)}"><meta property="og:type" content="website"><meta property="og:locale" content="${T.locale}">${o.ogimg ? `<meta property="og:image" content="${o.ogimg}">` : ""}
<meta name="theme-color" content="#F6F7F4"><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='10' fill='%230FB0A4'/%3E%3Ccircle cx='12' cy='12' r='5' fill='%23FFC53D'/%3E%3Crect x='6' y='20' width='20' height='5' rx='2.5' fill='%23fff'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=Outfit:wght@500;600;700;800&display=swap" rel="stylesheet">
${o.leaflet ? '<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin="">' : ""}<link rel="stylesheet" href="${root}assets/app.css">${o.head || ""}${ld}</head>
<body data-root="${root}" data-page="${o.page || ""}"${o.bodyCls ? ` class="${o.bodyCls}"` : ""}>
<a class="sr" href="#main">Skip to content</a>
${header(T, root, langHome, o.page)}
<div class="smp">${T.sample} · ${T.code === "tr" ? "Tasarım 3" : "Design 3"}</div><div class="wm" aria-hidden="true"></div>
<main id="main">${body}</main>
${o.nofooter ? "" : footer(T, root, langHome)}
${bnav(T, root, langHome, o.nav)}
<button class="ai-fab" data-ai aria-label="${T.ai}"><span class="orb">${ic("sparkles")}</span><span>${T.ai}</span></button>
${o.leaflet ? '<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin=""></script>' : ""}<script src="${root}assets/data.js"></script>${o.pre || ""}<script src="${root}assets/app.js"></script>${o.script ? `<script>${o.script}</script>` : ""}
</body></html>`;
  write(rel, html);
}

/* ---------------- components ---------------- */
function card(root, p, T, o) {
  o = o || {}; T = T || LANGS.en; const t = TYPES[p.type];
  const tier = p.tier === "premium" ? `<span class="pill pill-p">${ic("star")}Premium</span>` : p.tier === "featured" ? `<span class="pill pill-f">Featured</span>` : "";
  const smp = p.sample ? `<span class="pill pill-s">${T.sample}</span>` : "";
  let foot = "";
  if (p.type === "restaurant") foot = `<span class="price">${euro(p.price)}</span><span class="oc" ${o.home ? "" : ""}>${p.hours.replace("-", "–")}</span>`;
  else if (p.type === "hotel") foot = `<span>${"★".repeat(p.stars)} · ${esc(p.stay)}</span><span><b>€${p.from}</b> <small>/ ${T.night}</small></span>`;
  else if (p.from) foot = `<span>${esc(p.dur || p.act || "")}</span><span>${T.from} <b>€${p.from}</b></span>`;
  else if (p.type === "beach") foot = `<span>${esc(p.sand)}</span><span>${ic("wind")} ${esc(p.wind)}</span>`;
  else foot = `<span>${esc(p.act || t.one)}</span><span>${(p.tags || [])[0] ? esc(p.tags[0]) : ""}</span>`;
  const data = o.data ? Object.entries(o.data(p)).map(([k, v]) => ` data-${k}="${esc(v)}"`).join("") : "";
  return `<article class="card" data-id="${p.id}" data-name="${esc(p.name)}" data-area="${esc(p.area)}" data-price="${p.price || 0}" data-tier="${p.tier || ""}" data-ord="${p.ord}" data-dist="${p.dist.toFixed(1)}"${p.hours ? ` data-hours="${p.hours}"` : ""}${data}>
<div class="card-im"><img src="${im(root, p.img[0], 1)}" alt="${esc(p.name)}" loading="lazy" width="640" height="480"><div class="badge">${tier}${smp}</div><button class="fav" data-fav="${p.id}" aria-label="Save ${esc(p.name)}">${ic("heart")}</button></div>
<div class="card-b"><div class="meta"><span style="color:${t.col};font-weight:700">${ic(t.ic)}${esc((T.types && T.types[p.type]) || t.one)}</span><span>${ic("pin")}${esc(p.area)}</span></div><h3><a href="${url(root, p)}">${esc(p.name)}</a></h3>${o.short === false ? "" : `<p style="margin:0;color:var(--ink2);font-size:14.5px;line-height:1.45">${esc(p.short)}</p>`}<div class="card-f">${foot}</div></div></article>`;
}
const sech = (h, p, more, stripId, eyebrow) => `<div class="sec-h"><div>${eyebrow ? `<span class="eyebrow">${eyebrow}</span>` : ""}<h2>${h}</h2>${p ? `<p>${p}</p>` : ""}</div><div style="display:flex;gap:12px;align-items:center">${more ? `<a class="more" href="${more[1]}">${more[0]}${ic("right")}</a>` : ""}${stripId ? `<div class="strip-nav" data-strip="${stripId}"><button data-prev aria-label="Previous">${ic("left")}</button><button aria-label="Next">${ic("right")}</button></div>` : ""}</div></div>`;
const bc = (root, items) => `<nav class="bc" aria-label="Breadcrumb"><a href="${root}">Home</a>${items.map(i => i[1] ? `<span><a href="${i[1]}">${esc(i[0])}</a></span>` : `<span aria-current="page">${esc(i[0])}</span>`).join("")}</nav>`;
const bcLd = (items) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Home", "/"]].concat(items).map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x[0], item: SITE + x[1] })) });

/* ---------------- HOME (5 languages) ---------------- */
const SMART = {
  relax: { morning: ["paradise-beach", "tigaki-beach", "therma-beach", "lambi-brunch-club"], afternoon: ["agios-stefanos-beach", "marmari-beach", "psalidi-beach", "camel-beach", "kardamena-beach"], evening: ["zia-sunset-terrace", "lambi-sunset-bar", "kefalos-bay-kitchen"] },
  adventure: { morning: ["dikaios-sunrise-hike", "kos-dive-centre", "old-pyli-castle"], afternoon: ["marmari-kite-school", "kastri-snorkel-rib", "kos-jeep-safari", "kos-bike-tours"], evening: ["kos-sunset-cruise", "agios-theologos-beach", "kardamena-strip"] },
  culture: { morning: ["asklepieion", "antimachia-castle", "casa-romana"], afternoon: ["archaeological-museum", "neratzia-castle", "ancient-agora", "old-pyli-castle"], evening: ["roman-odeon", "zia-village", "hippocrates-plane-tree"] },
  food: { morning: ["lambi-brunch-club", "kos-municipal-market", "pyli-village-kafeneio"], afternoon: ["agora-meze-house", "mastichari-fish-ouzo", "zia-cooking-class"], evening: ["blue-anchor-seafood", "zia-sunset-terrace", "nero-sushi-bar"] }
};
const WXL = {
  tr: { d: ["Açık", "Çoğunlukla güneşli", "Bulutlu", "Sisli", "Yağmurlu", "Kar", "Sağanak", "Gök gürültülü", "Ayın ortalaması"], t: ["Bugün kuzey rüzgârı var: korunaklı güney kıyısını seç (Paradise, Kardamena, Agios Stefanos). Marmari'de kitesurf için harika gün.", "Bugün güney rüzgârı var: kuzey kıyısı (Tigaki, Marmari, Lambi) daha sakin.", "Serin bir gün: Asklepieion, kaleler ya da Therma'da sıcak su keyfi için ideal.", "Hafif rüzgâr: adanın her yanında sakin deniz. Tekne turu ya da şnorkel için ideal."] },
  de: { d: ["Klar", "Überwiegend sonnig", "Bewölkt", "Neblig", "Regen", "Schnee", "Schauer", "Gewitter", "Typisch für den Monat"], t: ["Heute Nordwind: Wähle die geschützte Südküste (Paradise, Kardamena, Agios Stefanos). Perfekt zum Kitesurfen in Marmari.", "Heute Südwind: Die Nordküste (Tigaki, Marmari, Lambi) ist ruhiger.", "Kühler Tag: ideal für das Asklepieion, die Burgen oder ein Bad in den heißen Quellen von Therma.", "Leichter Wind: ruhiges Wasser rund um die Insel. Ideal für eine Bootstour oder zum Schnorcheln."] },
  nl: { d: ["Helder", "Overwegend zonnig", "Bewolkt", "Mistig", "Regen", "Sneeuw", "Buien", "Onweer", "Typisch voor de maand"], t: ["Vandaag noordenwind: kies de beschutte zuidkust (Paradise, Kardamena, Agios Stefanos). Topdag voor kitesurfen in Marmari.", "Vandaag zuidenwind: de noordkust (Tigaki, Marmari, Lambi) is rustiger.", "Koelere dag: perfect voor het Asklepieion, de kastelen of de warme bronnen van Therma.", "Weinig wind: rustig water rond het hele eiland. Ideaal voor een boottocht of snorkelen."] },
  it: { d: ["Sereno", "Per lo più soleggiato", "Nuvoloso", "Nebbia", "Pioggia", "Neve", "Rovesci", "Temporale", "Tipico del mese"], t: ["Oggi vento da nord: scegli la costa sud riparata (Paradise, Kardamena, Agios Stefanos). Giornata perfetta per il kitesurf a Marmari.", "Oggi vento da sud: la costa nord (Tigaki, Marmari, Lambi) è più calma.", "Giornata fresca: perfetta per l'Asklepieion, i castelli o un bagno caldo a Therma.", "Vento leggero: mare calmo intorno all'isola. Ideale per una gita in barca o lo snorkeling."] }
};
const WXEN = ["Clear sky", "Mostly sunny", "Cloudy", "Foggy", "Rain", "Snow", "Showers", "Thunderstorm", "Typical for the month"];
function home(code) {
  const T = LANGS[code], rel = code === "en" ? "index.html" : code + "/index.html";
  const beaches = ["paradise-beach", "agios-stefanos-beach", "tigaki-beach", "therma-beach", "marmari-beach", "mastichari-beach", "agios-theologos-beach", "lambi-beach"].map(i => byId[i]);
  const eat = P.filter(p => p.type === "restaurant").sort((a, b) => ({ premium: 0, featured: 1 }[a.tier] ?? 2) - ({ premium: 0, featured: 1 }[b.tier] ?? 2)).slice(0, 8);
  const boats = P.filter(p => p.type === "boat" || p.type === "activity").slice(0, 8);
  const stay = P.filter(p => p.type === "hotel").sort((a, b) => ({ premium: 0, featured: 1 }[a.tier] ?? 2) - ({ premium: 0, featured: 1 }[b.tier] ?? 2)).slice(0, 8);
  const evs = EVENTS.slice(0, 6);
  const mo = (d) => new Date(d + "T12:00:00").toLocaleDateString(T.locale.replace("_", "-"), { month: "short" });
  const seg = (k, opts, def) => `<span class="seg-l">${T.smart[k]}</span><div class="seg" role="group" aria-label="${T.smart[k]}" data-seg="${k}">${opts.map(o => `<button type="button" data-v="${o[0]}" aria-pressed="${o[0] === def}">${o[1]}</button>`).join("")}</div>`;
  const tiers = [["Free", 0, ["Listing with map pin", "Up to 3 photos", "Opening hours & contact", "Shown in category lists"], ["WhatsApp booking button", "AI assistant recommendations", "Statistics dashboard"]],
    ["Featured", 24, ["Everything in Free", "Top of category & map", "20 photos, 5 languages", "WhatsApp booking button", "QR review card + stats"], ["AI assistant priority"]],
    ["Premium", 59, ["Everything in Featured", "Homepage & “today” suggestions", "Recommended by the AI assistant", "AI-search (GEO) visibility report", "Events & offers, ticket links"], []]];
  layout({
    rel, lang: code, page: "home", nav: "home", leaflet: true, alts: true, title: code === "tr" ? "visitkos · Kos adası rehberi: plajlar, restoranlar, tekne turları" : code === "de" ? "visitkos · Kos Reiseführer: Strände, Restaurants, Bootstouren" : code === "nl" ? "visitkos · Kos reisgids: stranden, restaurants, boottochten" : code === "it" ? "visitkos · Guida di Kos: spiagge, ristoranti, gite in barca" : "visitkos · The live guide to Kos: beaches, food, boat trips & events",
    desc: T.hero.p, ogimg: SITE + "/assets/img/paradise.jpg",
    ld: { "@context": "https://schema.org", "@graph": [{ "@type": "WebSite", name: "visitkos", url: SITE + "/", inLanguage: code, potentialAction: { "@type": "SearchAction", target: SITE + "/search?q={q}", "query-input": "required name=q" } }, { "@type": "TouristDestination", name: "Kos", geo: { "@type": "GeoCoordinates", latitude: 36.85, longitude: 27.15 }, containedInPlace: { "@type": "Country", name: "Greece" } }] },
    head: `<link rel="preload" as="image" href="${code === "en" ? "./" : "../"}assets/img/hero.jpg">`,
    pre: `<script>window.VKT=${JSON.stringify(Object.assign({ smart: T.smart, types: T.types, view: T.view, typical: T.wx.typical, max: T.wx.max, sample: T.sample }, WXL[code] ? Object.fromEntries(WXEN.map((e, i) => [e, WXL[code].d[i]])) : {}))};window.VKSMART=${JSON.stringify(SMART)};${WXL[code] ? `(function(t){VKT.tip=function(w){var n=w.dirDeg>=290||w.dirDeg<=70;return w.wind>=22&&n?t[0]:w.wind>=22?t[1]:w.temp<18?t[2]:t[3]}})(${JSON.stringify(WXL[code].t)});` : ""}</script>`,
    body: (root) => `
<section class="hero"><img src="${root}assets/img/hero.jpg" alt="Turquoise water and sandy beach on the south coast of Kos" fetchpriority="high"><div class="hero-in"><div>
<span class="kick">${ic("sparkles")} ${T.hero.kick}</span><h1>${T.hero.h}</h1><p class="lead">${T.hero.p}</p>
<form class="srch" data-hero-search role="search">${ic("search")}<input aria-label="${T.search}" placeholder="${esc(T.hero.ph)}"><button class="btn btn-t">${T.hero.go}</button></form>
<div class="chips">${T.hero.chips.map(c => `<button class="chip" data-search data-q="${c[1]}">${c[0]}</button>`).join("")}</div></div>
<aside class="wx" data-wx aria-label="${T.wx.live}"><div class="wx-top"><span class="wx-live" data-wx-live><i></i>${T.wx.live}</span><span>Kos Town</span></div>
<div class="wx-main"><span class="ic t-sun" style="width:52px;height:52px;border-radius:16px;display:grid;place-items:center" data-wx-ic>${ic("sun")}</span><span class="t" data-wx-t>–</span><span class="d" data-wx-d>…</span></div>
<div class="wx-g"><div class="sea"><small>${T.wx.sea}</small><b data-wx-sea>–</b></div><div><small>${T.wx.wind}</small><b data-wx-wind>–</b></div><div><small>${T.wx.sunset}</small><b data-wx-sun>–</b></div></div>
<div class="wx-tip">${ic("wind")}<span data-wx-tip></span></div></aside></div></section>

<div class="wrap">
<section class="sec" style="padding-top:34px"><h2 class="sr">${T.catsH}</h2><div class="rail">${CAT_LINKS(root).map(c => `<a class="cat" href="${c[3]}"><span class="ic ${c[2]}">${ic(c[1])}</span>${T.cats[c[0]]}</a>`).join("")}</div></section>

<section class="sec" id="today"><div class="smart"><div style="position:relative">
<span class="eyebrow">${T.smart.eye}</span><h2>${T.smart.h}</h2><p style="margin:12px 0 6px">${T.smart.p}</p>
${seg("who", T.smart.whoO, "couple")}${seg("vibe", T.smart.vibeO, "relax")}${seg("time", T.smart.timeO, "afternoon")}
</div><div><div class="sug" data-sug aria-live="polite"></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn btn-w" data-sug-save>${ic("heart")} ${T.smart.save}</button><a class="btn" style="background:rgba(255,255,255,.12);color:#fff" href="${root}itineraries/">${ic("route")} ${T.smart.cta}</a></div></div></div></section>

<section class="sec">${sech(T.strips.beaches[0], T.strips.beaches[1], [T.more, root + "beaches/"], "s-beach")}<div class="strip" id="s-beach">${beaches.map(p => card(root, p, T, { short: false })).join("")}</div></section>

<section class="sec">${sech(T.map.h, T.map.p, [T.map.open, root + "map/"])}<div class="mapbox"><div class="map-chips"><button class="chip on" data-t="all">${T.map.all}</button><button class="chip" data-t="beach">${ic("umbrella")}${T.cats.beaches}</button><button class="chip" data-t="restaurant">${ic("utensils")}${T.cats.restaurants}</button><button class="chip" data-t="hotel">${ic("bed")}${T.cats.hotels}</button><button class="chip" data-t="things">${ic("compass")}${T.cats.todo}</button><button class="chip" data-t="nightlife">${ic("martini")}${T.cats.nightlife}</button></div><div class="map" id="homeMap" role="region" aria-label="${T.map.h}"></div><div class="map-card" hidden></div></div></section>

<section class="sec">${sech(T.strips.eat[0], T.strips.eat[1], [T.more, root + "restaurants/"], "s-eat")}<div class="strip" id="s-eat">${eat.map(p => card(root, p, T, { short: false })).join("")}</div></section>

<section class="sec">${sech(T.strips.boats[0], T.strips.boats[1], [T.more, root + "things-to-do/?cat=boat"], "s-boat")}<div class="strip" id="s-boat">${boats.map(p => card(root, p, T, { short: false })).join("")}</div></section>

<section class="sec">${sech(T.strips.events[0], T.strips.events[1], [T.more, root + "events/"])}<div class="strip">${evs.map(e => `<a class="card" href="${root}events/#${e.id}" style="width:clamp(250px,26vw,300px)"><div class="card-im" style="aspect-ratio:16/10"><img src="${im(root, e.img, 1)}" alt="" loading="lazy"><div class="badge"><span class="pill" style="height:auto;padding:6px 10px;flex-direction:column;gap:0;border-radius:14px"><b style="font:800 20px/1 var(--hd)">${new Date(e.d + "T12:00:00").getDate()}</b><small style="font-size:10.5px;text-transform:uppercase">${mo(e.d)}</small></span></div></div><div class="card-b"><div class="meta"><span style="color:var(--coral-d);font-weight:700">${esc(e.cat)}</span><span>${ic("pin")}${esc(e.area)}</span></div><h3 style="font-size:16.5px">${esc(e.t)}</h3></div></a>`).join("")}</div></section>

<section class="sec">${sech(T.strips.stay[0], T.strips.stay[1], [T.more, root + "hotels/"], "s-stay")}<div class="strip" id="s-stay">${stay.map(p => card(root, p, T, { short: false })).join("")}</div></section>

<section class="sec">${sech(T.strips.plans[0], T.strips.plans[1], [T.more, root + "itineraries/"])}<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(280px,1fr))">${[["1-day", "zia"], ["3-days", "agios_stefanos"], ["7-days", "nisyros"]].map((x, i) => `<a class="card" href="${root}itineraries/#${x[0]}"><div class="card-im" style="aspect-ratio:16/10"><img src="${im(root, x[1], 1)}" alt="" loading="lazy"><div class="badge"><span class="pill pill-o">${ic("route")}${T.days[i]}</span></div></div><div class="card-b"><h3>${T.plans[i][0]}</h3><p style="margin:0;color:var(--muted);font-size:14.5px">${T.plans[i][1]}</p></div></a>`).join("")}</div></section>

<section class="sec">${sech(T.strips.read[0], T.strips.read[1], [T.more, root + "blog/"])}<div class="ed"><a class="ed-big" href="${root}blog/${POSTS[0].id}/"><img src="${im(root, POSTS[0].img)}" alt="" loading="lazy"><div><span class="pill pill-f">${POSTS[0].cat}</span><h3>${esc(POSTS[0].t)}</h3><small>${POSTS[0].min} min · English</small></div></a><div class="ed-list">${POSTS.slice(1, 5).map(b => `<a class="ed-i" href="${root}blog/${b.id}/"><img src="${im(root, b.img, 1)}" alt="" loading="lazy"><div><small>${b.cat} · ${b.min} min</small><h3>${esc(b.t)}</h3></div></a>`).join("")}</div></div></section>

<section class="sec" id="business"><div class="biz"><div class="two" style="align-items:end"><div><span class="eyebrow">${T.biz.eye}</span><h2>${T.biz.h}</h2></div><div><p style="color:var(--ink2);margin:0 0 14px">${T.biz.p}</p><div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-t" href="${root}list-your-business/">${ic("store")} ${T.biz.cta}</a><a class="btn btn-g" href="${root}business-panel/">${ic("chart")} ${T.biz.panel}</a></div></div></div>
<div class="feat">${T.biz.f.map((f, i) => `<div><span class="ic ${["t-teal", "t-coral", "t-sun", "t-sea"][i]}">${ic(["chat", "bot", "sparkles", "qr"][i])}</span><b>${f[0]}</b><small>${f[1]}</small></div>`).join("")}</div>
<h3 style="margin-top:30px">${T.biz.pk}</h3><div class="pk">${tiers.map((t, i) => `<div class="pk-i${i === 1 ? " hl" : ""}">${i === 1 ? '<span class="pill pill-o pk-tag">Most popular</span>' : ""}<b style="font:700 18px var(--hd)">${t[0]}</b><div class="pr">€${t[1]}<small>${t[1] ? T.biz.yr : ""}</small></div><ul>${t[2].map(x => `<li>${ic("check")}${x}</li>`).join("")}${t[3].map(x => `<li class="no">${ic("x")}${x}</li>`).join("")}</ul><a class="btn ${i === 1 ? "btn-t" : "btn-g"}" href="${root}list-your-business/?plan=${t[0].toLowerCase()}">${T.biz.cta}</a></div>`).join("")}</div></div></section>

<section class="sec"><div class="nl"><div><h2>${T.nl.h}</h2><p>${T.nl.p}</p><div class="nl-perks">${T.nl.perks.map(x => `<span>${ic("check").replace("<svg", '<svg style="width:16px;height:16px;vertical-align:-3px"')} ${x}</span>`).join("")}</div></div><div><form data-nl><input type="email" placeholder="${T.nl.ph}" aria-label="${T.nl.ph}" required><button class="btn btn-p">${T.nl.b}</button></form><div class="nl-ok">${T.nl.ok}</div></div></div></section>
</div>`,
    script: `(function(){var S=window.VKSMART,T=window.VKT,st={who:"couple",vibe:"relax",time:"afternoon"},box=document.querySelector("[data-sug]"),cur=[];
var h=+new Date().toLocaleString("en-GB",{timeZone:"Europe/Athens",hour:"2-digit",hour12:false});st.time=h<12?"morning":h<17?"afternoon":"evening";
document.querySelectorAll("[data-seg]").forEach(function(g){var k=g.getAttribute("data-seg");g.querySelectorAll("button").forEach(function(b){b.setAttribute("aria-pressed",b.getAttribute("data-v")===st[k]);b.addEventListener("click",function(){st[k]=b.getAttribute("data-v");g.querySelectorAll("button").forEach(function(x){x.setAttribute("aria-pressed",x===b)});run()})})});
function reason(p){var w=VK.wx,r=T.smart.r;if(p.type==="beach"&&w&&w.wind>=20&&VK.northerly(w)&&p.wind==="Sheltered")return r.shelter;if(p.type==="beach"&&w&&w.wind<15)return r.calm;if(st.time==="evening"&&/zia|sunset|theologos|kefalos|cruise/.test(p.id))return r.sunset;if(st.time==="morning"&&/attraction|activity/.test(p.type))return r.early;if(st.who==="family"&&p.kids)return r.kids;if(/museum|casa|agora/.test(p.id))return r.cool;if(st.time==="evening")return r.golden;return r.local}
function run(){var ids=S[st.vibe][st.time].slice(),w=VK.wx;var L=ids.map(function(i){return VK.byId[i]}).filter(Boolean);
if(st.who==="family")L=L.filter(function(p){return !/nightlife/.test(p.type)&&p.id!=="dikaios-sunrise-hike"});
if(w&&w.wind>=20&&VK.northerly(w))L.sort(function(a,b){return (b.wind==="Sheltered")-(a.wind==="Sheltered")});
cur=L.slice(0,3);var tm={morning:"09:30",afternoon:"14:30",evening:"19:00"}[st.time];
var used={};box.innerHTML=cur.map(function(p,i){var rs=reason(p);if(used[rs])rs=[T.smart.r.golden,T.smart.r.local,T.smart.r.calm].filter(function(x){return !used[x]})[0]||rs;used[rs]=1;var t=tm.split(":");var hh=(+t[0]+i*2)%24;return '<a class="sug-i" href="'+VK.url(p)+'"><img src="'+VK.img(p.img[0],1)+'" alt=""><div><span class="sug-time">'+(hh<10?"0":"")+hh+":"+t[1]+' · '+(T.types[p.type]||"")+' · '+p.area+'</span><b>'+VK.esc(p.name)+'</b><span class="why">'+VK.svg("sparkles")+' '+rs+'</span></div></a>'}).join("")}
run();document.addEventListener("vk:wx",run);
document.querySelector("[data-sug-save]").addEventListener("click",function(){var f=VK.favs();cur.forEach(function(p){if(!f.some(function(x){return x.id===p.id}))f.push({id:p.id,day:1})});VK.setFavs(f);VK.toast(VK.svg("heart")+" "+cur.length+" ✓ · <a href='"+document.body.getAttribute("data-root")+"trip-planner/'>Trip planner</a>",3200)});
})();`
  });
}

/* ---------------- LIST PAGES ---------------- */
function listPage(o) {
  const items = P.filter(o.filter);
  const groups = o.groups.map(g => {
    const vals = {}; items.forEach(p => g.get(p).forEach(v => vals[v] = (vals[v] || 0) + 1));
    return { name: g.name, label: g.label, vals: (g.order || Object.keys(vals).sort()).filter(v => vals[v]).map(v => [v, vals[v]]), get: g.get };
  });
  const dataFn = p => { const d = {}; groups.forEach(g => d[g.name] = g.get(p).join("|")); return d; };
  layout({
    rel: o.path + "/index.html", page: o.path, leaflet: true, title: o.title, desc: o.desc, ogimg: SITE + "/assets/img/" + o.img + ".jpg",
    ld: [bcLd([[o.h1, "/" + o.path + "/"]]), { "@context": "https://schema.org", "@type": "ItemList", name: o.h1, itemListElement: items.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: SITE + "/" + TYPES[p.type].path + "/" + p.id + "/", name: p.name })) }],
    body: (root) => `<div class="ph-im"><img src="${im(root, o.img)}" alt="" fetchpriority="high"></div>
<div class="wrap"><div class="ph">${bc(root, [[o.h1]])}<h1>${o.h1}</h1><p class="lead">${o.lead}</p></div>
${o.tabs ? `<div class="tabs" style="margin-top:14px">${o.tabs.map((t, i) => `<a href="#" class="chip${i ? "" : " on"}" data-tab="${t[0]}">${t[2] ? ic(t[2]) : ""}${t[1]}</a>`).join("")}</div>` : ""}
<div class="lst"><div class="flt-bg"></div><aside class="flt" aria-label="Filters"><h3>Filters <button data-reset>Clear all</button></h3>
${o.openNow ? `<div class="fg"><label class="tgl">Open now<input type="checkbox" data-opennow></label></div>` : ""}
${o.price ? `<div class="fg"><b>Price</b><div class="pbtns">${[1, 2, 3, 4].map(n => `<button type="button" value="${n}" aria-pressed="false">${"€".repeat(n)}</button>`).join("")}</div></div>` : ""}
${groups.map(g => `<div class="fg"><b>${g.label}</b>${g.vals.map(v => `<label class="ck"><input type="checkbox" name="${g.name}" value="${esc(v[0])}">${esc(v[0])}<small>${v[1]}</small></label>`).join("")}</div>`).join("")}
<button class="btn btn-p flt-open" style="width:100%;margin-top:14px" data-ftoggle>Show results</button></aside>
<div><div class="lst-bar"><span class="cntr"><b data-count>${items.length}</b> places</span><label class="qsrch">${ic("search")}<input data-q placeholder="Search ${o.h1.toLowerCase()}" aria-label="Search in list"></label>
<select data-sort aria-label="Sort"><option value="rec">Recommended</option>${o.price ? '<option value="price">Price: low to high</option><option value="price-d">Price: high to low</option>' : ""}<option value="dist">Distance from Kos Town</option><option value="name">Name A–Z</option></select>
<div class="vsw" role="group" aria-label="View"><button data-v="list" aria-pressed="true">${ic("grid")}<span>Cards</span></button><button data-v="map" aria-pressed="false">${ic("map")}<span>Map</span></button></div>
<button class="btn btn-w btn-s flt-open" data-ftoggle>${ic("sliders")}Filters <span data-fcount></span></button></div>
${o.note ? `<div class="note" style="margin-bottom:14px">${ic("info")}<span>${o.note}</span></div>` : ""}
<div class="grid lst-grid">${items.map(p => card(root, p, LANGS.en, { data: dataFn })).join("")}</div><div class="lst-map"></div>
<div class="empty"><b style="font:700 20px var(--hd);display:block;color:var(--ink)">Nothing matches these filters</b><p>Try removing a filter, or ask the AI assistant.</p><button class="btn btn-t" data-ai="${esc(o.aiQ || "")}">${ic("sparkles")} Ask Kos AI</button></div></div></div>
${o.after ? o.after(root) : ""}</div>`
  });
}
const sub = p => [TYPES[p.type].label];
const pkgNote = `Sample listings for the design preview. Order shows the listing package (Premium, Featured, Free); every business can be filtered fairly and shown on the map.`;

/* ---------------- DETAIL PAGES ---------------- */
const NAMES = [["Anna", "Germany"], ["Tom", "United Kingdom"], ["Sofie", "Netherlands"], ["Marco", "Italy"], ["Elif", "Türkiye"], ["Lars", "Sweden"], ["Claire", "France"], ["Jakub", "Poland"]];
const RV = {
  restaurant: ["Lovely spot, friendly staff and generous portions. The local cheese was a highlight.", "We booked on WhatsApp in the morning and had a great table that evening.", "Simple, fresh and good value. Would come back."],
  hotel: ["Spotless room and very helpful reception. Breakfast had lots of local products.", "Great location for exploring the island; quiet at night.", "Pool area was lovely and the staff gave us great beach tips."],
  activity: ["Well organised and safe, the guide was excellent.", "Perfect for beginners, we had a great time.", "Good value and very friendly team."],
  boat: ["Beautiful swim stops and a relaxed crew.", "Lunch on board was simple but tasty. Loved Pserimos.", "Booked the day before on WhatsApp, easy."],
  beachbar: ["Great music at sunset, good cocktails.", "Comfortable beds, friendly service.", "A bit busy in August but worth it."],
  shopping: ["Lovely honey and herbs, nice gifts to bring home.", "Friendly owner, let us taste everything.", "Good prices."],
  rental: ["Car delivered to the airport on time, no hidden extras.", "Clean scooter, helmets included.", "Smooth process, would rent again."],
  nightlife: ["Great atmosphere.", "Fun night out.", "Good drinks."]
};
function detail(p) {
  const t = TYPES[p.type], biz = BIZ.test(p.type) && p.sample;
  const imgs = p.img.concat(P.filter(q => q.area === p.area && q !== p).map(q => q.img[0]), byId[p.near[0]].img, ["kos_harbour", "kefalos", "zia"]).filter((v, i, a) => a.indexOf(v) === i).slice(0, 5);
  const listUrl = "/" + t.path + "/" + (/attraction|activity|boat|beachbar/.test(p.type) ? "?cat=" + p.type : "");
  const near = p.near.map(i => byId[i]);
  let book = "", info = "", extra = "";
  if (p.type === "restaurant") {
    book = `<button class="btn btn-wa" style="width:100%" data-wa="${p.id}">${ic("chat")} Book a table on WhatsApp</button><div style="display:flex;gap:8px;margin-top:8px"><button class="btn btn-g" style="flex:1" data-demo="Prototype: calls the business. Taps are counted in its dashboard.">${ic("phone")} Call</button><a class="btn btn-g" style="flex:1" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${p.ll.join(",")}">${ic("nav")} Directions</a></div>`;
    info = `<div><span>${ic("clock")}</span><div><b data-oc="${p.hours}">Daily</b><small>Daily ${p.hours.replace("-", "–")} · season May–Oct (sample)</small></div></div><div>${ic("euro")}<div><b>${"€".repeat(p.price)} · ${p.cuisine.join(", ")}</b><small>Average ${["€12–18", "€18–30", "€30–50", "€50+"][p.price - 1]} per person (sample)</small></div></div>`;
    extra = `<h2>Menu highlights</h2><table class="menu-t">${p.menu.map(m => `<tr><td><b>${esc(m[0])}</b><small>${esc(m[1])}</small></td><td>€${m[2]}</td></tr>`).join("")}</table><p class="legal" style="margin-top:8px">Sample menu and prices.</p>`;
  } else if (p.type === "hotel") {
    book = `<div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:10px"><span><b style="font:800 30px var(--hd)">€${p.from}</b> / night</span><small style="color:var(--muted)">sample price</small></div><button class="btn btn-wa" style="width:100%" data-wa="${p.id}">${ic("chat")} Check availability on WhatsApp</button><p class="legal" style="margin:10px 0 0;text-align:center">Book direct with the hotel: no booking-site commission.</p>`;
    info = `<div>${ic("bed")}<div><b>${"★".repeat(p.stars)} ${esc(p.stay)}</b><small>${esc(p.tags.join(" · "))}</small></div></div><div>${ic("clock")}<div><b>Check-in 14:00 · Check-out 11:00</b><small>Sample policy</small></div></div>`;
    extra = `<h2>Facilities</h2><div class="fac">${p.tags.concat(["Free Wi-Fi", "Air conditioning", "Daily housekeeping"]).map(x => `<div>${ic("check")}${esc(x)}</div>`).join("")}</div>`;
  } else if (/activity|boat|rental/.test(p.type)) {
    book = `<div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:10px"><span>from <b style="font:800 30px var(--hd)">€${p.from}</b> ${p.type === "rental" ? "/ day" : "/ person"}</span><small style="color:var(--muted)">sample</small></div><button class="btn btn-wa" style="width:100%" data-wa="${p.id}">${ic("chat")} Book on WhatsApp</button><p class="legal" style="margin:10px 0 0;text-align:center">Free cancellation up to 24 h before (sample policy).</p>`;
    info = `<div>${ic("clock")}<div><b>${esc(p.dur || "Daily")}</b><small>${esc(p.act)}</small></div></div><div>${ic("users")}<div><b>${esc(p.tags.join(" · "))}</b><small>Operator details are sample content</small></div></div>`;
  } else {
    book = `<button class="btn btn-t" style="width:100%" data-fav="${p.id}">${ic("heart")} Add to my trip</button><a class="btn btn-g" style="width:100%;margin-top:8px" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${p.ll.join(",")}">${ic("nav")} Directions</a>`;
    info = p.type === "beach" ? `<div>${ic("umbrella")}<div><b>${esc(p.sand)}</b><small>${p.organised ? "Sunbeds & facilities" : "Natural, few facilities"}</small></div></div><div>${ic("wind")}<div><b>${esc(p.wind)}</b><small>${p.wind === "Sheltered" ? "South coast: calm when the meltemi blows" : "Check the wind before you go"}</small></div></div><div>${ic("users")}<div><b>${p.kids ? "Good for families" : "Better for adults & good swimmers"}</b></div></div>`
      : `<div>${ic(t.ic)}<div><b>${esc(t.one)}</b><small>${esc((p.tags || []).join(" · "))}</small></div></div><div>${ic("clock")}<div><b>${p.type === "attraction" ? "Check opening hours locally" : "Busiest after midnight in summer"}</b><small>Seasonal hours vary</small></div></div>`;
    extra = p.facts ? `<h2>Good to know</h2><div class="fac">${p.facts.map(x => `<div>${ic("check")}${esc(x)}</div>`).join("")}</div>` : "";
    if (p.type === "beach") extra += `<div class="note" style="margin-top:14px" data-beachwx>${ic("wind")}<span>Loading today's wind for this beach…</span></div>`;
  }
  const seed = p.id.length, rvs = biz ? [0, 1, 2].map(i => { const n = NAMES[(seed + i * 3) % NAMES.length]; return { n: n[0], c: n[1], s: i === 2 ? 4 : 5, d: ["August", "July", "September"][i] + " 2026", t: (RV[p.type] || RV.restaurant)[i] }; }) : [];
  const ldType = { restaurant: "Restaurant", hotel: "Hotel", beach: "Beach", attraction: "TouristAttraction", activity: "TouristTrip", boat: "BoatTrip", nightlife: "BarOrPub", beachbar: "BarOrPub", shopping: "Store", rental: "AutoRental" }[p.type];
  const ld = { "@context": "https://schema.org", "@type": ldType, name: p.name, description: p.short, image: SITE + "/assets/img/" + p.img[0] + ".jpg", url: SITE + "/" + t.path + "/" + p.id + "/", geo: { "@type": "GeoCoordinates", latitude: p.ll[0], longitude: p.ll[1] }, address: { "@type": "PostalAddress", addressLocality: p.area, addressRegion: "Kos", addressCountry: "GR" } };
  if (p.type === "restaurant") { ld.servesCuisine = p.cuisine; ld.priceRange = "€".repeat(p.price); ld.openingHours = "Mo-Su " + p.hours; }
  layout({
    rel: t.path + "/" + p.id + "/index.html", page: "detail", leaflet: true, bodyCls: /restaurant|hotel|activity|boat|rental/.test(p.type) ? "has-book" : "",
    title: `${p.name}, ${p.area} · ${t.one} in Kos | visitkos`, desc: p.short + " " + (p.desc || "").slice(0, 110), ogimg: SITE + "/assets/img/" + p.img[0] + ".jpg",
    ld: [ld, bcLd([[t.label, "/" + t.path + "/"], [p.name, "/" + t.path + "/" + p.id + "/"]])],
    body: (root) => `<div class="wrap">
<div class="ph" style="padding-bottom:0">${bc(root, [[TYPES[p.type].label, root + listUrl.slice(1)], [p.name]])}
<div style="display:flex;justify-content:space-between;gap:14px;align-items:flex-end;flex-wrap:wrap"><div><div class="meta" style="margin-bottom:8px"><span class="tag" style="background:${t.col};color:#fff">${esc(t.one)}</span>${p.tier === "premium" ? '<span class="pill pill-p">Premium</span>' : p.tier === "featured" ? '<span class="pill pill-f">Featured</span>' : ""}${p.sample ? '<span class="tag">Sample listing</span>' : ""}<span>${ic("pin")}${esc(p.area)}, Kos</span>${p.dist > .8 ? `<span>${p.dist.toFixed(0)} km from Kos Town</span>` : ""}</div><h1 style="font-size:clamp(32px,4.6vw,54px)">${esc(p.name)}</h1></div>
<div style="display:flex;gap:8px"><button class="btn btn-w btn-s" data-share>${ic("share")} Share</button><button class="btn btn-w btn-s fav" style="position:static;width:auto;border-radius:999px;padding:0 15px" data-fav="${p.id}">${ic("heart")} Save</button></div></div></div>
<div class="gal">${imgs.slice(0, 5).map((k, i) => `<button data-lb="${im(root, k)}" data-cap="${esc((IMGMETA[k] && IMGMETA[k].credit) || "")}" aria-label="Open photo ${i + 1}"><img src="${im(root, k, i > 0)}" alt="${esc(p.name)} photo ${i + 1}"${i ? ' loading="lazy"' : ' fetchpriority="high"'}></button>`).join("")}${imgs.slice(5).map(k => `<button hidden data-lb="${im(root, k)}" data-cap="${esc((IMGMETA[k] && IMGMETA[k].credit) || "")}"></button>`).join("")}<span class="btn btn-w btn-s all" role="button">${ic("image")} All ${imgs.length} photos</span></div>
<div class="dt"><div class="dt-main">
<p style="font:500 21px/1.45 var(--hd);color:var(--ink);margin:0 0 14px">${esc(p.short)}</p><p>${esc(p.desc)}</p>
<div class="chips" style="margin-top:4px">${(p.tags || []).filter(x => x !== "Real place").map(x => `<span class="tag" style="font-size:13px;padding:6px 10px">${esc(x)}</span>`).join("")}</div>
${extra}
<h2>Ask about ${esc(p.name)}</h2><div class="chips">${(p.type === "beach" ? ["Is it windy there today?", "Is it good for kids?", "Where to eat nearby?"] : p.type === "restaurant" ? ["Do they have vegetarian dishes?", "Best time to go for sunset?", "How do I get there?"] : ["What should I bring?", "How do I get there?", "What else is nearby?"]).map(q => `<button class="chip" data-ai="${esc(q)}">${ic("sparkles")}${esc(q)}</button>`).join("")}</div>
${biz ? `<h2>Reviews</h2><div class="rv-sum"><span class="big">4.7</span><div><div class="stars">★★★★★</div><small style="color:var(--muted)">Sample rating · real reviews are collected after launch</small></div><button class="btn btn-g btn-s" style="margin-left:auto" data-demo="Prototype: guests write a review after a verified WhatsApp booking.">${ic("edit")} Write a review</button></div><div class="rv">${rvs.map((r, i) => `<div class="rv-i"><div class="rv-h"><span class="av" style="background:${["#0FB0A4", "#FF6A55", "#1C6FD1"][i]}">${r.n[0]}</span><div><b>${r.n} · ${r.c}</b><small>${r.d} · sample review</small></div><span class="stars" style="margin-left:auto">${"★".repeat(r.s)}${"☆".repeat(5 - r.s)}</span></div><p>${esc(r.t)}</p></div>`).join("")}</div>` : ""}
${biz ? `<div class="note" style="margin-top:22px">${ic("store")}<span>Is this your business? <a href="${root}list-your-business/" style="font-weight:700;text-decoration:underline">Claim this listing</a> to update photos, hours and receive WhatsApp bookings.</span></div>` : ""}
</div>
<aside class="dt-side"><div class="box">${book}</div><div class="box"><h3>Info</h3><div class="info"><div>${ic("pin")}<div><b>${esc(p.area)}, 853 00 Kos</b><small>${p.ll[0].toFixed(4)}, ${p.ll[1].toFixed(4)}</small></div></div>${info}</div></div>
<div class="box" style="padding:10px"><div class="mini-map" data-minimap="${p.id}" role="region" aria-label="Map of ${esc(p.name)}"></div></div></aside></div>
<section class="sec">${sech("Nearby", "Within a short drive or walk of " + esc(p.name) + ".", null, "s-near")}<div class="strip" id="s-near">${near.map(q => card(root, q, LANGS.en, {})).join("")}</div></section></div>
${/restaurant|hotel|activity|boat|rental/.test(p.type) ? `<div class="sticky-book"><div style="flex:1;min-width:0"><b>${esc(p.name)}</b><small>${p.type === "hotel" ? "from €" + p.from + " / night" : p.from ? "from €" + p.from : p.hours ? "Daily " + p.hours.replace("-", "–") : ""}</small></div><button class="btn btn-wa" data-wa="${p.id}">${ic("chat")} Book</button></div>` : ""}`,
    script: `(function(){var e=document.querySelector("[data-beachwx]");if(!e)return;VK.loadWx(function(w){var p=VK.byId[${JSON.stringify(p.id)}],n=VK.northerly(w),s=p.wind==="Sheltered";var t=w.wind<15?"Light wind today ("+w.wind+" km/h): calm water. Sea "+(w.sea!=null?w.sea+"°C":"")+".":(n&&s)?"Northerly wind today ("+w.wind+" km/h): this south-coast beach is sheltered. Good choice.":(n&&!s)?"Northerly wind today ("+w.wind+" km/h): expect waves here. The south coast is calmer.":"Wind "+w.wind+" km/h from the "+w.dirName+" today.";e.querySelector("span").textContent=t+(w.live?" (live)":" (monthly average)")})})();`
  });
}

module.exports = { layout, card, sech, bc, bcLd, ic, esc, im, url, TYPES, P, byId, AREAS, EVENTS, ITIN, POSTS, LANGS, IMGMETA, SITE, euro, fmtD, pages, write };

if (require.main === module) {
  Object.keys(LANGS).forEach(home);
  listPage({ path: "restaurants", filter: p => p.type === "restaurant", img: "food_meze", title: "Restaurants in Kos: tavernas, seafood & meze | visitkos", desc: "Where to eat in Kos: tavernas, seafood by the harbour, sunset dinners in Zia. Filter by cuisine, area, price and open now; book on WhatsApp.", h1: "Restaurants in Kos", lead: "Tavernas, fish by the harbour, mountain-village grills and brunch on the beach. Filter by what you feel like and book your table on WhatsApp.", openNow: true, price: true, aiQ: "Where should we eat tonight?", note: pkgNote,
    groups: [{ name: "cuisine", label: "Cuisine", get: p => p.cuisine }, { name: "area", label: "Area", get: p => [p.area] }, { name: "feat", label: "Good for", get: p => p.tags.filter(x => /view|Kids|Vegan|Vegetarian|Takeaway|late|Breakfast|Cocktails/i.test(x)) }] });
  listPage({ path: "hotels", filter: p => p.type === "hotel", img: "hotel_pool", title: "Where to stay in Kos: hotels, villas & apartments | visitkos", desc: "Hotels, resorts, villas and apartments across Kos, from Kos Town to Kefalos. Filter by type, area and price; ask availability on WhatsApp.", h1: "Where to stay in Kos", lead: "Pick your base first: Kos Town for sights and nightlife, Tigaki and Marmari for families and kitesurf, Kefalos for quiet bays.", price: true, aiQ: "Where should we stay with kids?", note: pkgNote,
    groups: [{ name: "stay", label: "Type", get: p => [p.stay] }, { name: "area", label: "Area", get: p => [p.area] }, { name: "feat", label: "Features", get: p => p.tags }] });
  listPage({ path: "beaches", filter: p => p.type === "beach", img: "paradise", title: "Best beaches in Kos: sand, coves & hot springs | visitkos", desc: "All the best beaches of Kos with wind exposure, sand type and family info: Paradise, Tigaki, Marmari, Agios Stefanos, Therma and more.", h1: "Beaches of Kos", lead: "Kos has two coasts with different moods. When the summer meltemi blows from the north, the south coast stays calm. Filter by wind, sand and facilities.", aiQ: "Which beach is calm today?",
    groups: [{ name: "wind", label: "Wind", get: p => [p.wind] }, { name: "sand", label: "Beach type", get: p => [p.sand] }, { name: "fam", label: "Facilities", get: p => [p.kids ? "Good for kids" : "", p.organised ? "Sunbeds & bars" : "Natural / wild"].filter(Boolean) }, { name: "area", label: "Area", get: p => [p.area] }] });
  listPage({ path: "things-to-do", filter: p => /attraction|activity|boat/.test(p.type), img: "asklepieion", title: "Things to do in Kos: sights, boat trips & activities | visitkos", desc: "Ancient sites and castles, boat trips to Kalymnos, Nisyros and Bodrum, kitesurfing, diving and hiking in Kos.", h1: "Things to do in Kos", lead: "An ancient healing sanctuary, two Knights' castles, a volcano one boat ride away and one of the Aegean's best kitesurf spots.", aiQ: "What can we do on a windy day?",
    tabs: [["all", "All", "compass"], ["attraction", "Attractions", "landmark"], ["boat", "Boat tours", "sailboat"], ["activity", "Activities", "waves"]],
    groups: [{ name: "sub", label: "Category", get: p => [p.type], order: ["attraction", "boat", "activity"] }, { name: "area", label: "Area", get: p => [p.area] }, { name: "tg", label: "Good for", get: p => (p.tags || []).filter(x => /Free|Family|Beginner|Views|Indoor|Museum|Small group/.test(x)) }] });
  listPage({ path: "nightlife", filter: p => /nightlife|beachbar/.test(p.type), img: "cocktail", title: "Kos nightlife: bars, clubs & beach bars | visitkos", desc: "Bar Street in Kos Town, the Kardamena strip, sunset beach bars and beach clubs.", h1: "Nightlife & beach bars", lead: "Sunset drinks on the sand, cocktails above the harbour, and Kardamena when you want to dance till late.", price: true, aiQ: "Where to go out tonight?",
    tabs: [["all", "All", "martini"], ["nightlife", "Bars & clubs", "music"], ["beachbar", "Beach bars & clubs", "palm"]],
    groups: [{ name: "sub", label: "Category", get: p => [p.type], order: ["nightlife", "beachbar"] }, { name: "area", label: "Area", get: p => [p.area] }] });
  listPage({ path: "shopping", filter: p => p.type === "shopping", img: "market", title: "Shopping in Kos: markets & local products | visitkos", desc: "Kos Town market hall, old town shopping lanes and local products like thyme honey and krasotyri cheese.", h1: "Shopping in Kos", lead: "Thyme honey from Mount Dikaios, wine-cured krasotyri cheese, leather sandals and the covered market on Eleftherias Square.",
    groups: [{ name: "area", label: "Area", get: p => [p.area] }, { name: "act", label: "Type", get: p => [p.act] }] });
  listPage({ path: "car-rental", filter: p => p.type === "rental", img: "car", title: "Car, scooter & e-bike rental in Kos | visitkos", desc: "Rent a car, scooter or e-bike in Kos with airport delivery. Driving tips and licence rules.", h1: "Car, scooter & bike rental", lead: "Kos is 45 km long: a car gives you the whole island, a scooter or e-bike is perfect for Kos Town and the flat seafront paths.", price: true, note: pkgNote,
    groups: [{ name: "act", label: "Vehicle", get: p => [p.act] }, { name: "feat", label: "Extras", get: p => p.tags }],
    after: root => `<section class="sec"><div class="two"><div class="box"><h3>Before you rent</h3><ul style="margin:0;padding-left:20px;color:var(--ink2);line-height:1.7"><li>EU licences are valid; some non-EU licences need an International Driving Permit. Ask your rental company before you book.</li><li>Helmets are compulsory on scooters and quads.</li><li>Your licence must cover the vehicle category (e.g. 125cc scooters).</li><li>Driving is on the right; watch for goats on mountain roads to Zia and Pyli.</li></ul></div><div class="box"><h3>Getting around without a car</h3><p style="color:var(--ink2)">Island buses link Kos Town with Tigaki, Marmari, Mastichari, Kardamena, Kefalos and the airport. Kos Town has long flat cycle lanes.</p><a class="btn btn-g btn-s" href="${root}practical-info/#around">Transport guide ${ic("right")}</a></div></div></section>` });
  P.forEach(detail);
  require("./pages2.js");
  // data for client
  const D = { types: TYPES, places: P.map(p => ({ id: p.id, type: p.type, name: p.name, area: p.area, ll: p.ll, img: p.img, short: p.short, tags: p.tags, cuisine: p.cuisine, price: p.price, from: p.from, hours: p.hours, wind: p.wind, kids: p.kids, tier: p.tier, act: p.act, stay: p.stay, near: p.near })), events: EVENTS.map(e => Object.assign({}, e, { when: fmtD(e.d, { weekday: "short", day: "numeric", month: "short", year: "numeric" }) + (e.e ? " – " + fmtD(e.e) : "") })), posts: POSTS };
  fs.writeFileSync(path.join(OUT, "assets/data.js"), "window.VKI=" + JSON.stringify(ICONS) + ";\nwindow.VKD=" + JSON.stringify(D) + ";\n");
  fs.writeFileSync(path.join(__dirname, "pages.txt"), pages.join("\n"));
  console.log("pages:", pages.length);
}
