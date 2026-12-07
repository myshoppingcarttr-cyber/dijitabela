(function(){const {esc,$,$$,fmtDate}=VKUI;
const CATS=[["all","All"],["culture","Culture"],["music","Music"],["food","Food & wine"],["sport","Sport"],["tradition","Tradition"]];
let cat="all"; const now=new Date(); let y=now.getFullYear(), m=now.getMonth();
const hashEv=location.hash.slice(1); const he=VK.EVENTS.find(e=>e.id===hashEv); if(he){const d=new Date(he.d+"T12:00");y=d.getFullYear();m=d.getMonth();}
$("#evcats").innerHTML=CATS.map(([k,l],i)=>`<button class="chip" aria-pressed="${i===0}" data-c="${k}">${l}</button>`).join("");
$("#evcats").onclick=e=>{const b=e.target.closest(".chip");if(!b)return;cat=b.dataset.c;$$("#evcats .chip").forEach(x=>x.setAttribute("aria-pressed",x===b));draw();};
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
function occ(e,ds){ if(e.rep==="sat"){const d=new Date(ds+"T12:00"); return d.getDay()===6 && ds>=e.d && ds<="2027-10-31";} return ds>=e.d && ds<=(e.e||e.d); }
function evs(){return VK.EVENTS.filter(e=>cat==="all"||e.cat===cat);}
function draw(){
 const first=new Date(y,m,1), start=(first.getDay()+6)%7, days=new Date(y,m+1,0).getDate(), today=iso(new Date());
 const name=first.toLocaleDateString("en-GB",{month:"long",year:"numeric"});
 let h=`<div class="cal-h"><button data-m="-1" aria-label="Previous month">←</button><b>${name}</b><button data-m="1" aria-label="Next month">→</button></div>${(()=>{const ms=iso(first),me=iso(new Date(y,m+1,0));const on=evs().filter(e=>e.e&&e.d<=me&&e.e>=ms);return on.length?`<div class="cal-ongoing"><b>Running this month</b>${on.map(e=>`<button data-ev="${e.id}">${esc(e.t)} · until ${fmtDate(e.e)}</button>`).join("")}</div>`:""})()}<div class="cal-g">`+["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d=>`<div class="dn">${d}</div>`).join("");
 for(let i=0;i<42;i++){const d=new Date(y,m,1-start+i); const ds=iso(d); const inm=d.getMonth()===m; if(i>=35&&!inm&&d.getDate()<8&&i%7===0)break;
  const es=evs().filter(e=>occ(e,ds) && (!e.e || ds===e.d || (ds===e.e)));
  h+=`<div class="c ${inm?"":"o"} ${ds===today?"t":""}"><span class="dd">${d.getDate()}</span>${inm?es.map(e=>`<button class="e ${e.cat}" data-ev="${e.id}" title="${esc(e.t)}">${esc(e.t)}</button>`).join(""):""}</div>`;}
 $("#cal").innerHTML=h+"</div>";
 $$("#cal [data-m]").forEach(b=>b.onclick=()=>{m+=+b.dataset.m;if(m<0){m=11;y--}if(m>11){m=0;y++}draw();});
 $$("#cal [data-ev]").forEach(b=>b.onclick=()=>document.getElementById("li-"+b.dataset.ev)?.scrollIntoView({behavior:"smooth",block:"center"}));
 // list for month
 const ms=iso(first), me=iso(new Date(y,m+1,0));
 const list=evs().filter(e=> e.rep? true : (e.d<=me && (e.e||e.d)>=ms)).map(e=>{ if(!e.rep) return e; let d=new Date(Math.max(new Date(e.d+"T12:00"),first)); while(d.getDay()!==6)d.setDate(d.getDate()+1); return Object.assign({},e,{d:iso(d),_rep:true}); }).filter(e=>e.d<=me&&e.d<="2027-10-31").sort((a,b)=>a.d.localeCompare(b.d));
 $("#evlisth").innerHTML=`${first.toLocaleDateString("en-GB",{month:"long"})} <em>${y}</em>`;
 $("#evlist").innerHTML=list.length?list.map(e=>{const d=new Date(e.d+"T12:00");return `<div class="ev" id="li-${e.id}"><div class="d"><b>${d.getDate()}</b><span>${d.toLocaleDateString("en-GB",{month:"short"})}</span></div><div><span class="k">${e.cat}${e._rep?" · every Saturday":""}${e.e?" · until "+fmtDate(e.e):""}</span><h3>${esc(e.t)}</h3><p>${esc(e.where)} · ${esc(e.blurb)}</p></div>${e.tk?`<button class="btn sm pink" data-ticket="${e.id}">Tickets</button>`:`<button class="btn sm" onclick="VKUI.toast('Added to your calendar (.ics demo)')">Add to calendar</button>`}</div>`}).join(""):`<p class="small" style="padding:20px 0">No events in this category this month. Try another month or category.</p>`;
 if(he){setTimeout(()=>document.getElementById("li-"+he.id)?.scrollIntoView({block:"center"}),300);}
}
draw();})();