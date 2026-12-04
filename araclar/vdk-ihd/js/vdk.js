/* VDK-İHD (İncelemeye Hazırlık Dosyası) Excel hazırlayıcı — mantık katmanı.
 * Kaynak: İHD · Sahte Belge Kullanımı · SBK Teknik Kılavuzu, VDK, Sürüm 1.0 (Temmuz 2026): S2, S3, S6 kolonları ve C-02, C-05, C-06, C-07 kuralları.
 * Kapsam dışı (sürüm 1): S8, S10, S11; S2 kolon 8-10 (e-Defter ve beyan); C-01, C-03, C-04, C-08, C-09, C-10.
 * Tarayıcıda ve Node'da çalışır. Girdi: XML metinleri. Çıktı: sayfa satırları (ilk satır başlık). Dosya cihazdan çıkmaz. */
(function (root) {
  "use strict";
  var X = typeof module !== "undefined" && module.exports ? require("../../ortak/lib/ubl-xml.js") : root.EFX;

  var BASLIK = {
    S2: ["Fatura Düzenleyen VKN", "Fatura Düzenleyen Unvan", "Fatura Tarihi", "Fatura Numarası", "KDV hariç Fatura Tutarı", "KDV Tutarı", "Mal/Hizmet Açıklaması", "Yevmiye Numarası - Tarih", "Kullanılan Hesap Kodları", "Fatura Beyanlara Yansıtıldı mı?"],
    S3: ["Fatura Düzenleyen VKN", "Fatura Düzenleyen Unvan", "Fatura Tarihi", "Fatura Numarası", "KDV hariç Fatura Tutarı", "KDV Tutarı", "İade Edilen KDV Hariç Tutar", "İade Fatura Numarası", "İade Fatura Tarihi"],
    S6: ["İrsaliye Tarihi", "İrsaliye No", "İrsaliyenin İlişkilendirildiği Fatura Numarası", "İrsaliyenin İlişkilendirildiği Fatura Tarihi", "İrsaliyedeki Plaka No", "Aracı Kullanan Kişi TCKN", "Aracı Kullanan Kişi Ad/Soyad", "Malın Çıkış Yaptığı Adres Bilgisi", "Malın Teslim Edildiği Adres Bilgisi"],
    Kontrol: ["Dosya", "Şablon", "Belge No", "Kod", "Önem", "Açıklama", "Ayrıntı"]
  };

  // ---- yardımcılar ----
  function sayi(n) { // XML düğümünden sayı: yok → null, bozuk → NaN
    if (!n) return null;
    var s = X.txt(n);
    if (s === "") return null;
    if (!/^[-+]?\d*\.?\d+(?:[eE][-+]?\d+)?$/.test(s)) return NaN;
    return parseFloat(s);
  }
  function r2(x) { return Math.round(x * 100) / 100; }
  function gunFarki(a, b) { // b - a, gün cinsinden (ISO tarihler)
    var pa = a.split("-"), pb = b.split("-");
    return Math.round((Date.UTC(+pb[0], +pb[1] - 1, +pb[2]) - Date.UTC(+pa[0], +pa[1] - 1, +pa[2])) / 86400000);
  }
  function tarihGecerli(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s || ""); }
  function ilkDeger(n, ad, sema) { // n/ad[@schemeID=sema] ilk değeri
    var c = X.chs(n, ad);
    for (var i = 0; i < c.length; i++) if (!sema || c[i].a.schemeID === sema) return X.txt(c[i]);
    return "";
  }

  // ---- VKN / TCKN kontrol hanesi (GİB VKN algoritması; denetim motoruyla aynı) ----
  function vknGecerli(v) {
    if (!/^\d{10}$/.test(v)) return false;
    var s = 0;
    for (var i = 0; i < 9; i++) { var t = (+v[i] + 9 - i) % 10, p = (t * Math.pow(2, 9 - i)) % 9; if (t !== 0 && p === 0) p = 9; s += p; }
    return (10 - (s % 10)) % 10 === +v[9];
  }
  function tcknGecerli(v) {
    if (!/^\d{11}$/.test(v) || v[0] === "0") return false;
    var d = v.split("").map(Number);
    var o = d[0] + d[2] + d[4] + d[6] + d[8], e = d[1] + d[3] + d[5] + d[7];
    if ((((o * 7 - e) % 10) + 10) % 10 !== d[9]) return false;
    var t = 0; for (var i = 0; i < 10; i++) t += d[i];
    return t % 10 === d[10];
  }

  // ---- taraf (satıcı/alıcı) ----
  function taraf(party) {
    if (!party) return { id: "", unvan: "", sema: "" };
    var id = "", sema = "";
    X.chs(party, "PartyIdentification").forEach(function (pi) {
      X.chs(pi, "ID").forEach(function (x) {
        if (!id && (x.a.schemeID === "VKN" || x.a.schemeID === "TCKN")) { id = X.txt(x); sema = x.a.schemeID; }
      });
    });
    var unvan = X.txt(X.path(party, "PartyName/Name"));
    if (!unvan) {
      var ad = X.txt(X.path(party, "Person/FirstName")), soyad = X.txt(X.path(party, "Person/FamilyName"));
      unvan = (ad + " " + soyad).trim();
    }
    return { id: id, unvan: unvan, sema: sema };
  }

  // ---- fatura ayrıştırma ----
  function faturaCoz(xml) {
    var k = X.parse(xml);
    if (k.n !== "Invoice") throw new Error("Kök öğe Invoice değil (" + k.n + ")");
    var f = { no: X.txt(X.ch(k, "ID")), tarih: X.txt(X.ch(k, "IssueDate")), tip: X.txt(X.ch(k, "InvoiceTypeCode")) };
    f.satici = taraf(X.path(k, "AccountingSupplierParty/Party"));
    f.alici = taraf(X.path(k, "AccountingCustomerParty/Party"));
    f.matrah = sayi(X.path(k, "LegalMonetaryTotal/TaxExclusiveAmount"));
    var kdv = 0, kdvVar = false;
    X.chs(k, "TaxTotal").forEach(function (tt) {
      X.chs(tt, "TaxSubtotal").forEach(function (st) {
        if (X.txt(X.path(st, "TaxCategory/TaxScheme/TaxTypeCode")) === "0015") {
          var v = sayi(X.ch(st, "TaxAmount"));
          kdvVar = true;
          if (v === null || isNaN(v)) kdv = NaN; else if (!isNaN(kdv)) kdv += v;
        }
      });
    });
    f.kdv = kdvVar ? (isNaN(kdv) ? NaN : r2(kdv)) : 0;
    f.kalemler = X.chs(k, "InvoiceLine").map(function (L) { return X.txt(X.path(L, "Item/Name")); }).filter(Boolean).join("; ").slice(0, 500);
    var br = X.path(k, "BillingReference/InvoiceDocumentReference");
    f.asil = br ? { no: X.txt(X.ch(br, "ID")), tarih: X.txt(X.ch(br, "IssueDate")) } : null;
    f.irsRefler = X.chs(k, "DespatchDocumentReference").map(function (d) { return X.txt(X.ch(d, "ID")); }).filter(Boolean);
    return f;
  }

  // ---- e-İrsaliye ayrıştırma (DespatchAdvice) ----
  function adresCoz(a) {
    if (!a) return "";
    var sokak = X.txt(X.ch(a, "StreetName")), bn = X.txt(X.ch(a, "BuildingNumber"));
    var p1 = [sokak + (bn ? " No:" + bn : "")].filter(function (x) { return x.trim(); });
    var ilce = [X.txt(X.ch(a, "CitySubdivisionName")), X.txt(X.ch(a, "CityName"))].filter(Boolean).join("/");
    var ulke = X.txt(X.path(a, "Country/IdentificationCode")) || X.txt(X.path(a, "Country/Name"));
    var p2 = [ilce, X.txt(X.ch(a, "PostalZone")), ulke].filter(Boolean).join(" ");
    return [p1.join(""), p2].filter(Boolean).join(", ");
  }
  function adresAl(party) { // PhysicalLocation/Address yoksa PostalAddress
    if (!party) return "";
    var a = X.path(party, "PhysicalLocation/Address");
    if (!a) a = X.path(party, "PostalAddress");
    return adresCoz(a);
  }
  function irsaliyeCoz(xml) {
    var k = X.parse(xml);
    if (k.n !== "DespatchAdvice") throw new Error("Kök öğe DespatchAdvice değil (" + k.n + ")");
    var s = { no: X.txt(X.ch(k, "ID")), tarih: X.txt(X.ch(k, "IssueDate")), satirlar: [] };
    var cikis = adresAl(X.path(k, "DespatchSupplierParty/Party"));
    var teslim = adresAl(X.path(k, "DeliveryCustomerParty/Party"));
    var stajlar = X.chs(X.ch(k, "Shipment") || { c: [] }, "ShipmentStage");
    if (!stajlar.length) stajlar = [{ c: [], n: "ShipmentStage" }];
    stajlar.forEach(function (st) {
      var plaka = "", dorse = "";
      X.chs(X.path(st, "TransportMeans/RoadTransport") || { c: [] }, "LicensePlateID").forEach(function (p) { if (p.a.schemeID === "PLAKA") plaka = X.txt(p).replace(/\s+/g, "").toUpperCase(); });
      X.chs(X.path(st, "TransportHandlingUnit/TransportEquipment") || { c: [] }, "ID").forEach(function (d) { if (d.a.schemeID === "DORSEPLAKA") dorse = X.txt(d).replace(/\s+/g, "").toUpperCase(); });
      if (dorse) plaka = plaka + "/" + dorse;
      var suruculer = X.chs(st, "DriverPerson");
      if (!suruculer.length) suruculer = [null];
      suruculer.forEach(function (d) {
        var tc = "", ad = "";
        if (d) {
          X.chs(d, "NationalityID").forEach(function (x) { if (x.a.schemeID === "TCKN") tc = X.txt(x); });
          ad = (X.txt(X.ch(d, "FirstName")) + " " + X.txt(X.ch(d, "FamilyName"))).trim();
        }
        s.satirlar.push({ plaka: plaka, tcknS: tc, adSoyad: ad });
      });
    });
    s.cikis = cikis; s.teslim = teslim;
    return s;
  }

  // ---- ana hesap ----
  // dosyalar: [{ad, metin, tip:'fatura'|'irsaliye'}] (tip verilmezse kök öğeye bakılır) — ayar: {kendiVkn}
  function hazirla(dosyalar, ayar) {
    ayar = ayar || {};
    var kendi = (ayar.kendiVkn || "").replace(/\s+/g, "");
    var bul = [], faturalar = [], irsaliyeler = [];
    function ekle(dosya, sablon, no, kod, onem, baslik, ayrinti) { bul.push([dosya, sablon, no || "", kod, onem, baslik, ayrinti || ""]); }

    dosyalar.forEach(function (d) {
      var k;
      try { k = X.parse(d.metin); } catch (e) { ekle(d.ad, "—", "", "U-04", "HATA", "Dosya okunamadı", e.message); return; }
      try {
        if (k.n === "Invoice") { var f = faturaCoz(d.metin); f.dosya = d.ad; faturalar.push(f); }
        else if (k.n === "DespatchAdvice") { var s = irsaliyeCoz(d.metin); s.dosya = d.ad; irsaliyeler.push(s); }
        else ekle(d.ad, "—", "", "U-04", "HATA", "Desteklenmeyen belge", "Kök öğe: " + k.n);
      } catch (e2) { ekle(d.ad, "—", "", "U-04", "HATA", "Belge ayrıştırılamadı", e2.message); }
    });

    // Alış/satış ayrımı: kendi VKN alıcıysa alış. Girilmezse tümü alış sayılır (B-01).
    if (!kendi) ekle("—", "S2", "", "B-01", "BİLGİ", "Kendi VKN girilmedi; tüm faturalar alış sayıldı", "Gelen/giden ayrımı için kendi vergi numaranızı girin.");
    var alis = faturalar.filter(function (f) { return !kendi || f.alici.id === kendi; });

    // U-02: VKN/TCKN kontrol hanesi; U-03: fatura no biçimi; U-05: zorunlu alanlar
    faturalar.forEach(function (f) {
      var t = f.satici;
      if (!t.id || (t.id.length === 10 && !vknGecerli(t.id)) || (t.id.length === 11 && !tcknGecerli(t.id)) || (t.id.length !== 10 && t.id.length !== 11))
        ekle(f.dosya, "S2", f.no, "U-02", "UYARI", "Satıcı vergi numarası geçersiz ya da boş", "VKN/TCKN: '" + t.id + "'");
      if (!/^[A-Z0-9]{3}\d{13}$/.test(f.no)) ekle(f.dosya, "S2", f.no, "U-03", "UYARI", "Fatura numarası kılavuz biçimine uymuyor", "16 karakter bekleniyor (3 alfanumerik + 13 hane); bulunan: " + f.no.length + " karakter");
      if (!f.no || !tarihGecerli(f.tarih) || isNaN(f.matrah) || isNaN(f.kdv) || f.matrah === null)
        ekle(f.dosya, "S2", f.no, "U-05", "HATA", "Zorunlu alan eksik ya da sayısal değil", "No: '" + f.no + "', tarih: '" + f.tarih + "', matrah: " + f.matrah + ", KDV: " + f.kdv);
    });

    // U-01: S2'de aynı fatura numarası
    var nolar = {};
    alis.forEach(function (f) { (nolar[f.no] = nolar[f.no] || []).push(f); });
    Object.keys(nolar).forEach(function (no) {
      if (no && nolar[no].length > 1) nolar[no].forEach(function (f) { ekle(f.dosya, "S2", no, "U-01", "HATA", "Aynı fatura numarası birden fazla kez", nolar[no].length + " dosyada bulundu"); });
    });

    // S2 satırları
    alis.sort(function (a, b) { return a.tarih < b.tarih ? -1 : a.tarih > b.tarih ? 1 : a.no < b.no ? -1 : a.no > b.no ? 1 : 0; });
    var s2 = [BASLIK.S2];
    alis.forEach(function (f) {
      s2.push([f.satici.id, f.satici.unvan, f.tarih, f.no, isNaN(f.matrah) ? null : f.matrah, isNaN(f.kdv) ? null : f.kdv, f.kalemler, "", "", ""]);
    });
    var s2Nolar = {}; alis.forEach(function (f) { s2Nolar[f.no] = f; });
    // Asıl fatura: aynı numara birden fazla olabilir (U-01). Önce iade ile AYNI satıcıya ait olan seçilir.
    function asilBul(iade) {
      if (!iade.asil) return null;
      var aday = faturalar.filter(function (g) { return g.no === iade.asil.no && g !== iade; });
      var ayni = aday.filter(function (g) { return g.satici.id === iade.satici.id; });
      return (ayni[0] || aday[0] || null);
    }

    // S3: iade faturaları (alış kümesinde)
    var s3 = [BASLIK.S3];
    alis.filter(function (f) { return f.tip === "IADE"; }).forEach(function (f) {
      var asil = f.asil ? f.asil.no : "";
      var asilF = asilBul(f);
      var asilTarih = asilF ? asilF.tarih : (f.asil ? f.asil.tarih : "");
      if (asil && (!asilF || alis.indexOf(asilF) < 0)) ekle(f.dosya, "S3", f.no, "C-02", "UYARI", "Asıl fatura S2 (alış) listesinde değil", "İade edilen fatura no: " + asil);
      if (!asil) ekle(f.dosya, "S3", f.no, "C-02", "UYARI", "İade faturasında asıl fatura referansı yok", "BillingReference/InvoiceDocumentReference/ID bulunamadı");
      if (asilF && !isNaN(asilF.matrah) && !isNaN(f.matrah) && f.matrah > asilF.matrah + 0.005)
        ekle(f.dosya, "S3", f.no, "C-05", "HATA", "İade tutarı asıl fatura matrahını aşıyor", "İade " + f.matrah + " > asıl " + asilF.matrah);
      if (!asilF && asil) ekle(f.dosya, "S3", f.no, "C-05", "UYARI", "Asıl fatura yüklenmedi; iade sınırı kontrol edilemedi", "Asıl: " + asil);
      s3.push([f.satici.id, f.satici.unvan, asilTarih, asil, asilF ? (isNaN(asilF.matrah) ? null : asilF.matrah) : null, asilF ? (isNaN(asilF.kdv) ? null : asilF.kdv) : null, isNaN(f.matrah) ? null : f.matrah, f.no, f.tarih]);
    });

    // Tüm faturalar: no → fatura (irsaliye bağı için)
    var tumNo = {}; faturalar.forEach(function (f) { if (!tumNo[f.no]) tumNo[f.no] = f; });

    // S6: irsaliye başına, şoför başına satır; ters eşleme ve C-06/C-07
    var s6 = [BASLIK.S6];
    irsaliyeler.forEach(function (s) {
      var bagli = [];
      faturalar.forEach(function (f) { if (f.irsRefler.indexOf(s.no) >= 0) bagli.push(f); });
      var f = bagli[0] || null;
      if (bagli.length > 1) ekle(s.dosya, "S6", s.no, "C-06", "UYARI", "İrsaliye birden fazla faturaya bağlı", bagli.map(function (x) { return x.no; }).join(", "));
      if (!f) ekle(s.dosya, "S6", s.no, "C-06", "UYARI", "İrsaliyeye bağlı fatura yüklenmedi", "Fatura DespatchDocumentReference/ID = " + s.no + " olan fatura bulunamadı");
      else if (alis.indexOf(f) < 0) ekle(s.dosya, "S6", s.no, "C-06", "UYARI", "Bağlı fatura S2 (alış) listesinde değil", "Fatura: " + f.no);
      if (f && tarihGecerli(s.tarih) && tarihGecerli(f.tarih) && gunFarki(f.tarih, s.tarih) > 7)
        ekle(s.dosya, "S6", s.no, "C-07", "UYARI", "İrsaliye tarihi fatura tarihinden 7 günden sonra", "Fatura " + f.tarih + ", irsaliye " + s.tarih);
      var satirlar = s.satirlar.length ? s.satirlar : [{ plaka: "", tcknS: "", adSoyad: "" }];
      satirlar.forEach(function (r) {
        s6.push([s.tarih, s.no, f ? f.no : "", f ? f.tarih : "", r.plaka, r.tcknS, r.adSoyad, s.cikis, s.teslim]);
      });
    });

    var ozet = { dosya: dosyalar.length, fatura: faturalar.length, irsaliye: irsaliyeler.length, s2: s2.length - 1, s3: s3.length - 1, s6: s6.length - 1, hata: 0, uyari: 0, bilgi: 0 };
    bul.forEach(function (b) { if (b[4] === "HATA") ozet.hata++; else if (b[4] === "UYARI") ozet.uyari++; else ozet.bilgi++; });
    var kontrol = [BASLIK.Kontrol].concat(bul);
    return { s2: s2, s3: s3, s6: s6, kontrol: kontrol, ozet: ozet };
  }

  // Excel sayfa dizisi (xlsx.js formatı). Sayfa adları Excel sınırına (31) göre kısaltılmış.
  function sayfalar(sonuc) {
    return [
      { ad: "S2 Alış Faturaları", satirlar: sonuc.s2 },
      { ad: "S3 İade Faturaları", satirlar: sonuc.s3 },
      { ad: "S6 Sevk İrsaliyeleri", satirlar: sonuc.s6 },
      { ad: "Kontrol", satirlar: sonuc.kontrol }
    ];
  }

  var api = { hazirla: hazirla, sayfalar: sayfalar, vknGecerli: vknGecerli, tcknGecerli: tcknGecerli, BASLIK: BASLIK, faturaCoz: faturaCoz, irsaliyeCoz: irsaliyeCoz };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.VDK = api;
})(typeof self !== "undefined" ? self : this);
