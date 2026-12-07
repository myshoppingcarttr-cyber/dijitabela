/* Visit Kos — shared behaviour (Design 1) */
(function(){
const VK = window.VK;
const R = document.body.dataset.root || "";
const LANG = document.documentElement.lang || "en";
const $ = (s,c=document)=>c.querySelector(s);
const $$ = (s,c=document)=>Array.from(c.querySelectorAll(s));
const esc = s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const REM = window.VK_REMOTE||{};
const IMG = (k,m)=>REM[k] ? REM[k][m?1:0] : `${R}assets/img/${k}${m?"-m":""}.jpg`;
const area = p=>VK.AREAS[p.area]?.name || "";
const url = p=>`${R}place.html?id=${p.id}`;

/* ---------- formatting ---------- */
function priceHTML(n){ if(!n) return ""; return `<span class="price" title="Price range">${"€".repeat(n)}<i>${"€".repeat(4-n)}</i></span>`; }
function athensNow(){
  const f = new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Athens",hour:"2-digit",minute:"2-digit",weekday:"short",hour12:false});
  const parts = Object.fromEntries(f.formatToParts(new Date()).map(x=>[x.type,x.value]));
  return {h:+parts.hour%24,m:+parts.minute,wd:parts.weekday};
}
function isOpen(p){
  if(!p.hours) return null;
  const n = athensNow(); let t = n.h*60+n.m;
  return p.hours.some(([h1,m1,h2,m2])=>{const a=h1*60+m1,b=h2*60+m2; return (t>=a&&t<b)||(b>1440&&t+1440<b);});
}
function hoursText(p){ return (p.hours||[]).map(([h1,m1,h2,m2])=>`${String(h1).padStart(2,"0")}:${String(m1).padStart(2,"0")}–${String(h2%24).padStart(2,"0")}:${String(m2).padStart(2,"0")}`).join(", "); }
function metaLine(p){
  const T = VK.TYPES[p.type];
  if(p.type==="restaurant") return p.cuisine;
  if(p.type==="hotel") return p.stay;
  if(p.type==="beach") return p.sand+" · "+p.vibe;
  if(p.cat) return p.cat;
  return T.label;
}
const heart = `<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-9.2-9C1.4 8 3.3 4.5 6.8 4.5c2 0 3.4 1.1 5.2 3 1.8-1.9 3.2-3 5.2-3 3.5 0 5.4 3.5 4 6.5C19 15.6 12 20 12 20z"/></svg>`;

function cardHTML(p,opts={}){
  const saved = savedIds().includes(p.id);
  const open = isOpen(p);
  const right = p.rating ? `<span class="r"><b>${p.rating.toFixed(1)}</b><small>sample rating${p.reviews?` · ${p.reviews}`:""}</small></span>` : (p.dur?`<span>${esc(p.dur)}</span>`:"");
  const left = p.price ? priceHTML(p.price) : (p.from ? `<span>from <b>€${p.from}</b></span>` : `<span>${esc(area(p))}</span>`);
  const tier = p.tier==="premium" ? `<span class="tier">Premium partner</span>` : p.tier==="featured" ? `<span class="tier f">Featured</span>` : "";
  return `<article class="card" data-id="${p.id}">
    <a class="im" href="${url(p)}"><img loading="lazy" src="${IMG(p.img,1)}" alt="${esc(p.name)}, ${esc(area(p))}">${tier}</a>
    <button class="save" aria-pressed="${saved}" aria-label="Save ${esc(p.name)} to my trip" data-save="${p.id}">${heart}</button>
    <div class="bd">
      <div class="row"><span>${esc(metaLine(p))}</span><span>${esc(area(p))}${open===null?"":open?` · <span style="color:#22744a">Open now</span>`:" · Closed"}</span></div>
      <h3><a href="${url(p)}">${esc(p.name)}</a></h3>
      <p>${esc(p.blurb)}</p>
      <div class="ft">${left}${right}</div>
    </div></article>`;
}

/* ---------- saved trip (membership-lite) ---------- */
function savedIds(){ try{return JSON.parse(localStorage.getItem("vk-saved")||"[]")}catch(e){return []} }
function setSaved(a){ localStorage.setItem("vk-saved",JSON.stringify(a)); updateBadge(); renderDrawer(); }
function toggleSave(id){
  const a = savedIds(); const i=a.indexOf(id);
  if(i>-1){a.splice(i,1); toast("Removed from your trip");} else {a.push(id); toast("Saved to your trip ♥");}
  setSaved(a);
  $$(`[data-save="${id}"]`).forEach(b=>b.setAttribute("aria-pressed",a.includes(id)));
}
function updateBadge(){ const n=savedIds().length; $$(".js-saved-n").forEach(b=>{b.textContent=n||"";b.dataset.n=n;}); }
function renderDrawer(){
  const d = $("#drawer .dl"); if(!d) return;
  const items = savedIds().map(VK.byId).filter(Boolean);
  d.innerHTML = items.length ? items.map(p=>`<div class="it"><img src="${IMG(p.img,1)}" alt=""><div><b><a href="${url(p)}">${esc(p.name)}</a></b><span>${VK.TYPES[p.type].label} · ${esc(area(p))}</span></div><button data-save="${p.id}" aria-label="Remove">✕</button></div>`).join("")
    : `<p class="small" style="padding:20px 0">Tap the heart on any place to build your Kos trip. Members can sync saved places across devices and share them with friends.</p>`;
}

/* ---------- toast / modal ---------- */
function toast(t){ let el=$("#toast"); if(!el){el=document.createElement("div");el.id="toast";el.className="toast";document.body.appendChild(el);} el.textContent=t; el.classList.add("on"); clearTimeout(el._t); el._t=setTimeout(()=>el.classList.remove("on"),2200); }
function modal(html,cls=""){
  let m=$("#modal"); if(!m){m=document.createElement("div");m.id="modal";m.className="modal";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");document.body.appendChild(m);
    m.addEventListener("click",e=>{if(e.target===m||e.target.closest(".x"))m.classList.remove("open")});}
  m.className="modal open "+cls; m.innerHTML=`<div class="mb"><button class="x" aria-label="Close">×</button>${html}</div>`;
  return m;
}
function waModal(p){
  const msg = `Hello ${p.name}! I found you on visitkos.com.\nI'd like to ${p.type==="hotel"?"ask about availability for":p.type==="restaurant"?"book a table for":"book"} ___ people on ___.\nThank you!`;
  modal(`<span class="kicker">WhatsApp booking</span><h3>Message ${esc(p.name)}</h3>
    <p class="small">Guests contact the venue directly on WhatsApp with a pre-filled message. Every tap is counted in the owner's dashboard.</p>
    <div class="wa-preview">${esc(msg)}</div>
    <a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">Open WhatsApp</a>
    <p class="small" style="margin-top:12px">Demo: on the live site this opens the venue's own WhatsApp number.</p>`);
}
function ticketModal(ev){
  modal(`<span class="kicker">Tickets</span><h3>${esc(ev.t)}</h3><p>${esc(ev.blurb)}</p>
   <div class="f-grid" style="margin:18px 0"><div class="fld"><label>Tickets</label><select id="tq"><option>1</option><option selected>2</option><option>3</option><option>4</option></select></div><div class="fld"><label>Date</label><input value="${fmtDate(ev.d,true)}" readonly></div></div>
   <button class="btn pink" id="tgo">Continue to ticket partner</button>
   <p class="small" style="margin-top:12px">The portal passes the visitor to the organiser's official ticketing page with a tracking code, so referral commission can be measured.</p>`);
  $("#tgo").onclick=()=>{ $("#modal .mb").innerHTML=`<div class="done-box"><div class="chk">✓</div><h3>Redirecting to the organiser…</h3><p class="small">Demo: no real ticket is sold. Referral tracked as <code>vk_ref=${ev.id}</code>.</p><button class="btn" onclick="document.getElementById('modal').classList.remove('open')">Close</button></div>`; };
}
function fmtDate(s,long){ const d=new Date(s+"T12:00:00"); return d.toLocaleDateString("en-GB",long?{weekday:"short",day:"numeric",month:"long",year:"numeric"}:{day:"numeric",month:"short"}); }

/* ---------- header ---------- */
function initHeader(){
  const mis = $$("nav.main .mi");
  const desktop = ()=>matchMedia("(min-width:961px)").matches;
  mis.forEach(mi=>{
    const b = $("button",mi); if(!b) return;
    let tmo;
    b.addEventListener("click",()=>{ const o=mi.classList.contains("open"); mis.forEach(x=>{x.classList.remove("open");$("button",x)?.setAttribute("aria-expanded","false")}); if(!o){mi.classList.add("open");b.setAttribute("aria-expanded","true");} });
    mi.addEventListener("mouseenter",()=>{ if(!desktop())return; clearTimeout(tmo); mis.forEach(x=>x!==mi&&x.classList.remove("open")); mi.classList.add("open"); b.setAttribute("aria-expanded","true"); });
    mi.addEventListener("mouseleave",()=>{ if(!desktop())return; tmo=setTimeout(()=>{mi.classList.remove("open");b.setAttribute("aria-expanded","false")},140); });
  });
  document.addEventListener("click",e=>{ if(!e.target.closest("nav.main") && desktop()) mis.forEach(x=>x.classList.remove("open")); if(!e.target.closest(".lang")) $$(".lang").forEach(l=>l.classList.remove("open")); });
  document.addEventListener("keydown",e=>{ if(e.key==="Escape"){ mis.forEach(x=>x.classList.remove("open")); $("#modal")?.classList.remove("open"); $("#drawer")?.classList.remove("open"); document.body.classList.remove("nav-open","f-open"); } });
  $(".burger")?.addEventListener("click",()=>{ const hb=$("header.site").getBoundingClientRect().bottom; document.documentElement.style.setProperty("--navtop",Math.max(0,hb)+"px"); document.body.classList.toggle("nav-open"); });
  $$(".lang > button").forEach(b=>b.addEventListener("click",e=>{ e.stopPropagation(); b.parentElement.classList.toggle("open"); }));
  $$(".js-open-saved").forEach(b=>b.addEventListener("click",()=>{ renderDrawer(); $("#drawer").classList.add("open"); }));
  $("#drawer .x")?.addEventListener("click",()=>$("#drawer").classList.remove("open"));
  $$(".js-search").forEach(b=>b.addEventListener("click",()=>{
    modal(`<span class="kicker">Search Visit Kos</span><h3>What are you looking for?</h3><form action="${R}restaurants.html" id="gs"><div class="fld"><input name="q" placeholder="e.g. seafood in Mastichari, Paradise Beach, sunset" autofocus></div></form><div id="gsr" style="margin-top:14px"></div>`);
    const i=$("#gs input"); i.focus(); i.addEventListener("input",()=>{ const q=i.value.trim().toLowerCase(); $("#gsr").innerHTML = q.length<2?"":VK.P.filter(p=>(p.name+" "+area(p)+" "+metaLine(p)+" "+(p.tags||[]).join(" ")).toLowerCase().includes(q)).slice(0,7).map(p=>`<a href="${url(p)}" style="display:flex;gap:12px;align-items:center;padding:8px 0;border-bottom:1px solid var(--rule)"><img src="${IMG(p.img,1)}" style="width:54px;height:42px;object-fit:cover" alt=""><span><b style="font-family:var(--serif);font-weight:500;font-size:17px">${esc(p.name)}</b><br><span class="small">${VK.TYPES[p.type].label} · ${esc(area(p))}</span></span></a>`).join("")||`<p class="small">No match. Try “beach”, “Zia” or “seafood”.</p>`; });
    $("#gs").addEventListener("submit",e=>{e.preventDefault(); const f=$("#gsr a"); if(f) location.href=f.href;});
  }));
  document.addEventListener("click",e=>{
    const s=e.target.closest("[data-save]"); if(s){e.preventDefault(); toggleSave(s.dataset.save);}
    const w=e.target.closest("[data-wa]"); if(w){e.preventDefault(); waModal(VK.byId(w.dataset.wa));}
    const t=e.target.closest("[data-ticket]"); if(t){e.preventDefault(); ticketModal(VK.EVENTS.find(x=>x.id===t.dataset.ticket));}
  });
  $$("form[data-news]").forEach(f=>f.addEventListener("submit",e=>{ e.preventDefault(); const em=$("input[type=email]",f); if(!/^\S+@\S+\.\S+$/.test(em.value)){em.focus();toast("Please enter a valid email");return;} f.outerHTML=`<p class="ok-msg">Thank you. Check your inbox to confirm your subscription (demo: nothing is sent).</p>`; }));
  updateBadge();
}

/* ---------- map ---------- */
function makeMap(el,places,o={}){
  if(!window.L||!el) return null;
  const map = L.map(el,{scrollWheelZoom:false,zoomControl:true,attributionControl:true}).setView(o.center||[36.83,27.13],o.zoom||10);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
  const layer = L.layerGroup().addTo(map); const markers={}; let lastB=null, touched=false;
  el.addEventListener("pointerdown",()=>touched=true);
  if(window.ResizeObserver) new ResizeObserver(()=>{ map.invalidateSize(); if(lastB && !touched) map.fitBounds(lastB); }).observe(el);
  function draw(list){
    layer.clearLayers();
    list.forEach((p,i)=>{
      const T=VK.TYPES[p.type]; const lab=o.numbered?String(i+1):T.letter;
      const icon=L.divIcon({className:"",html:`<div class="pin" style="background:${T.color}"><i>${lab}</i></div>`,iconSize:[30,30],iconAnchor:[15,30],popupAnchor:[0,-28]});
      const m=L.marker([p.lat,p.lng],{icon,title:p.name}).addTo(layer);
      m.bindPopup(`<div class="pop"><img src="${IMG(p.img,1)}" alt=""><div><span>${T.label} · ${esc(area(p))}</span><b>${esc(p.name)}</b><a href="${url(p)}">View details →</a></div></div>`);
      markers[p.id]=m;
    });
    if(o.fit!==false && list.length>1){ lastB=L.latLngBounds(list.map(p=>[p.lat,p.lng])).pad(.08); map.fitBounds(lastB); }
    if(o.route && list.length>1) L.polyline(list.map(p=>[p.lat,p.lng]),{color:"#B8235F",weight:2,dashArray:"6 6"}).addTo(layer);
  }
  draw(places);
  return {map,draw,markers};
}

/* ---------- AI travel assistant ---------- */
const CHAT_I18N = {
  en:{hi:"Hi! I'm Ariadne, the Visit Kos assistant. Ask me anything about the island — beaches, food, ferries, events — in English, Deutsch, Nederlands, Italiano or Türkçe.",ph:"Ask about Kos…",sug:["Best beach for kids?","Seafood with a sea view","How do I get to Bodrum?","What's on this month?","Plan 3 days for me"]},
  tr:{hi:"Merhaba! Ben Ariadne, Visit Kos asistanı. Ada hakkında her şeyi sorabilirsiniz: plajlar, yemek, feribot, etkinlikler.",ph:"Kos hakkında sorun…",sug:["Çocuklu aileye plaj?","Deniz manzaralı balık restoranı","Bodrum'a nasıl giderim?","Bu ay ne var?","3 günlük plan"]}
};
function detectLang(t){
  t=t.toLowerCase();
  if(/[ğışçöü]|nerede|nasıl|plaj|yemek|otel|merhaba|feribot|çocuk|balık|günlük|ne var/.test(t)) return "tr";
  if(/\b(wo|strand|essen|wie|fähre|kinder|hallo|gibt|heute)\b/.test(t)) return "de";
  if(/\b(waar|strand|eten|hoe|veerboot|kinderen|hallo)\b/.test(t)) return "nl";
  if(/\b(dove|spiaggia|mangiare|come|traghetto|bambini|ciao)\b/.test(t)) return "it";
  return "en";
}
const L10 = {
  en:{beach:"For families I'd pick these — shallow, sandy and calm most mornings:",eat:"Here are well-loved seafood spots with a view (sample listings):",stay:"A few places to stay, from boutique to family resorts:",ferry:"Ferries to Bodrum leave from Kos harbour several times a day in season; the crossing is short and you need a passport. Full timetable and other islands:",air:"Kos Airport “Hippocrates” (KGS) is about 25 km from Kos Town — roughly 30 minutes by taxi or transfer. More options:",rent:"You can rent cars, scooters and bikes — the island is very bike-friendly:",night:"For nights out, start in Kos Town or Kardamena:",event:"Coming up on Kos:",plan:"Here's a 3-day plan — town, mountains and the south coast:",hist:"Must-see history:",fb:"I can help with beaches, restaurants, hotels, ferries, rentals, events and itineraries. Try one of the suggestions below.",more:"See all",wa:"Want me to send this to the venue on WhatsApp? Open any place and tap “Book on WhatsApp”."},
  tr:{beach:"Aileler için önerim: sığ, kumlu ve sabahları sakin plajlar:",eat:"Deniz manzaralı, sevilen balık restoranları (örnek ilanlar):",stay:"Butikten aile otellerine konaklama seçenekleri:",ferry:"Bodrum feribotları sezonda Kos limanından günde birkaç kez kalkar; yolculuk kısa, pasaport gerekir. Tüm sefer bilgileri:",air:"Kos Havalimanı (KGS), Kos merkeze yaklaşık 25 km; taksi ile ~30 dakika. Diğer seçenekler:",rent:"Araba, scooter ve bisiklet kiralayabilirsiniz; ada bisiklete çok uygun:",night:"Gece hayatı için Kos merkez veya Kardamena:",event:"Kos'ta yaklaşan etkinlikler:",plan:"3 günlük plan: şehir, dağ köyleri ve güney sahili:",hist:"Mutlaka görülmesi gereken tarihi yerler:",fb:"Plaj, restoran, otel, feribot, kiralama, etkinlik ve gezi planı konusunda yardımcı olabilirim.",more:"Tümünü gör",wa:"İşletmeye WhatsApp'tan yazmak için herhangi bir yerin sayfasında “WhatsApp ile rezervasyon”a dokunun."},
  de:{beach:"Für Familien empfehle ich diese flachen Sandstrände:",eat:"Beliebte Fischrestaurants mit Meerblick (Beispiel-Einträge):",stay:"Unterkünfte vom Boutique-Hotel bis zum Familienresort:",ferry:"Fähren nach Bodrum fahren in der Saison mehrmals täglich ab Kos-Hafen; Reisepass nötig. Alle Verbindungen:",air:"Der Flughafen Kos (KGS) liegt ca. 25 km von Kos-Stadt entfernt, etwa 30 Minuten mit dem Taxi:",rent:"Autos, Roller und Fahrräder mieten — Kos ist sehr fahrradfreundlich:",night:"Nachtleben: Kos-Stadt oder Kardamena:",event:"Demnächst auf Kos:",plan:"Ein 3-Tage-Plan:",hist:"Geschichte, die Sie sehen sollten:",fb:"Ich helfe bei Stränden, Restaurants, Hotels, Fähren, Mietwagen, Events und Routen.",more:"Alle ansehen",wa:"Tippen Sie auf einer Detailseite auf „WhatsApp“, um direkt zu buchen."},
  nl:{beach:"Voor gezinnen raad ik deze ondiepe zandstranden aan:",eat:"Geliefde visrestaurants met zeezicht (voorbeeldvermeldingen):",stay:"Verblijven van boetiekhotel tot familieresort:",ferry:"Veerboten naar Bodrum vertrekken in het seizoen meerdere keren per dag vanuit de haven van Kos; paspoort nodig:",air:"De luchthaven van Kos (KGS) ligt op ca. 25 km van Kos-Stad, ongeveer 30 minuten met de taxi:",rent:"Huur een auto, scooter of fiets — Kos is erg fietsvriendelijk:",night:"Uitgaan: Kos-Stad of Kardamena:",event:"Binnenkort op Kos:",plan:"Een plan voor 3 dagen:",hist:"Geschiedenis die je moet zien:",fb:"Ik help met stranden, restaurants, hotels, veerboten, verhuur, evenementen en routes.",more:"Bekijk alles",wa:"Tik op een detailpagina op “WhatsApp” om direct te boeken."},
  it:{beach:"Per le famiglie consiglio queste spiagge sabbiose e poco profonde:",eat:"Ristoranti di pesce con vista mare (schede di esempio):",stay:"Dove dormire, dal boutique hotel al resort per famiglie:",ferry:"I traghetti per Bodrum partono dal porto di Kos più volte al giorno in stagione; serve il passaporto:",air:"L'aeroporto di Kos (KGS) dista circa 25 km da Kos città, circa 30 minuti in taxi:",rent:"Noleggio auto, scooter e bici — Kos è molto adatta alla bici:",night:"Vita notturna: Kos città o Kardamena:",event:"Prossimamente a Kos:",plan:"Un piano di 3 giorni:",hist:"Storia da non perdere:",fb:"Posso aiutarti con spiagge, ristoranti, hotel, traghetti, noleggi, eventi e itinerari.",more:"Vedi tutto",wa:"Tocca “WhatsApp” nella pagina di un locale per prenotare direttamente."}
};
function answer(q){
  const lg = detectLang(q), t=L10[lg]||L10.en, s=q.toLowerCase();
  const cards = arr=>`<div class="mini-cards">${arr.map(p=>`<a href="${url(p)}"><img src="${IMG(p.img,1)}" alt="">${esc(p.name)}<span class="small" style="margin-left:auto">${esc(area(p))}</span></a>`).join("")}</div>`;
  const has = re=>re.test(s);
  if(has(/beach|plaj|strand|spiaggia|swim|yüz|kid|child|çocuk|kinder|bambini|famil/)) return t.beach+cards(["tigaki-beach","mastichari-beach","paradise-beach"].map(VK.byId))+`<a href="${R}beaches.html">${t.more} →</a>`;
  if(has(/eat|food|restaurant|seafood|fish|yemek|restoran|balık|essen|fisch|eten|vis|mangiare|pesce|dinner|lunch|taverna|meze/)) return t.eat+cards(["thalassa-seafood","kefalos-fish-house","zia-sunset-terrace"].map(VK.byId))+`<a href="${R}restaurants.html">${t.more} →</a><br><br>${t.wa}`;
  if(has(/hotel|stay|otel|konak|unterkunft|verblijf|albergo|dormire|villa|resort/)) return t.stay+cards(["aegean-light-suites","zia-stone-houses","tigaki-dunes"].map(VK.byId))+`<a href="${R}hotels.html">${t.more} →</a>`;
  if(has(/ferry|feribot|bodrum|fähre|veerboot|traghett|kalymnos|nisyros|island hop|rhodes|piraeus/)) return t.ferry+` <a href="${R}getting-around.html#ferries">→</a>`+cards(["bodrum-day-trip","three-islands-cruise"].map(VK.byId));
  if(has(/airport|havaliman|flughafen|luchthaven|aeroporto|taxi|transfer|bus/)) return t.air+` <a href="${R}getting-around.html#airport">→</a>`;
  if(has(/rent|car|scooter|bike|kirala|araba|bisiklet|mieten|fahrrad|huur|fiets|noleggi|quad/)) return t.rent+cards(["island-wheels","moto-kos","pedal-kos"].map(VK.byId));
  if(has(/night|bar|club|party|gece|eğlence|nachtleben|uitgaan|notte|cocktail/)) return t.night+cards(["bar-street","blue-lagoon-club","aster-rooftop"].map(VK.byId));
  if(has(/event|etkinlik|festival|concert|what'?s on|this month|bu ay|veranstalt|evenement|eventi|konser/)) { const up=upcoming(3); return t.event+`<div class="mini-cards">${up.map(e=>`<a href="${R}events.html#${e.id}"><b style="font-family:var(--serif);font-weight:500;min-width:52px">${fmtDate(e.d)}</b>${esc(e.t)}</a>`).join("")}</div><a href="${R}events.html">${t.more} →</a>`; }
  if(has(/plan|itinerar|day|gün|tage|dagen|giorni|route|rota/)) return t.plan+cards(VK.ITIN["3"].days.map(d=>VK.byId(d.stops[0].id)))+`<a href="${R}itineraries.html?d=3">${t.more} →</a>`;
  if(has(/histor|tarih|geschichte|geschiedenis|storia|museum|castle|kale|ruin|hippocrat|ancient|antik/)) return t.hist+cards(["asklepieion","neratzia-castle","ancient-agora"].map(VK.byId));
  if(has(/^(hi|hello|hey|merhaba|selam|hallo|ciao|hoi)\b/)) return (CHAT_I18N[lg]||CHAT_I18N.en).hi;
  return t.fb;
}
function upcoming(n){ const today=new Date().toISOString().slice(0,10); return VK.EVENTS.filter(e=>(e.e||e.d)>=today).sort((a,b)=>a.d.localeCompare(b.d)).slice(0,n); }
function initChat(){
  const L = CHAT_I18N[LANG]||CHAT_I18N.en;
  const fab=document.createElement("button"); fab.className="chat-fab"; fab.setAttribute("aria-label","Open the Visit Kos travel assistant");
  fab.innerHTML=`<span class="dot"></span><svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg><span class="t">Ask Ariadne · 24/7</span>`;
  const box=document.createElement("div"); box.className="chat"; box.setAttribute("role","dialog"); box.setAttribute("aria-label","Travel assistant");
  box.innerHTML=`<div class="chat-h"><div class="av">A</div><div><b>Ariadne</b><span>AI travel assistant · EN DE NL IT TR</span></div><button class="x" aria-label="Close">×</button></div><div class="chat-b"></div><div class="chat-s">${L.sug.map(s=>`<button>${esc(s)}</button>`).join("")}</div><form class="chat-f"><input placeholder="${esc(L.ph)}" aria-label="Your question"><button>Send</button></form>`;
  document.body.append(fab,box);
  const body=$(".chat-b",box);
  const add=(h,who)=>{const d=document.createElement("div");d.className="msg "+who;d.innerHTML=h;body.appendChild(d);body.scrollTop=body.scrollHeight;};
  let started=false;
  const open=()=>{box.classList.add("open"); if(!started){started=true;add(esc(L.hi),"bot");} setTimeout(()=>$("input",box).focus(),50);};
  fab.onclick=()=>box.classList.contains("open")?box.classList.remove("open"):open();
  $(".x",box).onclick=()=>box.classList.remove("open");
  const ask=q=>{ if(!q.trim())return; add(esc(q),"me"); const ty=document.createElement("div");ty.className="msg bot typing";ty.innerHTML="<i></i><i></i><i></i>";body.appendChild(ty);body.scrollTop=body.scrollHeight; setTimeout(()=>{ty.remove();add(answer(q),"bot");},650+Math.random()*400); };
  $(".chat-f",box).addEventListener("submit",e=>{e.preventDefault();const i=$("input",box);ask(i.value);i.value="";});
  $$(".chat-s button",box).forEach(b=>b.onclick=()=>ask(b.textContent));
  $$("[data-open-chat]").forEach(b=>b.addEventListener("click",e=>{e.preventDefault();open(); if(b.dataset.openChat) ask(b.dataset.openChat);}));
}

/* ---------- i18n for home / chrome ---------- */
function applyI18n(){
  const D = window.VK_I18N && window.VK_I18N[LANG]; if(!D) return;
  $$("[data-i18n]").forEach(el=>{ const v=D[el.dataset.i18n]; if(v!=null) el.innerHTML=v; });
  $$("[data-i18n-ph]").forEach(el=>{ const v=D[el.dataset.i18nPh]; if(v!=null) el.placeholder=v; });
}

window.VKUI = {IMG,url,area,esc,priceHTML,isOpen,hoursText,metaLine,cardHTML,toggleSave,savedIds,toast,modal,waModal,ticketModal,fmtDate,makeMap,upcoming,athensNow,$,$$};
applyI18n(); initHeader(); initChat(); renderDrawer();
})();
