(function(){const {esc,url,makeMap,$,$$,IMG}=VKUI;
let d=new URLSearchParams(location.search).get("d")||"1"; if(!VK.ITIN[d])d="1"; let M=null;
function draw(){ $$("#itabs button").forEach(b=>b.setAttribute("aria-selected",b.dataset.d===d)); const I=VK.ITIN[d]; const days=I.stops?[{d:"",stops:I.stops}]:I.days; const all=[];
 let n=0; let h=`<h2 style="font-size:44px">${esc(I.title)}</h2><p class="lede" style="margin:8px 0 34px">${esc(I.sub)}</p>`;
 days.forEach(day=>{ if(day.d)h+=`<div class="day">${esc(day.d)}</div>`; h+=`<ol class="tl">`+day.stops.map(s=>{n++;all.push(VK.byId(s.id));const p=VK.byId(s.id);return `<li><span class="n">${n}</span><div><span class="tm">${esc(s.tm)}</span><h4>${esc(s.t)}</h4><p>${esc(s.p)}</p><a href="${url(p)}" style="display:flex;gap:12px;align-items:center;margin-top:10px;border:1px solid var(--rule);background:var(--paper);padding:8px"><img src="${IMG(p.img,1)}" alt="" style="width:64px;height:48px;object-fit:cover"><span><b style="font-family:var(--serif);font-weight:500">${esc(p.name)}</b><br><span class="small">${VK.TYPES[p.type].label} · ${esc(VKUI.area(p))}</span></span></a></div></li>`}).join("")+`</ol>`; });
 h+=`<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px"><button class="btn solid" id="isave">Save all stops to my trip</button><button class="btn" data-open-chat="Plan ${d} days for me">Adapt with the AI assistant</button><button class="btn" onclick="window.print()">Print / PDF</button></div>`;
 $("#itl").innerHTML=h; $$("#itl [data-open-chat]").forEach(b=>b.onclick=()=>document.querySelector(".chat-fab").click());
 $("#isave").onclick=()=>{const a=VKUI.savedIds();all.forEach(p=>{if(!a.includes(p.id))a.push(p.id)});localStorage.setItem("vk-saved",JSON.stringify(a));VKUI.toast(all.length+" stops saved to your trip");document.querySelectorAll(".js-saved-n").forEach(b=>{b.textContent=a.length;b.dataset.n=a.length});};
 const uniq=[...new Map(all.map(p=>[p.id,p])).values()];
 if(!M)M=makeMap($("#imap"),uniq,{numbered:true,route:true}); else M.draw(uniq);
 history.replaceState(null,"","?d="+d);}
$$("#itabs button").forEach(b=>b.onclick=()=>{d=b.dataset.d;draw();});
draw();})();