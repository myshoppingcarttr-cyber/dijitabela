/* Generic listing page: filters + sort + grid/map view. Config in window.LISTING */
(function(){
const C = window.LISTING; const {cardHTML,makeMap,isOpen,area,esc,$,$$}=VKUI;
const all = VK.P.filter(p=>C.types.includes(p.type));
const qs = new URLSearchParams(location.search);
const st = {q:qs.get("q")||"", groups:{}, price:new Set(), open:qs.get("open")==="1", sort:"rec", view:"grid", toggles:new Set()};
C.groups.forEach(g=>{ st.groups[g.key]=new Set(); const v=qs.get(g.param||g.key); if(v) v.split(",").forEach(x=>st.groups[g.key].add(x)); });

/* build filter panel */
const fp = $("#filters");
let h = `<div class="fclose" style="display:none;justify-content:space-between;align-items:center;margin-bottom:10px"><b class="serif" style="font-size:26px">Filters</b><button class="icon-btn" data-fclose aria-label="Close filters" style="font-size:24px">×</button></div>`;
h += `<h4>Search</h4><div class="q"><input id="fq" type="search" placeholder="${esc(C.searchPh)}" value="${esc(st.q)}" aria-label="Search"></div>`;
if(C.openNow) h += `<h4>Availability</h4><label class="switch"><input type="checkbox" id="fopen" ${st.open?"checked":""}> Open now <span class="small" id="athens"></span></label>`;
C.groups.forEach(g=>{
  const vals = g.values || [...new Set(all.map(g.get).flat())].sort();
  h += `<h4>${g.label}</h4>` + vals.map(v=>{ const val=Array.isArray(v)?v[0]:v, lab=Array.isArray(v)?v[1]:(g.labelOf?g.labelOf(v):v); const n=all.filter(p=>[].concat(g.get(p)).includes(val)).length;
    return `<label class="ck"><input type="checkbox" data-g="${g.key}" value="${esc(val)}" ${st.groups[g.key].has(val)?"checked":""}> ${esc(lab)} <small>${n}</small></label>`; }).join("");
});
if(C.price) h += `<h4>Price range</h4><div class="pr-seg">${[1,2,3,4].map(n=>`<button data-pr="${n}" aria-pressed="false">${"€".repeat(n)}</button>`).join("")}</div>`;
if(C.toggles) h += `<h4>${C.togglesLabel}</h4>` + C.toggles.map(([k,l])=>`<label class="ck"><input type="checkbox" data-t="${k}"> ${l} <small>${all.filter(p=>C.toggleTest(p,k)).length}</small></label>`).join("");
h += `<div style="margin-top:26px;display:grid;gap:8px"><button class="btn sm" id="freset" style="justify-content:center">Clear all filters</button><button class="btn solid sm mob-only" data-fclose style="justify-content:center">Show <span class="js-n"></span> results</button></div>`;
fp.innerHTML = h;
if($("#athens")){ const n=VKUI.athensNow(); $("#athens").textContent=`(Kos time ${String(n.h).padStart(2,"0")}:${String(n.m).padStart(2,"0")})`; }
if(innerWidth>960) $$(".mob-only",fp).forEach(b=>b.style.display="none");

/* toolbar */
$("#toolbar").innerHTML = `<div class="cnt"><span class="js-n"></span> <i>${C.noun}</i></div><div class="r"><button class="btn sm mob-filter" data-fopen>Filters</button>
<label class="sr" for="fsort">Sort</label><select id="fsort"><option value="rec">Recommended</option><option value="rating">Highest rated</option>${C.price?`<option value="plo">Price: low to high</option><option value="phi">Price: high to low</option>`:""}<option value="name">A–Z</option></select>
<div class="vt" role="group" aria-label="View"><button data-v="grid" aria-pressed="true">Cards</button><button data-v="map" aria-pressed="false">Map</button></div></div>`;

let M=null;
function filtered(){
  const q=st.q.trim().toLowerCase();
  let r = all.filter(p=>{
    if(q && !(p.name+" "+area(p)+" "+VKUI.metaLine(p)+" "+(p.tags||[]).join(" ")+" "+p.blurb).toLowerCase().includes(q)) return false;
    for(const g of C.groups){ const s=st.groups[g.key]; if(s.size && ![].concat(g.get(p)).some(v=>s.has(v))) return false; }
    if(st.price.size && !st.price.has(p.price)) return false;
    if(st.open && isOpen(p)!==true) return false;
    for(const t of st.toggles) if(!C.toggleTest(p,t)) return false;
    return true;
  });
  const tierW = p=>p.tier==="premium"?2:p.tier==="featured"?1:0;
  const S = {rec:(a,b)=>tierW(b)-tierW(a)||(b.rating||0)-(a.rating||0), rating:(a,b)=>(b.rating||0)-(a.rating||0), plo:(a,b)=>a.price-b.price, phi:(a,b)=>b.price-a.price, name:(a,b)=>a.name.localeCompare(b.name)};
  return r.sort(S[st.sort]);
}
function chipsActive(){
  const a=[]; if(st.q) a.push(["q","",`“${st.q}”`]); if(st.open) a.push(["open","","Open now"]);
  C.groups.forEach(g=>st.groups[g.key].forEach(v=>a.push(["g",g.key+"|"+v,g.labelOf?g.labelOf(v):(VK.AREAS[v]?.name||v)])));
  st.price.forEach(n=>a.push(["p",n,"€".repeat(n)])); st.toggles.forEach(t=>a.push(["t",t,(C.toggles.find(x=>x[0]===t)||[])[1]]));
  $("#activef").innerHTML=a.map(([k,v,l])=>`<button data-rm="${k}" data-v="${esc(v)}">${esc(l)}</button>`).join("");
}
function render(){
  const r=filtered(); $$(".js-n").forEach(e=>e.textContent=r.length);
  chipsActive();
  const g=$("#grid"); const mp=$("#lmap");
  if(st.view==="grid"){ g.hidden=false; mp.hidden=true; g.innerHTML = r.length? r.map(p=>cardHTML(p)).join("") : `<div class="empty"><h3>No matches</h3><p>Try removing a filter, or ask our assistant.</p><button class="btn sm" data-open-chat="${esc(C.noun)}">Ask Ariadne</button></div>`;
    $$("[data-open-chat]",g).forEach(b=>b.onclick=()=>document.querySelector(".chat-fab").click()); }
  else { g.hidden=true; mp.hidden=false; if(!M) M=makeMap(mp,r,{}); else M.draw(r); setTimeout(()=>M&&M.map.invalidateSize(),60); }
  const u=new URLSearchParams(); if(st.q)u.set("q",st.q); if(st.open)u.set("open","1"); C.groups.forEach(g=>{if(st.groups[g.key].size)u.set(g.param||g.key,[...st.groups[g.key]].join(","));});
  history.replaceState(null,"",location.pathname+(u.toString()?"?"+u:"")+location.hash);
}
/* events */
$("#fq").addEventListener("input",e=>{st.q=e.target.value;render();});
$("#fopen")?.addEventListener("change",e=>{st.open=e.target.checked;render();});
fp.addEventListener("change",e=>{ const i=e.target; if(i.dataset.g){ i.checked?st.groups[i.dataset.g].add(i.value):st.groups[i.dataset.g].delete(i.value); render(); } if(i.dataset.t){ i.checked?st.toggles.add(i.dataset.t):st.toggles.delete(i.dataset.t); render(); } });
fp.addEventListener("click",e=>{ const b=e.target.closest("[data-pr]"); if(b){ const n=+b.dataset.pr; st.price.has(n)?st.price.delete(n):st.price.add(n); b.setAttribute("aria-pressed",st.price.has(n)); render(); } });
$("#freset").onclick=()=>{ st.q="";st.open=false;st.price.clear();st.toggles.clear();Object.values(st.groups).forEach(s=>s.clear()); $$("input[type=checkbox]",fp).forEach(i=>i.checked=false); $("#fq").value=""; $$("[data-pr]",fp).forEach(b=>b.setAttribute("aria-pressed","false")); render(); };
$("#fsort").onchange=e=>{st.sort=e.target.value;render();};
$$(".vt button").forEach(b=>b.onclick=()=>{ st.view=b.dataset.v; $$(".vt button").forEach(x=>x.setAttribute("aria-pressed",x===b)); render(); });
$("#activef").addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b)return; const k=b.dataset.rm,v=b.dataset.v;
  if(k==="q"){st.q="";$("#fq").value="";} if(k==="open"){st.open=false; if($("#fopen"))$("#fopen").checked=false;}
  if(k==="g"){const [gk,val]=v.split("|"); st.groups[gk].delete(val); const i=fp.querySelector(`input[data-g="${gk}"][value="${CSS.escape(val)}"]`); if(i)i.checked=false;}
  if(k==="p"){st.price.delete(+v); fp.querySelector(`[data-pr="${v}"]`).setAttribute("aria-pressed","false");}
  if(k==="t"){st.toggles.delete(v); fp.querySelector(`[data-t="${v}"]`).checked=false;}
  render(); });
document.addEventListener("click",e=>{ if(e.target.closest("[data-fopen]")) document.body.classList.add("f-open"); if(e.target.closest("[data-fclose]")) document.body.classList.remove("f-open"); });
if(C.after) C.after();
render();
})();
