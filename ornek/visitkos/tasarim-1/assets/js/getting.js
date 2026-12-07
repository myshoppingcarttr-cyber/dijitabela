(function(){const {cardHTML,$}=VKUI;
$("#g-rental").innerHTML=VK.of("rental").map(p=>cardHTML(p)).join("");
$("#g-ferry").innerHTML=["bodrum-day-trip","three-islands-cruise","nisyros-volcano"].map(VK.byId).map(p=>cardHTML(p)).join("");
const M=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],hi=[15,15,17,20,24,29,31,31,28,24,20,16],sea=[17,16,16,17,20,23,25,26,25,23,20,18],rain=[11,9,7,4,2,0,0,0,1,4,7,11];
$("#wx").innerHTML=`<tr><th></th>${M.map(m=>`<th>${m}</th>`).join("")}</tr><tr><td><b>Air °C</b></td>${hi.map(v=>`<td>${v}°</td>`).join("")}</tr><tr><td><b>Sea °C</b></td>${sea.map(v=>`<td>${v}°</td>`).join("")}</tr><tr><td><b>Rain days</b></td>${rain.map(v=>`<td>${v}</td>`).join("")}</tr>`;})();