(function(){const {$,$$,toast}=VKUI;
function go(p){ $$(".dash aside [data-p]").forEach(b=>b.setAttribute("aria-selected",b.dataset.p===p)); $$(".pane").forEach(x=>x.classList.toggle("on",x.id==="p-"+p)); if(location.hash!=="#"+p) history.replaceState(null,"","#"+p); }
$$(".dash aside [data-p]").forEach(b=>b.onclick=()=>go(b.dataset.p));
const h=location.hash.slice(1); if(h && document.getElementById("p-"+h)) go(h);
$$("[data-goto]").forEach(b=>b.onclick=()=>document.getElementById(b.dataset.goto).scrollIntoView({behavior:"smooth"}));
$$(".js-areas").forEach(s=>Object.values(VK.AREAS).forEach(a=>s.insertAdjacentHTML("beforeend",`<option>${a.name}</option>`)));
$$(".js-demo-form").forEach(f=>f.addEventListener("submit",e=>{e.preventDefault(); const r=f.querySelector("[required]"); if(r&&!r.value){r.focus();toast("Please fill in the required field");return;} toast("Saved. Sent to the editors for review (demo)"); f.reset();}));
// chart
function series(n,base,amp,seed){let a=[],v=base;for(let i=0;i<n;i++){v=base+amp*Math.sin((i+seed)/3.2)+i*base*0.012+((i*7919+seed*31)%13)-6;a.push(Math.max(1,Math.round(v)));}return a;}
function draw(n){ const V=series(n,150,30,1),W=series(n,34,8,4),A=series(n,11,4,7); const sum=a=>a.reduce((x,y)=>x+y,0);
 $("#kpis").innerHTML=[["Profile views",sum(V),"+18%"],["Website & booking clicks",sum(W),"+11%"],["WhatsApp taps",sum(A),"+24%"],["Directions",Math.round(sum(V)*.127),"+9%"]].map(([l,v,c])=>`<div class="kpi"><span>${l}</span><b>${v.toLocaleString("en-GB")}</b><small>${c} vs previous</small></div>`).join("");
 const w=600,hh=240,max=Math.max(...V)*1.1; const pt=a=>a.map((v,i)=>`${(i/(n-1)*w).toFixed(1)},${(hh-v/max*hh).toFixed(1)}`).join(" ");
 const grid=[0,.25,.5,.75].map(f=>`<line x1="0" x2="${w}" y1="${f*hh}" y2="${f*hh}" stroke="#ECE7DD"/><text x="2" y="${f*hh+12}" font-size="10" fill="#8a93a0">${Math.round(max*(1-f))}</text>`).join("");
 $("#chart").innerHTML=`<svg viewBox="0 0 ${w} ${hh}" preserveAspectRatio="none" role="img" aria-label="Line chart of views, clicks and WhatsApp taps">${grid}<polyline fill="none" stroke="#17749A" stroke-width="2.2" points="${pt(V)}"/><polyline fill="none" stroke="#0F2236" stroke-width="2" points="${pt(W)}"/><polyline fill="none" stroke="#B8235F" stroke-width="2" points="${pt(A)}"/></svg>`; }
$("#range").onchange=e=>draw(+e.target.value); draw(30);
// QR
function qr(){ const box=$("#qr"); if(!window.qrcode){box.textContent="QR";return;} const q=qrcode(0,"M"); q.addData($("#qrurl").value); q.make(); box.innerHTML=q.createSvgTag({cellSize:4,margin:2,scalable:true}); }
$("#qrgo").onclick=()=>{qr();toast("QR updated");}; qr();
})();