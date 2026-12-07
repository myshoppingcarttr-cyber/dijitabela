/* Place detail: restaurants, hotels, beaches, sights, tours, rentals */
(function(){
const {IMG,url,area,esc,priceHTML,isOpen,hoursText,metaLine,cardHTML,makeMap,savedIds,modal,$,$$}=VKUI;
const id = new URLSearchParams(location.search).get("id") || "thalassa-seafood";
const p = VK.byId(id) || VK.byId("thalassa-seafood");
const T = VK.TYPES[p.type];
const R = document.body.dataset.root;
const biz = ["restaurant","hotel","boat","activity","nightlife","rental"].includes(p.type);
document.title = `${p.name}, ${area(p)} · Visit Kos`;

function dist(a,b){const r=6371,dl=(b.lat-a.lat)*Math.PI/180,dn=(b.lng-a.lng)*Math.PI/180;const x=Math.sin(dl/2)**2+Math.cos(a.lat*Math.PI/180)*Math.cos(b.lat*Math.PI/180)*Math.sin(dn/2)**2;return 2*r*Math.asin(Math.sqrt(x));}
const north=["tigaki","marmari","mastichari","lambi","kos-town"].includes(p.area);
const wind = p.area==="therma"||p.area==="psalidi" ? "East coast: sheltered from the north wind, sunny in the morning." : north ? "North coast: exposed to the summer meltemi. Calmest in the morning." : "South coast: sheltered from the north wind, the best choice on windy days.";

/* long copy per type (editorial demo text) */
const COPY = {
 restaurant:[`${p.blurb}`,`The kitchen follows the season and the boats: expect island cheeses such as krasotyri, salads with capers and wild greens, and whatever the morning catch brings. Ask about the dish of the day and the house wine from local vineyards.`,`Book ahead for summer weekends and sunset tables. For groups or special diets, message the team on WhatsApp in advance.`],
 hotel:[`${p.blurb}`,`Rooms are bright and simple in the island style: lime-washed walls, linen, wood and a balcony or terrace. Breakfast leans on Greek yoghurt, honey, pies and fruit from local producers.`,`The team can arrange airport transfers, car and bike rental and boat trips. Ask about early check-in for morning flights.`],
 beach:[`${p.blurb}`,`${wind} Bring water shoes if you plan to explore the rocks, and arrive before 10:00 in July and August for the best spot.`,`As with every beach on Kos, please take your rubbish home and respect any protected dunes and sea turtle nesting signs.`],
 attraction:[`${p.blurb}`,`Allow ${p.dur||"an hour"} and bring water and a hat in summer; there is little shade at most archaeological sites. Opening hours change with the season, so check before you go.`,`Combine it with nearby places to make a half-day loop: see the suggestions below the map.`],
 boat:[`${p.blurb}`,`Boats leave in the morning and return late afternoon. Bring swimwear, a towel, sun protection and cash for drinks on board. Departures depend on the weather; operators refund cancelled trips.`,`Children usually travel at a reduced price. Ask about pick-up from your hotel.`],
 activity:[`${p.blurb}`,`Suitable for most fitness levels unless noted. Equipment and insurance are included; tell the organiser about any health conditions when booking.`,`Book a day ahead in high season, especially for small-group sessions.`],
 nightlife:[`${p.blurb}`,`Things start late: dinner around 21:00, bars after 23:00 and clubs after midnight. Dress is relaxed; please drink responsibly and take a licensed taxi home.`,`Check the events calendar for DJ nights and live music.`],
 rental:[`${p.blurb}`,`You'll need a valid licence for the vehicle category; non-EU visitors may need an International Driving Permit. Helmets are compulsory on scooters and quads.`,`Ask about delivery to your hotel, the airport or the port, and check the insurance excess before you sign.`]
};

/* reviews (sample) */
const RV=[["Anna, Germany","June 2026",5,"Exactly what we hoped for. Friendly team, beautiful setting, we came back twice."],["Mark, Netherlands","May 2026",4,"Very good. A little busy at sunset, so book ahead."],["Elif, Türkiye","September 2026",5,"A highlight of our week on Kos. Highly recommended."]];

/* nearby */
const near = VK.P.filter(x=>x.id!==p.id).map(x=>({x,d:dist(p,x)})).sort((a,b)=>a.d-b.d).slice(0,6);

/* info box rows */
const rows=[["Type",metaLine(p)],["Area",area(p)]];
if(p.price) rows.push(["Price",priceHTML(p.price)]);
if(p.from) rows.push(["From",`€${p.from} per person`]);
if(p.dur) rows.push(["Duration",esc(p.dur)]);
if(p.hours){ const o=isOpen(p); rows.push(["Hours",`${hoursText(p)}<br><b style="color:${o?"#22744a":"#8a5a10"}">${o?"Open now":"Closed now"}</b> <span class="small">(Kos time)</span>`]); }
if(p.type==="beach") rows.push(["Wind",wind.split(":")[0]]);
if(p.tags) rows.push(["Highlights",p.tags.map(esc).join(" · ")]);
rows.push(["Location",`${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}`]);

const tierBadge = p.tier==="premium"?`<span class="kicker b">Premium partner</span>`:p.tier==="featured"?`<span class="kicker">Featured partner</span>`:"";
const saved = savedIds().includes(p.id);
const gal = (p.gal||[p.img]);

let html = `
<section class="wrap" style="padding-top:34px">
 <div class="crumbs small"><a href="${R}index.html">Home</a> / <a href="${R}${T.page}">${T.plural}</a> / ${esc(p.name)}</div>
 <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap;margin-top:18px">
  <div><span class="kicker">${esc(T.label)} · ${esc(area(p))}</span> ${tierBadge}<h1 style="font-size:clamp(40px,6vw,80px);margin-top:10px">${esc(p.name)}</h1>
  ${p.rating?`<p style="margin:10px 0 0;font-size:15px"><b class="serif" style="font-size:22px">${p.rating.toFixed(1)}</b> <span style="color:var(--bouga)">★★★★★</span> <span class="small">sample rating · ${p.reviews} sample reviews</span></p>`:""}</div>
  <div style="display:flex;gap:8px"><button class="btn sm" data-save="${p.id}" aria-pressed="${saved}">♥ Save</button><button class="btn sm" id="share">Share</button></div>
 </div>
 <div class="gal">${gal.slice(0,3).map((g,i)=>`<button data-lb="${i}" aria-label="Open photo ${i+1}"><img src="${IMG(g,i>0)}" alt="${esc(p.name)} photo ${i+1}" ${i?'loading="lazy"':""}>${i===2&&gal.length>3?`<span class="more">+${gal.length-3} · View gallery</span>`:""}</button>`).join("")}</div>
</section>
<div class="wrap det">
 <div class="body">
  ${COPY[p.type].map((t,i)=>i===0?`<p class="lede" style="font-size:22px;font-family:var(--serif);color:var(--ink)">${esc(t)}</p>`:`<p>${esc(t)}</p>`).join("")}
  ${p.type==="beach"?`<h2>Facilities</h2><div class="amen">${[["sunbeds","Sunbeds & umbrellas"],["food","Taverna / beach bar"],["water","Watersports"],["shallow","Shallow entry"],["parking","Parking nearby"],["wild","Natural surroundings"]].map(([k,l])=>`<div class="${p.am[k]?"":"off"}"><svg viewBox="0 0 24 24"><path d="M5 12l4 4 10-10"/></svg>${l}</div>`).join("")}</div><div class="notice">${esc(wind)}</div>`:""}
  ${p.hours?`<h2>Opening hours</h2><table class="hours">${["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"].map(d=>`<tr class="${d.startsWith(VKUI.athensNow().wd)?"today":""}"><td>${d}</td><td style="text-align:right">${hoursText(p)}</td></tr>`).join("")}</table><p class="small">Seasonal hours (April–October). Updated by the venue.</p>`:""}
  ${p.rating?`<h2>Guest reviews</h2><div class="notice">Sample reviews for the demo. On the live site only verified guests can review, and venues can reply from their dashboard.</div>
  <div class="score"><div class="big">${p.rating.toFixed(1)}</div><div style="flex:1">${[5,4,3,2,1].map((s,i)=>`<div class="rbar"><span>${s} stars</span><i><b style="width:${[72,20,5,2,1][i]}%"></b></i><span>${[72,20,5,2,1][i]}%</span></div>`).join("")}</div></div>
  <div class="reviews">${RV.map(r=>`<div class="rv"><b>${r[0]}</b> <span class="small">· ${r[1]}</span><div class="st">${"★".repeat(r[2])}${"☆".repeat(5-r[2])}</div><p>${esc(r[3])}</p></div>`).join("")}</div>
  <button class="btn sm" style="margin-top:20px" onclick="VKUI.toast('Demo: review form opens for verified guests')">Write a review</button>`:""}
  <h2>Nearby</h2><div class="cards" style="grid-template-columns:repeat(2,1fr)">${near.slice(0,4).map(n=>cardHTML(n.x)).join("")}</div>
  <div style="margin-top:22px" class="small">${near.map(n=>`<a class="link" style="margin-right:14px;display:inline-block;margin-bottom:8px" href="${url(n.x)}">${esc(n.x.name)} · ${n.d<1?Math.round(n.d*1000)+" m":n.d.toFixed(1)+" km"}</a>`).join("")}</div>
 </div>
 <aside class="infobox">
  <dl>${rows.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>
  <div class="mini" id="mini"></div>
  <div class="acts">
   ${biz?`<button class="btn wa" data-wa="${p.id}">${p.type==="restaurant"?"Book a table on WhatsApp":p.type==="hotel"?"Ask availability on WhatsApp":"Book on WhatsApp"}</button>`:""}
   ${p.type==="hotel"?`<button class="btn solid" onclick="VKUI.toast('Demo: opens the hotel booking engine with live prices')">Check prices &amp; book</button>`:""}
   ${p.type==="boat"||p.type==="activity"?`<button class="btn solid" onclick="VKUI.toast('Demo: secure online booking with instant confirmation')">Book online</button>`:""}
   <a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}">Get directions</a>
   ${biz?`<a class="small" href="${R}list-your-business.html" style="text-align:center">Is this your business? Claim this listing</a>`:""}
  </div>
 </aside>
</div>`;
$("#place").innerHTML = html;

/* JSON-LD for SEO / AI search */
const ld = {"@context":"https://schema.org","@type":{restaurant:"Restaurant",hotel:"Hotel",beach:"Beach",attraction:"TouristAttraction",boat:"TouristTrip",activity:"TouristTrip",nightlife:"BarOrPub",rental:"AutoRental"}[p.type],"name":p.name,"description":p.blurb,"geo":{"@type":"GeoCoordinates","latitude":p.lat,"longitude":p.lng},"address":{"@type":"PostalAddress","addressLocality":area(p),"addressRegion":"Kos","addressCountry":"GR"},"image":location.origin+location.pathname.replace(/[^/]*$/,"")+IMG(p.img)};
if(p.cuisine) ld.servesCuisine=p.cuisine; if(p.price) ld.priceRange="€".repeat(p.price);
const s=document.createElement("script"); s.type="application/ld+json"; s.textContent=JSON.stringify(ld); document.head.appendChild(s);

/* mini map */
const mm = makeMap($("#mini"),[p],{center:[p.lat,p.lng],zoom:13,fit:false});

/* lightbox */
let li=0; function lb(i){ li=(i+gal.length)%gal.length; const m=modal(`<img src="${IMG(gal[li])}" alt="${esc(p.name)}"><div class="cap" style="display:flex;justify-content:space-between"><span>${li+1} / ${gal.length} · ${esc(p.name)}</span><span><button data-nav="-1" style="color:#fff;margin-right:14px">← Prev</button><button data-nav="1" style="color:#fff">Next →</button></span></div>`,"lightbox"); $$("[data-nav]",m).forEach(b=>b.onclick=()=>lb(li+ +b.dataset.nav)); }
$$("[data-lb]").forEach(b=>b.onclick=()=>lb(+b.dataset.lb));
$("#share").onclick=async()=>{ try{ if(navigator.share) await navigator.share({title:p.name,url:location.href}); else { await navigator.clipboard.writeText(location.href); VKUI.toast("Link copied"); } }catch(e){} };
})();
