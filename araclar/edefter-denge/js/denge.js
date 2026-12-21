/*
 * e-Defter denge ve mutabakat denetimi · çekirdek
 * Tarayıcıda çalışır. Dosya sunucuya gönderilmez.
 *
 * Kural kaynağı: GİB e-Defter Paketi (edefter.gov.tr/dosyalar/paketler/e-Defter_Paketi.rar),
 *   sch/edefter_yevmiye.sch ve sch/edefter_kebir.sch. Her kuralın yanında satır numarası verilir.
 * Mutabakat kuralı: e-Defter Uygulama Kılavuzu V1.12, "Yevmiye defteri ile büyük defter içerisindeki
 *   mali kayıtlar birebir aynı olmalıdır."
 *
 * Tutarlar kuruş (tam sayı) olarak hesaplanır; kayan nokta hatası olmaz.
 */
(function (kok) {
  'use strict';

  var KAYNAK_Y = 'edefter_yevmiye.sch';
  var KAYNAK_K = 'edefter_kebir.sch';
  var KAYNAK_MUT = 'e-Defter Uygulama Kılavuzu V1.12 (Ocak 2025), yevmiye ile büyük defter birebir aynı olmalı';

  // ---------- yardımcılar ----------

  // sch: '^[0-9]+(\.[0-9]{1,2})?$' (yevmiye.sch:173-174, 209; kebir.sch:180-181)
  function kurus(s) {
    if (s === null || s === undefined) return { ok: false, v: 0 };
    var t = String(s).replace(/\s+/g, '');
    if (!/^[0-9]+(\.[0-9]{1,2})?$/.test(t)) return { ok: false, v: 0 };
    var p = t.split('.');
    var tl = parseInt(p[0], 10);
    var k = p[1] ? parseInt((p[1] + '0').slice(0, 2), 10) : 0;
    return { ok: true, v: tl * 100 + k };
  }

  function bicim(v) {
    var neg = v < 0;
    v = Math.abs(v);
    var tl = Math.floor(v / 100);
    var k = v % 100;
    var s = String(tl).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (neg ? '-' : '') + s + ',' + (k < 10 ? '0' : '') + k;
  }

  function cocuk(el, ad) {
    if (!el) return null;
    for (var i = 0; i < el.children.length; i++) {
      if (el.children[i].localName === ad) return el.children[i];
    }
    return null;
  }

  function cocuklar(el, ad) {
    var r = [];
    if (!el) return r;
    for (var i = 0; i < el.children.length; i++) {
      if (el.children[i].localName === ad) r.push(el.children[i]);
    }
    return r;
  }

  function metin(el, ad) {
    var c = cocuk(el, ad);
    if (!c) return null;
    return c.textContent.replace(/\s+/g, ' ').trim();
  }

  function tarih10(s) {
    return s ? String(s).slice(0, 10) : null;
  }

  function donemKodu(s) {
    // "2018-04-01" -> "201804"
    if (!s || !/^\d{4}-\d{2}/.test(s)) return null;
    return s.slice(0, 4) + s.slice(5, 7);
  }

  function bulgu(dosya, kural, seviye, fis, satir, hesap, mesaj, kaynak) {
    return {
      dosya: dosya, kural: kural, seviye: seviye, fis: fis, satir: satir,
      hesap: hesap, mesaj: mesaj, kaynak: kaynak
    };
  }

  // ---------- XML'den model ----------

  // DOMParser ile okur. Hata varsa {hata: metin}, yoksa {kok: Element}.
  function xmlOku(metinIcerik) {
    var dp = new DOMParser();
    var d;
    try {
      d = dp.parseFromString(metinIcerik, 'application/xml');
    } catch (e) {
      return { hata: 'XML okunamadı: ' + e.message };
    }
    var pe = d.getElementsByTagName('parsererror')[0];
    if (pe) {
      var t = (pe.textContent || '').replace(/\s+/g, ' ').trim();
      return { hata: 'XML bozuk (biçim hatası): ' + t.slice(0, 180) };
    }
    if (!d.documentElement) return { hata: 'XML kök elemanı yok.' };
    return { kok: d.documentElement };
  }

  // Bir dosyanın tamamını analiz eder: başlık bilgisi + fişler/satırlar.
  function dosyaAnaliz(kokEl, dosyaAdi) {
    var m = {
      dosya: dosyaAdi, tip: null, tipAd: null, uid: null, bas: null, son: null,
      vkn: null, fisler: [], satirSayisi: 0, borcToplam: 0, alacakToplam: 0,
      bulgular: []
    };
    var ekle = function (b) { m.bulgular.push(b); };

    if (!kokEl || kokEl.localName !== 'defter') {
      ekle(bulgu(dosyaAdi, 'KOK', 'HATA', null, null, null,
        'Kök eleman edefter:defter değil; bu dosya e-Defter yevmiye ya da büyük defter değil.', 'edefter.xsd'));
      return m;
    }
    var xb = cocuk(kokEl, 'xbrl');
    var ae = cocuk(xb, 'accountingEntries');
    if (!ae) {
      ekle(bulgu(dosyaAdi, 'KOK', 'HATA', null, null, null,
        'gl-cor:accountingEntries bulunamadı.', 'edefter.xsd'));
      return m;
    }
    var di = cocuk(ae, 'documentInfo');
    m.tip = metin(di, 'entriesType');
    m.uid = metin(di, 'uniqueID');
    m.bas = tarih10(metin(di, 'periodCoveredStart'));
    m.son = tarih10(metin(di, 'periodCoveredEnd'));
    var idn = kokEl.getElementsByTagNameNS('*', 'identifier')[0];
    m.vkn = idn ? idn.textContent.replace(/\s+/g, '') : null;

    if (m.tip === 'journal') m.tipAd = 'yevmiye';
    else if (m.tip === 'ledger') m.tipAd = 'kebir';
    else {
      ekle(bulgu(dosyaAdi, 'TIP', 'HATA', null, null, null,
        'entriesType "' + (m.tip || '') + '" tanınmıyor. Yevmiye için "journal", büyük defter için "ledger" olmalı.',
        KAYNAK_Y + ':101 / ' + KAYNAK_K + ':101'));
      return m;
    }

    var basliklar = cocuklar(ae, 'entryHeader');
    for (var i = 0; i < basliklar.length; i++) {
      var h = basliklar[i];
      var fis = {
        sira: i + 1,
        no: metin(h, 'entryNumber'),
        tarih: tarih10(metin(h, 'enteredDate')),
        tdTxt: metin(h, 'totalDebit'),
        tcTxt: metin(h, 'totalCredit'),
        td: kurus(metin(h, 'totalDebit')),
        tc: kurus(metin(h, 'totalCredit')),
        satirlar: []
      };
      var dts = cocuklar(h, 'entryDetail');
      for (var j = 0; j < dts.length; j++) {
        var d = dts[j];
        var hEl = cocuk(d, 'account');
        var altEl = cocuk(hEl, 'accountSub');
        var sat = {
          satir: metin(d, 'lineNumber'),
          ana: hEl ? metin(hEl, 'accountMainID') : null,
          anaAd: hEl ? metin(hEl, 'accountMainDescription') : null,
          alt: altEl ? metin(altEl, 'accountSubID') : null,
          tutarTxt: metin(d, 'amount'),
          tutar: kurus(metin(d, 'amount')),
          yon: metin(d, 'debitCreditCode'),
          post: tarih10(metin(d, 'postingDate')),
          belgeTip: metin(d, 'documentType'),
          belgeNo: metin(d, 'documentNumber'),
          belgeTar: tarih10(metin(d, 'documentDate')),
          belgeAcik: metin(d, 'documentTypeDescription')
        };
        fis.satirlar.push(sat);
        m.satirSayisi++;
      }
      m.fisler.push(fis);
    }
    return m;
  }

  // ---------- kontroller ----------

  function yonTipi(yon) {
    if (yon === 'D' || yon === 'debit') return 'B';
    if (yon === 'C' || yon === 'credit') return 'A';
    return null;
  }

  // Ortak satır kontrolleri (yevmiye ve büyük defter)
  function satirKontrol(m, fis, sat, kaynak, dosya, out) {
    var f = fis.no || ('#' + fis.sira);
    var hesapKod = sat.ana;
    var sn = sat.satir;
    if (!sat.tutar.ok || sat.tutar.v <= 0) {
      out.push(bulgu(dosya, 'TUTAR', 'HATA', f, sn, hesapKod,
        sat.tutar.ok ? 'Tutar 0\'dan büyük olmalı.' :
          'Tutar biçimi hatalı ("' + (sat.tutarTxt || '') + '"). Virgülden sonra en fazla 2 hane, nokta ile yazılmalı.',
        kaynak + ':' + (kaynak === KAYNAK_Y ? '192, 209' : '198, 180-181')));
    }
    if (!yonTipi(sat.yon)) {
      out.push(bulgu(dosya, 'YON', 'HATA', f, sn, hesapKod,
        'Borç/alacak kodu "' + (sat.yon || '') + '" tanınmıyor. D (borç) ya da C (alacak) olmalı.',
        kaynak + ':' + (kaynak === KAYNAK_Y ? '171-172' : '173-176')));
    }
    var uz = hesapKod ? hesapKod.length : 0;
    if (!(uz === 3 || uz === 4)) {
      out.push(bulgu(dosya, 'HESAP-KOD', 'HATA', f, sn, hesapKod,
        'Ana hesap kodu 3 ya da 4 karakter olmalı (bulunan: "' + (hesapKod || '') + '").',
        kaynak + (kaynak === KAYNAK_Y ? ':184' : ':190')));
    }
    if (sat.alt && hesapKod && sat.alt.indexOf(hesapKod) !== 0) {
      out.push(bulgu(dosya, 'ALT-HESAP', 'HATA', f, sn, hesapKod,
        'Alt hesap "' + sat.alt + '" ana hesap "' + hesapKod + '" ile başlamıyor.',
        kaynak + (kaynak === KAYNAK_Y ? ':190' : ':196')));
    }
    if (kaynak === KAYNAK_Y && fis.tarih && sat.post && sat.post !== fis.tarih) {
      out.push(bulgu(dosya, 'TARIH-KAYIT', 'HATA', f, sn, hesapKod,
        'Kayıt tarihi (' + sat.post + ') fişin tarihi (' + fis.tarih + ') ile aynı olmalı.',
        KAYNAK_Y + ':199'));
    }
    if (sat.belgeTip === 'invoice' || sat.belgeTip === 'check' || sat.belgeTip === 'other') {
      var eksik = !sat.belgeNo || !sat.belgeTar;
      if (sat.belgeTip === 'other' && !sat.belgeAcik) {
        out.push(bulgu(dosya, 'BELGE', 'HATA', f, sn, hesapKod,
          'Belge türü "other" için belge türü açıklaması zorunlu.', kaynak + ':200'));
      }
      if (eksik) {
        out.push(bulgu(dosya, 'BELGE', 'HATA', f, sn, hesapKod,
          'Belge türü "' + sat.belgeTip + '" için belge numarası ve belge tarihi zorunlu.',
          kaynak + (sat.belgeTip === 'other' ? ':200-201' : ':202-203')));
      }
    }
  }

  // Dosya adı: VKN-YYYYAA-... (sch: vkn eşleşmesi, dönem eşleşmesi). Satır numaraları ilgili şematron kuralları.
  function dosyaAdiKontrol(m, donem, kaynak, satirVkn, satirDonem, out) {
    var ad = m.dosya || '';
    if (m.vkn && ad.indexOf(m.vkn + '-') < 0) {
      out.push(bulgu(m.dosya, 'DOSYA-AD', 'HATA', null, null, null,
        'Dosya adında vergi no (' + m.vkn + ') yok; dosya adı VKN-YYYYAA-Y/K-000000.xml biçiminde olmalı.',
        kaynak + ':' + satirVkn));
    }
    if (donem && ad.indexOf('-' + donem + '-') < 0) {
      out.push(bulgu(m.dosya, 'DOSYA-AD', 'HATA', null, null, null,
        'Dosya adındaki dönem ile dönem başlangıcı (' + donem + ') uyuşmuyor.', kaynak + ':' + satirDonem));
    }
  }

  function yevmiyeKontrol(m) {
    var out = [];
    var dosya = m.dosya;
    var donem = donemKodu(m.bas);
    dosyaAdiKontrol(m, donem, KAYNAK_Y, 32, 103, out);
    if (m.uid && m.uid.indexOf('YEV') !== 0) {
      out.push(bulgu(dosya, 'UID', 'HATA', null, null, null,
        'Belge kimliği "YEV" ile başlamalı (bulunan: "' + m.uid + '").', KAYNAK_Y + ':95'));
    }
    if (m.uid && m.uid.length !== 15) {
      out.push(bulgu(dosya, 'UID', 'HATA', null, null, null,
        'Belge kimliği 15 karakter olmalı (bulunan: ' + m.uid.length + ').', KAYNAK_Y + ':96'));
    }
    if (m.uid && donem && m.uid.indexOf(donem) < 0) {
      out.push(bulgu(dosya, 'DONEM', 'HATA', null, null, null,
        'Belge kimliğindeki dönem ile dönem başlangıcı (' + donem + ') uyuşmuyor.', KAYNAK_Y + ':108'));
    }
    if (m.bas && m.son && m.bas.slice(0, 7) !== m.son.slice(0, 7)) {
      out.push(bulgu(dosya, 'DONEM', 'HATA', null, null, null,
        'Dönem başlangıç ve bitiş ayları aynı olmalı.', KAYNAK_Y + ':106-107'));
    }
    var oncekiTarih = null;
    for (var i = 0; i < m.fisler.length; i++) {
      var fis = m.fisler[i];
      var f = fis.no || ('#' + fis.sira);
      if (fis.satirlar.length < 2) {
        out.push(bulgu(dosya, 'FIS-SATIR', 'HATA', f, null, null,
          'Fişte en az 2 satır olmalı (bulunan: ' + fis.satirlar.length + ').', KAYNAK_Y + ':169'));
      }
      // Denge
      var sumB = 0, sumA = 0, bozuk = false;
      for (var s = 0; s < fis.satirlar.length; s++) {
        var sat = fis.satirlar[s];
        if (!sat.tutar.ok) bozuk = true;
        var y = yonTipi(sat.yon);
        if (y === 'B' && sat.tutar.ok) sumB += sat.tutar.v;
        if (y === 'A' && sat.tutar.ok) sumA += sat.tutar.v;
        satirKontrol(m, fis, sat, KAYNAK_Y, dosya, out);
      }
      if (!fis.td.ok || !fis.tc.ok) {
        out.push(bulgu(dosya, 'FIS-TOPLAM', 'HATA', f, null, null,
          'Fiş toplam borç/alacak alanı biçimi hatalı ("' + (fis.tdTxt || '') + '" / "' + (fis.tcTxt || '') + '").',
          KAYNAK_Y + ':173-174'));
      } else {
        if (fis.td.v !== fis.tc.v) {
          out.push(bulgu(dosya, 'FIS-DENGE', 'HATA', f, null, null,
            'Fiş dengesiz: toplam borç ' + bicim(fis.td.v) + ' ≠ toplam alacak ' + bicim(fis.tc.v) + ' TL.',
            KAYNAK_Y + ':170'));
        }
        if (!bozuk && fis.td.v !== sumB) {
          out.push(bulgu(dosya, 'FIS-TOPLAM', 'HATA', f, null, null,
            'Fiş toplam borç (' + bicim(fis.td.v) + ') satırların borç toplamına (' + bicim(sumB) + ') eşit değil.',
            KAYNAK_Y + ':171'));
        }
        if (!bozuk && fis.tc.v !== sumA) {
          out.push(bulgu(dosya, 'FIS-TOPLAM', 'HATA', f, null, null,
            'Fiş toplam alacak (' + bicim(fis.tc.v) + ') satırların alacak toplamına (' + bicim(sumA) + ') eşit değil.',
            KAYNAK_Y + ':172'));
        }
      }
      // Tarih sırası ve dönem
      if (fis.tarih && m.bas && m.son && (fis.tarih < m.bas || fis.tarih > m.son)) {
        out.push(bulgu(dosya, 'TARIH-DONEM', 'HATA', f, null, null,
          'Fiş tarihi (' + fis.tarih + ') dönem aralığı (' + m.bas + ' – ' + m.son + ') dışında.', KAYNAK_Y + ':165'));
      }
      if (fis.tarih && oncekiTarih && fis.tarih < oncekiTarih) {
        out.push(bulgu(dosya, 'TARIH-SIRA', 'HATA', f, null, null,
          'Yevmiye tarihe göre sıralı değil: ' + fis.tarih + ' önceki fişten (' + oncekiTarih + ') önce.', KAYNAK_Y + ':161'));
      }
      if (fis.tarih) oncekiTarih = fis.tarih;
      m.borcToplam += bozuk ? 0 : sumB;
      m.alacakToplam += bozuk ? 0 : sumA;
    }
    return out;
  }

  function kebirKontrol(m) {
    var out = [];
    var dosya = m.dosya;
    var donem = donemKodu(m.bas);
    dosyaAdiKontrol(m, donem, KAYNAK_K, 33, 111, out);
    if (m.uid && m.uid.indexOf('KEB') !== 0) {
      out.push(bulgu(dosya, 'UID', 'HATA', null, null, null,
        'Belge kimliği "KEB" ile başlamalı (bulunan: "' + m.uid + '").', KAYNAK_K + ':103'));
    }
    if (m.uid && m.uid.length !== 15) {
      out.push(bulgu(dosya, 'UID', 'HATA', null, null, null,
        'Belge kimliği 15 karakter olmalı (bulunan: ' + m.uid.length + ').', KAYNAK_K + ':104'));
    }
    if (m.uid && donem && m.uid.indexOf(donem) < 0) {
      out.push(bulgu(dosya, 'DONEM', 'HATA', null, null, null,
        'Belge kimliğindeki dönem ile dönem başlangıcı (' + donem + ') uyuşmuyor.', KAYNAK_K + ':116'));
    }
    var oncekiAna = null;
    for (var i = 0; i < m.fisler.length; i++) {
      var h = m.fisler[i];
      var f = '#' + h.sira;
      if (h.satirlar.length < 1) {
        out.push(bulgu(dosya, 'BASLIK-SATIR', 'HATA', f, null, null,
          'Başlık en az 1 satır içermeli.', KAYNAK_K + ':170'));
      }
      if (!h.td.ok || !h.tc.ok) {
        out.push(bulgu(dosya, 'BASLIK-TOPLAM', 'HATA', f, null, null,
          'Başlık toplam borç/alacak alanı biçimi hatalı ("' + (h.tdTxt || '') + '" / "' + (h.tcTxt || '') + '").',
          KAYNAK_K + ':180-181'));
      }
      var sumB = 0, sumA = 0, bozuk = false, ilkAna = null, ilkAlt = undefined, anaTek = true, altTek = true;
      for (var s = 0; s < h.satirlar.length; s++) {
        var sat = h.satirlar[s];
        if (!sat.tutar.ok) bozuk = true;
        var y = yonTipi(sat.yon);
        if (y === 'B' && sat.tutar.ok) sumB += sat.tutar.v;
        if (y === 'A' && sat.tutar.ok) sumA += sat.tutar.v;
        satirKontrol(m, h, sat, KAYNAK_K, dosya, out);
        if (ilkAna === null) ilkAna = sat.ana;
        else if (sat.ana !== ilkAna) anaTek = false;
        // sch:179 distinct-values(accountSubID) ≤ 1; alt hesabı olmayan satır sayılmaz
        if (sat.alt) {
          if (ilkAlt === undefined) ilkAlt = sat.alt;
          else if (sat.alt !== ilkAlt) altTek = false;
        }
      }
      if (h.td.ok && h.tc.ok) {
        if (h.td.v !== 0 && h.tc.v !== 0) {
          out.push(bulgu(dosya, 'BASLIK-TEK-YON', 'HATA', f, null, ilkAna,
            'Başlıkta hem borç (' + bicim(h.td.v) + ') hem alacak (' + bicim(h.tc.v) + ') var; ikisinden biri 0 olmalı.',
            KAYNAK_K + ':173'));
        }
        if (!bozuk && (h.td.v - h.tc.v) !== (sumB - sumA)) {
          out.push(bulgu(dosya, 'BASLIK-FARK', 'HATA', f, null, ilkAna,
            'Başlık farkı (' + bicim(h.td.v - h.tc.v) + ') satır borç-alacak farkına (' + bicim(sumB - sumA) + ') eşit değil.',
            KAYNAK_K + ':176'));
        }
      }
      if (!anaTek) {
        out.push(bulgu(dosya, 'BASLIK-HESAP', 'HATA', f, null, ilkAna,
          'Aynı başlık içindeki satırların ana hesabı aynı olmalı.', KAYNAK_K + ':177'));
      }
      if (!altTek) {
        out.push(bulgu(dosya, 'BASLIK-ALT', 'HATA', f, null, ilkAna,
          'Aynı başlık içindeki satırların alt hesabı aynı olmalı.', KAYNAK_K + ':179'));
      }
      if (ilkAna && oncekiAna && ilkAna < oncekiAna) {
        out.push(bulgu(dosya, 'HESAP-SIRA', 'HATA', f, null, ilkAna,
          'Büyük defter ana hesap koduna göre sıralı olmalı: ' + ilkAna + ' önceki ' + oncekiAna + ' hesabından önce geliyor.',
          KAYNAK_K + ':87'));
      }
      if (ilkAna) oncekiAna = ilkAna;
      m.borcToplam += bozuk ? 0 : sumB;
      m.alacakToplam += bozuk ? 0 : sumA;
    }
    return out;
  }

  // Yevmiye ↔ büyük defter: hesap bazında borç ve alacak toplamı.
  function hesapOzeti(m) {
    var r = {};
    for (var i = 0; i < m.fisler.length; i++) {
      var fis = m.fisler[i];
      for (var s = 0; s < fis.satirlar.length; s++) {
        var sat = fis.satirlar[s];
        if (!sat.ana || !sat.tutar.ok) continue;
        var o = r[sat.ana] || (r[sat.ana] = { ana: sat.ana, ad: sat.anaAd, borc: 0, alacak: 0, satir: 0 });
        if (!o.ad && sat.anaAd) o.ad = sat.anaAd;
        var y = yonTipi(sat.yon);
        if (y === 'B') o.borc += sat.tutar.v;
        if (y === 'A') o.alacak += sat.tutar.v;
        o.satir++;
      }
    }
    return r;
  }

  function mutabakat(yev, keb) {
    var a = hesapOzeti(yev), b = hesapOzeti(keb);
    var anahtarlar = {};
    Object.keys(a).forEach(function (k) { anahtarlar[k] = true; });
    Object.keys(b).forEach(function (k) { anahtarlar[k] = true; });
    var satirlar = [];
    Object.keys(anahtarlar).sort().forEach(function (k) {
      var y = a[k], g = b[k];
      var durum;
      if (y && !g) durum = 'YALNIZ YEVMİYE';
      else if (!y && g) durum = 'YALNIZ BÜYÜK DEFTER';
      else {
        durum = (y.borc === g.borc && y.alacak === g.alacak) ? 'UYUMLU' : 'FARKLI';
      }
      satirlar.push({
        ana: k,
        ad: (y && y.ad) || (g && g.ad) || '',
        yBorc: y ? y.borc : 0, yAlacak: y ? y.alacak : 0,
        kBorc: g ? g.borc : 0, kAlacak: g ? g.alacak : 0,
        farkBorc: (y ? y.borc : 0) - (g ? g.borc : 0),
        farkAlacak: (y ? y.alacak : 0) - (g ? g.alacak : 0),
        durum: durum
      });
    });
    return satirlar;
  }

  // Dosya bağlamı: VKN, dönem, dosya adı (yevmiye/kebir eşleşmesi)
  function baglamKontrol(modeller) {
    var out = [];
    if (modeller.length < 2) return out;
    var ilk = modeller[0];
    modeller.forEach(function (m) {
      if (m.vkn && ilk.vkn && m.vkn !== ilk.vkn) {
        out.push(bulgu(m.dosya, 'VKN-FARK', 'HATA', null, null, null,
          'Dosyanın vergi no (' + m.vkn + ') diğer dosyadaki (' + ilk.vkn + ') ile aynı değil.', 'Dosyalar arası tutarlılık (uygulama kontrolü)'));
      }
      if (m.bas && ilk.bas && m.bas !== ilk.bas) {
        out.push(bulgu(m.dosya, 'DONEM-FARK', 'UYARI', null, null, null,
          'Dosyanın dönemi (' + m.bas + ') diğer dosyadaki (' + ilk.bas + ') ile farklı.', 'Dosyalar arası tutarlılık (uygulama kontrolü)'));
      }
    });
    return out;
  }

  // Dışa dönük: metin → analiz (dosya adı, metin) ; birden çok dosya için tek rapor
  function raporuHazirla(dosyalar) {
    // dosyalar: [{ad, metin}]
    var modeller = [];
    var bulgular = [];
    dosyalar.forEach(function (df) {
      var x = xmlOku(df.metin);
      if (x.hata) {
        var bz = { dosya: df.ad, tip: null, tipAd: null, fisler: [], satirSayisi: 0,
          borcToplam: 0, alacakToplam: 0, bulgular: [], vkn: null, bas: null, son: null, uid: null };
        bz.bulgular.push(bulgu(df.ad, 'XML', 'HATA', null, null, null, x.hata, 'XML sözdizimi'));
        modeller.push(bz);
        return;
      }
      var m = dosyaAnaliz(x.kok, df.ad);
      if (m.tip === 'journal') m.bulgular = m.bulgular.concat(yevmiyeKontrol(m));
      else if (m.tip === 'ledger') m.bulgular = m.bulgular.concat(kebirKontrol(m));
      modeller.push(m);
    });
    modeller.forEach(function (m) { bulgular = bulgular.concat(m.bulgular); });

    var yevler = modeller.filter(function (m) { return m.tip === 'journal'; });
    var kebirler = modeller.filter(function (m) { return m.tip === 'ledger'; });
    var mut = [];
    var bagl = baglamKontrol(modeller.filter(function (m) { return m.tip; }));
    bulgular = bulgular.concat(bagl);
    if (yevler.length && kebirler.length) {
      // birleşik model: aynı tür birden çok dosyada hesap özetleri birleşir
      var yBirlesik = birlestir(yevler), kBirlesik = birlestir(kebirler);
      mut = mutabakat(yBirlesik, kBirlesik);
      mut.forEach(function (s) {
        if (s.durum !== 'UYUMLU') {
          bulgular.push(bulgu('Y↔K', 'MUTABAKAT', 'HATA', null, null, s.ana,
            s.ana + ' ' + (s.ad || '') + ': yevmiye borç ' + bicim(s.yBorc) + ' / alacak ' + bicim(s.yAlacak) +
            ', büyük defter borç ' + bicim(s.kBorc) + ' / alacak ' + bicim(s.kAlacak) + ' (' + s.durum + ').',
            KAYNAK_MUT));
        }
      });
    } else if (yevler.length || kebirler.length) {
      bulgular.push(bulgu('Y↔K', 'MUTABAKAT-EKSIK', 'UYARI', null, null, null,
        'Yevmiye ve büyük defteri birlikte yüklerseniz hesap bazında mutabakat yapılır. Şu an yalnız ' +
        (yevler.length ? 'yevmiye' : 'büyük defter') + ' var.', KAYNAK_MUT));
    }

    return {
      dosyalar: modeller,
      bulgular: bulgular,
      mutabakat: mut,
      ozet: {
        dosyaSayisi: modeller.length,
        fisSayisi: modeller.reduce(function (t, m) { return t + m.fisler.length; }, 0),
        satirSayisi: modeller.reduce(function (t, m) { return t + m.satirSayisi; }, 0),
        hataSayisi: bulgular.filter(function (b) { return b.seviye === 'HATA'; }).length,
        uyariSayisi: bulgular.filter(function (b) { return b.seviye === 'UYARI'; }).length,
        yevmiyeBorc: yevler.reduce(function (t, m) { return t + m.borcToplam; }, 0),
        yevmiyeAlacak: yevler.reduce(function (t, m) { return t + m.alacakToplam; }, 0)
      }
    };
  }

  // Aynı tür birden çok dosyanın hesap özetlerini tek modelde birleştirir.
  function birlestir(liste) {
    var fisler = [];
    liste.forEach(function (m) { fisler = fisler.concat(m.fisler); });
    return { fisler: fisler };
  }

  var api = {
    xmlOku: xmlOku,
    dosyaAnaliz: dosyaAnaliz,
    yevmiyeKontrol: yevmiyeKontrol,
    kebirKontrol: kebirKontrol,
    hesapOzeti: hesapOzeti,
    mutabakat: mutabakat,
    raporuHazirla: raporuHazirla,
    kurus: kurus,
    bicim: bicim
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else kok.EDenge = api;
})(typeof window !== 'undefined' ? window : this);
