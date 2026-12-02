(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var WA='905316297377';
var IGURL='https://www.instagram.com/buseercelbeautywellness/';
function wa(text){return 'https://wa.me/'+WA+'?text='+encodeURIComponent(text)}
function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function ico(id){return '<svg class="ic"><use href="#i-'+id+'"/></svg>'}

/* ---------- veri ---------- */
var SV=[
 {k:'sac',n:'Saç',t:'Saç tasarımı & gelin saçı',img:['sac','salon'],p:'Gelin saçı, makyaj, saç kaynak, keratin, ombre ve sombre. Yüz şekline ve yaşam tarzına göre planlanan saç tasarımı.',tags:['Gelin saçı','Keratin','Ombre · Sombre','Saç kaynak'],f:[['Süre','İşleme göre değişir; danışmanlıkta netleşir'],['Ne beklenir','Saç yapısı analizi, renk ve kesim planı'],['Kimlere','Gelin adayları ve değişim isteyenler']],cap:'Gelin saçından ombre ve sombreye.',s2:'Renk ve kesim, saç yapınıza göre planlanır.',s3:'Gelin adayları ve değişim isteyenler için.'},
 {k:'cilt',n:'Cilt',t:'Cilt bakımı & Hydrafacial',img:['cilt','cilt-masaj'],p:'Hydrafacial, Cam Cilt Protokolü, Ozon Collagen ve Carbon Peeling arasından cilt tipinize uygun bakım seçilir.',tags:['Hydrafacial','Cam Cilt','Ozon Collagen','Carbon Peeling'],f:[['Süre','Hydrafacial 30–45 dk; bakımlar ortalama 45–90 dk'],['Ne beklenir','Derin temizlik, nem dengesi, gözenek görünümünde azalma'],['Kimlere','Matlık, geniş gözenek ve yağlı cilt']],cap:'Cilt analiziyle başlayan bakım planı.',s2:'Hydrafacial 30–45 dk sürer, hemen günlük hayata dönülür.',s3:'Matlık, geniş gözenek ve yağlı cilt için.'},
 {k:'lazer',n:'Lazer',t:'Lazer epilasyon',img:['lazer','epilasyon-bayan'],p:'Alexandrite ve Diode buz lazer. Uygulama öncesi cilt analizi yapılır, bölgeye ve tüy yapınıza göre seans planı hazırlanır.',tags:['Alexandrite','Diode','Buz başlık'],f:[['Süre','Küçük bölgeler kısa, geniş bölgeler daha uzun sürer'],['Öncesi','Güneşten korunun, uzman önerilerine uyun'],['Sonrası','Cildi tahrişten koruyun; kişiye özel öneri verilir']],cap:'Alexandrite ve Diode buz lazer.',s2:'Buz başlıklı sistem işlem konforunu korumaya yardım eder.',s3:'Açık ve koyu ten tiplerinde kullanılabilir.'},
 {k:'makyaj',n:'Kalıcı makyaj',t:'Kalıcı makyaj',img:['makyaj','salon'],p:'Microblading, pudralama, eyeliner, dipliner ve dudak renklendirme. Amaç yapay değil, dengeli ve doğal bir sonuç.',tags:['Microblading','Pudralama','Eyeliner','Dudak'],f:[['Hizmetler','Microblading · pudralama · eyeliner · dipliner · dudak'],['Yaklaşım','Yüz hatlarınıza ve ten renginize göre'],['Kimlere','Her gün makyaja zaman ayırmak istemeyenler']],cap:'Yüzün doğal ifadesini destekleyen işlemler.',s2:'Ten renginize ve yüz hatlarınıza göre planlanır.',s3:'Günlük makyaj süresini azaltmak isteyenler için.'},
 {k:'tirnak',n:'Tırnak',t:'Tırnak hizmetleri',img:['tirnak','kasboya'],p:'Protez tırnak, kalıcı oje, manikür ve pedikür. Doğal tonlardan dikkat çekici tasarımlara kadar.',tags:['Protez tırnak','Kalıcı oje','Manikür','Pedikür'],f:[['Protez tırnak','Kullanım alışkanlığına göre ortalama 3–4 hafta'],['Hizmetler','Protez · kalıcı oje · manikür · pedikür'],['Kimlere','Bakımlı, düzenli eller isteyen herkese']],cap:'Protez tırnak, kalıcı oje, manikür, pedikür.',s2:'Protez tırnak ortalama 3–4 hafta dayanır.',s3:'Bakımlı, düzenli eller isteyenler için.'},
 {k:'kirpik',n:'Kirpik',t:'Kirpik uygulamaları',img:['kirpik','kirpik-2'],p:'İpek kirpik ve kirpik lifting. Kirpiğin uzunluğu ve yapısı değerlendirilir; yüzle uyumlu doğal bir tasarım hedeflenir.',tags:['İpek kirpik','Lifting'],f:[['Lifting','Etkisi kirpik yapısına göre ortalama 6–8 hafta'],['Bakım','Göz çevresini ovalamayın; önerilen aralıklarla kontrole gelin'],['Kimlere','Makyajsız da belirgin bakış isteyenler']],cap:'İpek kirpik ve kirpik lifting.',s2:'Lifting etkisi ortalama 6–8 hafta sürer.',s3:'Makyajsız da belirgin bakış isteyenler için.'},
 {k:'vucut',n:'Bölgesel incelme',t:'Bölgesel incelme',img:['vucut','maske'],p:'LPG, EMS, G5, Rasping ve lenf drenaj. Kişiye göre plan hazırlanır; yöntemler mucize vaat etmez, düzenli uygulamayı destekler.',tags:['LPG','EMS','G5','Rasping','Lenf drenaj'],f:[['Yöntemler','LPG · EMS · Rasping · Dipotens · Deeproll · G5 · lenf drenaj'],['Yaklaşım','Gerçekçi beklenti, seans planı'],['Kimlere','Bölgesel sıkılaşma isteyenler']],cap:'LPG, EMS, G5 ve lenf drenajla hedefe uygun plan.',s2:'Yöntemler mucize vaat etmez; düzenli uygulamayı destekler.',s3:'Bölgesel sıkılaşma isteyenler için.'},
 {k:'reformer',n:'Reformer',t:'Reformer pilates',img:['reformer','salon'],p:'Uzman eğitmen eşliğinde, seviyenize göre planlanan reformer pilates. Sırt, bel, kalça, bacak ve kolları dengeli çalıştırır.',tags:['Postür','Kas gücü','Esneklik'],f:[['Faydası','Kas gücü, esneklik, duruş ve denge'],['Program','Kişiye özel, seviyeye uygun'],['Kimlere','Düzenli egzersiz ve postür isteyenler']],cap:'Kontrollü hareketle güçlü ve dengeli duruş.',s2:'Program kişiye özel, seviyeye uygun planlanır.',s3:'Postür ve daha aktif yaşam isteyenler için.'}
];
var TEAM=[['Buse Ercel','Kurucu','buse'],['Gizem','Estetisyen','gizem'],['Öykü','Estetisyen','oyku'],['İbrahim','Makeup Artist','ibrahim'],['Soner','Kuaför','soner'],['Gözde','Kuaför','gozde'],['Bilge','Resepsiyon','bilge']];
var REV=[
 ['Ayşe K.','Hydrafacial','İlk kez Hydrafacial yaptırdım ve sonuç gerçekten harikaydı. Cildim ilk seanstan canlı ve parlak görünmeye başladı.'],
 ['Elif Y.','Protez tırnak','Protez tırnak hizmetinden çok memnun kaldım. Hem çok doğal duruyor hem de uzun süre sorunsuz kullandım.'],
 ['Zeynep A.','Buz lazer','Alexandrite buz lazeri tercih ettim. İşlem beklediğimden çok daha konforlu geçti; çalışanlar her aşamada bilgi verdi.'],
 ['Merve D.','Gelin saçı & makyaj','Gelin saçım ve makyajım tam istediğim gibi oldu. Tüm gün hiç bozulmadı, çok iltifat aldım.'],
 ['Seda T.','Kirpik lifting','Kirpik lifting sonucu tam istediğim gibi doğal oldu. Salon çok temiz, çalışanlar güler yüzlü.'],
 ['Büşra G.','Reformer pilates','Yaklaşık iki aydır derslere katılıyorum. Duruşum düzeldi, kendimi çok daha enerjik hissediyorum.']
];
var BR=[
 {id:'kepez',n:'Kepez',il:'Antalya',lon:30.69,lat:36.94,main:1,addr:'Emek Mah. Sakarya Bulvarı, Tekin Apt. No: 334/A, Kepez / Antalya',tel:'+905316297377',ok:1},
 {id:'alanya',n:'Alanya',il:'Antalya',lon:32.0,lat:36.54,addr:'Adres henüz doğrulanmadı. Instagram’da “Alanya biz geldik” paylaşımı var.',ok:0},
 {id:'tarsus',n:'Tarsus',il:'Mersin',lon:34.89,lat:36.92,addr:'Adres henüz doğrulanmadı. Tarsus şubesinin kendi Instagram hesabı var.',ig:'https://www.instagram.com/buseercelbeautytarsus/',ok:0},
 {id:'aydin',n:'Aydın',il:'Aydın',lon:27.84,lat:37.85,addr:'Adres henüz doğrulanmadı.',ok:0},
 {id:'urfa',n:'Şanlıurfa',il:'Şanlıurfa',lon:38.79,lat:37.16,addr:'Karaköprü, Mehmet Hafız Bulvarı No: 119 B (üçüncü taraf rehberden, teyit bekliyor)',tel:'+905015664663',ok:0}
];
var asc=function(s){return s.toLowerCase().replace(/ı/g,'i').replace(/İ/g,'i').replace(/ş/g,'s').replace(/ğ/g,'g').replace(/ü/g,'u').replace(/ö/g,'o').replace(/ç/g,'c')};

/* ---------- üst bar ---------- */
var top=$('#top');
function onScroll(){top.classList.toggle('sc',window.scrollY>10)}
window.addEventListener('scroll',onScroll,{passive:true});onScroll();

/* ---------- sayaç ---------- */
$$('[data-count]').forEach(function(b){
  var end=parseFloat(b.dataset.count),dec=+b.dataset.dec||0,suf=b.dataset.suf||'',done=false;
  var fmt=function(v){var s=v.toFixed(dec).replace('.',',');return s+suf};
  var run=function(){if(done)return;done=true;var t0=performance.now();(function f(t){var p=Math.min(1,(t-t0)/1300);p=1-Math.pow(1-p,3);b.textContent=fmt(end*p);if(p<1)requestAnimationFrame(f)})(t0)};
  new IntersectionObserver(function(e,o){if(e[0].isIntersecting){run();o.disconnect()}},{threshold:.4}).observe(b);
});

/* ---------- story halkaları ---------- */
var rail=$('#storyRail');
SV.forEach(function(s,i){
  var b=el('button','st','<span class="ring"><img src="assets/img/'+s.img[0]+'.webp" alt="" width="72" height="72" loading="lazy"></span><span>'+s.n+'</span>');
  b.type='button';b.setAttribute('role','listitem');b.setAttribute('aria-label',s.t+' hikâyesini aç');
  b.addEventListener('click',function(){openStory(i,b)});rail.appendChild(b);
});
var sv=$('#sv'),svBars=$('#svBars'),svSlide=$('#svSlide'),svTitle=$('#svTitle'),cur=0,sl=0,tm=null,curBtn=null,lastFocus=null;
function slides(s){return [
  {img:s.img[0],h:s.t,p:s.cap},
  {img:s.img[1]||s.img[0],h:'Kısaca',p:s.s2},
  {img:s.img[0],h:'Kimlere?',p:s.s3}
]}
function openStory(i,btn){
  cur=i;sl=0;curBtn=btn;lastFocus=document.activeElement;sv.hidden=false;document.body.classList.add('lock');svTitle.textContent=SV[i].n;
  svBars.innerHTML='<i><b></b></i><i><b></b></i><i><b></b></i>';show();$('#svClose').focus();
}
function show(){
  var s=SV[cur],S=slides(s)[sl];
  $$('i',svBars).forEach(function(b,k){b.className=k<sl?'done':k===sl?'run':'';b.style.setProperty('--d','5s');if(k===sl){b.classList.remove('run');void b.offsetWidth;b.classList.add('run')}});
  svSlide.innerHTML='<img src="assets/img/'+S.img+'.webp" alt="'+s.t+'" decoding="async"><div class="sv-txt"><h3>'+S.h+'</h3><p>'+S.p+'</p></div>';
  clearTimeout(tm);tm=setTimeout(next,5000);
}
function next(){if(sl<2){sl++;show()}else if(cur<SV.length-1){markSeen();cur++;sl=0;svTitle.textContent=SV[cur].n;show()}else closeStory()}
function prev(){if(sl>0){sl--;show()}else if(cur>0){cur--;sl=0;svTitle.textContent=SV[cur].n;show()}else show()}
function markSeen(){var b=$$('.st')[cur];if(b)b.classList.add('seen')}
function closeStory(){clearTimeout(tm);markSeen();sv.hidden=true;document.body.classList.remove('lock');if(lastFocus&&lastFocus.focus)lastFocus.focus()}
$('#svNext').addEventListener('click',next);$('#svPrev').addEventListener('click',prev);$('#svClose').addEventListener('click',closeStory);
$('#svBook').addEventListener('click',function(){var k=SV[cur].k;closeStory();openSheet(k)});

var vio=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting){v.play&&v.play().catch(function(){})}else{v.pause&&v.pause()}})},{threshold:.35});
function vidEl(n,cls){var v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.preload='none';v.poster='../v5/assets/video/'+n+'.jpg';v.src='../v5/assets/video/'+n+'.mp4';if(cls)v.className=cls;vio.observe(v);return v}
/* ---------- hizmet feed ---------- */
var feed=$('#feed');var SVVID={sac:'sac-spa-yikama',cilt:'cilt-led-maske',tirnak:'tirnak-uzman',vucut:'lpg-bolgesel-incelme'};
SV.forEach(function(s,i){
  var p=el('article','post');
  p.innerHTML='<div class="post-h"><span class="ring"><img src="assets/favicon.jpg" alt="" width="34" height="34"></span><div><b>buseercelbeautywellness</b><small>Kepez, Antalya</small></div></div>'
   +'<div class="post-img"><img src="assets/img/'+s.img[0]+'.webp" alt="'+s.t+'" loading="lazy" decoding="async"><span class="post-no">0'+(i+1)+' / 08</span></div>'
   +'<div class="post-act">'+ico('heart')+ico('share')+'<span class="r">'+ico('bookmark')+'</span></div>'
   +'<div class="post-body"><h3>'+s.t+'</h3><p>'+s.p+'</p><div class="tags">'+s.tags.map(function(t){return '<span class="tag">'+t+'</span>'}).join('')+'</div>'
   +'<div class="more"><div><dl class="facts">'+s.f.map(function(f){return '<div><dt>'+f[0]+'</dt><dd>'+f[1]+'</dd></div>'}).join('')+'</dl></div></div>'
   +'<button class="tog" type="button" aria-expanded="false">Ayrıntıları gör '+ico('chev')+'</button>'
   +'<div class="post-btns"><button class="btn btn-main" type="button" data-svc="'+s.k+'">'+ico('wa')+'Randevu al</button></div></div>';
  var tg=$('.tog',p);tg.addEventListener('click',function(){var o=p.classList.toggle('open');tg.setAttribute('aria-expanded',o);tg.firstChild.nodeValue=o?'Daha az göster ':'Ayrıntıları gör '});
  $('[data-svc]',p).addEventListener('click',function(){openSheet(s.k)});
  if(SVVID[s.k]){var pi=$('.post-img',p);var vv=vidEl(SVVID[s.k],'post-vid');pi.insertBefore(vv,pi.firstChild);pi.classList.add('has-vid');var tagv=document.createElement('span');tagv.className='post-live';tagv.textContent='Gerçek görüntü';pi.appendChild(tagv)}
  feed.appendChild(p);
});
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
$$('.post,.sec-h,.steps li,.tier,.gift,.qa,.meter,.phone').forEach(function(n){if(!n.classList.contains('post'))n.classList.add('rv-up');io.observe(n)});

