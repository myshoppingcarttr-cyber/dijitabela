/* visitkos · Design 3 — shared client logic (no frameworks). Data: window.VKD (assets/data.js) */
(function () {
  "use strict";
  var D = window.VKD || { places: [], events: [], posts: [], types: {} };
  var IC = window.VKI || {};
  var ROOT = document.body.getAttribute("data-root") || "./";
  var LANG = document.documentElement.lang || "en";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  function svg(n, cls) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"' + (cls ? ' class="' + cls + '"' : "") + ' aria-hidden="true">' + (IC[n] || "") + "</svg>"; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var byId = {}; D.places.forEach(function (p) { byId[p.id] = p; });
  window.VK = { byId: byId, svg: svg, esc: esc };
  function url(p) { return ROOT + D.types[p.type].path + "/" + p.id + "/"; }
  function img(k, w) { return ROOT + "assets/img/" + k + (w ? "-s" : "") + ".jpg"; }
  window.VK.url = url; window.VK.img = img;

  /* ---------- toast ---------- */
  var toastEl;
  function toast(html, ms) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "toast"; toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl); }
    toastEl.innerHTML = html; toastEl.classList.add("op");
    clearTimeout(toastEl._t); toastEl._t = setTimeout(function () { toastEl.classList.remove("op"); }, ms || 2600);
  }
  window.VK.toast = toast;

  /* ---------- header ---------- */
  var hdr = $(".hdr");
  if (hdr) { var onS = function () { hdr.classList.toggle("sc", scrollY > 8); }; addEventListener("scroll", onS, { passive: true }); onS(); }
  $$(".mnav>li").forEach(function (li) {
    var b = $(".mnav-b", li), t;
    function open() { clearTimeout(t); $$(".mnav>li.op").forEach(function (o) { if (o !== li) o.classList.remove("op"); }); li.classList.add("op"); b.setAttribute("aria-expanded", "true"); }
    function close() { t = setTimeout(function () { li.classList.remove("op"); b.setAttribute("aria-expanded", "false"); }, 160); }
    li.addEventListener("mouseenter", open); li.addEventListener("mouseleave", close);
    b.addEventListener("click", function (e) { e.preventDefault(); li.classList.contains("op") ? (li.classList.remove("op"), b.setAttribute("aria-expanded", "false")) : open(); });
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { $$(".mnav>li.op,.lang.op").forEach(function (o) { o.classList.remove("op"); }); closeAll(); } });
  var lang = $(".lang");
  if (lang) {
    $(".lang-b", lang).addEventListener("click", function (e) { e.stopPropagation(); lang.classList.toggle("op"); });
    document.addEventListener("click", function (e) { if (!lang.contains(e.target)) lang.classList.remove("op"); });
  }
  var drw = $(".drw");
  $$("[data-open=drawer]").forEach(function (b) { b.addEventListener("click", function () { drw.classList.add("op"); document.body.style.overflow = "hidden"; }); });
  $$("[data-close=drawer]").forEach(function (b) { b.addEventListener("click", function () { drw.classList.remove("op"); document.body.style.overflow = ""; }); });

  /* ---------- favourites / trip ---------- */
  var FK = "vk3_favs";
  function favs() { try { return JSON.parse(localStorage.getItem(FK)) || []; } catch (e) { return []; } }
  function setFavs(a) { try { localStorage.setItem(FK, JSON.stringify(a)); } catch (e) {} syncFav(); document.dispatchEvent(new CustomEvent("vk:favs")); }
  function isFav(id) { return favs().some(function (f) { return f.id === id; }); }
  function toggleFav(id) {
    var a = favs(), i = a.findIndex(function (f) { return f.id === id; });
    var p = byId[id];
    if (i > -1) { a.splice(i, 1); setFavs(a); toast("Removed from your trip"); }
    else { a.push({ id: id, day: 1 }); setFavs(a); toast(svg("heart") + " Saved" + (p ? ": " + esc(p.name) : "") + ' · <a href="' + ROOT + 'trip-planner/">Open trip planner</a>', 3200); }
  }
  function syncFav() {
    var a = favs();
    $$("[data-fav]").forEach(function (b) { var on = isFav(b.getAttribute("data-fav")); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    $$(".fav-cnt").forEach(function (c) { c.textContent = a.length || ""; });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-fav]");
    if (b) { e.preventDefault(); e.stopPropagation(); toggleFav(b.getAttribute("data-fav")); }
  });
  syncFav();
  window.VK.favs = favs; window.VK.setFavs = setFavs; window.VK.toggleFav = toggleFav;

  /* ---------- modal helper ---------- */
  function modal(html, cls) {
    var m = document.createElement("div"); m.className = "mdl op " + (cls || "");
    m.innerHTML = '<div class="mdl-bg" data-x></div><div class="mdl-p" role="dialog" aria-modal="true"><button class="mdl-x" data-x aria-label="Close">' + svg("x") + "</button>" + html + "</div>";
    document.body.appendChild(m); document.body.style.overflow = "hidden";
    m.addEventListener("click", function (e) { if (e.target.closest("[data-x]")) close(); });
    function close() { m.remove(); if (!$(".mdl.op,.ai.op,.so.op")) document.body.style.overflow = ""; }
    m.close = close; var f = $("input,select,textarea,button:not(.mdl-x)", m); if (f && innerWidth > 700) f.focus();
    return m;
  }
  window.VK.modal = modal;
  function closeAll() { $$(".mdl.op").forEach(function (m) { m.remove(); }); closeAI(); closeSearch(); document.body.style.overflow = ""; }

  /* ---------- WhatsApp booking (demo: shows the message the business will receive) ---------- */
  function today(off) { var d = new Date(); d.setDate(d.getDate() + (off || 0)); return d.toISOString().slice(0, 10); }
  function waBook(id, kind) {
    var p = byId[id] || { name: "this business", type: "restaurant" };
    var isStay = p.type === "hotel", isTour = /activity|boat|rental/.test(p.type);
    var f = isStay
      ? '<div class="row2"><div class="fld"><label>Check-in</label><input type="date" name="d1" value="' + today(30) + '"></div><div class="fld"><label>Check-out</label><input type="date" name="d2" value="' + today(37) + '"></div></div><div class="fld"><label>Guests</label><select name="g"><option>2 adults</option><option>2 adults + 1 child</option><option>2 adults + 2 children</option><option>1 adult</option></select></div>'
      : '<div class="row2"><div class="fld"><label>Date</label><input type="date" name="d1" value="' + today(1) + '"></div><div class="fld"><label>' + (isTour ? "People" : "Time") + '</label>' + (isTour ? '<select name="g"><option>2</option><option>1</option><option>3</option><option>4</option><option>5+</option></select>' : '<select name="g"><option>20:00</option><option>19:00</option><option>19:30</option><option>20:30</option><option>21:00</option><option>13:00</option></select>') + "</div></div>" + (isTour ? "" : '<div class="fld"><label>Guests</label><select name="p"><option>2</option><option>1</option><option>3</option><option>4</option><option>6</option><option>8+</option></select></div>');
    var m = modal('<span class="eyebrow">' + (kind === "ticket" ? "Tickets" : "Instant WhatsApp booking") + '</span><h3 style="font-size:24px;margin-bottom:6px">' + esc(p.name) + '</h3><p style="color:var(--muted);margin:0 0 14px">No account, no booking fees. Your request goes straight to the business on WhatsApp and they reply in the chat.</p><form>' + f + '<div class="fld"><label>Your name</label><input name="n" placeholder="e.g. Anna" autocomplete="given-name"></div><div class="wa-prev"><small style="display:block;color:#357a4c;font-weight:700;margin-bottom:6px">Message preview</small><div class="bub"></div></div><button class="btn btn-wa" style="width:100%">' + svg("chat") + ' Send on WhatsApp</button><p class="legal" style="margin:10px 0 0;text-align:center">Prototype: in the live site this opens WhatsApp with the business\'s number. Every tap is counted in the business dashboard.</p></form>');
    var fm = $("form", m), bub = $(".bub", m);
    function upd() {
      var v = function (n) { var e = fm.elements[n]; return e ? e.value : ""; };
      var nm = v("n") || "…";
      bub.textContent = isStay ? "Hello " + p.name + ", I found you on visitkos.\nCheck-in: " + v("d1") + "\nCheck-out: " + v("d2") + "\nGuests: " + v("g") + "\nIs a room available? Thanks, " + nm
        : isTour ? "Hello " + p.name + ", I found you on visitkos.\nI'd like to book for " + v("g") + " people on " + v("d1") + ".\nWhat times are available? Thanks, " + nm
        : "Hello " + p.name + ", I found you on visitkos.\nTable for " + v("p") + " on " + v("d1") + " at " + v("g") + ", please.\nThanks, " + nm;
    }
    fm.addEventListener("input", upd); upd();
    fm.addEventListener("submit", function (e) { e.preventDefault(); m.close(); toast(svg("check") + " Demo: WhatsApp would open now with this message", 3400); });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-wa]"); if (b) { e.preventDefault(); waBook(b.getAttribute("data-wa"), b.getAttribute("data-kind")); }
    var t = e.target.closest("[data-ticket]");
    if (t) {
      e.preventDefault(); var ev = (D.events || []).find(function (x) { return x.id === t.getAttribute("data-ticket"); }); if (!ev) return;
      var m = modal('<span class="eyebrow">' + (ev.price ? "Tickets" : "Reminder") + '</span><h3 style="font-size:24px">' + esc(ev.t) + '</h3><p style="color:var(--muted)">' + esc(ev.area) + " · " + esc(ev.when) + "</p>" + (ev.price ? '<div class="fld"><label>Tickets</label><select><option>2 × €' + ev.price + '</option><option>1 × €' + ev.price + '</option><option>4 × €' + ev.price + '</option></select></div><button class="btn btn-c" style="width:100%" data-ok>' + svg("ticket") + ' Continue to secure checkout</button><p class="legal" style="text-align:center;margin-top:10px">Prototype: the live site hands over to the organiser\'s ticketing (or our partner checkout) and tracks the referral commission.</p>' : '<p>Free public event. Add it to your calendar and we\'ll send you the programme closer to the date.</p><button class="btn btn-t" style="width:100%" data-ok>' + svg("calendar") + " Add to my calendar</button>"));
      $("[data-ok]", m).addEventListener("click", function () { m.close(); toast(svg("check") + (ev.price ? " Demo: checkout would open now" : " Added (demo)")); });
    }
  });

  /* ---------- newsletter ---------- */
  $$("form[data-nl]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var i = $("input", f);
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value)) { i.focus(); toast("Please enter a valid email"); return; }
      f.style.display = "none"; var ok = f.parentNode.querySelector(".nl-ok"); if (ok) ok.style.display = "block";
    });
  });

  /* ---------- search overlay ---------- */
  var so;
  function searchIndex() {
    var a = D.places.map(function (p) { return { t: p.name, s: p.area + " · " + D.types[p.type].one, k: [p.name, p.area, D.types[p.type].label, (p.tags || []).join(" "), (p.cuisine || []).join(" "), p.short || "", p.act || "", p.stay || ""].join(" ").toLowerCase(), u: url(p), i: img(p.img[0], 330), tag: D.types[p.type].one }; });
    (D.events || []).forEach(function (e) { a.push({ t: e.t, s: e.area + " · " + e.when, k: (e.t + " " + e.area + " " + e.cat + " event festival").toLowerCase(), u: ROOT + "events/#" + e.id, i: img(e.img, 330), tag: "Event" }); });
    (D.posts || []).forEach(function (b) { a.push({ t: b.t, s: b.cat + " · " + b.min + " min read", k: (b.t + " " + b.cat + " " + b.ex + " guide blog").toLowerCase(), u: ROOT + "blog/" + b.id + "/", i: img(b.img, 330), tag: "Guide" }); });
    [["Ferries & transport", "ferry boat bus airport transport getting around ferries", "practical-info/#ferries"], ["Emergency numbers", "emergency police ambulance hospital pharmacy doctor 112", "practical-info/#emergency"], ["Car & scooter rental", "car scooter rental quad rent", "car-rental/"], ["Itineraries", "itinerary plan days route 1 day 3 days 7 days", "itineraries/"], ["Interactive map", "map explore", "map/"], ["Events calendar", "events calendar festival what's on", "events/"]].forEach(function (x) { a.push({ t: x[0], s: "visitkos guide", k: x[1], u: ROOT + x[2], i: "", tag: "Info" }); });
    return a;
  }
  var IDX;
  function openSearch(q) {
    if (!so) {
      so = document.createElement("div"); so.className = "so"; so.setAttribute("role", "dialog"); so.setAttribute("aria-label", "Search");
      so.innerHTML = '<div class="so-in"><div class="so-f">' + svg("search") + '<input type="search" placeholder="Search beaches, food, boat trips, events…" aria-label="Search visitkos"><button class="ibtn" data-sx aria-label="Close search">' + svg("x") + '</button></div><div class="so-ai" hidden><div class="orb"></div><div class="so-ai-t"></div></div><div class="so-r"></div></div>';
      document.body.appendChild(so);
      var inp = $("input", so);
      inp.addEventListener("input", function () { renderSearch(inp.value); });
      $("[data-sx]", so).addEventListener("click", closeSearch);
      so.addEventListener("click", function (e) { if (e.target === so) closeSearch(); });
    }
    IDX = IDX || searchIndex();
    so.classList.add("op"); document.body.style.overflow = "hidden";
    var inp2 = $("input", so); inp2.value = q || ""; renderSearch(inp2.value); setTimeout(function () { inp2.focus(); }, 30);
  }
  function closeSearch() { if (so) so.classList.remove("op"); if (!$(".mdl.op,.ai.op")) document.body.style.overflow = ""; }
  function renderSearch(q) {
    q = (q || "").trim().toLowerCase(); var r = $(".so-r", so), ai = $(".so-ai", so);
    var words = q.split(/\s+/).filter(Boolean);
    var res = !q ? IDX.filter(function (x) { return /Beach|Things|Restaurant/.test(x.tag); }).slice(0, 8)
      : IDX.map(function (x) { var sc = 0; words.forEach(function (w) { if (x.k.indexOf(w) > -1) sc += 2; if (x.t.toLowerCase().indexOf(w) > -1) sc += 3; }); return [sc, x]; }).filter(function (a) { return a[0] > 0; }).sort(function (a, b) { return b[0] - a[0]; }).map(function (a) { return a[1]; }).slice(0, 14);
    r.innerHTML = (q ? "" : '<small style="color:var(--muted);font-weight:700;letter-spacing:.1em;text-transform:uppercase;font-size:12px">Popular right now</small>') + (res.length ? res.map(function (x) { return '<a href="' + x.u + '">' + (x.i ? '<img src="' + x.i + '" alt="" loading="lazy">' : '<span class="ic t-teal" style="width:56px;height:56px;border-radius:12px;display:grid;place-items:center">' + svg("info") + "</span>") + "<div><b>" + esc(x.t) + "</b><small>" + esc(x.s) + '</small></div><span class="tag">' + esc(x.tag) + "</span></a>"; }).join("") : '<p style="color:var(--muted);padding:10px">No direct match. Ask the travel assistant instead.</p>');
    if (q.length > 3) { ai.hidden = false; $(".so-ai-t", ai).innerHTML = "<b>AI answer:</b> " + aiAnswer(q, "en").txt.replace(/<div class="lnk">[\s\S]*$/, "") + ' <a href="#" data-ask="' + esc(q) + '" style="color:var(--teal-d);font-weight:700">Continue in chat →</a>'; }
    else ai.hidden = true;
  }
  document.addEventListener("click", function (e) {
    var s = e.target.closest("[data-search]"); if (s) { e.preventDefault(); openSearch(s.getAttribute("data-q") || ""); }
    var a = e.target.closest("[data-ask]"); if (a) { e.preventDefault(); closeSearch(); openAI(a.getAttribute("data-ask")); }
  });
  $$("form[data-hero-search]").forEach(function (f) { f.addEventListener("submit", function (e) { e.preventDefault(); openSearch($("input", f).value); }); });
  document.addEventListener("keydown", function (e) { if ((e.key === "/" || (e.key === "k" && (e.metaKey || e.ctrlKey))) && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(""); } });

  /* ---------- AI travel assistant (demo knowledge base) ---------- */
  var L = function (o, l) { return o[l] || o.en; };
  var lk = function (id) { var p = byId[id]; return p ? '<a href="' + url(p) + '">' + esc(p.name) + "</a>" : ""; };
  var KB = [
    { re: /(kid|child|family|famil|çocuk|cocuk|aile|kinder|familie|bambin|famiglia|gezin)/, a: function (l) { return { txt: L({ en: "For families, the north coast has long, shallow, sandy beaches: " + lk("tigaki-beach") + " and " + lk("marmari-beach") + " (best in the morning, before the afternoon wind). On windy days go south to " + lk("kardamena-beach") + ". Kids also love the peacocks of " + lk("plaka-forest") + " and the flat bike path from town to " + lk("lambi-beach") + ".", tr: "Aileler için kuzey kıyısındaki uzun, sığ ve kumlu plajlar ideal: " + lk("tigaki-beach") + " ve " + lk("marmari-beach") + " (öğleden sonra rüzgâr çıkmadan, sabah gidin). Rüzgârlı günlerde güneydeki " + lk("kardamena-beach") + " daha sakin. Çocuklar " + lk("plaka-forest") + " ormanındaki tavus kuşlarına ve kasabadan " + lk("lambi-beach") + " plajına giden düz bisiklet yoluna bayılıyor.", de: "Für Familien sind die langen, flachen Sandstrände im Norden ideal: " + lk("tigaki-beach") + " und " + lk("marmari-beach") + " – am besten morgens, bevor der Wind auffrischt. Bei Wind lieber in den Süden nach " + lk("kardamena-beach") + ". Kinder lieben die Pfauen im " + lk("plaka-forest") + "." }, l), links: [["Family guide", ROOT + "blog/kos-with-kids/"], ["Beaches", ROOT + "beaches/"]] }; } },
    { re: /(sunset|gün batımı|gun batimi|günbatımı|sonnenuntergang|tramonto|zonsondergang)/, a: function (l) { return { txt: L({ en: "The classic is " + lk("zia-village") + ": terraces 320 m up Mount Dikaios, looking over Kalymnos and Pserimos. Arrive an hour early for a table at " + lk("zia-sunset-terrace") + ". For a wilder sunset, drive to " + lk("agios-theologos-beach") + " on the west coast.", tr: "Klasik adres " + lk("zia-village") + ": Dikeos Dağı'nın 320 metre yükseğindeki teraslardan Kalimnos ve Pserimos üzerine gün batımı. " + lk("zia-sunset-terrace") + " için bir saat erken gidin. Daha vahşi bir manzara için batı kıyısındaki " + lk("agios-theologos-beach") + ".", de: "Der Klassiker ist " + lk("zia-village") + " auf 320 m mit Blick auf Kalymnos und Pserimos. Kommen Sie eine Stunde früher. Wilder ist der Sonnenuntergang in " + lk("agios-theologos-beach") + "." }, l), links: [["Zia", url(byId["zia-village"])]] }; } },
    { re: /(airport|havaliman|havalimanı|flughafen|aeroporto|luchthaven|transfer|taxi|taksi)/, a: function (l) { return { txt: L({ en: "Kos International Airport (KGS) is near Antimachia, about 25 km from Kos Town. You can take the public KTEL bus into town, a taxi (roughly 30 minutes), or pick up a rental car; several local companies deliver cars to arrivals. Timetables and indicative taxi fares are on the practical info page.", tr: "Kos Uluslararası Havalimanı (KGS) Antimachia yakınında, Kos merkezine yaklaşık 25 km. Şehre KTEL otobüsü, taksi (yaklaşık 30 dk) ya da kiralık araçla gidebilirsiniz. Birçok yerel firma aracı havalimanına teslim ediyor. Saatler ve yaklaşık taksi ücretleri pratik bilgi sayfasında.", de: "Der Flughafen Kos (KGS) liegt bei Antimachia, ca. 25 km von Kos-Stadt. KTEL-Bus, Taxi (ca. 30 Min.) oder Mietwagen mit Flughafenzustellung." }, l), links: [["Airport & transport", ROOT + "practical-info/#airport"], ["Car rental", ROOT + "car-rental/"]] }; } },
    { re: /(bodrum|turkey|türkiye|turkiye|turkei|türkei|turchia|turkije)/, a: function (l) { return { txt: L({ en: "Ferries cross from Kos harbour to Bodrum in well under an hour, several times a day in season. Bring your passport and check the visa rules for your nationality before you go. The " + lk("bodrum-day-trip") + " listing shows a full day out.", tr: "Kos limanından Bodrum'a sezonda günde birkaç sefer var, yolculuk bir saatten kısa. Pasaportunuzu yanınıza alın ve vize kurallarını önceden kontrol edin. Günübirlik program için: " + lk("bodrum-day-trip") + ".", de: "Fähren nach Bodrum fahren in der Saison mehrmals täglich, Fahrzeit unter einer Stunde. Reisepass mitnehmen, Visaregeln prüfen. Tagesausflug: " + lk("bodrum-day-trip") + "." }, l), links: [["Ferries", ROOT + "practical-info/#ferries"]] }; } },
    { re: /(ferr|feribot|boat|tekne|fähre|fahre|traghett|veerboot|nisyros|kalymnos|rhodes|rodos|piraeus|pire)/, a: function (l) { return { txt: L({ en: "From Kos Town harbour there are catamarans and ferries to Rhodes, Kalymnos, Leros, Patmos and Nisyros, plus overnight ferries to Piraeus (Athens). Small boats also leave Mastichari for Kalymnos and Pserimos, and Kardamena for Nisyros. Popular day trips: " + lk("three-islands-cruise") + " and " + lk("nisyros-volcano-trip") + ".", tr: "Kos limanından Rodos, Kalimnos, Leros, Patmos ve Nisiros'a katamaran ve feribotlar, Pire'ye (Atina) gece feribotları var. Mastichari'den Kalimnos ve Pserimos'a, Kardamena'dan Nisiros'a küçük tekneler kalkıyor. Popüler turlar: " + lk("three-islands-cruise") + " ve " + lk("nisyros-volcano-trip") + ".", de: "Ab Kos-Stadt fahren Katamarane und Fähren nach Rhodos, Kalymnos, Leros, Patmos, Nisyros und nach Piräus. Beliebte Ausflüge: " + lk("three-islands-cruise") + ", " + lk("nisyros-volcano-trip") + "." }, l), links: [["Ferries & transport", ROOT + "practical-info/#ferries"], ["Boat tours", ROOT + "things-to-do/?cat=boat"]] }; } },
    { re: /(wind|windy|meltemi|rüzgar|rüzgâr|ruzgar|vento|calm|sakin|waves|dalga)/, a: function (l) { var w = window.VK.wx; var cur = w ? (L({ en: "Right now: wind " + w.wind + " km/h from the " + w.dirName + ". ", tr: "Şu an: rüzgâr " + w.dirName + " yönünden " + w.wind + " km/s. ", de: "Aktuell: Wind " + w.wind + " km/h aus " + w.dirName + ". " }, l)) : ""; return { txt: cur + L({ en: "Kos's summer wind, the meltemi, blows from the north. When it's up, the north coast (Tigaki, Marmari, Mastichari) gets waves while the south coast (" + lk("paradise-beach") + ", " + lk("kardamena-beach") + ", " + lk("agios-stefanos-beach") + ") stays calm.", tr: "Kos'un yaz rüzgârı meltem kuzeyden eser. Esince kuzey kıyısı (Tigaki, Marmari, Mastichari) dalgalanır, güney kıyısı (" + lk("paradise-beach") + ", " + lk("kardamena-beach") + ", " + lk("agios-stefanos-beach") + ") sakin kalır.", de: "Der Sommerwind Meltemi weht aus Norden: dann ist der Norden wellig, der Süden (" + lk("paradise-beach") + ", " + lk("kardamena-beach") + ") ruhig." }, l), links: [["Beaches by wind", ROOT + "blog/kos-beaches-by-wind/"]] }; } },
    { re: /(weather|hava|wetter|meteo|weer|sea temp|deniz sıcak|deniz sicak|wassertemp|temperature|sıcaklık)/, a: function (l) { var w = window.VK.wx; return { txt: w ? L({ en: "Live in Kos now: " + w.temp + "°C, " + w.desc.toLowerCase() + ", sea " + w.sea + "°C, wind " + w.wind + " km/h. Sunset today at " + w.sunset + ".", tr: "Kos'ta şu an: " + w.temp + "°C, deniz " + w.sea + "°C, rüzgâr " + w.wind + " km/s. Bugün gün batımı " + w.sunset + ".", de: "Jetzt in Kos: " + w.temp + "°C, Meer " + w.sea + "°C, Wind " + w.wind + " km/h. Sonnenuntergang " + w.sunset + "." }, l) : L({ en: "Kos has around 300 sunny days a year. Sea temperature peaks around 25–26°C in August and is still swimmable into October.", tr: "Kos'ta yılda yaklaşık 300 güneşli gün var. Deniz ağustosta 25–26°C'ye çıkar, ekimde hâlâ yüzülebilir.", de: "Kos hat rund 300 Sonnentage. Das Meer erreicht im August 25–26°C." }, l), links: [] }; } },
    { re: /(seafood|fish|balık|balik|fisch|pesce|vis|octopus|ahtapot)/, a: function (l) { return { txt: L({ en: "For fish by the sea try " + lk("blue-anchor-seafood") + " on the harbour, " + lk("mastichari-fish-ouzo") + " by the little port, or " + lk("kefalos-bay-kitchen") + " facing Kastri islet. Fish is usually priced per kilo: ask to see it before it goes on the grill.", tr: "Deniz kenarında balık için limandaki " + lk("blue-anchor-seafood") + ", küçük limanın yanındaki " + lk("mastichari-fish-ouzo") + " ya da Kastri adacığına bakan " + lk("kefalos-bay-kitchen") + ". Balık genelde kiloyla satılır; ızgaraya girmeden önce görmek isteyin.", de: "Fisch am Meer: " + lk("blue-anchor-seafood") + ", " + lk("mastichari-fish-ouzo") + " oder " + lk("kefalos-bay-kitchen") + ". Fisch wird meist pro Kilo berechnet." }, l), links: [["Seafood restaurants", ROOT + "restaurants/?cuisine=Seafood"]] }; } },
    { re: /(eat|food|restaurant|dinner|lunch|yemek|restoran|akşam|essen|mangiare|ristorante|eten|vegan|vegetarian)/, a: function (l) { return { txt: L({ en: "Look for the island's own dishes: krasotyri (cheese cured in red wine), handmade pitaridia pasta and lakani. Good starting points: " + lk("agora-meze-house") + " in the old town, " + lk("zia-sunset-terrace") + " for sunset, and " + lk("asklepios-vegan-table") + " for plant-based food. Every listing has a WhatsApp booking button.", tr: "Adanın kendi lezzetlerini arayın: krasotiri (kırmızı şarapta olgunlaşan peynir), el yapımı pitaridia makarnası ve lakani. İyi başlangıçlar: eski şehirde " + lk("agora-meze-house") + ", gün batımı için " + lk("zia-sunset-terrace") + ", bitkisel mutfak için " + lk("asklepios-vegan-table") + ". Her işletmede WhatsApp ile rezervasyon düğmesi var.", de: "Probieren Sie Krasotyri (in Rotwein gereifter Käse), Pitaridia-Pasta und Lakani. Tipps: " + lk("agora-meze-house") + ", " + lk("zia-sunset-terrace") + ". Reservierung per WhatsApp." }, l), links: [["Where to eat", ROOT + "restaurants/"], ["Local dishes", ROOT + "blog/what-to-eat-in-kos/"]] }; } },
    { re: /(night|club|bar|party|gece|kulüp|eğlence|nacht|feiern|discoteca|uitgaan)/, a: function (l) { return { txt: L({ en: "Kos Town's " + lk("kos-bar-street") + " fills up after midnight in July and August; " + lk("kardamena-strip") + " is the island's party resort. For something calmer: cocktails at " + lk("harbour-lights-cocktails") + ".", tr: "Kos merkezindeki " + lk("kos-bar-street") + " temmuz-ağustosta gece yarısından sonra dolar; " + lk("kardamena-strip") + " adanın parti merkezi. Daha sakin bir akşam için " + lk("harbour-lights-cocktails") + ".", de: "Die " + lk("kos-bar-street") + " in Kos-Stadt und " + lk("kardamena-strip") + " sind die Ausgehzentren." }, l), links: [["Nightlife", ROOT + "nightlife/"]] }; } },
    { re: /(hot spring|therma|kaplıca|kaplica|termal|thermal|terme)/, a: function (l) { return { txt: L({ en: lk("therma-beach") + " is a natural hot spring that flows into a rock pool at the edge of the sea, 12 km south-east of Kos Town. Best at sunrise or outside July-August; bring water shoes.", tr: lk("therma-beach") + ", Kos merkezinin 12 km güneydoğusunda denize karışan doğal bir sıcak su kaynağı. Gün doğumunda ya da temmuz-ağustos dışında gidin; deniz ayakkabısı getirin.", de: lk("therma-beach") + " ist eine natürliche heiße Quelle, die ins Meer fließt. Am schönsten bei Sonnenaufgang." }, l), links: [] }; } },
    { re: /(day|days|itiner|plan|gün|gun|rota|tage|giorni|dagen|route)/, a: function (l) { return { txt: L({ en: "We have ready-made 1-, 3- and 7-day plans with timings and a route map. You can also save places with the heart icon and build your own day-by-day plan in the Trip planner.", tr: "Saatleri ve rota haritasıyla hazır 1, 3 ve 7 günlük planlarımız var. Kalp simgesiyle yerleri kaydedip Gezi planlayıcısında kendi gün gün planınızı da oluşturabilirsiniz.", de: "Es gibt fertige 1-, 3- und 7-Tage-Pläne mit Karte. Mit dem Herz-Symbol bauen Sie Ihren eigenen Plan." }, l), links: [["Itineraries", ROOT + "itineraries/"], ["Trip planner", ROOT + "trip-planner/"]] }; } },
    { re: /(emergenc|acil|hospital|hastane|pharmac|eczane|notruf|krankenhaus|apotheke|police|polis|112)/, a: function (l) { return { txt: L({ en: "In an emergency call 112 (EU-wide, English spoken). Ambulance 166, police 100, fire 199, coast guard 108. Kos General Hospital is on the edge of Kos Town; pharmacies show the duty pharmacy (efimerevon) on their door.", tr: "Acil durumda 112'yi arayın (AB geneli, İngilizce konuşulur). Ambulans 166, polis 100, itfaiye 199, sahil güvenlik 108. Kos Devlet Hastanesi şehir merkezinin hemen dışında; nöbetçi eczane eczane kapılarında yazar.", de: "Notruf 112 (EU-weit). Rettung 166, Polizei 100, Feuerwehr 199, Küstenwache 108." }, l), links: [["Practical info", ROOT + "practical-info/#emergency"]] }; } },
    { re: /(book|reserv|rezerv|buchen|prenot|whatsapp)/, a: function (l) { return { txt: L({ en: "Every restaurant, hotel and tour on visitkos has a WhatsApp button: pick a date and the number of guests, and your request lands directly in the business's chat. No booking fees.", tr: "visitkos'taki her restoran, otel ve turda WhatsApp düğmesi var: tarih ve kişi sayısını seçin, talebiniz doğrudan işletmenin sohbetine düşsün. Komisyon yok.", de: "Jeder Eintrag hat einen WhatsApp-Button: Datum wählen, Anfrage geht direkt an den Betrieb. Keine Gebühren." }, l), links: [] }; } },
    { re: /(beach|plaj|strand|spiaggia|swim|yüz)/, a: function (l) { return { txt: L({ en: "Quick picks: " + lk("paradise-beach") + " for fine sand and bubbles, " + lk("agios-stefanos-beach") + " for the view, " + lk("tigaki-beach") + " for shallow water, " + lk("therma-beach") + " for a hot spring swim. Check the wind first: north coast when calm, south coast when the meltemi blows.", tr: "Hızlı öneriler: ince kum ve kabarcıklar için " + lk("paradise-beach") + ", manzara için " + lk("agios-stefanos-beach") + ", sığ su için " + lk("tigaki-beach") + ", sıcak su kaynağı için " + lk("therma-beach") + ". Önce rüzgâra bakın: sakinse kuzey, meltem eserken güney kıyısı.", de: "Tipps: " + lk("paradise-beach") + ", " + lk("agios-stefanos-beach") + ", " + lk("tigaki-beach") + ". Bei Meltemi in den Süden." }, l), links: [["All beaches", ROOT + "beaches/"]] }; } }
  ];
  function aiAnswer(q, l) {
    q = q.toLowerCase();
    for (var i = 0; i < KB.length; i++) if (KB[i].re.test(q)) return KB[i].a(l);
    return { txt: L({ en: "Good question! In this preview I answer from a sample knowledge base (beaches, wind, food, ferries, airport, nightlife, family tips, emergencies). In the live site the assistant uses every listing, event and guide on visitkos and replies in 30+ languages.", tr: "Güzel soru! Bu önizlemede örnek bir bilgi bankasından cevap veriyorum (plajlar, rüzgâr, yemek, feribot, havalimanı, gece hayatı, aile, acil durum). Canlı sitede asistan visitkos'taki tüm işletme, etkinlik ve rehberleri kullanır ve 30'dan fazla dilde yanıt verir.", de: "Gute Frage! In dieser Vorschau antworte ich aus einer Beispiel-Wissensbasis. Live nutzt der Assistent alle Einträge und antwortet in über 30 Sprachen." }, l), links: [["Search", "#"]] };
  }
  var QS = { en: ["Best beach with kids?", "Where to watch the sunset?", "How do I get from the airport?", "Is it windy today?", "Ferry to Bodrum?", "Seafood by the sea"], tr: ["Çocuklar için en iyi plaj?", "Gün batımı nerede izlenir?", "Havalimanından nasıl gidilir?", "Bugün rüzgâr var mı?", "Bodrum'a feribot?", "Deniz kenarında balık"], de: ["Bester Strand mit Kindern?", "Wo den Sonnenuntergang sehen?", "Vom Flughafen in die Stadt?", "Ist es heute windig?", "Fähre nach Bodrum?"] };
  var ai, aiLang = (LANG === "tr" || LANG === "de") ? LANG : "en";
  function buildAI() {
    ai = document.createElement("div"); ai.className = "ai"; ai.setAttribute("role", "dialog"); ai.setAttribute("aria-label", "AI travel assistant");
    ai.innerHTML = '<div class="ai-h"><div class="orb"></div><div><b>Kos AI assistant</b><small>24/7 · answers in your language</small></div><select class="lsel" aria-label="Assistant language"><option value="en">EN</option><option value="tr">TR</option><option value="de">DE</option></select><button class="x" aria-label="Close assistant">' + svg("x") + '</button></div><div class="ai-b" aria-live="polite"></div><div class="ai-q"></div><form class="ai-f"><input placeholder="Ask anything about Kos…" aria-label="Your question"><button aria-label="Send">' + svg("send") + '</button></form><div class="ai-disc">Preview with a sample knowledge base · live version answers from all visitkos content</div>';
    document.body.appendChild(ai);
    var sel = $(".lsel", ai); sel.value = aiLang;
    sel.addEventListener("change", function () { aiLang = sel.value; chips(); });
    $(".x", ai).addEventListener("click", closeAI);
    $("form", ai).addEventListener("submit", function (e) { e.preventDefault(); var i = $("input", ai); if (i.value.trim()) { ask(i.value.trim()); i.value = ""; } });
    say(L({ en: "Hi! I'm the visitkos assistant. Ask me about beaches, food, boat trips, getting around or today's weather. I can also book a table for you on WhatsApp.", tr: "Merhaba! Ben visitkos asistanıyım. Plajlar, yemek, tekne turları, ulaşım ya da bugünkü hava hakkında sorabilirsiniz. WhatsApp üzerinden masa ayırtmanıza da yardım ederim.", de: "Hallo! Ich bin der visitkos-Assistent. Fragen Sie mich zu Stränden, Essen, Bootstouren oder dem Wetter." }, aiLang), "b");
    chips();
  }
  function chips() { $(".ai-q", ai).innerHTML = (QS[aiLang] || QS.en).map(function (q) { return "<button type=button>" + esc(q) + "</button>"; }).join(""); $$(".ai-q button", ai).forEach(function (b) { b.addEventListener("click", function () { ask(b.textContent); }); }); }
  function say(h, who) { var b = $(".ai-b", ai), m = document.createElement("div"); m.className = "msg " + who; m.innerHTML = h; b.appendChild(m); b.scrollTop = b.scrollHeight; return m; }
  function ask(q) {
    say(esc(q), "u");
    var t = say('<span class="typing"><i></i><i></i><i></i></span>', "b");
    setTimeout(function () { var r = aiAnswer(q, aiLang); t.innerHTML = r.txt + (r.links && r.links.length && r.links[0][1] !== "#" ? '<div class="lnk">' + r.links.map(function (x) { return '<a href="' + x[1] + '">' + esc(x[0]) + " →</a>"; }).join("") + "</div>" : ""); $(".ai-b", ai).scrollTop = 1e6; }, 650 + Math.random() * 400);
  }
  function openAI(q) { if (!ai) buildAI(); ai.classList.add("op"); if (innerWidth < 600) document.body.style.overflow = "hidden"; if (q) ask(q); else if (innerWidth > 700) $("input", ai).focus(); }
  function closeAI() { if (ai) ai.classList.remove("op"); if (!$(".mdl.op,.so.op")) document.body.style.overflow = ""; }
  window.VK.openAI = openAI;
  document.addEventListener("click", function (e) { var b = e.target.closest("[data-ai]"); if (b) { e.preventDefault(); openAI(b.getAttribute("data-ai") || ""); } });

  /* ---------- horizontal strips arrows ---------- */
  $$("[data-strip]").forEach(function (nav) {
    var s = document.getElementById(nav.getAttribute("data-strip")); if (!s) return;
    $$("button", nav).forEach(function (b) { b.addEventListener("click", function () { s.scrollBy({ left: (b.hasAttribute("data-prev") ? -1 : 1) * s.clientWidth * 0.8, behavior: "smooth" }); }); });
  });

  /* ---------- live weather (Open-Meteo, no key) ---------- */
  var DIRS = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];
  function wDesc(c) { return c === 0 ? ["Clear sky", "sun"] : c <= 2 ? ["Mostly sunny", "sun"] : c === 3 ? ["Cloudy", "cloud"] : c < 50 ? ["Foggy", "cloud"] : c < 70 ? ["Rain", "rain"] : c < 80 ? ["Snow", "cloud"] : c < 90 ? ["Showers", "rain"] : ["Thunderstorm", "rain"]; }
  function loadWx(cb) {
    var cached; try { cached = JSON.parse(sessionStorage.getItem("vk3_wx")); } catch (e) {}
    if (cached && Date.now() - cached.at < 15 * 60e3) { window.VK.wx = cached; cb(cached); return; }
    var a = fetch("https://api.open-meteo.com/v1/forecast?latitude=36.893&longitude=27.288&current=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m&daily=sunset,temperature_2m_max&timezone=Europe%2FAthens&forecast_days=1").then(function (r) { return r.json(); });
    var b = fetch("https://marine-api.open-meteo.com/v1/marine?latitude=36.87&longitude=27.31&current=sea_surface_temperature,wave_height&timezone=Europe%2FAthens").then(function (r) { return r.json(); }).catch(function () { return null; });
    Promise.all([a, b]).then(function (r) {
      var c = r[0].current, d = wDesc(c.weather_code), dir = DIRS[Math.round(((c.wind_direction_10m % 360) / 45)) % 8];
      var w = { at: Date.now(), temp: Math.round(c.temperature_2m), desc: d[0], ic: d[1], wind: Math.round(c.wind_speed_10m), dirDeg: c.wind_direction_10m, dirName: dir, sunset: (r[0].daily.sunset[0] || "").slice(11, 16), max: Math.round(r[0].daily.temperature_2m_max[0]), sea: r[1] && r[1].current && r[1].current.sea_surface_temperature != null ? Math.round(r[1].current.sea_surface_temperature) : null, wave: r[1] && r[1].current ? r[1].current.wave_height : null, live: true };
      try { sessionStorage.setItem("vk3_wx", JSON.stringify(w)); } catch (e) {}
      window.VK.wx = w; cb(w);
    }).catch(function () { var m = new Date().getMonth(); var sea = [17, 16, 16, 17, 19, 22, 24, 25, 24, 22, 20, 18][m], air = [15, 15, 17, 20, 24, 28, 31, 31, 28, 24, 20, 17][m]; var w = { temp: air, desc: "Typical for the month", ic: "sun", wind: 18, dirName: "north", dirDeg: 0, sunset: ["17:25", "17:55", "18:25", "19:50", "20:15", "20:35", "20:35", "20:10", "19:30", "18:50", "17:15", "17:05"][m], max: air, sea: sea, live: false }; window.VK.wx = w; cb(w); });
  }
  function northerly(w) { return w.dirDeg >= 290 || w.dirDeg <= 70; }
  function wxTip(w) {
    if (w.wind >= 22 && northerly(w)) return "Northerly wind today: pick the sheltered south coast (Paradise, Kardamena, Agios Stefanos). Great day for kitesurf in Marmari.";
    if (w.wind >= 22) return "Southerly wind today: the north coast (Tigaki, Marmari, Lambi) is calmer.";
    if (w.temp < 18) return "Cooler day: perfect for the Asklepieion, the castles or a hot-spring swim at Therma.";
    return "Light wind: calm water all around the island. Ideal for a boat trip or snorkelling.";
  }
  window.VK.wxTip = wxTip; window.VK.northerly = northerly; window.VK.loadWx = loadWx;
  var wxEl = $("[data-wx]");
  if (wxEl) loadWx(function (w) {
    var T = window.VKT || {};
    $("[data-wx-t]", wxEl).textContent = w.temp + "°";
    $("[data-wx-d]", wxEl).innerHTML = (T[w.desc] || w.desc) + "<br><small style='color:var(--muted)'>" + (T.max || "Max") + " " + w.max + "°</small>";
    $("[data-wx-ic]", wxEl).innerHTML = svg(w.ic);
    $("[data-wx-sea]", wxEl).textContent = w.sea != null ? w.sea + "°C" : "–";
    $("[data-wx-wind]", wxEl).textContent = w.wind + " km/h";
    $("[data-wx-sun]", wxEl).textContent = w.sunset || "–";
    $("[data-wx-tip]", wxEl).textContent = (T.tip && T.tip(w)) || wxTip(w);
    if (!w.live) $("[data-wx-live]", wxEl).innerHTML = (T.typical || "Monthly average");
    document.dispatchEvent(new CustomEvent("vk:wx", { detail: w }));
  });

  /* ---------- maps (Leaflet) ---------- */
  function pinIcon(p, n) {
    var t = D.types[p.type] || { col: "#0E1B24", ic: "pin" };
    return L_.divIcon({ className: "", html: n != null ? '<div class="pin-n">' + n + "</div>" : '<div class="pin" style="background:' + t.col + '">' + svg(t.ic) + "</div>", iconSize: n != null ? [30, 30] : [34, 34], iconAnchor: n != null ? [15, 15] : [17, 34], popupAnchor: [0, -30] });
  }
  var L_ = window.L;
  function mkMap(el, opt) {
    L_ = window.L; if (!L_) return null;
    var m = L_.map(el, Object.assign({ zoomControl: true, scrollWheelZoom: false, attributionControl: true }, opt || {})).setView([36.83, 27.13], 10);
    L_.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(m);
    return m;
  }
  function popup(p) { return '<div style="display:flex;gap:10px;align-items:center;min-width:220px"><img src="' + img(p.img[0], 250) + '" alt="" style="width:64px;height:56px;border-radius:10px;object-fit:cover"><div><b style="display:block;font-size:14.5px">' + esc(p.name) + '</b><small style="color:#5D6C76">' + esc(p.area) + " · " + D.types[p.type].one + '</small><br><a href="' + url(p) + '" style="color:#08766E;font-weight:700">View →</a></div></div>'; }
  window.VK.mkMap = mkMap; window.VK.pinIcon = pinIcon; window.VK.popup = popup;

  // home map with chips + card
  var hm = $("#homeMap");
  if (hm && window.L) {
    var map = mkMap(hm), layer = window.L.layerGroup().addTo(map), card = $(".map-card");
    function showType(ty) {
      layer.clearLayers(); var pts = [];
      D.places.filter(function (p) { return ty === "all" ? /beach|attraction|restaurant|boat/.test(p.type) : (ty === "nightlife" ? /nightlife|beachbar/.test(p.type) : ty === "things" ? /activity|boat|attraction/.test(p.type) : p.type === ty); }).forEach(function (p) {
        var mk = window.L.marker(p.ll, { icon: pinIcon(p) }).addTo(layer); pts.push(p.ll);
        mk.on("click", function () { if (card) { card.innerHTML = '<img src="' + img(p.img[0], 330) + '" alt=""><div><b>' + esc(p.name) + "</b><small>" + esc(p.area) + " · " + D.types[p.type].one + '</small><a href="' + url(p) + '">' + ((window.VKT && window.VKT.view) || "View details") + " →</a></div>"; card.hidden = false; } map.panTo(p.ll); });
      });
      if (pts.length) { map.invalidateSize(); map.fitBounds(pts, { paddingTopLeft: [30, 70], paddingBottomRight: [30, 30], maxZoom: 13 }); } curT = ty;
    }
    var curT = "all"; window.addEventListener("load", function () { setTimeout(function () { showType(curT); }, 300); });
    $$(".map-chips .chip").forEach(function (c) { c.addEventListener("click", function () { $$(".map-chips .chip").forEach(function (x) { x.classList.remove("on"); }); c.classList.add("on"); showType(c.getAttribute("data-t")); }); });
    showType("all");
    hm.addEventListener("click", function () { map.scrollWheelZoom.enable(); });
  }

  /* ---------- listing filters ---------- */
  var lst = $(".lst");
  if (lst) {
    var cards = $$(".lst-grid .card", lst), cntr = $("[data-count]"), emp = $(".empty", lst), qi = $("[data-q]"), sortS = $("[data-sort]");
    var openNow = $("[data-opennow]"), lmap, llayer, flt = $(".flt"), fbg = $(".flt-bg");
    var params = new URLSearchParams(location.search);
    params.forEach(function (v, k) { $$('input[name="' + k + '"]').forEach(function (i) { if (i.value === v) i.checked = true; }); if (k === "q" && qi) qi.value = v; });
    function athensNow() { var s = new Date().toLocaleString("en-GB", { timeZone: "Europe/Athens", hour12: false, hour: "2-digit", minute: "2-digit" }); var p = s.split(":"); return +p[0] * 60 + +p[1]; }
    function isOpen(h) { if (!h) return true; var m = h.match(/(\d+):(\d+)-(\d+):(\d+)/); if (!m) return true; var a = +m[1] * 60 + +m[2], b = +m[3] * 60 + +m[4], n = athensNow(); if (b <= a) b += 1440; return (n >= a && n <= b) || (n + 1440 >= a && n + 1440 <= b); }
    cards.forEach(function (c) { var h = c.getAttribute("data-hours"); if (h) { var o = isOpen(h), el = $(".oc", c); if (el) { el.className = "oc " + (o ? "open" : "closed"); el.textContent = o ? "Open now" : "Closed now"; } c.setAttribute("data-isopen", o ? "1" : "0"); } });
    var pb = $$(".pbtns button");
    pb.forEach(function (b) { b.addEventListener("click", function () { b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true"); apply(); }); });
    function apply() {
      var groups = {};
      $$(".flt input[type=checkbox][name]").forEach(function (i) { if (i.checked) (groups[i.name] = groups[i.name] || []).push(i.value); });
      var prices = pb.filter(function (b) { return b.getAttribute("aria-pressed") === "true"; }).map(function (b) { return b.value; });
      var q = qi ? qi.value.trim().toLowerCase() : "", on = openNow && openNow.checked, n = 0, vis = [];
      cards.forEach(function (c) {
        var ok = Object.keys(groups).every(function (g) { var v = (c.getAttribute("data-" + g) || "").split("|"); return groups[g].some(function (x) { return v.indexOf(x) > -1; }); });
        if (ok && prices.length) ok = prices.indexOf(c.getAttribute("data-price")) > -1;
        if (ok && q) ok = c.textContent.toLowerCase().indexOf(q) > -1;
        if (ok && on) ok = c.getAttribute("data-isopen") !== "0";
        c.hidden = !ok; if (ok) { n++; vis.push(c.getAttribute("data-id")); }
      });
      if (cntr) cntr.textContent = n; if (emp) emp.style.display = n ? "none" : "block";
      var fc = $("[data-fcount]"); if (fc) { var k = Object.keys(groups).reduce(function (s, g) { return s + groups[g].length; }, 0) + prices.length + (on ? 1 : 0); fc.textContent = k ? "(" + k + ")" : ""; }
      if (llayer) drawMap(vis);
    }
    function sortCards() {
      var v = sortS ? sortS.value : "rec", g = $(".lst-grid", lst), tierW = { premium: 0, featured: 1, free: 2, "": 2 };
      cards.slice().sort(function (a, b) {
        if (v === "price") return (+a.getAttribute("data-price") || 0) - (+b.getAttribute("data-price") || 0);
        if (v === "price-d") return (+b.getAttribute("data-price") || 0) - (+a.getAttribute("data-price") || 0);
        if (v === "name") return a.getAttribute("data-name").localeCompare(b.getAttribute("data-name"));
        if (v === "dist") return (+a.getAttribute("data-dist")) - (+b.getAttribute("data-dist"));
        return (tierW[a.getAttribute("data-tier")] - tierW[b.getAttribute("data-tier")]) || (+a.getAttribute("data-ord") - +b.getAttribute("data-ord"));
      }).forEach(function (c) { g.appendChild(c); });
    }
    function drawMap(ids) { llayer.clearLayers(); var pts = []; ids.forEach(function (id) { var p = byId[id]; if (!p) return; window.L.marker(p.ll, { icon: pinIcon(p) }).bindPopup(popup(p)).addTo(llayer); pts.push(p.ll); }); if (pts.length) lmap.fitBounds(pts, { padding: [40, 40], maxZoom: 14 }); }
    $$(".flt input").forEach(function (i) { i.addEventListener("change", apply); });
    if (qi) qi.addEventListener("input", apply);
    if (sortS) sortS.addEventListener("change", sortCards);
    var reset = $("[data-reset]"); if (reset) reset.addEventListener("click", function () { $$(".flt input").forEach(function (i) { i.checked = false; }); pb.forEach(function (b) { b.setAttribute("aria-pressed", "false"); }); if (qi) qi.value = ""; apply(); });
    $$(".vsw button").forEach(function (b) { b.addEventListener("click", function () {
      $$(".vsw button").forEach(function (x) { x.setAttribute("aria-pressed", "false"); }); b.setAttribute("aria-pressed", "true");
      var mv = b.getAttribute("data-v") === "map"; lst.classList.toggle("mapv", mv);
      if (mv && !lmap && window.L) { lmap = mkMap($(".lst-map", lst), { scrollWheelZoom: true }); llayer = window.L.layerGroup().addTo(lmap); }
      if (mv && lmap) { setTimeout(function () { lmap.invalidateSize(); apply(); }, 60); }
    }); });
    $$("[data-ftoggle]").forEach(function (b) { b.addEventListener("click", function () { flt.classList.toggle("op"); fbg.classList.toggle("op"); }); });
    if (fbg) fbg.addEventListener("click", function () { flt.classList.remove("op"); fbg.classList.remove("op"); });
    $$(".tabs [data-tab]").forEach(function (t) { t.addEventListener("click", function (e) { e.preventDefault(); var v = t.getAttribute("data-tab"); $$(".tabs [data-tab]").forEach(function (x) { x.classList.toggle("on", x === t); }); $$(".flt input[name=sub]").forEach(function (i) { i.checked = v !== "all" && i.value === v; }); history.replaceState(null, "", v === "all" ? location.pathname : "?cat=" + v); apply(); }); });
    var cat = params.get("cat"); if (cat) { var tb = $('.tabs [data-tab="' + cat + '"]'); if (tb) tb.click(); }
    sortCards(); apply();
  }

  $$("[data-oc]").forEach(function (e) { var m = e.getAttribute("data-oc").match(/(\d+):(\d+)-(\d+):(\d+)/); if (!m) return; var s = new Date().toLocaleString("en-GB", { timeZone: "Europe/Athens", hour12: false, hour: "2-digit", minute: "2-digit" }).split(":"), n = +s[0] * 60 + +s[1], a = +m[1] * 60 + +m[2], b = +m[3] * 60 + +m[4]; if (b <= a) b += 1440; var o = (n >= a && n <= b) || (n + 1440 >= a && n + 1440 <= b); e.textContent = o ? "Open now" : "Closed now · opens " + m[1] + ":" + m[2]; e.className = o ? "open" : "closed"; });

  /* ---------- gallery lightbox ---------- */
  var gal = $$(".gal [data-lb]");
  if (gal.length) {
    var srcs = gal.map(function (b) { return [b.getAttribute("data-lb"), b.getAttribute("data-cap") || ""]; }), lb, li = 0;
    function show(i) { li = (i + srcs.length) % srcs.length; $("img", lb).src = srcs[li][0]; $(".cap", lb).textContent = (li + 1) + " / " + srcs.length + "  ·  " + srcs[li][1]; }
    function openLb(i) {
      if (!lb) { lb = document.createElement("div"); lb.className = "lb"; lb.innerHTML = '<img alt=""><button class="x" aria-label="Close">' + svg("x") + '</button><button class="pv" aria-label="Previous">' + svg("left") + '</button><button class="nx" aria-label="Next">' + svg("right") + '</button><div class="cap"></div>'; document.body.appendChild(lb);
        $(".x", lb).onclick = function () { lb.classList.remove("op"); }; $(".pv", lb).onclick = function () { show(li - 1); }; $(".nx", lb).onclick = function () { show(li + 1); };
        lb.addEventListener("click", function (e) { if (e.target === lb) lb.classList.remove("op"); });
        document.addEventListener("keydown", function (e) { if (!lb.classList.contains("op")) return; if (e.key === "ArrowLeft") show(li - 1); if (e.key === "ArrowRight") show(li + 1); if (e.key === "Escape") lb.classList.remove("op"); }); }
      lb.classList.add("op"); show(i);
    }
    gal.forEach(function (b, i) { b.addEventListener("click", function () { openLb(i); }); });
    var all = $(".gal .all"); if (all) all.addEventListener("click", function (e) { e.stopPropagation(); openLb(0); });
  }

  /* ---------- detail mini map ---------- */
  var mm = $("[data-minimap]");
  if (mm && window.L) {
    var p = byId[mm.getAttribute("data-minimap")];
    if (p) { var m2 = mkMap(mm, { zoomControl: false, dragging: innerWidth > 800 }); m2.setView(p.ll, 14); window.L.marker(p.ll, { icon: pinIcon(p) }).addTo(m2);
      (p.near || []).forEach(function (id) { var q = byId[id]; if (q) window.L.marker(q.ll, { icon: pinIcon(q), opacity: .75 }).bindPopup(popup(q)).addTo(m2); }); }
  }

  /* ---------- share ---------- */
  document.addEventListener("click", function (e) {
    var s = e.target.closest("[data-share]"); if (!s) return; e.preventDefault();
    var d = { title: document.title, url: location.href };
    if (navigator.share) navigator.share(d).catch(function () {}); else { (navigator.clipboard ? navigator.clipboard.writeText(location.href) : Promise.reject()).then(function () { toast(svg("check") + " Link copied"); }, function () { toast(location.href); }); }
  });

  /* ---------- claim / generic demo buttons ---------- */
  document.addEventListener("click", function (e) { var b = e.target.closest("[data-demo]"); if (b) { e.preventDefault(); toast(svg("info") + " " + b.getAttribute("data-demo"), 3200); } });
})();
