(function(){const {$,$$,esc,toast}=VKUI;
// billing toggle
$$("[data-bill]").forEach(b=>b.onclick=()=>{$$("[data-bill]").forEach(x=>x.setAttribute("aria-pressed",x===b));const y=b.dataset.bill==="y";$$(".pr[data-m]").forEach(p=>p.textContent="€"+(y?p.dataset.y:p.dataset.m));$$(".js-per").forEach(s=>s.textContent=y?"per year":"per month");});
$$("[data-plan]").forEach(a=>a.addEventListener("click",()=>{const r=$(`input[name=plan][value="${a.dataset.plan}"]`);if(r)r.checked=true;}));
// areas
Object.entries(VK.AREAS).forEach(([k,a])=>$("#ba").insertAdjacentHTML("beforeend",`<option value="${k}">${a.name}</option>`));
$("#bpr").innerHTML=[1,2,3,4].map(n=>`<button type="button" data-p="${n}" aria-pressed="${n===2}">${"€".repeat(n)}</button>`).join("");
$("#bpr").onclick=e=>{const b=e.target.closest("button");if(!b)return;$$("#bpr button").forEach(x=>x.setAttribute("aria-pressed",x===b));};
let step=1, pm=null, pin=null;
function show(){ $$("#lyb fieldset").forEach(f=>f.hidden=+f.dataset.step!==step); $$("#steps span").forEach((s,i)=>{s.className=i+1===step?"on":i+1<step?"done":"";});
 $("#bprev").hidden=step===1; $("#bnext").textContent=step===5?"Submit listing":"Continue →";
 if(step===2 && !pm && window.L){ pm=L.map("pickmap").setView([36.85,27.15],10); L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap contributors"}).addTo(pm); pin=L.marker([36.893,27.288],{draggable:true}).addTo(pm); }
 if(step===2 && pm) setTimeout(()=>pm.invalidateSize(),50);
 if(step===5) $("#review").innerHTML=`<h3>Review</h3><table class="tbl"><tr><td>Business</td><td><b>${esc($("#bn").value)}</b> (${esc(document.querySelector("input[name=type]:checked").parentElement.textContent.trim())})</td></tr><tr><td>Area</td><td>${esc($("#ba").selectedOptions[0].text)}</td></tr><tr><td>WhatsApp</td><td>${esc($("#bw").value)}</td></tr><tr><td>Email</td><td>${esc($("#be").value)}</td></tr><tr><td>Hours</td><td>${$("#bh1").value}–${$("#bh2").value}</td></tr><tr><td>Photos</td><td>${$("#thumbs").children.length}</td></tr></table>`;
 document.getElementById("apply").scrollIntoView({behavior:"smooth"}); }
function bad(el,cond){const f=el.closest(".fld");f.classList.toggle("bad",cond);return cond;}
function valid(){ let e=false;
 if(step===1){e=bad($("#bn"),!$("#bn").value.trim())|e; e=bad($("#bo"),!$("#bo").value.trim())|e;}
 if(step===2){e=bad($("#ba"),!$("#ba").value)|e; e=bad($("#bw"),!/^\+?[0-9 ]{8,16}$/.test($("#bw").value.trim()))|e; e=bad($("#be"),!/^\S+@\S+\.\S+$/.test($("#be").value))|e;}
 if(step===3){e=bad($("#bd"),$("#bd").value.trim().length<20)|e;}
 if(step===5){const ok=$("#bterms").checked; $("#tfld").classList.toggle("bad",!ok); e=!ok;}
 if(e) toast("Please check the highlighted fields"); return !e; }
$("#bnext").onclick=()=>{ if(!valid())return; if(step<5){step++;show();} else { $("#lyb").hidden=true; $("#steps").hidden=true; $("#lybdone").hidden=false; $("#bref").textContent="VK-"+Math.floor(10000+Math.random()*89999); $("#lybdone").scrollIntoView({behavior:"smooth"}); } };
$("#bprev").onclick=()=>{step--;show();};
$("#btr").onclick=()=>{ const t=$("#bd").value.trim()||"Fresh fish grilled over charcoal by the harbour."; $("#trout").innerHTML=`<div class="typing" style="padding:12px 0"><i></i><i></i><i></i></div>`;
 setTimeout(()=>{ $("#trout").innerHTML=`<table class="tbl" style="margin-top:12px;background:#fff"><tr><th>Lang</th><th>Preview (AI draft, reviewed by editors before publishing)</th></tr><tr><td>EN</td><td>${esc(t)}</td></tr><tr><td>DE</td><td>Frischer Fisch vom Holzkohlegrill, direkt am Hafen. <span class="small">(demo)</span></td></tr><tr><td>NL</td><td>Verse vis van de houtskoolgrill, direct aan de haven. <span class="small">(demo)</span></td></tr><tr><td>IT</td><td>Pesce fresco alla brace, direttamente sul porto. <span class="small">(demo)</span></td></tr><tr><td>TR</td><td>Limanın hemen yanında, mangalda taze balık. <span class="small">(demo)</span></td></tr></table>`; },900); };
$("#bp").onchange=e=>{ [...e.target.files].slice(0,5).forEach(f=>{const r=new FileReader();r.onload=()=>$("#thumbs").insertAdjacentHTML("beforeend",`<img src="${r.result}" alt="" style="width:100%;aspect-ratio:1;object-fit:cover">`);r.readAsDataURL(f);}); };
})();