/* ---------- reels + gönderiler ---------- */
var M=window.MEDIA||[];
var VIDS=[
 {v:'sac-spa-yikama',t:'Saç yıkama ve bakım ritüeli',u:'https://www.instagram.com/buseercelbeautywellness/reel/DeZV04jo9qU/'},
 {v:'lpg-bolgesel-incelme',t:'LPG ile bölgesel incelme: cihaz ve uygulama',u:'https://www.instagram.com/buseercelbeautywellness/reel/Ddof9uAqGYa/'},
 {v:'tirnak-uzman',t:'Tırnak uzmanımız iş başında',u:'https://www.instagram.com/buseercelbeautyb/reel/DgNZgS8IruY/'},
 {v:'cilt-led-maske',t:'LED maske ile cilt bakımı',u:'https://www.instagram.com/buseercelbeautyb/reel/DgFHsvLIBZH/'},
 {v:'tirnak-tasarim-kolaj',t:'Tırnak tasarımlarından seçmeler',u:'https://www.instagram.com/buseercelbeautyb/reel/Df7RA7vIxX_/'},
 {v:'hijyen-sterilizasyon',t:'Her işlemde sterilizasyon',u:'https://www.instagram.com/buseercelbeautywellness/reel/DgZ8AkcIJm7/'},
 {v:'ekip-magaza-onu',t:'Ekibimiz: Buse Ercel ailesi',u:'https://www.instagram.com/buseercelbeautywellness/reel/DdOMhzhCmba/'},
 {v:'alanya-acilis',t:'Alanya şubemiz açıldı',u:'https://www.instagram.com/buseercelbeautywellness/reel/Df0IH19CIr6/'},
 {v:'tarsus-acilis',t:'Tarsus şubemiz açıldı',u:'https://www.instagram.com/buseercelbeautywellness/reel/DfjnuKesW5j/'},
 {v:'urfa-karsilama',t:'Şanlıurfa: biz geldik',u:'https://www.instagram.com/buseercelbeautywellness/reel/DgAZKTRoAel/'},
 {v:'mekan-giris',t:'Merkezimize hoş geldiniz',u:'https://www.instagram.com/buseercelbeautywellness/reel/DdKABeniaCe/'}
];
var reels=[];
var posts=M.filter(function(m){return !/^reel-ekip/.test(m.f)});
var grid=$('#reelGrid');
VIDS.forEach(function(m){
  var b=el('button','reel','<span class="pl">'+ico('play')+'</span><span class="cap">'+m.t+'<small>Gerçek görüntü · dokun, büyüt</small></span>');
  b.type='button';b.insertBefore(vidEl(m.v),b.firstChild);b.addEventListener('click',function(){openLb({v:m.v,t:m.t,u:m.u})});grid.appendChild(b);
});
var pr=el('div','hscroll');pr.id='postRow';pr.setAttribute('tabindex','0');pr.setAttribute('aria-label','Gönderiler ve duyurular');pr.style.paddingInline='0';pr.style.marginTop='18px';
posts.forEach(function(m){
  var b=el('button','reel','<img src="assets/media/'+m.f+'" alt="'+m.t+'" loading="lazy" decoding="async"><span class="cap">'+m.t+'</span>');
  b.type='button';b.style.cssText='flex:none;width:44vw;max-width:200px;scroll-snap-align:start';b.addEventListener('click',function(){openLb(m)});pr.appendChild(b);
});
grid.parentNode.insertBefore(pr,$('.reel-foot'));
var lb=$('#lb'),lbBody=$('#lbBody'),lbIg=$('#lbIg'),lbLast=null;
function openLb(m){lbLast=document.activeElement;lbBody.innerHTML=m.v?'<video src="../v5/assets/video/'+m.v+'.mp4" poster="../v5/assets/video/'+m.v+'.jpg" controls autoplay loop playsinline muted></video><p>'+m.t+'</p>':'<img src="assets/media/'+m.f+'" alt="'+m.t+'"><p>'+m.t+'</p>';lbIg.href=m.u||IGURL;lb.hidden=false;document.body.classList.add('lock');$('#lbClose').focus()}
function closeLb(){lbBody.innerHTML='';lb.hidden=true;document.body.classList.remove('lock');if(lbLast&&lbLast.focus)lbLast.focus()}
$('#lbClose').addEventListener('click',closeLb);lb.addEventListener('click',function(e){if(e.target===lb||e.target===lbBody)closeLb()});

