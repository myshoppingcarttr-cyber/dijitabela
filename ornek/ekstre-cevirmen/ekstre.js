/* Ekstre Çevirmen - tarayıcı motoru.
   Python prototipinin (DIJITABELA/PROJELER/ekstre-cevirmen/ekstre_cevirmen) birebir JS portu:
   trfmt.py, banks/base.py + ziraat.py + isbank.py, eslestirme.py, fis.py.
   Tüm işlem tarayıcıda yapılır; hiçbir veri ağa gönderilmez.
   Tutarlar kuruş (tam sayı) olarak tutulur: kayan nokta hatası olmaz (Python'daki Decimal karşılığı). */
(function (global) {
  "use strict";

  /* ---------- trfmt ---------- */
  var MONEY_SRC = "[+-]?\\d{1,3}(?:\\.\\d{3})*,\\d{2}[+-]?|[+-]?\\d+,\\d{2}[+-]?";
  function moneyRe() { return new RegExp(MONEY_SRC, "g"); }
  var MONEY_FULL = new RegExp("^(?:" + MONEY_SRC + ")$");

  // '1.250,00' -> 125000 ; '-1.250,00' ve '1.250,00-' -> -125000 (kuruş)
  function parseTutar(s) {
    s = String(s).trim().replace(/\s/g, "");
    var neg = s.charAt(0) === "-" || s.charAt(s.length - 1) === "-";
    s = s.replace(/^[+-]+|[+-]+$/g, "").replace(/\./g, "");
    var p = s.split(",");
    if (p.length !== 2 || !/^\d+$/.test(p[0]) || !/^\d{2}$/.test(p[1])) throw new Error("tutar okunamadı: " + s);
    var k = parseInt(p[0], 10) * 100 + parseInt(p[1], 10);
    return neg ? -k : k;
  }

  function parseTarih(s) {
    var m = /^(\d{2})[./](\d{2})[./](\d{4})/.exec(String(s).trim());
    if (!m) throw new Error("tarih okunamadı: " + s);
    var g = +m[1], a = +m[2], y = +m[3];
    var d = new Date(Date.UTC(y, a - 1, g));
    if (d.getUTCFullYear() !== y || d.getUTCMonth() !== a - 1 || d.getUTCDate() !== g) throw new Error("geçersiz tarih: " + s);
    return { g: g, a: a, y: y };
  }

  function trUpper(s) { return s.replace(/i/g, "İ").replace(/ı/g, "I").toUpperCase(); }

  function fmtTutar(k) { // kuruş -> '1.250,00'
    var neg = k < 0; k = Math.abs(k);
    var tam = Math.floor(k / 100), kr = k % 100;
    var t = String(tam).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return (neg ? "-" : "") + t + "," + (kr < 10 ? "0" : "") + kr;
  }
  function fmtTarih(t) { return (t.g < 10 ? "0" : "") + t.g + "." + (t.a < 10 ? "0" : "") + t.a + "." + t.y; }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }

  /* ---------- banka biçimleri (banks/) ---------- */
  var ATLA_RE = new RegExp("^(Tarih|Sayfa|Hesap|Müşteri|Musteri|IBAN|Dönem|Donem|T\\.C\\.|TÜRKİYE|Açılış|Kapanış)(?![\\p{L}\\p{N}_])", "iu");
  var ZIRAAT = {
    ad: "Ziraat Bankası",
    anahtarlar: ["ZİRAAT BANKASI", "ZIRAAT BANKASI"],
    tarihRe: /^(\d{2}\/\d{2}\/\d{4})\s+/
  };
  var ISBANK = {
    ad: "İş Bankası",
    anahtarlar: ["TÜRKİYE İŞ BANKASI", "TURKIYE IS BANKASI"],
    tarihRe: /^(\d{2}\.\d{2}\.\d{4})(?:\s+\d{2}:\d{2}(?::\d{2})?)?\s+/
  };
  var FORMATLAR = [ZIRAAT, ISBANK];

  function tani(metin) { // ilk 3000 karakterden bankayı algıla; yoksa null
    var ust = trUpper(metin.slice(0, 3000));
    for (var i = 0; i < FORMATLAR.length; i++) {
      var f = FORMATLAR[i];
      for (var j = 0; j < f.anahtarlar.length; j++) if (ust.indexOf(trUpper(f.anahtarlar[j])) >= 0) return f;
    }
    return null;
  }

  /* ---------- ayrıştırma (banks/base.py) ---------- */
  function parseLines(satirlar, fmt) {
    var ek = { banka: fmt.ad, islemler: [], uyarilar: [] };
    for (var i = 0; i < satirlar.length; i++) {
      var no = i + 1, s = satirlar[i].trim();
      if (!s) continue;
      var m = fmt.tarihRe.exec(s);
      if (!m) {
        if (ek.islemler.length && !ATLA_RE.test(s) && !MONEY_FULL.test(s)) {
          ek.islemler[ek.islemler.length - 1].aciklama += " " + s; // çok satırlı açıklama
        }
        continue;
      }
      var kalan = s.slice(m[0].length).trim();
      var re = moneyRe(), paralar = [], pm;
      while ((pm = re.exec(kalan)) !== null) paralar.push({ index: pm.index, text: pm[0] });
      if (paralar.length < 2) { ek.uyarilar.push("satır " + no + ": tutar/bakiye bulunamadı: " + s.slice(0, 60)); continue; }
      var tm = paralar[paralar.length - 2], bm = paralar[paralar.length - 1];
      try {
        ek.islemler.push({
          tarih: parseTarih(m[1]),
          aciklama: kalan.slice(0, tm.index).trim(),
          tutar: parseTutar(tm.text),
          bakiye: parseTutar(bm.text),
          kaynakSatir: no
        });
      } catch (e) { ek.uyarilar.push("satır " + no + ": " + e.message); }
    }
    return ek;
  }

  // Her satırda önceki bakiye + tutar = bakiye olmalı; sapmayı bildirir (sessizce geçmez).
  function bakiyeKontrol(ek) {
    var sorun = [], onceki = null;
    ek.islemler.forEach(function (t) {
      if (onceki === null && t.bakiye !== null) onceki = t.bakiye - t.tutar; // ilk satırdan açılış bakiyesi türet
      if (t.bakiye !== null && onceki !== null && onceki + t.tutar !== t.bakiye) {
        sorun.push("satır " + t.kaynakSatir + " (" + fmtTarih(t.tarih) + "): beklenen " + fmtTutar(onceki + t.tutar) +
          ", ekstrede " + fmtTutar(t.bakiye) + " (fark " + fmtTutar(t.bakiye - onceki - t.tutar) + ")");
      }
      if (t.bakiye !== null) onceki = t.bakiye;
    });
    return sorun;
  }

  /* ---------- eşleme (eslestirme.py) ---------- */
  var L = "(?<![\\p{L}\\p{N}_])", R = "(?![\\p{L}\\p{N}_])"; // Python'daki unicode \b karşılığı
  function rx(s) { return new RegExp(s, "u"); }
  var VARSAYILAN = [
    [rx(L + "POS" + R + "|UYE ISYERI|ÜYE İŞYERİ"), "giris", "108", "Diğer Hazır Değerler (POS)"],
    [rx(L + "SGK" + R + "|SOSYAL GÜVENLİK|SOSYAL GUVENLIK"), "cikis", "361", "Ödenecek Sosyal Güvenlik Kesintileri"],
    [rx("VERGİ|VERGI|MUHTASAR|" + L + "KDV" + R + "|" + L + "GİB" + R + "|" + L + "GIB" + R), "cikis", "360", "Ödenecek Vergi ve Fonlar"],
    [rx("KİRA|KIRA"), "cikis", "770", "Genel Yönetim Giderleri (Kira)"],
    [rx("ELEKTRİK|ELEKTRIK|DOĞALGAZ|DOGALGAZ|TÜRK TELEKOM|TURK TELEKOM|VODAFONE|TURKCELL"), "cikis", "770", "Genel Yönetim Giderleri (Fatura)"],
    [rx("BSMV|KOMİSYON|KOMISYON|EFT ÜCRET|EFT UCRET|HAVALE ÜCRET|MASRAF|HESAP İŞLETİM"), "cikis", "780", "Finansman Giderleri (Banka masrafı)"],
    [rx("KREDİ TAKSİT|KREDI TAKSIT"), "cikis", "300", "Banka Kredileri"],
    [rx("MAAŞ|MAAS"), "cikis", "335", "Personele Borçlar"],
    [rx("FAİZ GELİR|FAIZ GELIR|MEVDUAT FAİZ"), "giris", "642", "Faiz Gelirleri"]
  ];
  var KONTROL_HESAPLAR = { "360": 1, "361": 1, "770": 1 };

  function esle(aciklama, tutar) {
    var yon = tutar > 0 ? "giris" : "cikis", ust = trUpper(aciklama);
    for (var i = 0; i < VARSAYILAN.length; i++) {
      var v = VARSAYILAN[i];
      if (v[1] === yon && v[0].test(ust)) return { hesap: v[2], ad: v[3], kaynak: "kural", kontrol: !!KONTROL_HESAPLAR[v[2]] };
    }
    if (yon === "giris") return { hesap: "120", ad: "Alıcılar (cari - kontrol)", kaynak: "varsayilan", kontrol: true };
    return { hesap: "320", ad: "Satıcılar (cari - kontrol)", kaynak: "varsayilan", kontrol: true };
  }

  /* ---------- fiş üretimi (fis.py) ---------- */
  function fisUret(ek, bankaHesap) {
    bankaHesap = bankaHesap || "102.01";
    var out = [];
    ek.islemler.forEach(function (t, i) {
      var no = i + 1, e = esle(t.aciklama, t.tutar), m = Math.abs(t.tutar);
      var acik = Array.from(t.aciklama).slice(0, 120).join("");
      if (t.tutar > 0) { // tahsilat: banka borç, karşı alacak
        out.push({ fisNo: no, tarih: t.tarih, hesap: bankaHesap, hesapAdi: "Bankalar", aciklama: acik, borc: m, alacak: 0, kontrol: false });
        out.push({ fisNo: no, tarih: t.tarih, hesap: e.hesap, hesapAdi: e.ad, aciklama: acik, borc: 0, alacak: m, kontrol: e.kontrol });
      } else {           // ödeme: karşı borç, banka alacak
        out.push({ fisNo: no, tarih: t.tarih, hesap: e.hesap, hesapAdi: e.ad, aciklama: acik, borc: m, alacak: 0, kontrol: e.kontrol });
        out.push({ fisNo: no, tarih: t.tarih, hesap: bankaHesap, hesapAdi: "Bankalar", aciklama: acik, borc: 0, alacak: m, kontrol: false });
      }
    });
    return out;
  }

  var LUCA_BASLIK = ["Fiş No", "Fiş Tarihi", "Fiş Türü", "Hesap Kodu", "Açıklama", "Borç", "Alacak"];
  var ZIRVE_BASLIK = ["Fiş Tipi", "Fiş No", "Tarih", "Hesap Kodu", "Hesap Adı", "Açıklama", "Borç", "Alacak", "Kontrol"];

  function lucaSatirlari(fisler) {
    return fisler.map(function (s) { return [s.fisNo, fmtTarih(s.tarih), "Mahsup", s.hesap, s.aciklama, s.borc / 100, s.alacak / 100]; });
  }
  function zirveSatirlari(fisler) {
    return fisler.map(function (s) { return ["Mahsup", s.fisNo, fmtTarih(s.tarih), s.hesap, s.hesapAdi, s.aciklama, s.borc / 100, s.alacak / 100, s.kontrol ? "EVET" : ""]; });
  }

  // XLSX (SheetJS) ile .xlsx baytları üretir; sayfa adı "Fisler"
  function excelBaytlari(XLSX, basliklar, satirlar, genislikler, paraSutunlari) {
    var ws = XLSX.utils.aoa_to_sheet([basliklar].concat(satirlar));
    ws["!cols"] = genislikler.map(function (w) { return { wch: w }; });
    paraSutunlari.forEach(function (c) {
      for (var r = 1; r <= satirlar.length; r++) {
        var h = ws[XLSX.utils.encode_cell({ r: r, c: c })];
        if (h) h.z = "#,##0.00";
      }
    });
    var wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Fisler");
    return XLSX.write(wb, { bookType: "xlsx", type: "array" });
  }
  function lucaExcel(XLSX, fisler) { return excelBaytlari(XLSX, LUCA_BASLIK, lucaSatirlari(fisler), [8, 12, 10, 12, 60, 14, 14], [5, 6]); }
  function zirveExcel(XLSX, fisler) { return excelBaytlari(XLSX, ZIRVE_BASLIK, zirveSatirlari(fisler), [10, 8, 12, 12, 36, 60, 14, 14, 9], [6, 7]); }

  /* ---------- PDF metni (pdf_metin.py yerine pdf.js) ---------- */
  function TaranmisPdfHatasi(msg) { this.message = msg; this.name = "TaranmisPdfHatasi"; }
  TaranmisPdfHatasi.prototype = Object.create(Error.prototype);

  // pdf.js metin parçalarını satırlara toplar: y koordinatı aynı olanlar tek satır, soldan sağa
  function sayfaSatirlari(items) {
    var parcalar = items.filter(function (it) { return it.str !== undefined && it.transform; })
      .map(function (it) { return { s: it.str, x: it.transform[4], y: it.transform[5], w: it.width || 0, h: Math.abs(it.transform[3]) || it.height || 10 }; });
    parcalar.sort(function (a, b) { return b.y - a.y || a.x - b.x; });
    var satirlar = [], cur = null;
    parcalar.forEach(function (p) {
      if (cur && Math.abs(cur.y - p.y) <= Math.max(2, p.h * 0.3)) cur.p.push(p);
      else { cur = { y: p.y, p: [p] }; satirlar.push(cur); }
    });
    return satirlar.map(function (r) {
      r.p.sort(function (a, b) { return a.x - b.x; });
      var t = "", son = null;
      r.p.forEach(function (p) {
        if (son && p.s.length && !/^\s/.test(p.s) && !/\s$/.test(t)) {
          var bosluk = p.x - (son.x + son.w);
          if (bosluk > Math.max(1, p.h * 0.15)) t += " ";
        }
        t += p.s;
        if (p.s.length) son = p;
      });
      return t.replace(/\s+/g, " ").trim();
    }).filter(function (t) { return t.length > 0; });
  }

  async function pdfSatirlari(pdfjsLib, bayt) {
    var pdf = await pdfjsLib.getDocument({ data: bayt }).promise;
    var tum = [];
    for (var n = 1; n <= pdf.numPages; n++) {
      var sayfa = await pdf.getPage(n);
      var ic = await sayfa.getTextContent();
      tum = tum.concat(sayfaSatirlari(ic.items));
    }
    if (!tum.join("").trim()) throw new TaranmisPdfHatasi("PDF'te metin yok (taranmış olabilir); bu sürüm yalnız metin katmanlı PDF'leri okur.");
    return tum;
  }

  /* ---------- uçtan uca ---------- */
  function isle(satirlar, bankaHesap) {
    var fmt = tani(satirlar.join("\n"));
    if (!fmt) { var e = new Error("Banka tanınamadı"); e.bankaTaninamadi = true; throw e; }
    var ek = parseLines(satirlar, fmt);
    var uyarilar = ek.uyarilar.concat(bakiyeKontrol(ek));
    var fisler = fisUret(ek, bankaHesap);
    return { banka: ek.banka, islemler: ek.islemler, fisler: fisler, uyarilar: uyarilar,
      kontrolGereken: fisler.filter(function (f) { return f.kontrol; }).length };
  }

  global.EkstreMotoru = {
    parseTutar: parseTutar, parseTarih: parseTarih, fmtTutar: fmtTutar, fmtTarih: fmtTarih, trUpper: trUpper,
    tani: tani, parseLines: parseLines, bakiyeKontrol: bakiyeKontrol, esle: esle, fisUret: fisUret,
    lucaSatirlari: lucaSatirlari, zirveSatirlari: zirveSatirlari, lucaExcel: lucaExcel, zirveExcel: zirveExcel,
    pdfSatirlari: pdfSatirlari, sayfaSatirlari: sayfaSatirlari, isle: isle, TaranmisPdfHatasi: TaranmisPdfHatasi,
    LUCA_BASLIK: LUCA_BASLIK, ZIRVE_BASLIK: ZIRVE_BASLIK
  };
  if (typeof module !== "undefined" && module.exports) module.exports = global.EkstreMotoru;
})(typeof window !== "undefined" ? window : globalThis);
