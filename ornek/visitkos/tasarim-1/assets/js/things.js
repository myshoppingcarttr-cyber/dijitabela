(function(){const {cardHTML,makeMap,$,$$}=VKUI;
const G=[["attraction","Sights","sights"],["boat","Boat tours","boat-tours"],["activity","Activities","activities"],["nightlife","Nightlife","nightlife"]];
G.forEach(([t])=>$("#g-"+t).innerHTML=VK.of(t).map(p=>cardHTML(p)).join(""));
$("#tchips").innerHTML=G.map(([t,l,a])=>`<a class="chip" href="#${a}">${l} <span class="c">${VK.of(t).length}</span></a>`).join("")+`<a class="chip" href="#" data-open-chat="Plan 3 days for me">Ask Ariadne to plan</a>`;
makeMap($("#tmap"),VK.P.filter(p=>G.some(g=>g[0]===p.type)),{});})();