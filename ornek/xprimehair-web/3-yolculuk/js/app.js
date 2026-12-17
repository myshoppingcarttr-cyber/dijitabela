/* XPRIME Hair — Yolculuk prototipi · etkileşimler (statik, demo veri, localStorage) */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var WA='905000000000';
var LOCALE={tr:'tr-TR',en:'en-GB',de:'de-DE',ar:'ar-u-nu-latn'};
var DEF_CUR={tr:'TRY',en:'GBP',de:'EUR',ar:'USD'};
var RATE={EUR:1,TRY:49.5,GBP:0.86,USD:1.17};           // örnek kur (demo)
var PRICE={fue:2250,dhi:2650,beard:1650,brow:1150};     // örnek paket fiyatı, EUR
var ADD={night:75,vip:90,translator:80,prp:120,compNight:40};
var IMG=['transfer','hotel','hairline','operation','wash','home','result'];
var GRAFTS=[[500,1000],[1000,1800],[1800,2500],[2500,3200],[3000,4000],[3500,4500],[4000,5000]];

var lang='tr', curTouched=false;
var st={date:null,from:'LHR',tech:'fue',nights:3,add:{vip:true,translator:false,prp:false,companion:false},clang:'tr',cur:'TRY',stage:2};

function T(k){var d=I18N[lang]||I18N.tr; return d[k]!==undefined?d[k]:(I18N.tr[k]!==undefined?I18N.tr[k]:k)}
function fmt(s,o){return String(s).replace(/\{(\w+)\}/g,function(_,k){return o[k]!==undefined?o[k]:''})}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

