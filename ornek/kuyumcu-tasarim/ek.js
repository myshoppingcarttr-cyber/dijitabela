/* Üst menüler, duyuru şeridi, karşılama penceresi, hesap, randevu, ana sayfa bölümleri, rehber sayfaları */
(()=>{
const S=SITE,$=(s,k=document)=>k.querySelector(s),$$=(s,k=document)=>[...k.querySelectorAll(s)];
const ap=h=>'#/urunler/'+h;
const KOL=S.KOL,kol=(...a)=>a.map(x=>[ap(x),KOL[x]]);
/* ---- menü ağacı ---- */
const MENU=[
 ['Kolye',ap('kolye'),[['Kolyeler',[[ap('kolye'),'Bütün kolyeler'],[ap('yeni'),'Yeni gelenler'],...kol('zincir','harf','dogum')]],['Temaya göre',kol('inci','kalp','nazar','renkli','tektas')],['Kendin yap',[['#/tasarla/isim','İsim kolye'],['#/tasarla/uclu','Uçlu kolye'],['#/tasarla/gok','Gökyüzü madalyonu']]]],['d-4','k-incidizi']],
 ['Küpe',ap('kupe'),[['Küpeler',[[ap('kupe'),'Bütün küpeler'],['#/urun/u-mini','Mini halka'],['#/urun/u-kalin','Kalın halka'],['#/urun/u-gelin','Uzun gelin küpesi']]],['Taşına göre',kol('inci','renkli','tektas','gelin')]],['u-damlatas','u-kartanesi']],
 ['Yüzük',ap('yuzuk'),[['Yüzükler',[[ap('yuzuk'),'Bütün yüzükler'],...kol('tektas','renkli'),[ap('cift'),'Alyans ve çift']]],['Yardım',[['#/olcu','Yüzük ölçümü bul'],['#/rehber/ayar','Ayar rehberi'],['#/bakim','Bakım ve garanti']]]],['y-kartopu','y-cift']],
 ['Bileklik',ap('bileklik'),[['Bileğe',[[ap('bileklik'),'Bileklik ve bilezikler'],['#/urun/b-burma','Burma bilezik'],['#/urun/b-tenis','Su yolu bileklik'],['#/urun/b-para','Charm bileklik']]],['Ayağa ve sete',[[ap('halhal'),'Halhal'],[ap('set'),'Takı setleri'],...kol('gelin')]]],['b-dantel','h-zincir']],
 ['Erkek',ap('erkek'),[['Erkek',[[ap('erkek'),'Bütün erkek takıları'],...kol('zincir'),['#/urun/e-bileklik','Erkek bileklik']]],['Seçilenler',[['#/urun/e-tac','Taç uçlu zincir'],['#/urun/e-kulce','Plaka uçlu zincir'],['#/urun/e-deri','Deri bileklik']]]],['e-kulce','e-bileklik']],
 ['Set ve gelin',ap('set'),[['Düğün',[[ap('set'),'Takı setleri'],...kol('gelin'),[ap('cift'),'Alyans ve çift']]],['Bilezik',[['#/urun/b-cicek','Gelin bileziği'],['#/urun/b-tel','İşlemeli dizi'],['#/urun/b-genis','Kalem işi']]]],['s-gerdan','s-zumrut']],
 ['Hediye',ap('aksesuar'),[['Bütçeye göre',[[ '#/urunler?en=2500','2.500 TL altı'],['#/urunler?en=5000','5.000 TL altı'],['#/urunler?en=15000','15.000 TL altı'],['#/urunler?en=30000','30.000 TL altı']]],['Yanına',[[ap('aksesuar'),'Kutu ve hediye paketi'],...kol('harf','dogum','kalp')]]],['a-hediye','c-kalp']],
 ['Tasarla','#/tasarla/isim',[['Kendin tasarla',[['#/tasarla/isim','İsim kolye'],['#/tasarla/uclu','Uçlu kolye'],['#/tasarla/gok','Gökyüzü madalyonu']]],['Bil',[['#/kur','Canlı kur'],['#/rehber','Takı rehberi'],['#/sss','Sık sorulanlar']]]],['ozel-isim','ozel-gok']]
];
const gr=g=>g.map(([b,l])=>`<div><b>${b}</b>${l.map(([h,a])=>`<a href="${h}">${a}</a>`).join('')}</div>`).join('');
const urunKare=id=>{if(id.startsWith('ozel-'))return`<a href="#/tasarla/${id.slice(5)}" class="mk"><img src="img/t-${id.slice(5)}.webp" alt="" loading="lazy" width="900" height="700"><span>${id==='ozel-isim'?'İsim kolye':'Gökyüzü madalyonu'}</span></a>`;const p=KY.urun(id);return p?`<a href="#/urun/${id}" class="mk"><img src="${p.img}" alt="" loading="lazy" width="880" height="1100"><span>${KY.esc(p.ad)}</span></a>`:''};
const ust=$('#ust nav'),cmenu=$('#cmenu');
function menuKur(){
 ust.innerHTML=MENU.map((m,i)=>`<span class="mm" data-m="${i}"><a href="${m[1]}">${m[0]}</a><button class="mo" data-is="mega" data-m="${i}" aria-expanded="false" aria-label="${m[0]} menüsünü aç"></button></span>`).join('')+'<div id="mega" hidden></div>';
 cmenu.innerHTML=`<header><span class="logo" data-magaza></span><button data-is="menu" aria-label="Menüyü kapat"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button></header><div class="cm">${MENU.map(m=>`<details><summary>${m[0]}</summary><div>${gr(m[2])}</div></details>`).join('')}</div><nav class="k"><a href="#/hesap">Hesabım</a><a href="#/urunler/favori">Favoriler</a><a href="#/takip">Sipariş takibi</a><a href="#/iletisim">Mağaza ve randevu</a><a href="#/bakim">Bakım ve garanti</a><a href="#/panel">Yönetim paneli</a></nav>`;
}
let acik=-1,kz;
const mega=i=>{const m=$('#mega');if(!m)return;acik=i;$$('.mo').forEach(b=>b.setAttribute('aria-expanded',+b.dataset.m===i));if(i<0){m.hidden=true;return}m.innerHTML=`<div class="mi">${gr(MENU[i][2])}<div class="mr">${MENU[i][3].map(urunKare).join('')}</div></div>`;m.hidden=false};
ust.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const k=e.target.closest('.mm');clearTimeout(kz);if(k)kz=setTimeout(()=>mega(+k.dataset.m),90)});
$('#ust').addEventListener('pointerleave',e=>{if(e.pointerType==='touch')return;clearTimeout(kz);kz=setTimeout(()=>mega(-1),220)});
ust.addEventListener('click',e=>{if(e.target.closest('a'))mega(-1)});
addEventListener('keydown',e=>{if(e.key==='Escape'){mega(-1);hosKapat()}});
addEventListener('click',e=>{if(acik>-1&&!e.target.closest('#ust'))mega(-1)});
/* ---- duyuru, WhatsApp, hesap düğmesi ---- */
function sabitler(){
 const d=document.createElement('div');d.id='duyuru';d.innerHTML=`<span data-duyuru></span><button data-is="duyuruKapat" aria-label="Duyuruyu kapat">×</button>`;$('#ust').before(d);duyuru();
 const h=document.createElement('a');h.href='#/hesap';h.className='hs';h.setAttribute('aria-label','Hesabım');h.innerHTML='<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/></svg>';$('#ust .sag [data-is=sepetAc]').before(h);
 const w=document.createElement('button');w.id='wab';w.dataset.is='waGenel';w.setAttribute('aria-label','WhatsApp’tan yazın');w.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 20l1.3-4A8 8 0 1112 20a8 8 0 01-3.8-1z"/><path d="M9 9c0 4 2 6 6 6l1-1.6-2-1-1 1c-1.4-.5-2-1.200-2.500-2.500l1-1-1-2z"/></svg>';document.body.append(w);
}
const duyuru=()=>{const e=$('[data-duyuru]'),t=KY.D.ayar.duyuru||'';if(e)e.textContent=t;const d=$('#duyuru');if(d)d.hidden=!t||!!sessionStorage.getItem('ky-duyuru')};
/* ---- karşılama penceresi ---- */
const kupon=()=>KY.D.kuponlar.find(k=>k.kod==='ILKALISVERIS'&&k.acik);
function hosAc(){
 const k=kupon();if(KY.D.hos||!k||/panel|odeme|siparis/.test(location.hash))return;
 const c=document.createElement('div');c.id='ky-hos';c.innerHTML=`<div class="ky-perde" data-is="hosKapat"></div><div class="hp" role="dialog" aria-modal="true" aria-label="İlk sipariş indirimi"><button class="hx" data-is="hosKapat" aria-label="Kapat">×</button><img src="img/s-kadin.webp" alt="" width="1500" height="1200"><form data-form="hos" novalidate><h2>İlk siparişinize işçilikte %${k.deger} indirim</h2><p>Kodu e-posta ya da WhatsApp ile alın.</p><label>E-posta<input name="mail" type="email" autocomplete="email" placeholder="ornek@eposta.com"></label><label class="ky-tik"><input type="checkbox" name="o1"><span>Kampanya e-postası gönderilmesine izin veriyorum.</span></label><label>WhatsApp numarası<input name="tel" inputmode="tel" autocomplete="tel" placeholder="05xx xxx xx xx"></label><label class="ky-tik"><input type="checkbox" name="o2"><span>WhatsApp'tan kampanya mesajı almaya izin veriyorum.</span></label><p class="ky-hata" role="alert" hidden></p><button class="ky-btn">İndirim kodunu al</button><button type="button" class="hn" data-is="hosKapat">Şimdi değil</button><p class="ky-not">Örnek site: bilgiler gönderilmez ve saklanmaz. <a href="#/sayfa/kvkk" data-is="hosKapat">Aydınlatma metni</a></p></form></div>`;document.body.append(c);document.body.classList.add('kilit');
}
const hosKapat=()=>{const c=$('#ky-hos');if(!c)return;c.remove();KY.D.hos=1;KY.kaydet();document.body.classList.remove('kilit');if(!KY.D.cerez)KY.IS.cerezSor()};
/* ---- ana sayfa bölümleri ---- */
const KUTU=[['kolye','k-halka'],['kupe','u-damlatas'],['yuzuk','y-kartopu'],['bileklik','b-halka'],['set','s-gerdan'],['halhal','h-zincir'],['aksesuar','a-kutu']];
const kutular=()=>`<section class="blok kutular"><h2>Kategoriler</h2><div class="kk">${KUTU.map(([k,i])=>`<a href="${ap(k)}"><img src="img/${i}.webp" alt="" loading="lazy" width="880" height="1100"><span>${S.kat[k]}<small>${KY.urunler().filter(p=>p.kat===k&&!p.ozelTur).length} ürün</small></span></a>`).join('')}</div></section>`;
let tur='kolye';
const raf=()=>KY.urunler().filter(p=>p.kat===tur&&!p.ozelTur).slice(0,4).map(p=>S.kart(p)).join('');
const KOLR=[['harf','k-harfler'],['dogum','d-4'],['tektas','y-alti'],['inci','k-incikalin'],['kalp','k-kalpsira'],['nazar','k-fatma'],['zincir','e-kose'],['gelin','b-cicek'],['renkli','k-sekizgen']];
const orta=()=>`<section class="blok"><div class="bas"><h2>Vitrinden</h2><div class="sek" role="group" aria-label="Tür">${['kolye','kupe','yuzuk','bileklik'].map(k=>`<button data-is="vt" data-v="${k}" aria-pressed="${tur===k}">${S.kat[k]}</button>`).join('')}</div></div><div class="izg dort" id="raf">${raf()}</div></section>
<section class="blok"><h2>Koleksiyonlar</h2><div class="koleks">${KOLR.map(([k,i])=>`<a href="${ap(k)}"><img src="img/${i}.webp" alt="" loading="lazy" width="880" height="1100"><span>${KOL[k]}</span></a>`).join('')}</div></section>
<section class="blok dogum"><div class="bas"><h2>Doğum ayının taşı</h2><a href="${ap('dogum')}">Hepsini gör</a></div><div class="aylar">${['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'].map((a,i)=>`<a href="#/urun/d-${i}"><img src="img/d-${i}.webp" alt="" loading="lazy" width="880" height="1100"><span>${a}</span></a>`).join('')}</div></section>
<section class="blok butce"><h2>Bütçenize göre hediye</h2><div>${[2500,5000,15000,30000].map(n=>`<a href="#/urunler?en=${n}"><b>${KY.tl(n)}</b><span>altı takılar</span></a>`).join('')}</div></section>
<section class="blok guven"><div><div><b>Sigortalı kargo</b><p>Değer beyanlı gönderilir, kimlikle teslim edilir.</p></div><div><b>Kur sabitleme</b><p>Sepete eklediğiniz an kur ${KY.D.ayar.kilitDk} dakika sabit kalır.</p></div><div><b>Güvenli ödeme</b><p>3D Secure ile kart, ya da havale.</p></div><div><b>Açık hesap</b><p>Altın değeri, işçilik ve KDV ayrı ayrı yazar.</p></div></div></section>
<section class="blok rehk"><div class="bas"><h2>Takı rehberi</h2><a href="#/rehber">Rehberin tamamı</a></div><div class="uc3">${[['ayar','y-kazimali','Altın ayarları ne demek?'],['olcu','y-prenses','Yüzük ölçüsü nasıl bulunur?'],['bakim','k-incidizi','Takı nasıl saklanır?']].map(([k,i,a])=>`<a href="#/rehber/${k}"><img src="img/${i}.webp" alt="" loading="lazy" width="880" height="1100"><h3>${a}</h3></a>`).join('')}</div></section>`;
const ana0=S.sayfa[''];
S.sayfa['']=(a,q)=>ana0(a,q).replace('<section class="blok"><div class="bas"><h2>Yeni gelenler</h2>',()=>kutular()+'<section class="blok"><div class="bas"><h2>Yeni gelenler</h2>').replace('<section class="blok sss">',()=>orta()+'<section class="blok sss">');
/* ---- sayfalar ---- */
const metin=(b,h)=>`<section class="ky-sayfa dar ky-metin"><h1>${b}</h1>${h}</section>`;
const REH={ayar:['Altın ayarları','<p>Ayar, 24 parçadaki saf altın miktarıdır.</p><ul><li><b>24 ayar</b>: yaklaşık %99,5 altın. Yumuşaktır, daha çok yatırım için alınır.</li><li><b>22 ayar</b>: %91,6. Bilezik ve düğün takılarında yaygındır.</li><li><b>18 ayar</b>: %75. Taşlı takıda sık kullanılır.</li><li><b>14 ayar</b>: %58,5. Serttir, her gün takmaya uygundur.</li><li><b>8 ayar</b>: %33,3.</li></ul><p>Fiyat, gramın içindeki saf altın miktarına göre hesaplanır.</p>'],olcu:['Yüzük ölçüsü','<p>Parmağınız akşam saatlerinde biraz daha dolgundur; ölçüyü o saatte alın.</p><ul><li>Elinizdeki uygun bir yüzüğü ekrandaki daireye oturtun.</li><li>Geniş bantlı yüzükte bir ölçü büyük tercih edin.</li></ul><p><a class="ky-btn dar" href="#/olcu">Ekranda ölçümü aç</a></p>'],bakim:['Takı bakımı','<ul><li>Altını ılık su ve az sabunla, yumuşak fırçayla temizleyip kurulayın.</li><li>Gümüş havayla kararır; kapalı kutuda saklayın, gümüş beziyle silin.</li><li>İnciyi parfüm ve kolonyadan sonra takın, nemli bezle silin, suya sokmayın.</li><li>Deniz, havuz ve çamaşır suyundan uzak tutun.</li><li>Taşlı takıda tırnakları yılda bir kuyumcuya baktırın.</li></ul>']};
S.sayfa.rehber=a=>{const y=REH[a];return metin(y?y[0]:'Takı rehberi',`<nav class="ky-yasalnav">${Object.entries(REH).map(([k,v])=>`<a class="${k===a?'on':''}" href="#/rehber/${k}">${v[0]}</a>`).join('')}</nav>${y?y[1]:'<p>Bir başlık seçin.</p>'}`)};
S.sayfa.bakim=()=>metin('Bakım ve garanti',REH.bakim[1]+'<h3>Garanti ve ücretsiz bakım</h3><p>Koşullar: [DOLDUR: garanti süresi, ücretsiz cila ve ölçü ayarı hakkı].</p><h3>Servise gönderme</h3><p>Sipariş numaranızla mağazayla iletişime geçin.</p><p><a class="ky-btn dar" href="#/iletisim">Randevu al</a></p>');
S.sayfa.sss=()=>metin('Sık sorulanlar',[['Fiyat neden gün içinde değişiyor?','Altın ve gümüş kuru dakikada bir yenilenir. Sepete eklediğiniz ürünün kuru '+KY.D.ayar.kilitDk+' dakika sabit kalır.'],['Taksit yapabilir miyim?','İşçilikli takıda en çok '+KY.D.ayar.taksit+' taksit, gram ve ziynet altında yalnız tek çekim.'],['Kişiye özel ürünü iade edebilir miyim?','İsim, harf, kazıma ya da özel ölçüyle üretilen ürünlerde cayma hakkı istisnası uygulanır.'],['Kargo nasıl geliyor?','Değer beyanlı ve sigortalı gönderilir, kimlikle teslim edilir.'],['Ölçüm tutmazsa ne olur?','Yüzük ölçüsü ayarı için mağazayla iletişime geçin.'],['Hediye paketi var mı?','Evet. Sepette hediye kutusu ve not kartı seçebilirsiniz.']].map(([a,b])=>`<details><summary>${a}</summary><p>${b}</p></details>`).join(''));
const ilk=S.sayfa.iletisim;
S.sayfa.iletisim=()=>ilk().replace('</section>',()=>`<h2>Mağaza randevusu</h2><form class="ky-ozet rf" data-form="randevu" novalidate><div class="ky-alan"><label>Ad soyad<input name="ad" autocomplete="name"></label><label>Telefon<input name="tel" inputmode="tel" autocomplete="tel" placeholder="05xx xxx xx xx"></label><label>Gün<input name="gun" type="date" min="${bugun()}"></label><label>Saat<input name="saat" type="time" min="09:00" max="19:00"></label></div><label>Konu<select name="konu"><option>Alyans deneme</option><option>Gelin takımı</option><option>Altın bozdurma</option><option>Bakım ve ölçü</option></select></label><button class="ky-btn">Randevu iste</button><p class="ky-not">Örnek: talebiniz yalnız bu tarayıcıda saklanır ve yönetim panelinde görünür.</p></form></section>`);
const bugun=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
S.sayfa.hesap=()=>{const u=KY.D.uye;if(!u)return metin('Hesabım','<p>E-posta adresinize tek kullanımlık kod gönderilir; parola gerekmez.</p><form class="ky-ozet rf" data-form="giris" novalidate><label>E-posta<input name="mail" type="email" autocomplete="email"></label><button class="ky-btn">Kod gönder</button><p class="ky-not">Örnek site: e-posta gönderilmez, deneme kodu 123456.</p></form>');
 if(!u.tamam)return metin('Kodu girin',`<p>${KY.esc(u.mail)} için kod.</p><form class="ky-ozet rf" data-form="kodGir" novalidate><label>6 haneli kod<input name="kod" inputmode="numeric" maxlength="6" autocomplete="one-time-code"></label><button class="ky-btn">Giriş yap</button><button type="button" class="ky-metinb" data-is="cikis">Başka e-posta kullan</button><p class="ky-not">Deneme kodu: 123456</p></form>`);
 const s=KY.siparisler().filter(x=>!x.ornek);return metin('Hesabım',`<p>${KY.esc(u.mail)}</p><h2>Siparişlerim</h2>${s.length?`<ul class="hsl">${s.map(x=>`<li><a href="#/siparis/${x.no}"><b>${x.no}</b> ${KY.DURUM[x.durum]}, ${KY.tl(x.top)}</a></li>`).join('')}</ul>`:'<p>Henüz siparişiniz yok.</p>'}<div class="sira"><a class="ky-btn2 dar" href="#/urunler/favori">Favorilerim (${KY.D.favori.length})</a><a class="ky-btn2 dar" href="#/sepet">Sepetim</a><button class="ky-btn2 dar" data-is="cikis">Çıkış yap</button></div>`)};
