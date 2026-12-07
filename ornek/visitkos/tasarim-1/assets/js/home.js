
(function(){
const {IMG,url,area,esc,cardHTML,makeMap,fmtDate,upcoming,$,$$}=VKUI;
const T=k=>(window.VK_I18N&&VK_I18N[document.documentElement.lang]&&VK_I18N[document.documentElement.lang][k])||null;
// counts
$$(".js-count").forEach(el=>{const n=VK.of(el.dataset.type).length; el.textContent=n+" "+(T("places")||"places");});
// search
const sel=$("#hsearch select"); Object.entries(VK.AREAS).forEach(([k,a])=>sel.insertAdjacentHTML("beforeend",`<option value="${k}">${a.name}</option>`));
$("#hsearch").addEventListener("submit",e=>{e.preventDefault();const q=e.target.q.value.trim(),ar=e.target.area.value,lq=q.toLowerCase();
 let pg="restaurants.html"; if(/hotel|stay|villa|otel|apart/.test(lq))pg="hotels.html"; else if(/beach|plaj|strand|spiaggia/.test(lq))pg="beaches.html"; else if(/boat|tour|sight|night|bar|club|activ|castle|tekne/.test(lq))pg="things-to-do.html"; else if(/rent|car|scooter|ferry|airport/.test(lq))pg="getting-around.html";
 const p=new URLSearchParams(); const generic=/^(restaurants?|hotels?|beaches?|boat tours?|nightlife|car rental)$/i.test(q); if(q&&!generic)p.set("q",q); if(ar)p.set("area",ar);
 if(e.target.when.value)p.set("when",e.target.when.value);
 location.href=document.body.dataset.root+pg+(p.toString()?"?"+p:"");});
// listing chips
const F=[["all","All picks",p=>["restaurant","hotel"].includes(p.type)],["restaurant","Restaurants",p=>p.type==="restaurant"],["hotel","Hotels",p=>p.type==="hotel"],["seafood","Seafood",p=>p.cuisine==="Seafood"],["taverna","Greek taverna",p=>p.cuisine==="Greek taverna"],["view","Sea & sunset views",p=>(p.tags||[]).some(t=>/view|sea|sunset|beachfront/i.test(t))],["budget","Budget €",p=>p.price===1],["luxury","Luxury €€€€",p=>p.price===4]];
const hc=$("#homechips"); hc.innerHTML=F.map(([k,l],i)=>`<button class="chip" aria-pressed="${i===0}" data-k="${k}">${l} <span class="c">${VK.P.filter(F[i][2]).length}</span></button>`).join("");
function drawCards(k){const f=F.find(x=>x[0]===k)[2]; let list=VK.P.filter(f).sort((a,b)=>(b.tier?1:0)-(a.tier?1:0)||b.rating-a.rating).slice(0,6); $("#homecards").innerHTML=list.map(p=>cardHTML(p)).join("");
 $("#l-all").href=document.body.dataset.root+(k==="hotel"||k==="luxury"?"hotels.html":"restaurants.html");}
hc.addEventListener("click",e=>{const b=e.target.closest(".chip");if(!b)return;$$(".chip",hc).forEach(x=>x.setAttribute("aria-pressed",x===b));drawCards(b.dataset.k);});
drawCards("all");
// beaches
$("#beachtrack").innerHTML=VK.of("beach").map(p=>`<a class="beach" href="${url(p)}"><div class="im"><img loading="lazy" src="${IMG(p.img,1)}" alt="${esc(p.name)} beach"><span class="tag">${esc(p.vibe)}</span></div><h3>${esc(p.name)}</h3><div class="meta"><span>${esc(area(p))}</span><span>${esc(p.sand)}</span><span>${p.am.shallow?"Shallow water":p.am.wild?"Natural":"Deeper water"}</span></div></a>`).join("");
$$("[data-car]").forEach(b=>b.onclick=()=>{const t=$("#beachtrack");t.scrollBy({left:(+b.dataset.car)*t.clientWidth*.8,behavior:"smooth"});});
// map
const MT=[["all","All"],["beach","Beaches"],["restaurant","Eat"],["hotel","Stay"],["attraction","Sights"],["boat","Boat tours"],["nightlife","Night"]];
$("#mapfilters").innerHTML=MT.map(([k,l],i)=>`<button class="chip" aria-pressed="${i===0}" data-k="${k}">${l}</button>`).join("");
$("#legend").innerHTML=Object.entries(VK.TYPES).map(([k,t])=>`<span><i style="background:${t.color}"></i>${t.plural}</span>`).join("");
const M=makeMap($("#map"),VK.P,{zoom:10});
function drawList(k){const list=VK.P.filter(p=>k==="all"||p.type===k); $("#mapitems").innerHTML=list.map(p=>`<button class="pl" data-id="${p.id}"><img src="${IMG(p.img,1)}" alt="" loading="lazy"><span><b>${esc(p.name)}</b><span>${VK.TYPES[p.type].label} · ${esc(area(p))}</span></span></button>`).join(""); M&&M.draw(list);}
$("#mapfilters").addEventListener("click",e=>{const b=e.target.closest(".chip");if(!b)return;$$("#mapfilters .chip").forEach(x=>x.setAttribute("aria-pressed",x===b));drawList(b.dataset.k);});
$("#mapitems").addEventListener("click",e=>{const b=e.target.closest(".pl");if(!b||!M)return;$$("#mapitems .pl").forEach(x=>x.classList.toggle("on",x===b));const m=M.markers[b.dataset.id];M.map.setView(m.getLatLng(),13);m.openPopup(); if(innerWidth<961) $("#map").scrollIntoView({behavior:"smooth",block:"center"});});
drawList("all");
// events
$("#evstrip").innerHTML=upcoming(4).map(e=>{const d=new Date(e.d+"T12:00");return `<div class="ev"><div class="d"><b>${d.getDate()}</b><span>${d.toLocaleDateString("en-GB",{month:"short"})}</span></div><div><span class="k">${e.cat}</span><h3><a href="${document.body.dataset.root}events.html#${e.id}">${esc(e.t)}</a></h3><p>${esc(e.where)} · ${esc(e.blurb)}</p>${e.tk?`<button class="link" data-ticket="${e.id}" style="margin-top:8px">Tickets</button>`:""}</div></div>`}).join("");
// moods
const MO=[["swimming","Swim",["paradise-beach","agios-stefanos","therma-beach"]],["sailing","Sail",["three-islands-cruise","sunset-sailing","nisyros-volcano"]],["history","History",["asklepieion","neratzia-castle","ancient-agora"]],["adventure","Adventure",["marmari-windsurf","dikeos-hike","jeep-safari"]],["dancing","Night out",["blue-lagoon-club","aster-rooftop","marmari-sunset-bar"]],["nature","Nature",["plaka-forest","zia-village","kefalos-west"]]];
$("#moods").innerHTML=MO.map(([w,l],i)=>`<button class="chip" aria-pressed="${i===0}" data-w="${w}">${l}</button>`).join("");
function mood(w){const m=MO.find(x=>x[0]===w);$("#moodword").textContent=T("mood_"+w)||w;$("#moodcards").innerHTML=m[2].map(VK.byId).map(p=>cardHTML(p)).join("");}
$("#moods").addEventListener("click",e=>{const b=e.target.closest(".chip");if(!b)return;$$("#moods .chip").forEach(x=>x.setAttribute("aria-pressed",x===b));mood(b.dataset.w);});
mood("swimming");
// itineraries
function itin(d){const I=VK.ITIN[d];let h="";const stops=[];
 if(I.stops){h=`<ol class="tl">`+I.stops.map((s,i)=>{stops.push(s);return `<li><span class="n">${i+1}</span><div><span class="tm">${s.tm}</span><h4>${esc(s.t)}</h4><p>${esc(s.p)}</p></div></li>`}).join("")+`</ol>`;}
 else{h=I.days.slice(0,d==="7"?4:3).map(day=>`<div class="day">${esc(day.d)}</div><ol class="tl">`+day.stops.map((s,i)=>{stops.push(s);return `<li><span class="n">${i+1}</span><div><span class="tm">${s.tm}</span><h4>${esc(s.t)}</h4><p>${esc(s.p)}</p></div></li>`}).join("")+`</ol>`).join("")+(d==="7"?`<p><a class="link arrow" href="${document.body.dataset.root}itineraries.html?d=7">Days 5–7: villages, volcano &amp; the south</a></p>`:"");}
 $("#itin-tl").innerHTML=`<h3 style="font-size:30px;margin-bottom:4px">${esc(I.title)}</h3><p class="small" style="margin:0 0 26px">${esc(I.sub)}</p>`+h;
 const p=VK.byId(stops[0].id); $("#itin-img").src=IMG(VK.byId(stops[stops.length-1].id).img); $("#itin-cap").textContent=VK.byId(stops[stops.length-1].id).name;}
$$(".itin-tabs button").forEach(b=>b.onclick=()=>{$$(".itin-tabs button").forEach(x=>x.setAttribute("aria-selected",x===b));itin(b.dataset.d);});
itin("1");
// editorial
$("#edgrid").innerHTML=VK.POSTS.slice(0,3).map(p=>`<a class="post" href="${document.body.dataset.root}article.html?id=${p.id}"><div class="im"><img loading="lazy" src="${IMG(p.img,1)}" alt=""></div><span class="kicker">${esc(p.k)} · ${p.min} min read</span><h3>${esc(p.t)}</h3><p>${esc(p.ex)}</p></a>`).join("");
})();
