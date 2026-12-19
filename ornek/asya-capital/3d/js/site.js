/* Asya Capital Yapı — site v2 */
(function(){
  var d=document,h=d.documentElement,en=h.lang==='en';
  var A=window.AYAR||{};

  /* mobil menü */
  var hb=d.getElementById('hamb'),mn=d.getElementById('menu');
  var bs=d.getElementById('bas');
  function dolu(){if(bs)bs.classList.toggle('dolu',window.scrollY>40||(mn&&mn.classList.contains('acik')))}
  window.addEventListener('scroll',dolu,{passive:true});dolu();
  if(hb&&mn){hb.addEventListener('click',function(){var a=mn.classList.toggle('acik');hb.setAttribute('aria-expanded',a?'true':'false');dolu()});
    mn.addEventListener('click',function(e){if(e.target.tagName==='A'){mn.classList.remove('acik');hb.setAttribute('aria-expanded','false');dolu()}})}

  /* önizleme filigranı: ?fil=1 — iç bağlantılara da taşınır */
  if(/[?&]fil=1\b/.test(location.search)){
    var f=d.createElement('div');f.className='filigran';f.textContent='Örnek · Dijitabela';d.body.appendChild(f);
    d.querySelectorAll('a[href]').forEach(function(a){var u=a.getAttribute('href');if(/^(https?:|mailto:|tel:|#)/.test(u)||!/\.html/.test(u))return;var p=u.split('#');a.setAttribute('href',p[0]+(p[0].indexOf('?')>-1?'&':'?')+'fil=1'+(p[1]?'#'+p[1]:''))});
  }

  /* galeri filtresi */
  var fl=d.querySelector('.filtre');
  if(fl){fl.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var k=b.dataset.k;
    fl.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
    d.querySelectorAll('.galeri button').forEach(function(x){x.hidden=!(k==='hepsi'||x.dataset.k===k)})})}

  /* ışık kutusu */
  var lb=d.getElementById('lb');
  if(lb){var im=lb.querySelector('img'),cap=lb.querySelector('p'),liste=[],i=0,son=null;
    function goster(){var b=liste[i];im.src=b.dataset.buyuk;im.alt=b.dataset.alt||'';cap.textContent=(b.dataset.alt||'')+'  ·  '+(i+1)+' / '+liste.length}
    function ac(b){var grup=b.closest('[data-grup]');liste=[].slice.call(grup.querySelectorAll('button[data-buyuk]')).filter(function(x){return !x.hidden});i=liste.indexOf(b);son=b;lb.classList.add('acik');d.body.style.overflow='hidden';goster();lb.querySelector('.kapat').focus()}
    function kapat(){lb.classList.remove('acik');d.body.style.overflow='';im.removeAttribute('src');if(son)son.focus()}
    function git(n){i=(i+n+liste.length)%liste.length;goster()}
    d.addEventListener('click',function(e){var b=e.target.closest('button[data-buyuk]');if(b)ac(b)});
    lb.querySelector('.kapat').onclick=kapat;lb.querySelector('.onc').onclick=function(){git(-1)};lb.querySelector('.snr').onclick=function(){git(1)};
    lb.addEventListener('click',function(e){if(e.target===lb)kapat()});
    d.addEventListener('keydown',function(e){if(!lb.classList.contains('acik'))return;if(e.key==='Escape')kapat();if(e.key==='ArrowLeft')git(-1);if(e.key==='ArrowRight')git(1)});
    var x0=null;lb.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
    lb.addEventListener('touchend',function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40)git(dx<0?1:-1);x0=null});
  }

  /* iletişim formu → WhatsApp */
  var fm=d.getElementById('form');
  if(fm){var dr=d.getElementById('form-durum');
    fm.addEventListener('submit',function(e){e.preventDefault();dr.className='form-durum';
      var v=function(n){return (fm.elements[n].value||'').trim()};
      if(!v('ad')||!v('tel')||!v('mesaj')){dr.className+=' hata';dr.textContent=en?'Please fill in your name, phone and message.':'Lütfen ad soyad, telefon ve mesaj alanlarını doldurun.';return}
      if(!fm.elements.kvkk.checked){dr.className+=' hata';dr.textContent=en?'Please confirm that you have read the privacy notice.':'Lütfen KVKK Aydınlatma Metni onay kutusunu işaretleyin.';return}
      var t=(en?'Hello, I am writing from your website.':'Merhaba, web sitenizden yazıyorum.')+'\n\n'+(en?'Name: ':'Ad Soyad: ')+v('ad')+'\n'+(en?'Phone: ':'Telefon: ')+v('tel')+'\n'+(en?'Subject: ':'Konu: ')+v('konu')+'\n\n'+v('mesaj');
      if(!A.whatsapp){dr.textContent=en?'Preview: once the WhatsApp line is added, your message will open directly in WhatsApp.':'Önizleme: WhatsApp hattı eklendiğinde mesajınız doğrudan WhatsApp\'ta açılacak.';return}
      window.open('https://wa.me/'+A.whatsapp+'?text='+encodeURIComponent(t),'_blank','noopener');
      dr.textContent=en?'WhatsApp opened in a new tab. Please press send to deliver your message.':'WhatsApp yeni sekmede açıldı. Mesajınızı iletmek için gönder tuşuna basmanız yeterli.';
    })}
})();