/* ---- eylemler ---- */
const tel=v=>/^(90|0)?5\d{9}$/.test(v.replace(/\D/g,''));const posta=v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
Object.assign(S.is,{
 mega(b){const i=+b.dataset.m;mega(acik===i?-1:i)},
 duyuruKapat(){sessionStorage.setItem('ky-duyuru',1);$('#duyuru').hidden=true},
 waGenel(){KY.waAc('Merhaba, sitenizden yazıyorum.')},
 hosKapat,
 hosKod(){KY.D.kupon='ILKALISVERIS';KY.kaydet();hosKapat();KY.bildir('Kod sepetinize tanımlandı.')},
 vt(b){tur=b.dataset.v;b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#raf').innerHTML=raf();KY.yenile()},
 cikis(){KY.D.uye=null;KY.kaydet();KY.ciz()}
});
Object.assign(S.form,{
 hos(f){const m=f.mail.value.trim(),t=f.tel.value.trim(),h=!m&&!t?'E-posta ya da WhatsApp numarası yazın.':m&&!posta(m)?'E-posta adresi eksik görünüyor.':t&&!tel(t)?'Numarayı 05xx xxx xx xx biçiminde yazın.':m&&!f.o1.checked?'E-posta ile almak için izin kutusunu işaretleyin.':t&&!f.o2.checked?'WhatsApp ile almak için izin kutusunu işaretleyin.':'';const e=$('.ky-hata',f);if(h){e.textContent=h;e.hidden=false;return}f.innerHTML=`<h2>Kodunuz hazır</h2><p class="hkod">ILKALISVERIS</p><p>İşçilikte %${kupon().deger} indirim. Sepette kendiliğinden uygulanır.</p><button type="button" class="ky-btn" data-is="hosKod">Alışverişe başla</button><p class="ky-not">Örnek site: mesaj gönderilmedi.</p>`},
 randevu(f){const a=f.ad.value.trim(),g=f.gun.value,h=a.length<3?'Adınızı yazın.':!tel(f.tel.value)?'Telefonu 05xx xxx xx xx biçiminde yazın.':!g||g<bugun()?'Bugün ya da sonrasında bir gün seçin.':!f.saat.value||f.saat.value<'09:00'||f.saat.value>'19:00'?'09:00 ile 19:00 arasında bir saat seçin.':'';if(h)return KY.bildir(h);KY.D.randevu.push({ad:a,gun:g.split('-').reverse().join('.'),saat:f.saat.value,konu:f.konu.value});KY.kaydet();f.reset();KY.bildir('Randevu isteğiniz alındı.')},
 giris(f){const m=f.mail.value.trim();if(!posta(m))return KY.bildir('E-posta adresi eksik görünüyor.');KY.D.uye={mail:m};KY.kaydet();KY.ciz()},
 kodGir(f){if(f.kod.value.trim()!=='123456')return KY.bildir('Kod hatalı.');KY.D.uye.tamam=1;KY.kaydet();KY.ciz()},
 bulten(f){const m=f.mail.value.trim();if(!posta(m))return KY.bildir('E-posta adresi eksik görünüyor.');if(!f.izin.checked)return KY.bildir('Göndermemiz için izin kutusunu işaretleyin.');f.reset();KY.bildir('Kaydınız alındı (örnek, e-posta gönderilmez).')}
});
/* ---- sayfa sonrası ---- */
const sonra0=S.sonra;let io;
S.sonra=(r,a,q)=>{sonra0(r,a,q);mega(-1);duyuru();$('#cmenu').classList.remove('ac');io?.disconnect();const u=$('.ual'),b=$('#eklebar');if(u&&b){io=new IntersectionObserver(e=>b.classList.toggle('goster',!e[0].isIntersecting&&e[0].boundingClientRect.top<0));io.observe(u)}};
let olc=false;
const olcum=()=>{if(olc||KY.D.cerez!=='hepsi')return;olc=true;const s=document.createElement('script');s.src='../_dijitabela/izle.js';s.defer=true;document.body.append(s)};
const cz=()=>{const c=$('#ky-cerez');document.documentElement.style.setProperty('--cz',c?c.offsetHeight+14+'px':'0px')};
addEventListener('ky-cerez',()=>{cz();olcum()});addEventListener('resize',cz);
/* makas tablosu canli kur gelince guncellensin (yazi yazilirken dokunma) */
setInterval(()=>{if(!location.hash.startsWith('#/panel/kur'))return;const h=$('[data-form=pMakas] tbody tr td:nth-child(3)');if(h&&!document.activeElement.matches('input,select')&&h.textContent.trim()!==KY.tl(KY.sarSatis('gram-altin')))KY.ciz()},1500);
document.addEventListener('DOMContentLoaded',()=>{menuKur();sabitler();olcum();setTimeout(hosAc,0)});
})();
