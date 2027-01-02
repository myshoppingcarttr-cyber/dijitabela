/* Kuyumcu e-ticaret örneği: kur, fiyat, sepet, ödeme (DEMO), kargo, yasal metinler. Dijitabela 2026 */
(function(){
const S=window.SITE,AD=new URLSearchParams(location.search).get('ad'),$=(s,k=document)=>k.querySelector(s),$$=(s,k=document)=>[...k.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const AN='ky3-'+S.id;
const VARS={ayar:{marj:4,sarMarj:1.2,yuvarla:10,iscCarpan:0,kaynak:'canli',elle:6000,esik:3,sapma:2,bayat:15,durdur:false,kilitDk:15,taksit:3,bedavaKargo:10000,pos:'iyzico',firma:'yurtici',kutuF:290,kazimaF:350,duyuru:S.duyuru,wa:'',magaza:S.ad},sepet:[],kilit:null,favori:[],kupon:null,
 kuponlar:[{kod:'ILKALISVERIS',tur:'iscilik',deger:25,acik:true},{kod:'YILBASI',tur:'iscilik',deger:15,acik:true}],siparis:null,urun:{},eklenen:[],alarm:[],randevu:[],sim:0,plan:[],kurSon:null,gunluk:[],cerez:null,test:''};
let D;try{D=Object.assign({},VARS,JSON.parse(localStorage.getItem(AN)||'{}'));D.ayar=Object.assign({},VARS.ayar,D.ayar)}catch(e){D=JSON.parse(JSON.stringify(VARS))}
if(AD)D.ayar.magaza=AD.slice(0,40);
const kaydet=()=>{try{localStorage.setItem(AN,JSON.stringify(D))}catch(e){}};
const MIL={8:.333,14:.585,18:.75,22:.916,24:.995};
const tl=(n,k=0)=>new Intl.NumberFormat('tr-TR',{minimumFractionDigits:k,maximumFractionDigits:k}).format(n)+' TL';
const say=(n,k=2)=>new Intl.NumberFormat('tr-TR',{maximumFractionDigits:k}).format(n);
/* ---- KUR ---- */
const DEMO={has:5974.53,gumus:69.71,pt:2250.44,sar:{'ceyrek-altin':[9904,10012],'yarim-altin':[19637,20013],'tam-altin':[39322,39879],'cumhuriyet-altini':[40631,40937],'ata-altin':[40631,40937],'gremse-altin':[98002,99819],'gram-altin':[6003.49,6004.55],'22-ayar-bilezik':[5537.22,5733.53]},ons:3617.8,zaman:'2026-12-24 03:00:02'};
const K={...DEMO,durum:'demo',onceki:null,okuma:null};
const num=s=>parseFloat(String(s).replace(/[^\d.,-]/g,'').replace(/\./g,'').replace(',','.'));
/* Iki bagimsiz kaynak: 1) serbest piyasa gram fiyati, 2) ons ve dolar kurundan hesap. Birbirini tutmazsa satis durur. */
const al=async(u,ms=8000)=>{for(let i=0;i<2;i++)try{const c=new AbortController(),z=setTimeout(()=>c.abort(),ms);try{const r=await fetch(u,{cache:'no-store',signal:c.signal});if(!r.ok)throw 0;return await r.json()}finally{clearTimeout(z)}}catch(e){if(i)throw e}};
const ZA={'ceyrek-altin':'CEYREKALTIN','yarim-altin':'YARIMALTIN','tam-altin':'TAMALTIN','cumhuriyet-altini':'CUMHURIYETALTINI','ata-altin':'ATAALTIN','gremse-altin':'GREMSEALTIN','gram-altin':'GRA','22-ayar-bilezik':'YIA'};
async function kaynak1(){if(/a/.test(D.test||''))throw 0;const j=await al('https://finans.truncgil.com/v4/today.json'),h=+j.HAS?.Selling;if(!(h>500))throw 0;const t=Date.parse(String(j.Update_Date).replace(' ','T')+'+03:00');if(Date.now()-t>D.ayar.bayat*6e4)throw 0;
 const sar={};for(const k in ZA){const v=j[ZA[k]];sar[k]=v&&v.Selling>0?[v.Buying,v.Selling]:null}return{has:h,gumus:+j.GUMUS.Selling,pt:+j.GPL?.Selling||null,usd:+j.USD.Selling,sar,deg:j.HAS.Change,zaman:t}}
async function kaynak2(){if(/b/.test(D.test||''))throw 0;const[a,g,b]=await Promise.all([al('https://api.gold-api.com/price/XAU'),al('https://api.gold-api.com/price/XAG'),al('https://open.er-api.com/v6/latest/USD')]),k=b.rates.TRY/31.1035;if(!(a.price*k>500))throw 0;return{has:a.price*k,gumus:g.price*k,ons:a.price,usd:b.rates.TRY,zaman:Date.parse(a.updatedAt)}}
let sonGecerli=null,bekleyen=null;
async function kurCek(ilkmi){
 const y=D.kurOku;if(ilkmi===true&&y&&!D.test&&Date.now()-y.okuma<45e3){Object.assign(K,y,{okuma:new Date(y.okuma)});sonGecerli={has:K.has,t:y.okuma};return yenile()}
 const eski=K.has,ilk=!K.okuma;const[a,b]=await Promise.all([kaynak1().catch(()=>null),kaynak2().catch(()=>null)]);
 K.k1=a;K.k2=b;K.fark=a&&b?Math.abs(a.has/b.has-1)*100:null;K.okuma=new Date();const s=a||b;K.engel='';
 if(s){const c={...s};if(/s/.test(D.test||'')){c.has*=1.06;c.gumus*=1.06}
  const o=c.has/DEMO.has,sar={};for(const k in DEMO.sar)sar[k]=(a&&a.sar[k])||DEMO.sar[k].map(x=>x*o);
  const tasi=()=>{Object.assign(K,{has:c.has,gumus:c.gumus,pt:c.pt||DEMO.pt*o,sar,ons:b?b.ons:K.ons,usd:c.usd,zaman:c.zaman,durum:a?'canli':'yedek',deg:a?a.deg:null});D.kurSon={has:K.has,gumus:K.gumus,pt:K.pt,sar:K.sar,ons:K.ons,usd:K.usd,zaman:K.zaman};sonGecerli={has:c.has,t:Date.now()};bekleyen=null};
  const sic=sonGecerli&&Date.now()-sonGecerli.t<6e5?Math.abs(c.has/sonGecerli.has-1)*100:0;
  if(sic>D.ayar.esik&&!(bekleyen&&Math.abs(c.has/bekleyen-1)<.01)){bekleyen=c.has;K.durum='sicrama';K.engel='Kur bir dakikada %'+say(sic,1)+' oynadı. Yeni fiyat ikinci ölçümle doğrulanana kadar satış bekliyor.'}
  else{tasi();if(K.fark>D.ayar.sapma){K.durum='supheli';K.engel='İki kur kaynağı arasında %'+say(K.fark,1)+' fark var. Doğrulanana kadar satış kapalı.'}}
 }else{if(D.kurSon)Object.assign(K,D.kurSon);K.durum=D.kurSon?'son':'demo';const y=D.kurSon?(Date.now()-D.kurSon.zaman)/6e4:1e9;if(y>D.ayar.bayat||/ab/.test(D.test||''))K.engel='Canlı kura şu an ulaşılamıyor. Eski fiyattan satış olmaması için sepet kapalı; kur gelince kendiliğinden açılır.'}
 D.gunluk.unshift({t:Date.now(),has:+K.has.toFixed(2),d:K.durum,f:K.fark});D.gunluk.length=Math.min(D.gunluk.length,60);
 if(eski!==K.has)K.onceki=eski;D.kurOku=!K.engel&&!D.test?{has:K.has,gumus:K.gumus,pt:K.pt,sar:K.sar,ons:K.ons,usd:K.usd,zaman:K.zaman,durum:K.durum,deg:K.deg,k1:K.k1,k2:K.k2,fark:K.fark,engel:'',okuma:+K.okuma}:null;kaydet();yenile();
}
const satisKapali=()=>D.ayar.durdur?'Kur dalgalanması nedeniyle satış mağaza tarafından geçici olarak durduruldu.':D.ayar.kaynak==='elle'?'':K.engel||'';
const KD={canli:'Canlı kur',sicrama:'Kur doğrulanıyor',supheli:'Kur doğrulanamadı',yedek:'Canlı kur (yedek kaynak)',son:'Son alınan kur',demo:'DEMO kur'};
const simK=()=>1+(D.sim||0)/100;
const hasKur=()=>(D.ayar.kaynak==='elle'?+D.ayar.elle:K.has)*simK();
const kurObj=()=>({has:hasKur(),gumus:K.gumus*simK(),pt:K.pt*simK(),oran:hasKur()/K.has});
const kurDurum=()=>D.ayar.kaynak==='elle'?'Elle girilen kur':KD[K.durum];
const saat=z=>{const d=new Date(typeof z==='number'?z:String(z||'').replace(' ','T'));return isNaN(d)?'':d.toLocaleString('tr-TR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})};
/* ---- FİYAT ---- */
function fiyat(u,o={}){
 const k=o.kur||kurObj(),a=D.ayar,yv=x=>Math.ceil(x/a.yuvarla)*a.yuvarla;
 if(u.sar){const f=K.sar[u.sar],c=(u.carp||1)*k.oran;const t=yv(f[1]*c*(1+a.sarMarj/100));return{toplam:t,has:t,isc:0,kdv:0,tas:0,al:Math.floor(f[0]*c),sar:true}}
 const ayar=String(o.ayar||u.ayar),gr=(o.gr||u.gr),m=ayar==='925'?k.gumus*.925:ayar==='950'?k.pt*.95:k.has*MIL[ayar];
 const has=gr*m*(1+a.marj/100),isc=gr*u.isc*(1+(a.iscCarpan||0)/100),gum=ayar==='925',kdv=(gum?has+isc:isc)*.2,tas=o.tas??u.tas??0;
 return{toplam:yv(has+isc+kdv+tas),has,isc,kdv,tas}
}
/* ---- ÜRÜN ---- */
const urunler=(hepsi)=>[...S.urunler,...D.eklenen].map(u=>({kim:['kadin'],renk:u.ayar=='925'?'gumus':u.ayar=='950'?'beyaz':'sari',...u,...(D.urun[u.id]||{})})).filter(u=>hepsi||!u.gizli);
const urun=id=>urunler(true).find(u=>u.id===id);
const ayarAd=a=>a=='925'?'925 gümüş':a=='950'?'950 platin':a+' ayar';
const gorsel=(u,c='',s)=>s&&s.ozel&&s.ozel.img?`<img class="${c}" src="${s.ozel.img}" alt="${esc(s.ozel.ad||u.ad)}" width="320" height="320">`:`<img class="${c}" src="${u.img}" alt="${esc(u.ad)}" loading="lazy" width="880" height="1100">`;
/* ---- SEPET ---- */
const kilitGecerli=()=>D.kilit&&D.kilit.bitis>Date.now();
function kilitle(){D.kilit={kur:kurObj(),bitis:Date.now()+D.ayar.kilitDk*6e4}}
function satirF(s){const u=urun(s.id);if(!u)return{toplam:0,isc:0};const k=kilitGecerli()?D.kilit.kur:kurObj();if(s.ozel)return{...fiyat({...u,gr:s.ozel.gr,isc:s.ozel.isc,sar:0},{ayar:s.ozel.ayar,kur:k,tas:s.ozel.tas})};const f=fiyat(u,{ayar:s.ayar,kur:k,gr:s.gr});if(s.yazi)f.toplam+=D.ayar.kazimaF;return f}
function ekle(id,o={}){
 const kp=satisKapali();if(kp)return bildir(kp);
 const u=urun(id);if(!u||u.stok<1)return bildir('Bu ürün şu an stokta yok.');
 const s=D.sepet.find(x=>x.id===id&&x.ayar==(o.ayar||u.ayar)&&x.olcu==o.olcu&&JSON.stringify(x.ozel)==JSON.stringify(o.ozel)&&x.yazi==o.yazi);
 if(s){if(s.adet>=u.stok)return bildir(`Stokta ${u.stok} adet var.`);s.adet+=o.adet||1}else D.sepet.push({id,adet:o.adet||1,ayar:o.ayar||u.ayar,olcu:o.olcu,ozel:o.ozel,yazi:o.yazi,gr:o.gr});
 if(!kilitGecerli())kilitle();kaydet();rozet();if(!o.sessiz)sepetCek()
}
function toplam(){
 let ara=0,isc=0;D.sepet.forEach(s=>{const f=satirF(s);ara+=f.toplam*s.adet;isc+=(f.isc+f.kdv||0)*s.adet});
 const k=D.kupon&&D.kuponlar.find(x=>x.kod===D.kupon&&x.acik);const ind=k?Math.floor(isc*k.deger/100):0;
 const kutu=D.sepet.length&&D.kutu?+D.ayar.kutuF:0;return{ara,ind,isc,kupon:k,kutu,net:ara-ind+kutu}
}
const rozet=()=>$$('[data-rozet]').forEach(e=>{const n=D.sepet.reduce((a,s)=>a+s.adet,0);e.textContent=n;e.hidden=!n});
const satirAd=s=>{const u=urun(s.id);if(!u)return'';return[s.ozel?'':ayarAd(s.ayar),s.olcu&&((u.olcu==='yuzuk'?'ölçü ':'boy ')+s.olcu),s.ozel&&s.ozel.not,s.yazi&&('kazıma: '+s.yazi)].filter(Boolean).join(', ')};
const kilitHtml=()=>kilitGecerli()?`<div class="ky-kilit"><b>Kurunuz sabitlendi</b><span>Bu sepetteki fiyatlar <time data-geri></time> boyunca değişmez.</span></div>`:'';
function sepetSatir(s,i){const u=urun(s.id);if(!u)return'';const f=satirF(s);return`<li class="ky-satir"><a href="${s.ozel?'#/tasarla/'+s.ozel.tasarim.tur:'#/urun/'+s.id}" tabindex="-1">${gorsel(u,'',s)}</a><div><a href="${s.ozel?'#/tasarla/'+s.ozel.tasarim.tur:'#/urun/'+s.id}"><b>${esc(s.ozel?s.ozel.ad:u.ad)}</b></a><small>${esc(satirAd(s))}</small><div class="ky-adet"><button data-is="adet" data-i="${i}" data-d="-1" aria-label="Azalt">−</button><span>${s.adet}</span><button data-is="adet" data-i="${i}" data-d="1" aria-label="Artır">+</button><button class="ky-sil" data-is="cikar" data-i="${i}">Kaldır</button></div></div><strong>${tl(f.toplam*s.adet)}</strong></li>`}
const kargoBar=t=>{const k=D.ayar.bedavaKargo-t.net;return`<div class="ky-bar"><p>${k>0?`Ücretsiz kargoya <b>${tl(k)}</b> kaldı`:'<b>Kargonuz ücretsiz</b>'}</p><i><b style="width:${Math.min(100,t.net/D.ayar.bedavaKargo*100)}%"></b></i></div>`};
const kutuHtml=()=>`<label class="ky-tik ky-kutusec"><input type="checkbox" data-kutu ${D.kutu?'checked':''}><span><b>Hediye kutusu ve not kartı</b> <small>${tl(D.ayar.kutuF)}</small></span></label>${D.kutu?`<input data-not maxlength="120" value="${esc(D.not||'')}" placeholder="Karta yazılacak not" aria-label="Karta yazılacak not">`:''}`;
const kapaliHtml=()=>satisKapali()?`<p class="ky-kutu ky-dur" role="alert"><b>Ödeme kısa süreliğine kapalı.</b> ${esc(satisKapali())}</p>`:'';
function sepetCek(){
 let c=$('#ky-cek');if(!c){c=document.createElement('div');c.id='ky-cek';document.body.append(c)}
 const t=toplam();c.innerHTML=`<div class="ky-perde" data-is="cekKapat"></div><aside role="dialog" aria-modal="true" aria-label="Sepet"><header><h2>Sepetiniz</h2><button data-is="cekKapat" class="ky-x" aria-label="Kapat">×</button></header>${D.sepet.length?kapaliHtml()+kilitHtml()+kargoBar(t)+`<ul class="ky-satirlar">${D.sepet.map(sepetSatir).join('')}</ul>${kutuHtml()}<footer><p><span>Toplam</span><b>${tl(t.net)}</b></p><a class="ky-btn" href="#/odeme" data-is="cekKapat">Ödemeye geç</a><a class="ky-btn2" href="#/sepet" data-is="cekKapat">Sepeti gör</a><button class="ky-wa" data-is="waSepet">WhatsApp ile sipariş ver</button></footer>`:`<p class="ky-bos">Sepetiniz boş. Beğendiğiniz ürünü eklediğinizde kur sizin için ${D.ayar.kilitDk} dakika sabitlenir.</p>`}</aside>`;
 requestAnimationFrame(()=>c.classList.add('ac'));geri()
}
const cekKapat=()=>$('#ky-cek')?.classList.remove('ac');
const waAc=m=>{const n=(D.ayar.wa||'').replace(/\D/g,'');window.open('https://wa.me/'+n+'?text='+encodeURIComponent(m),'_blank','noopener')};
const waSepet=()=>waAc(`Merhaba, sitenizden sipariş vermek istiyorum:\n${D.sepet.map(s=>`- ${s.adet} x ${s.ozel?s.ozel.ad:urun(s.id).ad} (${satirAd(s)}) ${tl(satirF(s).toplam*s.adet)}`).join('\n')}\nToplam: ${tl(toplam().net)}`);
/* ---- SAYFALAR ---- */
const KARGO=[{id:'sig',ad:'Sigortalı kargo',ac:'Ürün bedeli kadar sigortalı, kimlikle teslim, 1-3 iş günü',f:250},{id:'kur',ad:'Aynı gün kurye',ac:'Şehir içi, saat 14.00\'e kadar verilen siparişlerde',f:450},{id:'mag',ad:'Mağazadan teslim al',ac:'Hazır olunca SMS ve WhatsApp mesajı gelir',f:0}];
const FIRMA={yurtici:'Yurtiçi Kargo',aras:'Aras Kargo',mng:'DHL eCommerce (MNG)',ptt:'PTT Kargo',ups:'UPS Kargo'};
const DURUM=['Sipariş alındı','Hazırlanıyor','Kargoya verildi','Teslim edildi'];
const O={ad:'',tel:'',mail:'',il:'',adres:'',kargo:'sig',yon:'kart',taksit:1,hediye:false,adim:1,kartT:'ok',fatura:'bireysel',vergi:''};
const KART={ok:['5528 7900 0000 0008','Başarılı ödeme','3D Secure onayı, ardından sipariş'],yetersiz:['4111 1111 1111 1129','Yetersiz bakiye','Bankanın reddettiği ödeme nasıl görünüyor']};
const POS={iyzico:'iyzico',paytr:'PayTR',banka:'bankanızın sanal POS’u'};
const kargoF=()=>{const k=KARGO.find(x=>x.id===O.kargo);return k.id==='sig'&&toplam().net>=D.ayar.bedavaKargo?0:k.f};
const kulceVar=()=>D.sepet.some(s=>{const u=urun(s.id);return u&&(u.sar||u.ayar===24)});
function sepetSayfa(){const t=toplam();return`<section class="ky-sayfa"><h1>Sepet</h1>${D.sepet.length?`<div class="ky-iki"><div>${kapaliHtml()}${kilitHtml()}${kargoBar(t)}<ul class="ky-satirlar">${D.sepet.map(sepetSatir).join('')}</ul>${kutuHtml()}</div>${ozetKutu(t,`<form class="ky-kupon" data-form="kupon"><input name="kod" placeholder="İndirim kodu" aria-label="İndirim kodu" value="${esc(D.kupon||'')}"><button>Uygula</button></form><a class="ky-btn" href="#/odeme">Ödemeye geç</a><button class="ky-wa" data-is="waSepet">WhatsApp ile sipariş ver</button>`)}</div>`:`<p class="ky-bos">Sepetiniz boş.</p><a class="ky-btn dar" href="#/urunler">Ürünlere bak</a>`}</section>`}
function ozetKutu(t,alt=''){const k=kargoF();return`<aside class="ky-ozet"><h2>Özet</h2><p><span>Ürünler</span><b>${tl(t.ara)}</b></p>${t.kutu?`<p><span>Hediye kutusu</span><b>${tl(t.kutu)}</b></p>`:''}${t.ind?`<p class="ind"><span>${esc(t.kupon.kod)}: işçilikte %${t.kupon.deger}</span><b>−${tl(t.ind)}</b></p>`:''}<p><span>Kargo</span><b>${k?tl(k):'Ücretsiz'}</b></p><p class="top"><span>Ödenecek</span><b>${tl(t.net+k)}</b></p>${alt}</aside>`}
function odemeSayfa(){
 if(!D.sepet.length)return sepetSayfa();const t=toplam(),a=O.adim,top=t.net+kargoF(),kv=kulceVar();
 const inp=(n,l,x='')=>`<label>${l}<input name="${n}" value="${esc(O[n])}" ${x} required></label>`;
 const adim=['Teslimat','Kargo','Ödeme'].map((x,i)=>`<li class="${a>i?'on':''} ${a===i+1?'simdi':''}"><button ${a>i+1?`data-is="adimGit" data-n="${i+1}"`:'disabled'}>${i+1}. ${x}</button></li>`).join('');
 let g='';
 if(a===1)g=`<form data-form="teslim"><button type="button" class="ky-btn2 dar" data-is="ornekDoldur">Örnek bilgilerle doldur</button><div class="ky-alan">${inp('ad','Ad soyad','autocomplete="off"')}${inp('tel','Telefon','inputmode="tel" autocomplete="off"')}${inp('mail','E-posta','type="email" autocomplete="off"')}${inp('il','İl / ilçe','autocomplete="off"')}</div>${inp('adres','Açık adres','autocomplete="off"')}<div class="ky-alan"><label>Fatura<select name="fatura"><option value="bireysel">Bireysel</option><option value="kurumsal" ${O.fatura==='kurumsal'?'selected':''}>Kurumsal</option></select></label><label>Vergi no (kurumsal)<input name="vergi" value="${esc(O.vergi)}" autocomplete="off" placeholder="Gerekmiyorsa boş bırakın"></label></div><label class="ky-tik"><input type="checkbox" name="hediye" ${O.hediye?'checked':''}><span>Fiyat fişi pakete konmasın, faturam e-posta ile gelsin</span></label><button class="ky-btn">Kargoya geç</button><p class="ky-not">Demo: girdiğiniz bilgiler yalnız bu tarayıcıda kalır, hiçbir yere gönderilmez.</p></form>`;
 if(a===2)g=`<form data-form="kargo"><div class="ky-sec">${KARGO.map(k=>`<label class="${O.kargo===k.id?'on':''}"><input type="radio" name="kargo" value="${k.id}" ${O.kargo===k.id?'checked':''}><span><b>${k.ad}</b><small>${k.ac}</small></span><strong>${k.f?(k.id==='sig'&&t.net>=D.ayar.bedavaKargo?'Ücretsiz':tl(k.f)):'Ücretsiz'}</strong></label>`).join('')}</div><button class="ky-btn">Ödemeye geç</button></form>`;
 if(a===3)g=`<form data-form="ode"><div class="ky-sec yatay">${[['kart','Kredi / banka kartı'],['havale','Havale / EFT']].map(y=>`<label class="${O.yon===y[0]?'on':''}"><input type="radio" name="yon" value="${y[0]}" ${O.yon===y[0]?'checked':''}><span><b>${y[1]}</b></span></label>`).join('')}</div>${O.yon==='kart'?`<div class="ky-kart"><i>TEST KARTI</i><b>${KART[O.kartT][0]}</b><span>ÖRNEK MÜŞTERİ</span><span>12/30</span></div><div class="ky-sec">${Object.entries(KART).map(([k,v])=>`<label class="${O.kartT===k?'on':''}"><input type="radio" name="kartT" value="${k}" ${O.kartT===k?'checked':''}><span><b>${v[1]}</b><small>${v[2]}</small></span></label>`).join('')}</div><p class="ky-not">Test ortamı: gerçek kart bilgisi istenmez, girilemez ve hiçbir yere gönderilmez. Canlıda bu alanı ${POS[D.ayar.pos]} güvenli ödeme formu açar.</p><div class="ky-taksit"><h3>Taksit</h3>${kv?'<p class="ky-not">Sepette gram ya da ziynet altını olduğu için yalnız tek çekim seçilebilir.</p>':Array.from({length:+D.ayar.taksit},(_,i)=>i+1).map(n=>`<label class="${O.taksit==n?'on':''}"><input type="radio" name="taksit" value="${n}" ${O.taksit==n?'checked':''}><span>${n===1?'Tek çekim':n+' taksit'}</span><b>${n===1?tl(top):n+' x '+tl(top/n,2)}</b></label>`).join('')}</div>`:`<p class="ky-kutu">IBAN bilgisi sipariş onayından sonra gösterilir. Kurunuz ${D.ayar.kilitDk} dakika sabit kalır; ödeme bu sürede gelmezse sipariş güncel kurla yenilenir.</p>`}<label class="ky-tik"><input type="checkbox" name="onay" required><span><a href="#" data-is="sozlesme" data-t="on">Ön bilgilendirme formunu</a> ve <a href="#" data-is="sozlesme" data-t="mesafeli">mesafeli satış sözleşmesini</a> okudum, onaylıyorum.</span></label>${O.hata?`<p class="ky-kutu ky-dur" role="alert">${esc(O.hata)}</p>`:''}${kapaliHtml()}<button class="ky-btn" ${satisKapali()?'disabled':''}>${O.yon==='kart'?'Ödemeyi tamamla':'Siparişi onayla'}: ${tl(top)}</button></form>`;
 return`<section class="ky-sayfa"><h1>Ödeme</h1>${kilitHtml()}<ol class="ky-adimlar">${adim}</ol><div class="ky-iki"><div class="ky-form">${g}</div>${ozetKutu(t)}</div></section>`
}
const siparisler=()=>{if(!D.siparis){const A=[['Ayşe Örnek','Antalya / Muratpaşa',0,0,'kart'],['Mehmet Deneme','İzmir / Karşıyaka',1,1,'havale'],['Zeynep Test','Ankara / Çankaya',2,2,'kart'],['Ali Örnek','Bursa / Nilüfer',3,2,'kart'],['Elif Deneme','İstanbul / Kadıköy',4,3,'kart']];const U=S.urunler.filter(u=>!u.gizli);
 D.siparis=A.map((a,i)=>{const u=U[(i*3+1)%U.length],f=fiyat(u);return{no:'ORN-'+(1041-i),ad:a[0],il:a[1],tel:'0500 000 00 0'+i,mail:'ornek'+i+'@ornek.com',adres:'Örnek Mah. Deneme Sok. No: '+(i+1),t:Date.now()-a[2]*864e5-36e5,durum:a[3],yon:a[4],taksit:1,kargo:'sig',sat:[{id:u.id,ad:u.ad,adet:1,ek:u.sar?'':ayarAd(u.ayar),f:f.toplam}],top:f.toplam,has:hasKur(),ornek:true,takip:a[3]>1?'DEMO'+(48213377+i):''}});kaydet()}return D.siparis};
function siparisOlustur(){const t=toplam();const s={no:'ORN-'+(1000+siparisler().length+37+Math.floor(Math.random()*900)),ad:O.ad,il:O.il,tel:O.tel,mail:O.mail,adres:O.adres,hediye:O.hediye,t:Date.now(),durum:0,yon:O.yon,taksit:O.taksit,kargo:O.kargo,has:(kilitGecerli()?D.kilit.kur.has:hasKur()),top:t.net+kargoF(),takip:'',pos:O.yon==='kart'?D.ayar.pos:'',kutu:!!D.kutu,not:D.kutu?D.not||'':'',sat:D.sepet.map(x=>({id:x.id,ad:x.ozel?x.ozel.ad:urun(x.id).ad,adet:x.adet,ek:satirAd(x),f:satirF(x).toplam*x.adet,img:x.ozel?.img,tasarim:x.ozel?.tasarim,gr:x.ozel?.gr}))};
 D.sepet.forEach(x=>{if(x.ozel)return;const u=urun(x.id);D.urun[x.id]={...(D.urun[x.id]||{}),stok:Math.max(0,u.stok-x.adet)}});
 D.siparis.unshift(s);D.sepet=[];D.kilit=null;D.kupon=null;D.kutu=false;D.not='';O.hata='';O.adim=1;kaydet();rozet();git('#/siparis/'+s.no)}
const modal=(h,c='')=>{let m=$('#ky-modal');if(!m){m=document.createElement('div');m.id='ky-modal';document.body.append(m)}m.innerHTML=`<div class="ky-perde" data-is="modalKapat"></div><div class="ky-pencere ${c}" role="dialog">${h}</div>`;m.classList.add('ac')};
const modalKapat=()=>$('#ky-modal')?.classList.remove('ac');
function siparisSayfa(no){const s=siparisler().find(x=>x.no===no);if(!s)return takipSayfa('Bu numarayla bir sipariş bulunamadı.');
 return`<section class="ky-sayfa dar"><p class="ky-ust">Sipariş ${s.no}</p><h1>${s.durum===0?'Siparişiniz alındı':DURUM[s.durum]}</h1><ol class="ky-yol">${DURUM.map((d,i)=>`<li class="${i<=s.durum?'on':''}"><b>${d}</b><small>${i===0?new Date(s.t).toLocaleString('tr-TR',{dateStyle:'medium',timeStyle:'short'}):i===2&&s.takip?(FIRMA[s.firma||'yurtici'])+', takip no '+s.takip:i<=s.durum?'Tamamlandı':'Bekliyor'}</small></li>`).join('')}</ol><ul class="ky-satirlar">${s.sat.map(x=>{const u=urun(x.id);return`<li class="ky-satir">${u?gorsel(u,'',{ozel:{img:x.img,ad:x.ad}}):''}<div><b>${x.adet} x ${esc(x.ad)}</b><small>${esc(x.ek||'')}</small></div><strong>${tl(x.f)}</strong></li>`}).join('')}</ul><div class="ky-ozet"><p><span>Siparişte geçerli has altın</span><b>${tl(s.has,2)}</b></p><p><span>Kargo</span><b>${KARGO.find(k=>k.id===s.kargo).ad}</b></p><p class="top"><span>Toplam</span><b>${tl(s.top)}</b></p></div>${s.yon==='havale'?'<p class="ky-kutu">Havale için demo IBAN: TR00 0000 0000 0000 0000 0000 00 (gerçek değildir, ödeme yapmayın)</p>':''}<p class="ky-not">Demo sipariş. Gerçek ödeme alınmadı. Yönetim panelinde bu siparişi kargoya verirseniz bu ekran güncellenir.</p><a class="ky-btn2 dar" href="#/panel/siparis">Siparişi panelde gör</a></section>`}
const takipSayfa=(h='')=>`<section class="ky-sayfa dar"><h1>Sipariş takibi</h1><p>Sipariş numaranızı yazın, kargonuzun nerede olduğunu görün.</p><form class="ky-kupon" data-form="takip"><input name="no" placeholder="ORN-1039" aria-label="Sipariş numarası" required><button>Sorgula</button></form>${h?`<p class="ky-kutu">${h}</p>`:''}<p class="ky-not">Denemek için: ORN-1039 (kargoda) ya da ORN-1037 (teslim edildi).</p></section>`;
/* ---- YASAL ---- */
const F=()=>`${esc(D.ayar.magaza)} ([DOLDUR: unvan, adres, vergi dairesi ve no, MERSİS, telefon, KEP, kuyum ticareti yetki belgesi no])`;
const YASAL={
kvkk:['KVKK aydınlatma metni',()=>`<p>Veri sorumlusu: ${F()}.</p><h3>Hangi verileri işliyoruz</h3><p>Ad soyad, iletişim ve teslimat bilgileri, sipariş ve fatura kayıtları, işlem güvenliği kayıtları. Kart bilginiz bizde tutulmaz; ödeme, bankanın ya da ödeme kuruluşunun ekranında alınır.</p><h3>Neden işliyoruz</h3><p>Sözleşmenin kurulması ve ifası, teslimat, faturalama, yasal yükümlülükler ve talepleriniz için. Reklam amaçlı ileti yalnız ayrıca izin verirseniz gönderilir.</p><h3>Kimlerle paylaşıyoruz</h3><p>Kargo firması, ödeme kuruluşu, e-fatura sağlayıcısı ve yasal olarak yetkili kurumlarla, işin gerektirdiği kadar.</p><h3>Haklarınız</h3><p>6698 sayılı Kanun'un 11. maddesi kapsamında verinize erişme, düzeltme, silme ve itiraz haklarınız vardır. Başvurunuzu yazılı olarak ya da kayıtlı e-posta adresinizden iletebilirsiniz.</p>`],
mesafeli:['Mesafeli satış sözleşmesi',()=>`<h3>1. Taraflar</h3><p>Satıcı: ${F()}. Alıcı: ${esc(O.ad||'sipariş formunda adı yazılı kişi')}${O.adres?', '+esc(O.adres)+' '+esc(O.il):''}.</p><h3>2. Ürün ve bedel</h3>${D.sepet.length?`<table><tr><th>Ürün</th><th>Adet</th><th>Tutar</th></tr>${D.sepet.map(s=>`<tr><td>${esc(urun(s.id).ad)}<br><small>${esc(satirAd(s))}</small></td><td>${s.adet}</td><td>${tl(satirF(s).toplam*s.adet)}</td></tr>`).join('')}</table><p>Kargo dahil toplam: <b>${tl(toplam().net+kargoF())}</b>. Sözleşmede geçerli has altın gram kuru: ${tl(kilitGecerli()?D.kilit.kur.has:hasKur(),2)}.</p>`:'<p>Sipariş özetindeki ürünler ve tutarlar bu bölüme kendiliğinden yazılır.</p>'}<h3>3. Fiyat ve kur</h3><p>Fiyat; ürün gramı, ayarı, işçiliği ve sipariş anındaki altın kuruna göre hesaplanır. Gümüş ürünlerde gümüş kuru esas alınır. Sepete eklenen kur ekranda gösterilen süre boyunca sabit kalır; süre dolarsa tutar güncel kurla yenilenir ve onayınıza yeniden sunulur.</p><h3>4. Teslimat</h3><p>Ürün sigortalı olarak gönderilir, kimlik kontrolüyle teslim edilir. Paketi teslim alırken kontrol etmeniz ve hasar varsa tutanak tutturmanız gerekir.</p><h3>5. Cayma hakkı</h3><p>Alıcı, kural olarak teslimden itibaren 14 gün içinde gerekçe göstermeden cayabilir. Fiyatı finansal piyasadaki dalgalanmaya bağlı ürünler ile kişiye özel hazırlanan ürünler için yönetmelikteki istisnalar saklıdır; istisna kapsamındaki ürün, ürün sayfasında ve ön bilgilendirmede ayrıca belirtilir.</p><h3>6. Uyuşmazlık</h3><p>Parasal sınırlara göre tüketici hakem heyetleri ve tüketici mahkemeleri yetkilidir.</p>`],
on:['Ön bilgilendirme formu',()=>`<p>Satıcı: ${F()}.</p>${D.sepet.length?`<ul>${D.sepet.map(s=>`<li>${s.adet} x ${esc(urun(s.id).ad)}, ${esc(satirAd(s))}: ${tl(satirF(s).toplam*s.adet)}</li>`).join('')}</ul><p>Tüm vergiler ve kargo dahil toplam: <b>${tl(toplam().net+kargoF())}</b></p>`:'<p>Siparişinizdeki ürünlerin temel nitelikleri ve toplam bedeli burada listelenir.</p>'}<p>Teslimat süresi en geç 30 gündür; stoktaki ürünler 1-3 iş gününde kargoya verilir. Kişiye özel ürünlerde üretim süresi ürün sayfasında yazar.</p>`],
iade:['İade ve değişim',()=>`<h3>İade edebileceğiniz ürünler</h3><p>Kullanılmamış, etiketi ve sertifikası duran takılar için teslimden itibaren 14 gün içinde başvurabilirsiniz.</p><h3>İstisnalar</h3><p>Gram altın ve ziynet gibi fiyatı piyasaya bağlı ürünlerde ve isim, harf, ölçü gibi kişiye özel hazırlanan ürünlerde yasal istisnalar uygulanır.</p><h3>Ölçü değişimi</h3><p>Yüzük ölçüsü ilk 30 gün içinde bir kez ücretsiz ayarlanır (örnek koşul, işletme belirler).</p><h3>Para iadesi</h3><p>Ürün ulaşıp kontrol edildikten sonra ödeme, kullandığınız yönteme 14 gün içinde iade edilir.</p>`],
kargo:['Teslimat ve kargo',()=>`<p>Tüm gönderiler ürün bedeli kadar sigortalanır ve kimlikle teslim edilir. ${tl(D.ayar.bedavaKargo)} üzeri siparişlerde sigortalı kargo ücretsizdir.</p><ul>${KARGO.map(k=>`<li><b>${k.ad}</b>: ${k.ac}</li>`).join('')}</ul>`],
cayma:['Cayma formu',()=>`<p>Bu form yalnız sözleşmeden cayma hakkını kullanmak için doldurulur.</p><p>Kime: ${F()}</p><ul><li>Bu formla aşağıdaki ürünün satışına ilişkin sözleşmeden cayma hakkımı kullandığımı beyan ederim.</li><li>Sipariş numarası ve tarihi:</li><li>Ürün ve bedeli:</li><li>Ad soyad, adres, telefon:</li><li>Tarih ve (kâğıt üzerinde gönderiliyorsa) imza:</li></ul><button class="ky-btn2 dar" data-is="yazdirSayfa">Formu yazdır</button>`],
cerez:['Çerez politikası',()=>`<p>Bu örnekte tercihiniz: <b>${{hepsi:'tümüne izin',zorunlu:'yalnız zorunlu'}[D.cerez]||'henüz seçilmedi'}</b>. <button class="ky-metinb" data-is="cerezSor">Tercihimi değiştir</button></p><p>Zorunlu çerezler sepetinizi ve kur kilidinizi hatırlar. Ölçüm ve reklam çerezleri yalnız izin verdiğinizde çalışır. Tercihinizi istediğiniz an değiştirebilirsiniz.</p>`]};
const yasalSayfa=k=>{const y=YASAL[k]||YASAL.kvkk;return`<section class="ky-sayfa dar ky-metin"><nav class="ky-yasalnav">${Object.entries(YASAL).map(([a,b])=>`<a class="${a===k?'on':''}" href="#/sayfa/${a}">${b[0]}</a>`).join('')}</nav><h1>${y[0]}</h1>${y[1]()}<p class="ky-not">Örnek metindir. Canlıya alınmadan önce işletmenin bilgileriyle doldurulur ve hukuk danışmanının onayından geçirilir.</p></section>`};
/* ---- YÜZÜK ÖLÇÜSÜ ---- */
const M={kart:320,cap:17};
const olcuSayfa=()=>`<section class="ky-sayfa dar"><h1>Yüzük ölçünüzü bulun</h1><p>Önce ekranı ayarlayın: bir banka kartının uzun kenarını çizgiye koyup eşitleyin. Kart numarası gerekmez.</p><label>Kart boyu<input type="range" min="180" max="${Math.min(520,innerWidth-40)}" value="${Math.min(M.kart,innerWidth-40)}" data-olc="kart"></label><div class="ky-kartcizgi"></div><p>Şimdi parmağınıza uyan bir yüzüğü daireye koyun; daire yüzüğün iç kenarına tam oturana kadar kaydırın.</p><label>İç çap<input type="range" min="14" max="22" step="0.1" value="${M.cap}" data-olc="cap"></label><div class="ky-daire"><i></i></div><p class="ky-olcson"></p></section>`;
function olcuCiz(){const c=$('.ky-kartcizgi');if(!c)return;const mm=M.kart/85.6;c.style.width=M.kart+'px';const d=$('.ky-daire i');d.style.width=d.style.height=M.cap*mm+'px';const n=Math.round(M.cap*Math.PI-40);$('.ky-olcson').innerHTML=`Ölçünüz: <b>${n}</b> <small>(iç çap ${say(M.cap,1)} mm, çevre ${say(M.cap*Math.PI,1)} mm)</small>`}
/* ---- GENEL ---- */
function bildir(m){let b=$('#ky-bildir');if(!b){b=document.createElement('div');b.id='ky-bildir';b.setAttribute('role','status');document.body.append(b)}b.textContent=m;b.classList.add('ac');clearTimeout(bildir.z);bildir.z=setTimeout(()=>b.classList.remove('ac'),3200)}
const git=h=>{location.hash===h?ciz():location.hash=h};
function dokum(u,o){const f=fiyat(u,o);if(f.sar)return`<dl class="ky-dokum"><div><dt>Satış</dt><dd>${tl(f.toplam)}</dd></div><div><dt>Bizim alış fiyatımız</dt><dd>${tl(f.al)}</dd></div></dl>`;
 const ay=(o&&o.ayar)||u.ayar,gr=(o&&o.gr)||u.gr;return`<dl class="ky-dokum"><div><dt>${ay=='925'?'Gümüş':ay=='950'?'Platin':'Altın'} değeri <small>${say(gr)} gr, ${ayarAd(ay)}</small></dt><dd>${tl(f.has)}</dd></div><div><dt>İşçilik</dt><dd>${tl(f.isc)}</dd></div><div><dt>KDV ${ay=='925'?'':'<small>yalnız işçilikten</small>'}</dt><dd>${tl(f.kdv)}</dd></div>${f.tas?`<div><dt>Taş <small>KDV dahil</small></dt><dd>${tl(f.tas)}</dd></div>`:''}</dl>`}
function yenile(){ /* kur değişince ekrandaki fiyatları yerinde güncelle */
 $$('[data-f]').forEach(e=>{const u=urun(e.dataset.f);if(!u)return;const y=tl(fiyat(u,{ayar:isNaN(e.dataset.a)?e.dataset.a:+e.dataset.a||undefined}).toplam);if(e.textContent!==y){e.textContent=y;e.classList.remove('ky-degisti');void e.offsetWidth;e.classList.add('ky-degisti')}});
 $$('[data-magaza]').forEach(e=>e.textContent=D.ayar.magaza);$$('[data-gumus]').forEach(e=>e.textContent=tl(K.gumus*simK(),2));$$('[data-usd]').forEach(e=>e.textContent=say(K.usd||0,2)+' TL');$$('[data-has]').forEach(e=>e.textContent=tl(hasKur(),2));$$('[data-ayarkur]').forEach(e=>e.textContent=tl(hasKur()*MIL[e.dataset.ayarkur],2));$$('[data-kurdurum]').forEach(e=>{e.textContent=(D.sim?'Simülasyon %'+say(D.sim)+', ':'')+kurDurum()+(D.ayar.kaynak==='elle'?'':', '+saat(K.zaman).slice(-5));e.dataset.d=D.ayar.kaynak==='elle'?'elle':K.durum});const kp=satisKapali();document.body.classList.toggle('kapali',!!kp);$$('[data-kapali]').forEach(e=>{e.hidden=!kp;e.textContent=kp});
 $$('[data-sar]').forEach(e=>{const [k,i]=e.dataset.sar.split(':');const v=K.sar[k][+i]*kurObj().oran*(i==='1'?1+D.ayar.sarMarj/100:1);e.textContent=tl(i==='1'?Math.ceil(v/10)*10:v)});
 $$('[data-ons]').forEach(e=>e.textContent='$'+say(K.ons*simK(),1));
 D.alarm.filter(a=>!a.oldu&&(a.yon==='alt'?hasKur()<=a.f:hasKur()>=a.f)).forEach(a=>{a.oldu=true;bildir(`Kur alarmı: has altın ${tl(a.f)} seviyesine geldi.`);kaydet()});
 if(S.kurDegisti)S.kurDegisti();if(window.KYPANEL)KYPANEL.kur()
}
function geri(){const n=D.kilit?Math.max(0,D.kilit.bitis-Date.now()):0;$$('[data-geri]').forEach(e=>e.textContent=Math.floor(n/6e4)+':'+String(Math.floor(n/1e3)%60).padStart(2,'0'));
 if(D.kilit&&!n){D.kilit=null;if(D.sepet.length){kilitle();bildir('Kur süreniz doldu, sepet güncel kurla yenilendi.');if(/sepet|odeme/.test(location.hash))ciz()}kaydet()}}
function seo(u){const t=u?`${u.ad} ${u.sar?'':ayarAd(u.ayar)} | ${D.ayar.magaza}`:D.ayar.magaza+', '+S.baslik;document.title=t;let m=$('meta[name=description]');m.content=u?(u.acik||'').slice(0,155):S.aciklama;$('#ky-ld')?.remove();if(u){const l=document.createElement('script');l.type='application/ld+json';l.id='ky-ld';l.textContent=JSON.stringify({"@context":"https://schema.org","@type":"Product",name:u.ad,description:u.acik,image:u.img?new URL(u.img,location.href).href:undefined,sku:u.id,offers:{"@type":"Offer",priceCurrency:"TRY",price:fiyat(u).toplam,availability:"https://schema.org/"+(u.stok?'InStock':'OutOfStock')}});document.head.append(l)}}
const coz=s=>{try{return decodeURIComponent(s)}catch(e){return s}};
function ciz(){
 const [,r='',a='']=coz(location.hash.split('?')[0]).split('/'),q=new URLSearchParams(location.hash.split('?')[1]||''),app=$('#app');cekKapat();modalKapat();
 document.body.dataset.r=r||'ana';
 const V={sepet:sepetSayfa,odeme:odemeSayfa,siparis:()=>siparisSayfa(a),takip:()=>takipSayfa(),sayfa:()=>yasalSayfa(a),olcu:olcuSayfa,panel:()=>KYPANEL.ciz(a||'ozet'),...S.sayfa};
 const u=r==='urun'?urun(a):null;app.innerHTML=(V[r]||V[''])(a,q);seo(u);rozet();yenile();geri();olcuCiz();
 if(r!==ciz.r||a!==ciz.a)scrollTo(0,0);ciz.r=r;ciz.a=a;if(r==='panel')KYPANEL.sonra(a||'ozet');if(S.sonra)S.sonra(r,a,q);
}
const IS={
 ekle:e=>{const k=e.closest('[data-urun]')||e;const o={ayar:k.dataset.ayar?(isNaN(k.dataset.ayar)?k.dataset.ayar:+k.dataset.ayar):undefined,olcu:$('[name=olcu]',k)?.value,yazi:$('[name=yazi]',k)?.value||undefined};ekle(e.dataset.id,o)},
 sepetAc:sepetCek,cekKapat,modalKapat,waSepet,
 waUrun:e=>{const u=urun(e.dataset.id);waAc(`Merhaba, ${u.ad} (${u.sar?'':ayarAd(u.ayar)+', '}${tl(fiyat(u).toplam)}) için bilgi almak istiyorum.\n${location.href}`)},
 paylas:async e=>{const u=urun(e.dataset.id);try{await navigator.share({title:u.ad,text:u.ad+' '+tl(fiyat(u).toplam),url:location.href})}catch(x){try{await navigator.clipboard.writeText(location.href);bildir('Ürün linki kopyalandı.')}catch(y){bildir(location.href)}}},
 favori:e=>{const i=D.favori.indexOf(e.dataset.id);i<0?D.favori.push(e.dataset.id):D.favori.splice(i,1);kaydet();e.classList.toggle('on',i<0);e.setAttribute('aria-pressed',i<0);bildir(i<0?'Favorilere eklendi.':'Favorilerden çıkarıldı.')},
 adet:e=>{const s=D.sepet[e.dataset.i];const u=urun(s.id);s.adet=Math.min(u.stok,s.adet+ +e.dataset.d);if(s.adet<1)D.sepet.splice(e.dataset.i,1);sonraSepet()},
 cikar:e=>{D.sepet.splice(e.dataset.i,1);sonraSepet()},
 adimGit:e=>{O.adim=+e.dataset.n;ciz()},
 ornekDoldur:()=>{Object.assign(O,{ad:'Örnek Müşteri',tel:'0500 000 00 00',mail:'ornek@ornek.com',il:'Antalya / Muratpaşa',adres:'Örnek Mah. Deneme Sok. No: 1'});ciz()},
 sozlesme:e=>{const y=YASAL[e.dataset.t];modal(`<h2>${y[0]}</h2><div class="ky-metin">${y[1]()}</div><button class="ky-btn" data-is="modalKapat">Kapat</button>`)},
 yazdirSayfa:()=>print(),cerezSor:()=>cerez(true),cerezSec:e=>{D.cerez=e.dataset.v;kaydet();$('#ky-cerez')?.remove();if(/cerez/.test(location.hash))ciz()},
 ...(S.is||{})};
const cerez=z=>{if((D.cerez&&!z)||$('#ky-cerez')||/panel/.test(location.hash))return;const c=document.createElement('div');c.id='ky-cerez';c.setAttribute('role','region');c.setAttribute('aria-label','Çerez tercihi');c.innerHTML='<p>Sepetiniz için zorunlu çerez kullanıyoruz. Ölçüm çerezleri yalnız izin verirseniz çalışır. <a href="#/sayfa/cerez">Ayrıntı</a></p><div><button data-is="cerezSec" data-v="zorunlu">Yalnız zorunlu</button><button data-is="cerezSec" data-v="hepsi">İzin ver</button></div>';document.body.append(c)};
function sonraSepet(){kaydet();rozet();if($('#ky-cek.ac'))sepetCek();if(/sepet|odeme/.test(location.hash)){const c=$('#ky-cek.ac');ciz();if(c)sepetCek()}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-is]');if(!b)return;const f=IS[b.dataset.is]||(window.KYPANEL&&KYPANEL.is[b.dataset.is]);if(f){if(b.tagName==='A'&&b.getAttribute('href')==='#')e.preventDefault();f(b,e)}});
const uc3d=h=>modal(`<p class="ky-ust">Test bankası, 3D Secure</p><h2>Ödemeyi onaylayın</h2><p>Tutar: <b>${tl(toplam().net+kargoF())}</b></p><form data-form="sms"><label>SMS ile gelen kod<input name="kod" inputmode="numeric" maxlength="6" autocomplete="off" required></label><p class="ky-not">Test kodu: <b>123456</b>. Gerçekte SMS gönderilmez.</p>${h?`<p class="ky-hata" role="alert">${h}</p>`:''}<button class="ky-btn">Onayla</button></form>`,'orta');
const FORM={
 kupon:f=>{const k=f.kod.value.trim().toUpperCase().replace(/İ/g,'I');const x=D.kuponlar.find(c=>c.kod===k&&c.acik);D.kupon=x?k:null;kaydet();ciz();bildir(x?`İşçilikte %${x.deger} indirim uygulandı.`:'Bu kod geçerli değil.')},
 teslim:f=>{['ad','tel','mail','il','adres'].forEach(n=>O[n]=f[n].value);O.hediye=f.hediye.checked;O.fatura=f.fatura.value;O.vergi=f.vergi.value;O.adim=2;ciz()},
 kargo:f=>{O.kargo=f.kargo.value;O.adim=3;ciz()},
 ode:()=>{const kp=satisKapali();if(kp)return bildir(kp);O.hata='';if(O.yon==='havale')return siparisOlustur();O.dene=0;uc3d()},
 sms:f=>{if(f.kod.value.replace(/\D/g,'')!=='123456'){O.dene++;if(O.dene>2){modalKapat();O.hata='3D Secure doğrulaması üç kez hatalı girildi. Ödeme alınmadı, sepetiniz duruyor.';return ciz()}return uc3d('Kod hatalı. Kalan deneme: '+(3-O.dene))}modal('<div class="ky-don"></div><h2>Banka onayı bekleniyor</h2>','orta');setTimeout(()=>{modalKapat();if(O.kartT==='yetersiz'){O.hata='Banka ödemeyi onaylamadı: yetersiz bakiye. Karttan çekim yapılmadı, sepetiniz ve kurunuz duruyor.';return ciz()}siparisOlustur()},1300)},
 takip:f=>git('#/siparis/'+f.no.value.trim().toUpperCase()),
 ...(S.form||{})};
document.addEventListener('submit',e=>{const f=e.target,n=f.dataset.form;if(!n)return;e.preventDefault();(FORM[n]||KYPANEL.form[n])(f)});
document.addEventListener('change',e=>{const t=e.target;if(t.matches('[data-kutu]')){D.kutu=t.checked;sonraSepet()}if(t.closest('[data-form=kargo],[data-form=ode]')&&['kargo','yon','taksit','kartT'].includes(t.name)){O[t.name]=t.value;ciz()}});
document.addEventListener('input',e=>{if(e.target.matches('[data-not]')){D.not=e.target.value;kaydet()}const o=e.target.dataset.olc;if(o){M[o]=+e.target.value;olcuCiz()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){cekKapat();modalKapat()}});
window.KY={satisKapali,FIRMA,POS,KART,kilitHtml,satirAd,S,D,K,O,$,$$,esc,tl,say,fiyat,urun,urunler,gorsel,ayarAd,dokum,ekle,bildir,modal,modalKapat,kaydet,ciz,git,yenile,hasKur,kurObj,kurDurum,saat,siparisler,toplam,DURUM,KARGO,YASAL,waAc,kurCek,MIL,VARS,AN};
window.addEventListener('hashchange',ciz);
document.addEventListener('DOMContentLoaded',()=>{ciz();kurCek(true);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&K.okuma&&Date.now()-K.okuma>6e4)kurCek()});setTimeout(cerez,2500);setInterval(kurCek,6e4);setInterval(geri,1000);
 const r=document.createElement('div');r.className='ky-ornek';r.innerHTML='<b>Örnek site</b> Gerçek satış ve ödeme yok.';document.body.prepend(r)});
})();
