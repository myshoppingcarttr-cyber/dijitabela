/*
 * ÖRNEK veri üretici: kurgusal bir şirketin bir aylık yevmiye (Y) ve büyük defter (K) dosyası.
 * Gerçek bir mükellefe ait değildir. Yapısı GİB e-Defter XBRL-GL biçimini izler; resmi onay ya da
 * berat üretmez. Hata enjeksiyonu deneme amaçlıdır.
 */
(function (kok) {
  'use strict';

  var VKN = '1111111111';
  var DONEM = '2026-11';

  function rng(tohum) {
    var s = tohum >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function tl(k) {
    // kuruş tam sayısı -> "1234.50"
    var neg = k < 0;
    k = Math.abs(k);
    var a = Math.floor(k / 100), b = k % 100;
    return (neg ? '-' : '') + a + '.' + (b < 10 ? '0' : '') + b;
  }

  var AD = {
    '100.01': ['100', 'KASA', 'TL Kasası'],
    '102.01': ['102', 'BANKALAR', 'Ziraat Bankası Vadesiz'],
    '102.02': ['102', 'BANKALAR', 'Garanti Bankası Vadesiz'],
    '120.01': ['120', 'ALICILAR', 'Örnek Müşteri A Ltd.'],
    '120.02': ['120', 'ALICILAR', 'Örnek Müşteri B A.Ş.'],
    '120.03': ['120', 'ALICILAR', 'Örnek Müşteri C'],
    '191.01': ['191', 'İNDİRİLECEK KDV', 'Hesaplanan KDV indirim'],
    '320.01': ['320', 'SATICILAR', 'Örnek Tedarikçi X Ltd.'],
    '320.02': ['320', 'SATICILAR', 'Örnek Tedarikçi Y'],
    '391.01': ['391', 'HESAPLANAN KDV', 'Yüzde 20 KDV'],
    '600.01': ['600', 'YURTİÇİ SATIŞLAR', 'Ürün satışı'],
    '770.01': ['770', 'GENEL YÖNETİM GİDERLERİ', 'Kira ve ofis'],
    '770.02': ['770', 'GENEL YÖNETİM GİDERLERİ', 'Ulaşım ve konaklama']
  };

  // Fiş şablonları. Her fiş: satırlar [alt hesap, borç|alacak, tutar kuruş]
  function fisUret(r, i, gun) {
    var tip = Math.floor(r() * 5);
    var net = 50000 + Math.floor(r() * 2500000); // 500,00 – 25.500,00 TL
    var kdv = Math.round(net * 20 / 100);
    var t = net + kdv;
    var satirlar, belge;
    var no = 'F' + DONEM.replace('-', '') + String(i).padStart(4, '0');
    if (tip === 0) { // satış faturası
      satirlar = [['120.0' + (1 + (i % 3)), 'D', t], ['600.01', 'C', net], ['391.01', 'C', kdv]];
      belge = 'invoice';
    } else if (tip === 1) { // alış faturası
      satirlar = [['770.01', 'D', net], ['191.01', 'D', kdv], ['320.0' + (1 + (i % 2)), 'C', t]];
      belge = 'invoice';
    } else if (tip === 2) { // tahsilat
      satirlar = [['102.01', 'D', t], ['120.0' + (1 + (i % 3)), 'C', t]];
      belge = 'other';
    } else if (tip === 3) { // ödeme
      satirlar = [['320.0' + (1 + (i % 2)), 'D', t], ['102.02', 'C', t]];
      belge = 'other';
    } else { // gider pusulası
      satirlar = [['770.02', 'D', net], ['100.01', 'C', net]];
      belge = 'other';
    }
    return {
      no: no, gun: gun, belge: belge, belgeNo: 'EF' + String(i).padStart(6, '0'),
      satirlar: satirlar.map(function (s) { return { alt: s[0], yon: s[1], tutar: s[2] }; })
    };
  }

  function yevmiyeXml(fisler, vkn, opt) {
    var out = [];
    var uid = 'YEV' + DONEM.replace('-', '') + '000001';
    out.push('<?xml version="1.0" encoding="UTF-8"?>');
    out.push('<!-- ÖRNEK: kurgusal veri. Gerçek bir mükellefe ait değildir. -->');
    out.push('<edefter:defter xmlns:edefter="http://www.edefter.gov.tr" xmlns:xbrli="http://www.xbrl.org/2003/instance" xmlns:gl-cor="http://www.xbrl.org/int/gl/cor/2006-10-25" xmlns:gl-bus="http://www.xbrl.org/int/gl/bus/2006-10-25">');
    out.push('<xbrli:xbrl>');
    out.push('<xbrli:context id="journal_context"><xbrli:entity><xbrli:identifier scheme="http://www.gib.gov.tr">' + vkn + '</xbrli:identifier></xbrli:entity><xbrli:period><xbrli:instant>' + DONEM + '-30</xbrli:instant></xbrli:period></xbrli:context>');
    out.push('<gl-cor:accountingEntries>');
    out.push('<gl-cor:documentInfo><gl-cor:entriesType>journal</gl-cor:entriesType><gl-cor:uniqueID>' + uid + '</gl-cor:uniqueID><gl-cor:creationDate>2026-12-05</gl-cor:creationDate><gl-cor:periodCoveredStart>' + DONEM + '-01</gl-cor:periodCoveredStart><gl-cor:periodCoveredEnd>' + DONEM + '-30</gl-cor:periodCoveredEnd><gl-bus:sourceApplication>ÖRNEK uygulama##1.0</gl-bus:sourceApplication></gl-cor:documentInfo>');
    fisler.forEach(function (f, idx) {
      var tarih = DONEM + '-' + String(f.gun).padStart(2, '0');
      var sd = 0, sc = 0;
      f.satirlar.forEach(function (s) { if (s.yon === 'D') sd += s.tutar; else sc += s.tutar; });
      var td = sd, tc = sc;
      if (opt && opt.dengesizFis === idx) td = sd + 100; // deneme: yalnız bu fişte borç toplamı kayar
      out.push('<gl-cor:entryHeader>');
      out.push('<gl-cor:enteredBy>ÖRNEK Muhasebeci</gl-cor:enteredBy><gl-cor:enteredDate>' + tarih + '</gl-cor:enteredDate><gl-cor:entryNumber>' + f.no + '</gl-cor:entryNumber>');
      out.push('<gl-bus:totalDebit>' + tl(td) + '</gl-bus:totalDebit><gl-bus:totalCredit>' + tl(tc) + '</gl-bus:totalCredit>');
      f.satirlar.forEach(function (s, k) {
        var pm = AD[s.alt];
        out.push('<gl-cor:entryDetail><gl-cor:lineNumber>' + (k + 1) + '</gl-cor:lineNumber><gl-cor:account>');
        out.push('<gl-cor:accountMainID>' + pm[0] + '</gl-cor:accountMainID><gl-cor:accountMainDescription>' + esc(pm[1]) + '</gl-cor:accountMainDescription>');
        out.push('<gl-cor:accountSub><gl-cor:accountSubID>' + s.alt + '</gl-cor:accountSubID><gl-cor:accountSubDescription>' + esc(pm[2]) + '</gl-cor:accountSubDescription></gl-cor:accountSub>');
        out.push('</gl-cor:account><gl-cor:amount>' + tl(s.tutar) + '</gl-cor:amount><gl-cor:debitCreditCode>' + s.yon + '</gl-cor:debitCreditCode>');
        out.push('<gl-cor:postingDate>' + tarih + '</gl-cor:postingDate><gl-cor:documentType>' + f.belge + '</gl-cor:documentType>');
        if (f.belge === 'other') {
          out.push('<gl-cor:documentTypeDescription>' + esc(f.aciklama || 'Banka/kasa hareketi') + '</gl-cor:documentTypeDescription>');
        }
        out.push('<gl-cor:documentNumber>' + f.belgeNo + '</gl-cor:documentNumber><gl-cor:documentDate>' + tarih + '</gl-cor:documentDate>');
        out.push('</gl-cor:entryDetail>');
      });
      out.push('</gl-cor:entryHeader>');
    });
    out.push('</gl-cor:accountingEntries></xbrli:xbrl></edefter:defter>');
    return out.join('\n');
  }

  // Yevmiyeden büyük defter: (ana, alt, yön) başına bir başlık.
  function kebirXml(fisler, vkn, opt) {
    var satirlar = [];
    fisler.forEach(function (f) {
      f.satirlar.forEach(function (s) {
        satirlar.push({ alt: s.alt, yon: s.yon, tutar: s.tutar, tarih: DONEM + '-' + String(f.gun).padStart(2, '0'), belge: f.belgeNo });
      });
    });
    if (opt && opt.eksikSatir) {
      // deneme: 770.01 hesabından bir satır büyük defterde yok (yalnız büyük defter eksik kalır)
      var idx = satirlar.findIndex(function (s) { return s.alt === '770.01'; });
      if (idx >= 0) satirlar.splice(idx, 1);
    }
    var grup = {};
    satirlar.forEach(function (s) {
      var anah = s.alt + '|' + s.yon;
      (grup[anah] = grup[anah] || []).push(s);
    });
    var anahtarlar = Object.keys(grup).sort(function (a, b) {
      var A = a.split('|'), B = b.split('|');
      var ka = A[0].split('.')[0], kb = B[0].split('.')[0];
      if (ka !== kb) return ka < kb ? -1 : 1;
      if (A[0] !== B[0]) return A[0] < B[0] ? -1 : 1;
      return A[1] < B[1] ? -1 : 1;
    });
    var uid = 'KEB' + DONEM.replace('-', '') + '000001';
    var out = [];
    out.push('<?xml version="1.0" encoding="UTF-8"?>');
    out.push('<!-- ÖRNEK: kurgusal veri. Gerçek bir mükellefe ait değildir. -->');
    out.push('<edefter:defter xmlns:edefter="http://www.edefter.gov.tr" xmlns:xbrli="http://www.xbrl.org/2003/instance" xmlns:gl-cor="http://www.xbrl.org/int/gl/cor/2006-10-25" xmlns:gl-bus="http://www.xbrl.org/int/gl/bus/2006-10-25">');
    out.push('<xbrli:xbrl>');
    out.push('<xbrli:context id="ledger_context"><xbrli:entity><xbrli:identifier scheme="http://www.gib.gov.tr">' + vkn + '</xbrli:identifier></xbrli:entity><xbrli:period><xbrli:instant>' + DONEM + '-30</xbrli:instant></xbrli:period></xbrli:context>');
    out.push('<gl-cor:accountingEntries>');
    out.push('<gl-cor:documentInfo><gl-cor:entriesType>ledger</gl-cor:entriesType><gl-cor:uniqueID>' + uid + '</gl-cor:uniqueID><gl-cor:creationDate>2026-12-05</gl-cor:creationDate><gl-cor:periodCoveredStart>' + DONEM + '-01</gl-cor:periodCoveredStart><gl-cor:periodCoveredEnd>' + DONEM + '-30</gl-cor:periodCoveredEnd><gl-bus:sourceApplication>ÖRNEK uygulama##1.0</gl-bus:sourceApplication></gl-cor:documentInfo>');
    var satirNo = 0;
    anahtarlar.forEach(function (k) {
      var liste = grup[k];
      var yon = k.split('|')[1];
      var toplam = liste.reduce(function (t, s) { return t + s.tutar; }, 0);
      var td = yon === 'D' ? toplam : 0, tc = yon === 'C' ? toplam : 0;
      out.push('<gl-cor:entryHeader><gl-bus:totalDebit>' + tl(td) + '</gl-bus:totalDebit><gl-bus:totalCredit>' + tl(tc) + '</gl-bus:totalCredit>');
      liste.forEach(function (s) {
        satirNo++;
        var pm = AD[s.alt];
        out.push('<gl-cor:entryDetail><gl-cor:lineNumber>' + satirNo + '</gl-cor:lineNumber><gl-cor:account>');
        out.push('<gl-cor:accountMainID>' + pm[0] + '</gl-cor:accountMainID><gl-cor:accountMainDescription>' + esc(pm[1]) + '</gl-cor:accountMainDescription>');
        out.push('<gl-cor:accountSub><gl-cor:accountSubID>' + s.alt + '</gl-cor:accountSubID><gl-cor:accountSubDescription>' + esc(pm[2]) + '</gl-cor:accountSubDescription></gl-cor:accountSub>');
        out.push('</gl-cor:account><gl-cor:amount>' + tl(s.tutar) + '</gl-cor:amount><gl-cor:debitCreditCode>' + s.yon + '</gl-cor:debitCreditCode>');
        out.push('<gl-cor:postingDate>' + s.tarih + '</gl-cor:postingDate><gl-cor:documentReference>' + s.belge + '</gl-cor:documentReference></gl-cor:entryDetail>');
      });
      out.push('</gl-cor:entryHeader>');
    });
    out.push('</gl-cor:accountingEntries></xbrli:xbrl></edefter:defter>');
    return out.join('\n');
  }

  // Tekrarlanabilir örnek üretimi. opt: {adet, tohum, dengesizFis, eksikSatir}
  function ornekUret(opt) {
    opt = opt || {};
    var r = rng(opt.tohum || 20261120);
    var adet = opt.adet || 14;
    var fisler = [];
    for (var i = 0; i < adet; i++) {
      fisler.push(fisUret(r, i + 1, 1 + Math.floor(i * 28 / adet)));
    }
    return {
      yevmiye: yevmiyeXml(fisler, VKN, opt),
      kebir: kebirXml(fisler, VKN, opt),
      yevmiyeAd: VKN + '-' + DONEM.replace('-', '') + '-Y-000000.xml',
      kebirAd: VKN + '-' + DONEM.replace('-', '') + '-K-000000.xml'
    };
  }

  var api = { ornekUret: ornekUret, VKN: VKN, DONEM: DONEM };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else kok.EDengeOrnek = api;
})(typeof window !== 'undefined' ? window : this);
