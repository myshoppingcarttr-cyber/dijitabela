/*
 * Sayfa bağlantısı. Dosya içeriği (kullanıcı verisi) hiçbir zaman innerHTML ile yazılmaz;
 * her metin textContent ile eklenir.
 */
(function () {
  'use strict';
  var D = window.EDenge, O = window.EDengeOrnek;
  var secili = [];
  var SON = null;
  var GOSTER_LIMIT = 400;

  function $(id) { return document.getElementById(id); }

  function el(tag, attrs, metin) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (metin !== undefined && metin !== null) e.textContent = String(metin);
    return e;
  }

  function tl(kurus) {
    var neg = kurus < 0;
    kurus = Math.abs(kurus);
    var a = Math.floor(kurus / 100), b = kurus % 100;
    var s = String(a).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (neg ? '-' : '') + s + ',' + (b < 10 ? '0' : '') + b + ' TL';
  }

  function oku(dosya) {
    return dosya.text().then(function (metin) { return { ad: dosya.name, metin: metin, boyut: dosya.size }; });
  }

  function listeYaz(dosyalar, rapor) {
    var liste = $('liste');
    liste.textContent = '';
    dosyalar.forEach(function (d, i) {
      var m = rapor ? rapor.dosyalar[i] : null;
      var li = el('li');
      var sol = el('span', { class: 'ad' }, d.ad);
      var tip = !m ? '' : (m.tipAd ? (m.tipAd === 'yevmiye' ? 'Yevmiye defteri' : 'Büyük defter') : 'Tanınmadı');
      var sag = el('span', { class: m && m.tipAd ? 'tip' : 'tip tanimsiz' }, tip + ' · ' + (d.boyut / 1024).toFixed(0) + ' KB');
      li.appendChild(sol);
      li.appendChild(sag);
      liste.appendChild(li);
    });
  }

  // Geniş tablolar kendi kaydırma kutusunda kalır; sayfa telefonda taşmaz.
  function kaydir(t) {
    var k = el('div', { class: 'tablo-kay', tabindex: '0' });
    k.appendChild(t);
    return k;
  }

  function hucre(tr, metin, sinif) {
    var td = el('td', sinif ? { class: sinif } : null, metin);
    tr.appendChild(td);
    return td;
  }

  function tabloOlustur(basliklar, sayiSutunlari) {
    var t = el('table', { class: 'ed-tablo' });
    var thead = el('thead');
    var tr = el('tr');
    basliklar.forEach(function (b, i) {
      tr.appendChild(el('th', sayiSutunlari && sayiSutunlari.indexOf(i) >= 0 ? { class: 'sayi', scope: 'col' } : { scope: 'col' }, b));
    });
    thead.appendChild(tr);
    t.appendChild(thead);
    t.appendChild(el('tbody'));
    return t;
  }

  function sonucYaz(rapor) {
    var s = $('sonuc');
    s.textContent = '';
    s.hidden = false;
    var oz = rapor.ozet;

    var kutular = el('div', { class: 'ed-ozet' });
    [
      ['Dosya', oz.dosyaSayisi, 'yüklenen XML'],
      ['Fiş / başlık', oz.fisSayisi, 'yevmiye fişi ve büyük defter başlığı'],
      ['Satır', oz.satirSayisi, 'tüm dosyalardaki hareket satırı'],
      ['Yevmiye borç toplamı', tl(oz.yevmiyeBorc), 'tutarı kuruşu kuruşuna'],
      ['Hata', oz.hataSayisi, 'kesin ihlal'],
      ['Uyarı', oz.uyariSayisi, 'bilgi amaçlı']
    ].forEach(function (k) {
      var kutu = el('div');
      kutu.appendChild(el('b', null, k[1]));
      kutu.appendChild(el('span', null, k[0]));
      kutu.appendChild(el('br'));
      kutu.appendChild(el('small', null, k[2]));
      kutular.appendChild(kutu);
    });
    s.appendChild(kutular);

    var karar = el('p', { class: 'ed-karar ' + (oz.hataSayisi === 0 ? 'iyi' : 'kotu'), role: 'status' });
    if (oz.dosyaSayisi === 0) karar.textContent = '';
    else if (oz.hataSayisi === 0) karar.textContent = 'Kontrol edilen kurallarda hata bulunmadı.' + (oz.uyariSayisi ? ' ' + oz.uyariSayisi + ' uyarı var; aşağıda.' : '');
    else karar.textContent = oz.hataSayisi + ' hata bulundu. Aşağıdaki listeden kural numarasına bakın ve kaydı düzeltip yeniden yükleyin.';
    s.appendChild(karar);

    s.appendChild(el('h3', { class: 'ed-bolum-baslik' }, 'Dosya özeti'));
    var t1 = tabloOlustur(['Dosya', 'Tür', 'Dönem', 'Vergi no', 'Fiş/başlık', 'Satır', 'Borç', 'Alacak'], [4, 5, 6, 7]);
    var tb1 = t1.querySelector('tbody');
    rapor.dosyalar.forEach(function (m) {
      var tr = el('tr');
      hucre(tr, m.dosya);
      hucre(tr, m.tipAd ? (m.tipAd === 'yevmiye' ? 'Yevmiye' : 'Büyük defter') : 'Tanınmadı');
      hucre(tr, (m.bas || '–') + (m.son && m.son !== m.bas ? ' – ' + m.son : ''));
      hucre(tr, m.vkn || '–');
      hucre(tr, String(m.fisler.length), 'sayi');
      hucre(tr, String(m.satirSayisi), 'sayi');
      hucre(tr, m.tipAd === 'yevmiye' ? tl(m.borcToplam) : '–', 'sayi');
      hucre(tr, m.tipAd === 'yevmiye' ? tl(m.alacakToplam) : '–', 'sayi');
      tb1.appendChild(tr);
    });
    s.appendChild(kaydir(t1));

    s.appendChild(el('h3', { class: 'ed-bolum-baslik' }, 'Bulgular (' + rapor.bulgular.length + ')'));
    if (!rapor.bulgular.length) {
      s.appendChild(el('p', { class: 'ed-not' }, 'Bulgu yok.'));
    } else {
      var t2 = tabloOlustur(['Düzey', 'Dosya', 'Fiş', 'Satır', 'Hesap', 'Açıklama', 'Kural kaynağı'], []);
      var tb2 = t2.querySelector('tbody');
      rapor.bulgular.slice(0, GOSTER_LIMIT).forEach(function (b) {
        var tr = el('tr');
        hucre(tr, b.seviye, b.seviye);
        hucre(tr, b.dosya);
        hucre(tr, b.fis || '–');
        hucre(tr, b.satir || '–');
        hucre(tr, b.hesap || '–');
        hucre(tr, b.mesaj);
        hucre(tr, b.kaynak);
        tb2.appendChild(tr);
      });
      s.appendChild(kaydir(t2));
      if (rapor.bulgular.length > GOSTER_LIMIT) {
        s.appendChild(el('p', { class: 'ed-not' }, 'İlk ' + GOSTER_LIMIT + ' bulgu gösterildi. Tamamı için CSV dosyasını indirin.'));
      }
    }

    if (rapor.mutabakat.length) {
      s.appendChild(el('h3', { class: 'ed-bolum-baslik' }, 'Yevmiye ↔ büyük defter (hesap bazında)'));
      s.appendChild(el('p', { class: 'ed-not' }, 'Kural: e-Defter Uygulama Kılavuzu V1.12, iki defterde aynı hesabın borç ve alacak toplamı birebir aynı olmalı. Tutarlar TL.'));
      var t3 = tabloOlustur(['Hesap', 'Ad', 'Yevmiye borç', 'Yevmiye alacak', 'Büyük defter borç', 'Büyük defter alacak', 'Fark borç', 'Fark alacak', 'Durum'], [2, 3, 4, 5, 6, 7]);
      var tb3 = t3.querySelector('tbody');
      rapor.mutabakat.slice(0, 600).forEach(function (r) {
        var tr = el('tr');
        hucre(tr, r.ana);
        hucre(tr, r.ad || '–');
        hucre(tr, tl(r.yBorc), 'sayi');
        hucre(tr, tl(r.yAlacak), 'sayi');
        hucre(tr, tl(r.kBorc), 'sayi');
        hucre(tr, tl(r.kAlacak), 'sayi');
        hucre(tr, tl(r.farkBorc), 'sayi');
        hucre(tr, tl(r.farkAlacak), 'sayi');
        hucre(tr, r.durum, r.durum === 'UYUMLU' ? 'UYUMLU' : (r.durum === 'FARKLI' ? 'FARKLI' : 'YALNIZ'));
        tb3.appendChild(tr);
      });
      s.appendChild(kaydir(t3));
    }

    var eylem = el('div', { class: 'ed-eylem' });
    var dugme = el('button', { class: 'btn iki', type: 'button', id: 'b-csv' }, 'Sonucu CSV olarak indir (Excel için)');
    dugme.addEventListener('click', csvIndir);
    eylem.appendChild(dugme);
    s.appendChild(eylem);
    s.appendChild(el('p', { class: 'yasal' }, 'Bilgi amaçlıdır; resmi işlem, muhasebe kaydı, mali müşavirlik veya hukuki danışmanlık yerine geçmez. Kesin değerlendirme için mali müşavirinize başvurun.'));
  }

  function csvHucre(v) {
    var s = v === null || v === undefined ? '' : String(v);
    if (/[";\n\r]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function csvIndir() {
    if (!SON) return;
    var satirlar = [];
    satirlar.push(['tur', 'dosya', 'kural', 'duzey', 'fis', 'satir', 'hesap', 'aciklama', 'kaynak'].join(';'));
    SON.bulgular.forEach(function (b) {
      satirlar.push(['BULGU', b.dosya, b.kural, b.seviye, b.fis, b.satir, b.hesap, b.mesaj, b.kaynak].map(csvHucre).join(';'));
    });
    if (SON.mutabakat.length) {
      satirlar.push('');
      satirlar.push(['tur', 'hesap', 'ad', 'yevmiye_borc_TL', 'yevmiye_alacak_TL', 'buyuk_defter_borc_TL', 'buyuk_defter_alacak_TL', 'fark_borc_TL', 'fark_alacak_TL', 'durum'].join(';'));
      SON.mutabakat.forEach(function (r) {
        var k = function (x) { return (x / 100).toFixed(2).replace('.', ','); };
        satirlar.push(['MUTABAKAT', r.ana, r.ad, k(r.yBorc), k(r.yAlacak), k(r.kBorc), k(r.kAlacak), k(r.farkBorc), k(r.farkAlacak), r.durum].map(csvHucre).join(';'));
      });
    }
    var metin = '﻿' + satirlar.join('\r\n') + '\r\n';
    var blob = new Blob([metin], { type: 'text/csv;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = el('a', { href: url, download: 'e-defter-denetim-sonuc.csv' });
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1000);
  }

  function calistir() {
    var s = $('sonuc');
    if (!secili.length) {
      s.hidden = true;
      s.textContent = '';
      SON = null;
      return;
    }
    var buyuk = secili.filter(function (d) { return d.boyut > 150 * 1024 * 1024; });
    var uyari = buyuk.length ? ' Büyük dosya (150 MB üstü): tarayıcı yavaşlayabilir.' : '';
    try {
      SON = D.raporuHazirla(secili);
      listeYaz(secili, SON);
      sonucYaz(SON);
      if (uyari) s.insertBefore(el('p', { class: 'uyari' }, uyari.trim()), s.firstChild);
    } catch (e) {
      s.hidden = false;
      s.textContent = '';
      s.appendChild(el('p', { class: 'uyari', role: 'alert' }, 'Dosya işlenirken hata oluştu: ' + (e && e.message ? e.message : 'bilinmeyen hata') + '. Dosyayı kontrol edip yeniden deneyin.'));
      SON = null;
    }
  }

  function dosyalariOku(dosyalar) {
    return Promise.all(dosyalar.map(oku)).then(function (liste) {
      secili = liste;
      calistir();
    });
  }

  $('dosya').addEventListener('change', function (e) {
    var liste = Array.prototype.slice.call(e.target.files || []);
    if (!liste.length) return;
    dosyalariOku(liste);
  });

  $('b-ornek').addEventListener('click', function () {
    // Deneme için iki bilinçli hata: 4. fişte denge bozuk, 770.01 hesabı büyük defterde eksik
    var u = O.ornekUret({ dengesizFis: 3, eksikSatir: true });
    secili = [
      { ad: u.yevmiyeAd, metin: u.yevmiye, boyut: u.yevmiye.length },
      { ad: u.kebirAd, metin: u.kebir, boyut: u.kebir.length }
    ];
    calistir();
  });

  $('b-temizle').addEventListener('click', function () {
    secili = [];
    $('dosya').value = '';
    $('liste').textContent = '';
    calistir();
  });
})();