/* ---------- ekip ---------- */
var team=$('#team');
TEAM.forEach(function(t){team.appendChild(el('article','tm','<img src="assets/img/ekip-'+t[2]+'.webp" alt="'+t[0]+', '+t[1]+'" loading="lazy" width="640" height="960"><div><b>'+t[0]+'</b><span>'+t[1]+'</span></div>'))});

/* ---------- yorumlar ---------- */
var revs=$('#revs'),dots=$('#revDots'),star=ico('star');
REV.forEach(function(r,i){
  revs.appendChild(el('article','rv','<div class="stars" aria-label="5 yıldız">'+star+star+star+star+star+'</div><p>“'+r[2]+'”</p><footer><i>'+r[0][0]+'</i><div>'+r[0]+'<small>'+r[1]+'</small></div></footer>'));
  dots.appendChild(el('i',i?'':'on'));
});
revs.addEventListener('scroll',function(){var c=revs.children,x=revs.scrollLeft+revs.clientWidth/2,b=0,bd=1e9;for(var i=0;i<c.length;i++){var d=Math.abs(c[i].offsetLeft+c[i].offsetWidth/2-x);if(d<bd){bd=d;b=i}}$$('i',dots).forEach(function(d,i){d.classList.toggle('on',i===b)})},{passive:true});