/* ---------------- dil ---------------- */
function applyLang(l){
  lang=I18N[l]?l:'tr';
  try{localStorage.setItem('xp_lang',lang)}catch(e){}
  var h=document.documentElement; h.lang=lang; h.dir=(lang==='ar')?'rtl':'ltr';
  $$('[data-i18n]').forEach(function(el){el.textContent=T(el.getAttribute('data-i18n'))});
  $$('[data-i18n-html]').forEach(function(el){el.innerHTML=T(el.getAttribute('data-i18n-html'))});
  $$('.langs button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.lang===lang?'true':'false')});
  $('#chatIn').placeholder=T('chat.ph');
  st.clang=lang; $('#pLang').value=lang;
  if(!curTouched){st.cur=DEF_CUR[lang]}
  renderChapters(); renderStages(); renderStage(); renderStories(); renderFaq(); renderQuick(); renderPass();
  resetChat(); layoutJourney();
}

/* ---------------- küre (logodaki noktalı dünya) ---------------- */
function globeSVG(withOrbit){
  var R=100, s='', step=8.2, row=0;
  for(var y=-R;y<=R;y+=step*0.87){
    var off=(row++%2)?step/2:0;
    for(var x=-R+off;x<=R;x+=step){
      var d=Math.sqrt(x*x+y*y); if(d>R-2)continue;
      var k=Math.sqrt(1-Math.pow(d/R,2));
      var lx=(x+38)/R, ly=(y+30)/R, shade=1-Math.min(1,Math.sqrt(lx*lx+ly*ly)*0.55);
      var r=(0.5+2.5*k)*(0.55+0.45*shade); if(r<0.55)continue;
      s+='<circle cx="'+(x+110).toFixed(1)+'" cy="'+(y+110).toFixed(1)+'" r="'+r.toFixed(2)+'"/>';
    }
  }
  var orbit=withOrbit?'<defs><linearGradient id="og" x1="0" x2="1"><stop offset="0" stop-color="#2BC48A"/><stop offset=".55" stop-color="#089FA6"/><stop offset="1" stop-color="#089FA6" stop-opacity=".15"/></linearGradient></defs><path d="M6 168 C 40 120, 130 70, 214 40" fill="none" stroke="url(#og)" stroke-width="4" stroke-linecap="round"/><g transform="translate(214 36) rotate(-22) scale(.75)" fill="#021130"><path d="M14 0 L-6 -3 L-12 -12 L-15 -12 L-11 -3 L-18 -2 L-21 -6 L-23 -6 L-21 0 L-23 6 L-21 6 L-18 2 L-11 3 L-15 12 L-12 12 L-6 3 Z"/></g>':'';
  return '<svg viewBox="0 0 230 230" xmlns="http://www.w3.org/2000/svg">'+orbit+'<g fill="#506F89">'+s+'</g></svg>';
}
function drawGlobes(){ $$('[data-globe]').forEach(function(g){ g.innerHTML=globeSVG(g.classList.contains('globe--hero')) }); }

/* ---------------- yolculuk bölümleri ---------------- */
function renderChapters(){
  var ch=T('chapters'), tr=$('#track'), rail=$('#rail');
  tr.innerHTML=ch.map(function(c,i){
    return '<article class="chap" data-i="'+i+'"><figure class="chap__ph"><img src="img/'+IMG[i]+'.jpg" alt="'+esc(c.cap)+'" loading="'+(i<2?'eager':'lazy')+'"><figcaption>'+esc(c.cap)+'</figcaption></figure>'+
      '<div class="chap__tx"><p class="chap__no">0'+(i+1)+'</p><p class="chap__when">'+esc(c.when)+'</p><h3>'+esc(c.t)+'</h3><p>'+esc(c.p)+'</p><ul>'+c.inc.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></div></article>';
  }).join('')+'<article class="chap chap--end"><p class="chap__no">'+esc(T('j.endT'))+'</p><p>'+esc(T('j.endP'))+'</p><a href="#planner" class="btn btn--ink btn--lg"><span>'+esc(T('cta.plan'))+'</span> <b class="arr">→</b></a></article>';
  rail.innerHTML=ch.map(function(c,i){return '<li data-i="'+i+'"><button type="button">'+(i+1)+' · '+esc(c.rail)+'</button></li>'}).join('');
  $$('#rail button').forEach(function(b,i){b.addEventListener('click',function(){goChapter(i)})});
  setRail(0,0);
}
var jDist=0, desk=false;
function layoutJourney(){
  var hh=$('.top').offsetHeight; document.documentElement.style.setProperty('--hh',hh+'px');
  var sec=$('#journey'), vp=$('.journey__viewport'), tr=$('#track');
  desk=window.innerWidth>900;
  if(!desk){sec.style.height='';tr.style.transform='';return}
  jDist=Math.max(0,tr.scrollWidth-vp.clientWidth);
  sec.style.height=(window.innerHeight-hh+jDist)+'px';
  onScroll();
}
function onScroll(){
  if(!desk)return;
  var sec=$('#journey'), top=sec.getBoundingClientRect().top-$('.top').offsetHeight;
  var p=jDist?Math.min(1,Math.max(0,-top/jDist)):0;
  var sign=document.documentElement.dir==='rtl'?1:-1;
  $('#track').style.transform='translate3d('+(sign*p*jDist).toFixed(1)+'px,0,0)';
  var n=T('chapters').length; setRail(Math.min(n-1,Math.floor(p*n*0.999+0.0001*0)),p);
}
function setRail(i,p){
  $$('#rail li').forEach(function(li,k){li.classList.toggle('on',k===i);li.classList.toggle('done',k<i)});
  var pl=$('#railPlane'); if(pl){var n=T('chapters').length; var q=(p===undefined)?(i+.5)/n:p; pl.style.left='calc('+(q*100).toFixed(2)+'% - 10px)'; if(document.documentElement.dir==='rtl'){pl.style.left='calc('+((1-q)*100).toFixed(2)+'% - 10px)'}}
}
function goChapter(i){
  if(desk){var sec=$('#journey'); var n=T('chapters').length; var y=sec.offsetTop-$('.top').offsetHeight+jDist*((i+.5)/n); window.scrollTo({top:y,behavior:'smooth'})}
  else{var c=$$('#track .chap')[i]; var vp=$('.journey__viewport'); vp.scrollTo({left:c.offsetLeft-(vp.clientWidth-c.offsetWidth)/2,behavior:'smooth'}); setRail(i)}
}
function mobileTrackScroll(){
  if(desk)return; var vp=$('.journey__viewport'), cs=$$('#track .chap'), mid=vp.scrollLeft+vp.clientWidth/2, best=0, bd=1e9;
  cs.forEach(function(c,k){var d=Math.abs(c.offsetLeft+c.offsetWidth/2-mid); if(d<bd){bd=d;best=k}});
  setRail(Math.min(best,T('chapters').length-1));
}

/* ---------------- planlayıcı ---------------- */
function addDays(d,n){var x=new Date(d.getTime()); x.setDate(x.getDate()+n); return x}
function dfmt(d,o){return new Intl.DateTimeFormat(LOCALE[lang],o||{day:'numeric',month:'short'}).format(d)}
function money(eur){
  var c=st.cur, v=eur*RATE[c]; v=c==='TRY'?Math.round(v/100)*100:Math.round(v/10)*10;
  try{return new Intl.NumberFormat(LOCALE[lang],{style:'currency',currency:c,maximumFractionDigits:0}).format(v)}catch(e){return c+' '+v}
}
function techName(){return T('tech.'+st.tech)}
function calc(){
  var L=[], n=st.nights, extra=Math.max(0,n-2);
  L.push([fmt(T('l.pkg'),{tech:techName()}),PRICE[st.tech],T('l.pkgSub')]);
  L.push([T('l.std'),0]);
  if(extra)L.push([fmt(T('l.night'),{n:extra}),extra*ADD.night]);
  if(st.add.vip)L.push([T('l.vip'),ADD.vip]);
  if(st.add.translator)L.push([T('l.tr'),ADD.translator]);
  if(st.add.prp)L.push([T('l.prp'),ADD.prp]);
  if(st.add.companion)L.push([fmt(T('l.comp'),{n:n}),n*ADD.compNight]);
  var tot=L.reduce(function(a,b){return a+b[1]},0);
  return {lines:L,total:tot};
}
function itinerary(){
  var d0=st.date, n=st.nights, days=[];
  var arrSub=st.add.vip?T('it.arrVip'):T('it.arrStd'); if(st.add.companion)arrSub+=' · '+T('it.comp');
  days.push([T('it.arr'),arrSub]);
  var op=fmt(T('it.opSub'),{tech:techName()}); if(st.add.translator)op+=' · '+T('it.tr');
  days.push([T('it.op'),op]);
  var wash=T('it.washSub'); if(st.add.prp)wash+=' · '+T('it.prp');
  if(n===2){days.push([T('it.washDep'),wash+' · '+T('it.depSub')])}
  else{
    days.push([T('it.wash'),wash]);
    for(var k=3;k<n;k++)days.push([T('it.free'),T('it.freeSub')]);
    days.push([T('it.dep'),T('it.depSub')]);
  }
  return days.map(function(x,i){return {date:addDays(d0,i),t:x[0],s:x[1]}});
}
function renderPass(){
  if(!st.date)return;
  var it=itinerary(), c=calc();
  $('#psFrom').textContent=st.from; $('#stubFrom').textContent=st.from==='IST'?'—':st.from;
  $('#psArr').textContent=dfmt(st.date,{day:'numeric',month:'short',weekday:'short'});
  $('#psDep').textContent=dfmt(addDays(st.date,st.nights),{day:'numeric',month:'short',weekday:'short'});
  $('#psTech').textContent=techName(); $('#stubTech').textContent=techName();
  $('#psLang').textContent=st.clang.toUpperCase();
  $('#nOut').textContent=st.nights;
  $('#psDays').innerHTML=it.map(function(d,i){
    return '<li><span class="d">'+esc(T('day'))+' '+(i+1)+'<b>'+esc(dfmt(d.date,{day:'numeric',month:'short'}))+'</b></span><span class="t"><b>'+esc(d.t)+'</b><span>'+esc(d.s)+'</span></span></li>';
  }).join('')+'<li class="later"><span class="d">+12<b>✈</b></span><span class="t"><b>'+esc(T('it.later'))+'</b><span>'+esc(T('it.laterSub'))+'</span></span></li>';
  $('#psLines').innerHTML=c.lines.map(function(l){return '<tr><td>'+esc(l[0])+(l[2]?'<br><small style="opacity:.7">'+esc(l[2])+'</small>':'')+'</td><td>'+(l[1]?money(l[1]):esc(T('l.incl')))+'</td></tr>'}).join('');
  $('#psTotal').textContent=money(c.total);
  $$('#pCur button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.cur===st.cur?'true':'false')});
  var sn=$('[data-i18n="stub.nights"]'); if(sn)sn.textContent=T('stub.nights').replace(/[0-9٠-٩]+/,lang==='ar'?String(st.nights).replace(/\d/g,function(x){return '٠١٢٣٤٥٦٧٨٩'[x]}):st.nights);
}
function initPlanner(){
  var d=addDays(new Date(),21); d.setHours(12,0,0,0); st.date=d;
  var di=$('#pDate'); di.value=d.toISOString().slice(0,10); di.min=new Date().toISOString().slice(0,10);
  di.addEventListener('change',function(){if(di.value){var p=di.value.split('-');st.date=new Date(+p[0],+p[1]-1,+p[2],12);renderPass()}});
  $('#pFrom').addEventListener('change',function(e){st.from=e.target.value;renderPass()});
  $$('#pTech input').forEach(function(r){r.addEventListener('change',function(){st.tech=r.value; if((r.value==='beard'||r.value==='brow')&&st.nights>2){st.nights=2} renderPass()})});
  $('#nMinus').addEventListener('click',function(){st.nights=Math.max(2,st.nights-1);renderPass()});
  $('#nPlus').addEventListener('click',function(){st.nights=Math.min(7,st.nights+1);renderPass()});
  $$('#pAdd input').forEach(function(c){c.addEventListener('change',function(){st.add[c.value]=c.checked;renderPass()})});
  $('#pLang').addEventListener('change',function(e){st.clang=e.target.value;renderPass()});
  $$('#pCur button').forEach(function(b){b.addEventListener('click',function(){st.cur=b.dataset.cur;curTouched=true;renderPass()})});
  $('#sendPlan').addEventListener('click',function(){openLeadForm('plan')});
  $('#printPlan').addEventListener('click',printPlan);
}
function planSummary(){
  var c=calc();
  return techName()+' · '+dfmt(st.date)+' → '+dfmt(addDays(st.date,st.nights))+' · '+st.nights+'N · '+money(c.total)+(st.graft?' · '+st.graft:'');
}
function printPlan(){
  var it=itinerary(), c=calc();
  $('#printArea').innerHTML='<img src="img/logo.png" style="height:70px" alt="XPRIME"><h1>'+esc(T('pass.type'))+'</h1><p>'+esc(st.from)+' → IST · '+esc(planSummary())+'</p><table>'+
    it.map(function(d,i){return '<tr><td><b>'+esc(T('day'))+' '+(i+1)+'</b><br>'+esc(dfmt(d.date,{weekday:'long',day:'numeric',month:'long'}))+'</td><td><b>'+esc(d.t)+'</b><br>'+esc(d.s)+'</td></tr>'}).join('')+
    '</table><table>'+c.lines.map(function(l){return '<tr><td>'+esc(l[0])+'</td><td style="text-align:right">'+(l[1]?money(l[1]):esc(T('l.incl')))+'</td></tr>'}).join('')+'<tr><td><b>'+esc(T('pass.total'))+'</b></td><td style="text-align:right"><b>'+money(c.total)+'</b></td></tr></table><p style="font-size:12px">'+esc(T('pass.note'))+'</p><p style="font-size:12px">WhatsApp +90 500 000 00 00 · @xprimesacekim</p>';
  document.body.classList.add('printing');
  setTimeout(function(){window.print();},50);
}
window.addEventListener('afterprint',function(){document.body.classList.remove('printing')});

/* ---------------- greft hesabı ---------------- */
var BALD=[
 [[62,40,8,10],[138,40,8,10]],
 [[60,46,14,20],[140,46,14,20]],
 [[58,52,20,32],[142,52,20,32],[100,27,36,11]],
 [[100,46,52,32],[62,60,16,26],[138,60,16,26],[100,168,24,22]],
 [[100,58,58,46],[100,160,32,30]],
 [[100,104,61,88]],
 [[100,106,67,101]]
];
var uid=0;
function headSVG(i,big){
  var id='h'+(++uid), b=BALD[i].map(function(e){return '<ellipse cx="'+e[0]+'" cy="'+e[1]+'" rx="'+e[2]+'" ry="'+e[3]+'"/>'}).join('');
  var lab=big?'<text x="100" y="12" text-anchor="middle" font-size="9" font-family="IBM Plex Mono" fill="#5D6D7F">'+esc(T('g.front')).toUpperCase()+'</text><text x="100" y="236" text-anchor="middle" font-size="9" font-family="IBM Plex Mono" fill="#5D6D7F">'+esc(T('g.back')).toUpperCase()+'</text>':'';
  return '<svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><pattern id="p'+id+'" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="5" height="5" fill="#2E4A66"/><line x1="0" y1="0" x2="0" y2="5" stroke="#021130" stroke-width="2.2"/></pattern><clipPath id="c'+id+'"><ellipse cx="100" cy="122" rx="74" ry="98"/></clipPath></defs>'+lab+
    '<path d="M27 132 q-9 0 -9 14 q0 14 11 14" fill="#E9D9CF" stroke="#B9C6D2"/><path d="M173 132 q9 0 9 14 q0 14 -11 14" fill="#E9D9CF" stroke="#B9C6D2"/>'+
    '<ellipse cx="100" cy="122" rx="74" ry="98" fill="url(#p'+id+')"/><g clip-path="url(#c'+id+')" fill="#E9D9CF">'+b+'</g><ellipse cx="100" cy="122" rx="74" ry="98" fill="none" stroke="#021130" stroke-width="1.5"/><path d="M92 22 l8 -8 l8 8" fill="none" stroke="#089FA6" stroke-width="2"/></svg>';
}
function renderStages(){
  $('#stages').innerHTML=GRAFTS.map(function(g,i){return '<button type="button" class="stage" role="radio" aria-checked="'+(i===st.stage)+'" data-i="'+i+'">'+headSVG(i)+'<span>N'+(i+1)+'</span></button>'}).join('');
  $$('#stages .stage').forEach(function(b){b.addEventListener('click',function(){st.stage=+b.dataset.i;$$('#stages .stage').forEach(function(x){x.setAttribute('aria-checked',x===b?'true':'false')});renderStage()})});
  $('#baBefore').innerHTML=baSVG(3); $('#baAfter').innerHTML=baSVG(0);
}
function nf(n){return new Intl.NumberFormat(LOCALE[lang]).format(n)}
function renderStage(){
  var g=GRAFTS[st.stage], i=st.stage;
  $('#gmap').innerHTML=headSVG(i,true);
  $('#gStage').textContent='NORWOOD '+(i+1);
  $('#gRange').textContent=nf(g[0])+' – '+nf(g[1])+(i===6?'+':'');
  $('#gDesc').textContent=T('stages')[i];
  $('#gBar').style.left=(g[0]/5500*100)+'%'; $('#gBar').style.width=((g[1]-g[0])/5500*100)+'%';
  if(document.documentElement.dir==='rtl'){$('#gBar').style.left='';$('#gBar').style.right=(g[0]/5500*100)+'%'}else{$('#gBar').style.right=''}
}
function baSVG(i){return '<svg viewBox="0 0 250 200" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet"><rect width="250" height="200" fill="'+(i===0?'#E9EEF2':'#F4F6F8')+'"/><g transform="translate(45 4) scale(.8)">'+headSVG(i).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'')+'</g></svg>'}

/* ---------------- önce/sonra ---------------- */
function initBA(){
  var ba=$('#ba'), h=$('#baHandle'), bf=$('#baBefore'), drag=false;
  function set(p){p=Math.max(4,Math.min(96,p)); bf.style.clipPath='inset(0 '+(100-p)+'% 0 0)'; h.style.left=p+'%'; h.setAttribute('aria-valuenow',Math.round(p))}
  function pos(e){var r=ba.getBoundingClientRect(); var x=(e.touches?e.touches[0].clientX:e.clientX)-r.left; set(x/r.width*100)}
  ba.addEventListener('pointerdown',function(e){drag=true;pos(e);try{ba.setPointerCapture(e.pointerId)}catch(_){}});
  ba.addEventListener('pointermove',function(e){if(drag)pos(e)});
  ba.addEventListener('pointerup',function(){drag=false}); ba.addEventListener('pointercancel',function(){drag=false});
  h.addEventListener('keydown',function(e){var v=+h.getAttribute('aria-valuenow'); if(e.key==='ArrowLeft')set(v-5); if(e.key==='ArrowRight')set(v+5)});
  set(50);
}

/* ---------------- hikâyeler, kartpostallar, SSS ---------------- */
var STORY_IMG=['story1','story2','story3'];
function renderStories(){
  $('#stories').innerHTML=T('stories').map(function(s,i){return '<button type="button" class="story" data-i="'+i+'"><img src="img/'+STORY_IMG[i]+'.jpg" alt="" loading="lazy"><span class="story__play" aria-hidden="true">▶</span><span class="story__ph">'+esc(T('st.ph'))+'</span><span class="story__cap"><small>'+esc(s.who)+'</small><b>“'+esc(s.t)+'”</b></span></button>'}).join('');
  $$('#stories .story').forEach(function(b){b.addEventListener('click',function(){var s=T('stories')[+b.dataset.i]; openModal('<div class="story-modal"><p class="kicker">'+esc(s.who)+'</p><h3 id="mTitle">“'+esc(s.t)+'”</h3><ol>'+T('st.log').map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ol><p class="demo-note" style="padding:0;margin:14px 0 0">'+esc(T('st.modalNote'))+'</p></div>')})});
}
var CARDS=[
 {l:'en',q:'The car was waiting with my name on a card, and Selin answered every message the same evening. Six months in, I am being patient — exactly as they told me.',w:'Daniel R.',c:'Leeds',st:'GB',pm:'IST → LBA'},
 {l:'de',q:'Klare Absprachen, der Plan kam vorab schriftlich, und am dritten Tag die erste Wäsche mit genauer Anleitung. So stelle ich mir Organisation vor.',w:'Markus T.',c:'Düsseldorf',st:'DE',pm:'IST → DUS'},
 {l:'nl',q:'Alles werd in het Engels uitgelegd en de tolk was er op de dag zelf. Het hotel lag vlak bij de kliniek.',w:'Ruben V.',c:'Utrecht',st:'NL',pm:'IST → AMS'},
 {l:'ar',q:'كان التنسيق واضحاً من البداية، والمترجم كان معي يوم العملية. والمتابعة عبر واتساب مستمرة.',w:'عبدالله م.',c:'دبي',st:'AE',pm:'IST → DXB'}
];
function renderCards(){
  $('#cards').innerHTML=CARDS.map(function(c){return '<article class="card" lang="'+c.l+'"'+(c.l==='ar'?' dir="rtl"':'')+'><span class="card__stamp" aria-hidden="true"><b>'+c.st+'</b>DEMO</span><p class="card__post">'+c.pm+' · 2026</p><q>'+esc(c.q)+'</q><p class="card__who">'+esc(c.w)+' <span>· '+esc(c.c)+'</span></p></article>'}).join('');
}
function renderFaq(){
  $('#faqList').innerHTML=T('faq').map(function(f,i){return '<details'+(i===0?' open':'')+'><summary>'+esc(f[0])+'</summary><p>'+esc(f[1])+'</p></details>'}).join('');
}

/* ---------------- sohbet asistanı ---------------- */
var INTENTS=[
 ['stay',/gün|gece|kal|stay|days?|night|tage|nächte|bleib|wie lange|يوم|ليال|إقام|أبقى/i,function(){return T('faq')[0][1]}],
 ['pain',/ağr|acı|pain|hurt|schmerz|weh|ألم|يؤلم|مؤلم/i,function(){return T('faq')[1][1]}],
 ['work',/iş|work|job|arbeit|عمل/i,function(){return T('faq')[2][1]}],
 ['price',/fiyat|ücret|para|dahil|price|cost|includ|preis|kost|inklusiv|سعر|تكلف|يشمل/i,function(){return T('faq')[3][1]+'<br><br>'+T('chat.price')}],
 ['tech',/safir|sapphire|saphir|dhi|fue|teknik|techni|تقني/i,function(){return T('faq')[4][1]}],
 ['res',/sonuç|ne zaman|result|when|ergebnis|wann|نتيج|متى/i,function(){return T('faq')[5][1]}],
 ['comp',/refakat|companion|begleit|eşim|wife|frau|مرافق|يرافق/i,function(){return T('faq')[6][1]}],
 ['transfer',/transfer|havaliman|airport|flughafen|araç|car|مطار|نقل/i,function(){return T('chat.transfer')}]
];
var QUICK=['stay','price','pain','transfer','res'];
function bot(html){
  var log=$('#chatLog'), ty=document.createElement('div'); ty.className='msg msg--bot typing'; ty.innerHTML='<i></i><i></i><i></i>'; log.appendChild(ty); log.scrollTop=log.scrollHeight;
  setTimeout(function(){ty.className='msg msg--bot'; ty.innerHTML=html; log.scrollTop=log.scrollHeight; wireWA(ty)},650);
}
function me(txt){var m=document.createElement('div');m.className='msg msg--me';m.textContent=txt;$('#chatLog').appendChild(m)}
var asked=0;
function answer(q,key){
  var hit=null; INTENTS.forEach(function(it){if(!hit&&(key?it[0]===key:it[1].test(q)))hit=it});
  asked++;
  bot(hit?hit[2]()+(asked>=2?'<br><br>'+T('chat.more'):''):T('chat.fallback'));
}
function renderQuick(){
  $('#chatQuick').innerHTML=T('chat.quick').map(function(q,i){return '<button type="button" data-k="'+QUICK[i]+'">'+esc(q)+'</button>'}).join('');
  $$('#chatQuick button').forEach(function(b){b.addEventListener('click',function(){me(b.textContent);answer('',b.dataset.k)})});
}
function resetChat(){$('#chatLog').innerHTML='';asked=0;var m=document.createElement('div');m.className='msg msg--bot';m.textContent=T('chat.hello');$('#chatLog').appendChild(m)}
function openChat(){$('#chat').hidden=false;$('#chatIn').focus({preventScroll:true})}
function initChat(){
  $('#chatOpen').addEventListener('click',openChat); $('#chatOpen2').addEventListener('click',openChat); $('#faqChat').addEventListener('click',openChat);
  $('#chatClose').addEventListener('click',function(){$('#chat').hidden=true});
  $('#chatForm').addEventListener('submit',function(e){e.preventDefault();var v=$('#chatIn').value.trim();if(!v)return;me(v);$('#chatIn').value='';answer(v)});
  $('#chatLog').addEventListener('click',function(e){var a=e.target.closest('[data-close]');if(a)$('#chat').hidden=true});
}

/* ---------------- modal + CRM'e lead ---------------- */
function openModal(html){$('#mBody').innerHTML=html;$('#modal').hidden=false;document.body.style.overflow='hidden';wireWA($('#mBody'))}
function closeModal(){$('#modal').hidden=true;document.body.style.overflow=''}
function newId(){return 'L-'+(Math.floor(Math.random()*9000)+1000)}
function ccFor(l){return {en:'+44',de:'+49',ar:'+971',nl:'+31'}[l]||'+90'}
function leadFields(){
  var ccs=['+90','+44','+49','+31','+971','+966','+974','+1'], cc=ccFor(st.clang);
  return '<label class="fld"><span>'+esc(T('f.name'))+'</span><input name="name" class="input" autocomplete="name" required></label>'+
   '<label class="fld"><span>'+esc(T('f.phone'))+'</span><span class="phone"><select name="cc" class="input">'+ccs.map(function(c){return '<option'+(c===cc?' selected':'')+'>'+c+'</option>'}).join('')+'</select><input name="phone" class="input" inputmode="tel" required></span></label>'+
   '<label class="fld"><span>'+esc(T('f.email'))+'</span><input name="email" type="email" class="input" autocomplete="email"></label>'+
   '<label class="consent"><input type="checkbox" name="kvkk"> <span>'+T('f.kvkk')+'</span></label>'+
   '<label class="consent"><input type="checkbox" name="iys"> <span>'+esc(T('f.iys'))+'</span></label><p class="ferr" hidden></p>';
}
function openLeadForm(kind){
  openModal('<p class="kicker">XPRIME · '+esc(st.from)+' → IST</p><h3 id="mTitle">'+esc(T('m.planT'))+'</h3><p style="color:var(--ink-soft);margin:0">'+esc(T('m.planS'))+'</p><p class="mono" style="margin:12px 0 0;padding:10px 12px;background:var(--sand);border-radius:6px">'+esc(planSummary())+'</p><form class="mform" id="leadForm" novalidate>'+leadFields()+'<button class="btn btn--ink btn--lg" type="submit"><span>'+esc(T('m.send'))+'</span> <b class="arr">→</b></button></form>');
  $('#leadForm').addEventListener('submit',function(e){
    e.preventDefault(); var f=e.target, err=$('.ferr',f);
    var v=validate(f,err); if(!v)return;
    saveLead({kind:'plan',name:v.name,phone:v.phone,email:f.email.value,iys:f.iys.checked,plan:planSummary(),lang:st.clang});
  });
}
function validate(f,err){
  var name=f.name.value.trim(), ph=f.phone.value.replace(/\D/g,'');
  if(!name||ph.length<7){err.textContent=T('f.errReq');err.hidden=false;return null}
  if(!f.kvkk.checked){err.textContent=T('f.errKvkk');err.hidden=false;return null}
  err.hidden=true; return {name:name,phone:f.cc.value+' '+ph};
}
function saveLead(l){
  l.id=newId(); l.at=new Date().toISOString(); l.owner=(l.lang==='tr')?'Emre':'Selin';
  try{var a=JSON.parse(localStorage.getItem('xprime_leads')||'[]');a.push(l);localStorage.setItem('xprime_leads',JSON.stringify(a))}catch(e){}
  var isPlan=l.kind==='plan', c=calc();
  var waTxt=fmt(T('m.waText'),{id:'#'+l.id})+(isPlan?'\n'+l.plan:'');
  openModal('<p class="kicker">✓ '+esc(isPlan?T('m.okLine'):T('m.okLineA'))+'</p><h3 id="mTitle">'+esc(isPlan?T('m.okT'):T('m.okA'))+'</h3>'+
   '<span class="ok__id">'+esc(isPlan?T('m.okLine'):T('m.okLineA'))+' · #'+l.id+'</span><p style="color:var(--ink-soft);margin:0">'+esc(T('m.okP'))+'</p>'+
   '<div class="crm"><div class="crm__h"><span>'+esc(T('m.crm'))+' · #'+l.id+'</span><span class="live" style="color:#39EFE0">'+esc(T('m.live'))+'</span></div><dl>'+
   '<dt>'+esc(T('m.src'))+'</dt><dd>'+esc(isPlan?T('m.srcP'):T('m.srcA'))+'</dd>'+
   '<dt>'+esc(T('f.name'))+'</dt><dd>'+esc(l.name)+' · '+esc(l.phone)+'</dd>'+
   '<dt>'+esc(T('m.req'))+'</dt><dd>'+esc(isPlan?techName()+' · '+st.nights+' '+T('p.nights').toLowerCase():('NORWOOD '+(st.stage+1)+' · '+(l.photos||0)+' '+T('m.photos').toLowerCase()))+'</dd>'+
   (isPlan?'<dt>'+esc(T('m.budget'))+'</dt><dd>'+money(c.total)+'</dd>':'')+
   '<dt>'+esc(T('m.lang'))+'</dt><dd>'+esc(l.lang.toUpperCase())+'</dd>'+
   '<dt>'+esc(T('m.owner'))+'</dt><dd>'+esc(l.owner)+'</dd>'+
   '<dt>'+esc(T('m.status'))+'</dt><dd>'+esc(T('m.statusV'))+'</dd></dl></div>'+
   '<div class="acts"><a class="btn btn--gold" target="_blank" rel="noopener" href="https://wa.me/'+WA+'?text='+encodeURIComponent(waTxt)+'">'+esc(T('m.wa'))+'</a>'+(isPlan?'<button type="button" class="btn btn--line" id="okPrint">'+esc(T('m.print'))+'</button>':'')+'<button type="button" class="btn btn--line" id="okClose">'+esc(T('m.close'))+'</button></div>');
  var p=$('#okPrint'); if(p)p.addEventListener('click',function(){closeModal();printPlan()});
  $('#okClose').addEventListener('click',closeModal);
}
function kvkk(){openModal('<h3 id="mTitle">'+esc(T('kvkk.t'))+'</h3><div class="kvkk-text">'+T('kvkk.p').map(function(p){return '<p>'+esc(p)+'</p>'}).join('')+'</div>')}

/* ---------------- ücretsiz analiz ---------------- */
function initAnalysis(){
  $$('.shot input').forEach(function(inp){inp.addEventListener('change',function(){
    var f=inp.files&&inp.files[0], sh=inp.closest('.shot'), im=$('img',sh);
    if(!f){sh.classList.remove('has');return}
    if(im.dataset.url)URL.revokeObjectURL(im.dataset.url);
    var u=URL.createObjectURL(f); im.src=u; im.dataset.url=u; sh.classList.add('has');
  })});
  $('#aform').addEventListener('submit',function(e){
    e.preventDefault(); var f=e.target, err=$('#aErr'), n=$$('.shot.has').length;
    if(!n){err.textContent=T('a.errPh');err.hidden=false;return}
    var v=validate(f,err); if(!v)return;
    saveLead({kind:'analysis',name:v.name,phone:v.phone,age:f.age.value,since:f.since.value,photos:n,lang:lang,stage:st.stage+1});
    f.reset(); $$('.shot').forEach(function(s){s.classList.remove('has')});
  });
}

/* ---------------- genel ---------------- */
function wireWA(root){$$('a.wa-link',root).forEach(function(a){if(!a.dataset.w){a.dataset.w=1}})}
function init(){
  drawGlobes(); renderCards();
  initPlanner(); initBA(); initChat(); initAnalysis();
  var q=new URLSearchParams(location.search).get('lang'), saved=null; try{saved=localStorage.getItem('xp_lang')}catch(e){}
  applyLang(q||saved||'tr');
  $$('.langs button').forEach(function(b){b.addEventListener('click',function(){applyLang(b.dataset.lang)})});
  $('#gToPlan').addEventListener('click',function(){
    var g=GRAFTS[st.stage]; st.graft='N'+(st.stage+1)+' '+g[0]+'–'+g[1];
    if(st.tech==='beard'||st.tech==='brow'){st.tech='fue';$('#pTech input[value="fue"]').checked=true}
    renderPass(); $('#planner').scrollIntoView({behavior:'smooth'});
  });
  var bg=$('.burger'), sh=$('.sheet');
  bg.addEventListener('click',function(){var o=bg.getAttribute('aria-expanded')==='true';bg.setAttribute('aria-expanded',String(!o));sh.hidden=o});
  sh.addEventListener('click',function(e){if(e.target.tagName==='A'){bg.setAttribute('aria-expanded','false');sh.hidden=true}});
  document.addEventListener('click',function(e){var a=e.target.closest('a.kv');if(a){e.preventDefault();kvkk()}});
  $('#mClose').addEventListener('click',closeModal);
  $('#modal').addEventListener('click',function(e){if(e.target.id==='modal')closeModal()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeModal();$('#chat').hidden=true}});
  var tick=false; window.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(function(){onScroll();tick=false})}},{passive:true});
  window.addEventListener('resize',function(){layoutJourney()});
  window.addEventListener('load',layoutJourney);
  $('.journey__viewport').addEventListener('scroll',function(){requestAnimationFrame(mobileTrackScroll)},{passive:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
