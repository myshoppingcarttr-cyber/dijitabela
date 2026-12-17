// KDV beyanname karşılaştırması: yüklenen e-Fatura XML'lerinin oran bazlı toplamı ↔ elle girilen beyan rakamları.
// Saf mantık (DOM yok). Node'da test edilir: test/kdv-test.js
(function (root) {
  "use strict";

  var VARSAYILAN_TOLERANS = 1; // TL; yuvarlama payı
  var ORANLAR = [0, 1, 8, 10, 18, 20];

  function r2(x) { return Math.round((x + Number.EPSILON) * 100) / 100; }

  // Türkçe sayı: "1.234.567,89" · "1234,5" · "1.234" (=1234) · "1234.56" (nokta 1–2 hane → ondalık)
  // Dönüş: null (boş), NaN (okunamadı), ya da sayı.
  function sayiCoz(s) {
    if (s === null || s === undefined) return null;
    var t = String(s).replace(/[\s ]/g, "");
    if (t === "") return null;
    if (t.indexOf(",") >= 0) {
      if (!/^[+-]?(\d{1,3}(\.\d{3})+|\d+)(,\d{1,2})?$/.test(t)) return NaN;
      return parseFloat(t.replace(/\./g, "").replace(",", "."));
    }
    if (/^[+-]?\d{1,3}(\.\d{3})+$/.test(t)) return parseFloat(t.replace(/\./g, ""));
    if (/^[+-]?\d+(\.\d{1,2})?$/.test(t)) return parseFloat(t);
    return NaN;
  }

  function oranAnahtari(yon, oran) { return yon + "|" + Number(oran); }

  // kdvListe: denetim özetinin o.kdvListe'i ({yon, oran, matrah, vergi}).
  // girdi: [{yon:"gelen"|"giden", oran, matrah, vergi}] — tutarlar metin ya da sayı.
  // Dönüş: {hata?: string, satirlar: [...], uyumsuz: n, tolerans}
  function karsilastir(kdvListe, girdi, tolerans) {
    var tol = (typeof tolerans === "number" && tolerans >= 0 && isFinite(tolerans)) ? tolerans : VARSAYILAN_TOLERANS;
    var sonuc = { satirlar: [], uyumsuz: 0, tolerans: tol };
    var xml = {}, beyan = {}, hepsi = {}, dolu = 0;

    (kdvListe || []).forEach(function (x) {
      var k = oranAnahtari(x.yon, x.oran);
      xml[k] = { yon: x.yon, oran: Number(x.oran), matrah: r2(x.matrah), vergi: r2(x.vergi) };
      hepsi[k] = 1;
    });

    (girdi || []).forEach(function (g) {
      var m = sayiCoz(g.matrah), v = sayiCoz(g.vergi);
      if (m === null && v === null) return; // boş satır
      dolu++;
      var k = oranAnahtari(g.yon, g.oran);
      if (beyan[k]) { sonuc.hata = "Aynı yön ve oran birden fazla girildi: %" + g.oran + " (" + g.yon + ")."; return; }
      var satir = { yon: g.yon, oran: Number(g.oran), bMatrah: m, bVergi: v, hata: null };
      if (m === null || v === null) satir.hata = "eksik giriş (matrah ve KDV ikisi de gerekli)";
      else if (isNaN(m) || isNaN(v)) { satir.hata = "tutar okunamadı"; }
      beyan[k] = satir;
      hepsi[k] = 1;
    });

    if (sonuc.hata) return sonuc;
    if (dolu === 0) return { hata: "Beyan rakamı girilmedi. Oran bazında matrah ve KDV'yi girin.", satirlar: [], uyumsuz: 0, tolerans: tol };

    var anahtarlar = Object.keys(hepsi).sort(function (a, b) {
      var pa = a.split("|"), pb = b.split("|");
      if (pa[0] !== pb[0]) return pa[0] < pb[0] ? -1 : 1;
      return Number(pa[1]) - Number(pb[1]);
    });

    anahtarlar.forEach(function (k) {
      var x = xml[k], b = beyan[k];
      var yon = x ? x.yon : b.yon, oran = x ? x.oran : b.oran;
      var s = { yon: yon, oran: oran, xMatrah: x ? x.matrah : null, xVergi: x ? x.vergi : null,
                bMatrah: b ? (typeof b.bMatrah === "number" ? b.bMatrah : null) : null,
                bVergi: b ? (typeof b.bVergi === "number" ? b.bVergi : null) : null,
                fMatrah: null, fVergi: null, durum: "" };
      if (b && b.hata) { s.durum = b.hata.indexOf("okunamadı") >= 0 ? "okunamadı" : "eksik giriş"; }
      else if (x && b) {
        s.fMatrah = r2(s.bMatrah - x.matrah); s.fVergi = r2(s.bVergi - x.vergi);
        s.durum = (Math.abs(s.fMatrah) <= tol && Math.abs(s.fVergi) <= tol) ? "uyumlu" : "fark";
      } else if (x) { s.durum = "beyanda yok"; }
      else { s.durum = "XML'de yok"; }
      if (s.durum !== "uyumlu") sonuc.uyumsuz++;
      sonuc.satirlar.push(s);
    });
    return sonuc;
  }

  var api = { karsilastir: karsilastir, sayiCoz: sayiCoz, ORANLAR: ORANLAR, VARSAYILAN_TOLERANS: VARSAYILAN_TOLERANS };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.EFKB = api;
})(typeof self !== "undefined" ? self : this);