/* ---------- harita ---------- */
var mapEl=$('#trmap'),tip=$('#mapTip'),list=$('#branchList'),selBr=null;
fetch('assets/data/tr-iller.json').then(function(r){return r.json()}).then(function(M){
  var ns='http://www.w3.org/2000/svg';mapEl.setAttribute('viewBox','0 0 '+M.w+' '+M.h);
  var X=function(l){return (l-M.lon0)*M.k*M.sx},Y=function(l){return (M.lat1-l)*M.sx};
  var have={};BR.forEach(function(b){have[asc(b.il)]=1});
  var g=document.createElementNS(ns,'g');
  M.il.forEach(function(il){var p=document.createElementNS(ns,'path');p.setAttribute('d',il.d);var k=asc(il.n);p.setAttribute('class','il'+(have[k]?' has':''));p.dataset.k=k;g.appendChild(p)});
  mapEl.appendChild(g);
  var mb=mapEl.parentNode;setTimeout(function(){mb.scrollLeft=(mb.scrollWidth-mb.clientWidth)*0.45},50);
  BR.forEach(function(b){
    var x=X(b.lon),y=Y(b.lat),pg=document.createElementNS(ns,'g');pg.setAttribute('class','pin'+(b.main?' main':''));pg.dataset.id=b.id;pg.setAttribute('tabindex','0');pg.setAttribute('role','button');pg.setAttribute('aria-label',b.n+' şubesi');
    pg.innerHTML='<circle class="pulse" cx="'+x+'" cy="'+y+'" r="9"/><circle class="dot" cx="'+x+'" cy="'+y+'" r="'+(b.main?9:7)+'"/><circle cx="'+x+'" cy="'+y+'" r="22" fill="transparent"/><text x="'+x+'" y="'+(y-16)+'" text-anchor="middle">'+b.n+'</text>';
    pg.addEventListener('click',function(){pick(b.id)});pg.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(b.id)}});
    mapEl.appendChild(pg);
  });
});
BR.forEach(function(b){
  var c=el('button','br');c.type='button';c.dataset.id=b.id;
  c.innerHTML='<b>'+b.n+(b.main?' <span class="flag">ana şube</span>':'')+(b.ok?'':' <span class="flag">adres teyitte</span>')+'</b><small>'+b.addr+'</small>';
  c.addEventListener('click',function(){pick(b.id)});list.appendChild(c);
});
function pick(id){
  var b=BR.filter(function(x){return x.id===id})[0];selBr=id;
  $$('.br').forEach(function(c){c.classList.toggle('on',c.dataset.id===id)});
  $$('#trmap .il').forEach(function(p){p.classList.toggle('sel',p.dataset.k===asc(b.il))});
  var acts='<div class="acts" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">';
  if(b.ok)acts+='<a class="btn btn-soft" style="min-height:38px;padding:8px 14px;font-size:.82rem" href="https://www.google.com/maps/dir/?api=1&destination=Buse+Ercel+Beauty+%26+Wellness+Kepez+Antalya" target="_blank" rel="noopener">'+ico('pin')+'Yol tarifi</a>';
  if(b.tel)acts+='<a class="btn btn-soft" style="min-height:38px;padding:8px 14px;font-size:.82rem" href="tel:'+b.tel+'">'+ico('phone')+'Ara</a>';
  if(b.ig)acts+='<a class="btn btn-soft" style="min-height:38px;padding:8px 14px;font-size:.82rem" href="'+b.ig+'" target="_blank" rel="noopener">'+ico('ig')+'Instagram</a>';
  acts+='<button class="btn btn-main" style="min-height:38px;padding:8px 14px;font-size:.82rem" type="button" data-bk="'+id+'">'+ico('wa')+'Randevu</button></div>';
  tip.hidden=false;tip.innerHTML='<b>'+b.n+(b.main?' · ana şube':'')+'</b><br>'+b.addr+acts;
  $('[data-bk]',tip).addEventListener('click',function(){openSheet(null,b.id)});
}

/* ---------- Ayşe demo ---------- */
var QA=[
 ['Hydrafacial ne kadar sürer?','Hydrafacial ortalama 30–45 dakika sürer. İşlemden sonra günlük hayata hemen dönebilirsiniz. İsterseniz size uygun bir saat bulayım.'],
 ['Randevu almak istiyorum','Memnuniyetle. Hangi hizmet için ve hangi şubemizde randevu istersiniz? Gün tercihinizi de yazarsanız uygun saati bulurum.'],
 ['Neredesiniz?','Ana şubemiz Antalya Kepez’de, Emek Mahallesi Sakarya Bulvarı üzerinde. Alanya, Tarsus, Aydın ve Şanlıurfa’da da şubelerimiz var. Hangisine yakınsınız?'],
 ['Lazer acı verir mi?','Buz başlıklı lazer sistemimiz işlem konforunu korumaya yardımcı olur. Hissedilen seviye kişiden kişiye değişir; uzmanımız size öncesinde bilgi verir.']
];
var chat=$('#chat'),qs=$('#ayseQs'),busy=false;
QA.forEach(function(q,i){var b=el('button','q',q[0]);b.type='button';b.addEventListener('click',function(){ask(i,b)});qs.appendChild(b)});
function ask(i,b){
  if(busy)return;busy=true;$$('.q').forEach(function(x){x.classList.toggle('on',x===b)});
  chat.appendChild(el('div','m u',QA[i][0]));var t=el('div','m a t','···');chat.appendChild(t);chat.scrollTop=chat.scrollHeight;
  setTimeout(function(){t.className='m a';t.textContent=QA[i][1];chat.scrollTop=chat.scrollHeight;busy=false;while(chat.children.length>6)chat.removeChild(chat.firstChild)},900);
}
chat.appendChild(el('div','m a','Merhaba, ben Ayşe, Buse Ercel’in yapay zekâ asistanıyım. Nasıl yardımcı olabilirim?'));

/* ---------- randevu sihirbazı ---------- */
var sheet=$('#sheet'),shBody=$('#shBody'),shNext=$('#shNext'),shBack=$('#shBack'),shStep=$('#shStep'),shTitle=$('#shTitle'),shBar=$('#shBar'),st={s:1,svc:null,br:null,day:null,per:null},sheetLast=null;
var DAYS=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'],MON=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
function dayList(){var a=[],d=new Date();for(var i=0;i<8;i++){var x=new Date(d.getFullYear(),d.getMonth(),d.getDate()+i);a.push({l:(i===0?'Bugün':i===1?'Yarın':DAYS[x.getDay()])+' · '+x.getDate()+' '+MON[x.getMonth()],v:DAYS[x.getDay()]+' '+x.getDate()+' '+MON[x.getMonth()]})}return a}
var PER=[['Sabah','sabah saatleri'],['Öğle','öğle saatleri'],['Akşam','akşam saatleri']];
function openSheet(svcKey,brId){
  sheetLast=document.activeElement;st={s:1,svc:svcKey||null,br:brId||null,day:null,per:null};
  if(svcKey)st.s=brId?3:2;if(!svcKey&&brId)st.s=1;
  sheet.hidden=false;document.body.classList.add('lock');render();
}
function closeSheet(){sheet.hidden=true;document.body.classList.remove('lock');if(sheetLast&&sheetLast.focus)sheetLast.focus()}
function svcName(k){return SV.filter(function(s){return s.k===k})[0].t}
function brName(id){var b=BR.filter(function(x){return x.id===id})[0];return b.n+(b.main?' (ana şube)':'')}
function msg(){return 'Merhaba, '+svcName(st.svc).toLocaleLowerCase('tr')+' için '+brName(st.br)+' şubesinden randevu almak istiyorum. '+st.day+', '+PER.filter(function(p){return p[0]===st.per})[0][1]+' uygun olur. Müsaitlik durumunu paylaşır mısınız?'}
function render(){
  shStep.textContent='Adım '+st.s+' / 3';shBar.style.width=(st.s*33.4)+'%';shBack.style.visibility=st.s>1?'visible':'hidden';shBody.innerHTML='';
  var ok=false;
  if(st.s===1){
    shTitle.textContent='Hangi hizmet?';var o=el('div','opts');
    SV.forEach(function(s){var b=el('button','opt'+(st.svc===s.k?' on':''),s.t);b.type='button';b.addEventListener('click',function(){st.svc=s.k;st.s=2;render()});o.appendChild(b)});shBody.appendChild(o);ok=!!st.svc;shNext.textContent='Devam';
  }else if(st.s===2){
    shTitle.textContent='Hangi şube?';var o2=el('div','opts one');
    BR.forEach(function(b){var x=el('button','opt'+(st.br===b.id?' on':''),b.n+(b.main?' · ana şube':'')+(b.ok?'':' <small style="color:var(--mute);font-weight:400">· adres teyitte</small>'));x.type='button';x.addEventListener('click',function(){st.br=b.id;st.s=3;render()});o2.appendChild(x)});shBody.appendChild(o2);ok=!!st.br;shNext.textContent='Devam';
  }else{
    shTitle.textContent='Gün ve saat';
    shBody.appendChild(el('p','sh-lbl','Gün'));var d=el('div','opts');
    dayList().forEach(function(x){var b=el('button','opt'+(st.day===x.v?' on':''),x.l);b.type='button';b.addEventListener('click',function(){st.day=x.v;render()});d.appendChild(b)});shBody.appendChild(d);
    shBody.appendChild(el('p','sh-lbl','Tercih edilen zaman'));var p=el('div','opts');p.style.gridTemplateColumns='repeat(3,1fr)';
    PER.forEach(function(x){var b=el('button','opt'+(st.per===x[0]?' on':''),x[0]);b.type='button';b.addEventListener('click',function(){st.per=x[0];render()});p.appendChild(b)});shBody.appendChild(p);
    ok=!!(st.day&&st.per);
    if(ok){shBody.appendChild(el('div','msgbox','<b>Hazır mesaj:</b><br>'+msg()))}
    shNext.innerHTML=ico('wa')+'WhatsApp’a gönder';
  }
  shNext.disabled=!ok;
}
shNext.addEventListener('click',function(){
  if(st.s<3){st.s++;render();return}
  window.open(wa(msg()),'_blank','noopener');closeSheet();
});
shBack.addEventListener('click',function(){if(st.s>1){st.s--;render()}});
$$('[data-close]',sheet).forEach(function(n){n.addEventListener('click',closeSheet)});
$$('[data-book]').forEach(function(b){b.addEventListener('click',function(){openSheet()})});

document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){if(!sv.hidden)closeStory();else if(!lb.hidden)closeLb();else if(!sheet.hidden)closeSheet()}
  if(!sv.hidden){if(e.key==='ArrowRight')next();if(e.key==='ArrowLeft')prev()}
});
})();
