/* VDK-İHD — arayüz. Dosyalar cihazdan çıkmaz. Tüm XML içeriği textContent ile yazılır (güvenilmez veri). */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var SON = null, GOSTER = 300;
  var ORNEKLER = ["alis-faturalari-1.xml","alis-faturalari-1b.xml","alis-faturalari-1c.xml","alis-faturalari-1d.xml","alis-faturalari-2.xml","alis-faturalari-2b.xml","alis-faturalari-2c.xml","alis-faturalari-2d.xml","satis-faturasi.xml","irsaliyeler.xml","irsaliyeler-2.xml","irsaliyeler-3.xml","bozuk-dosya.xml"];

  function el(t, o, ic) {
    var e = document.createElement(t); o = o || {};
    Object.keys(o).forEach(function (k) { if (k === "m") e.textContent = o[k]; else if (k === "c") e.className = o[k]; else e.setAttribute(k, o[k]); });
    (ic || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }
  function durum(m) { $("durum").textContent = m; }
  function hata(m) { var p = $("hata"); p.textContent = m; p.hidden = !m; }

  function metinCoz(u8) {
    var bas = new TextDecoder("utf-8").decode(u8.subarray(0, 200)), m = /encoding\s*=\s*["']([^"']+)["']/i.exec(bas), enc = m ? m[1].toLowerCase() : "utf-8";
    if (/^(iso-8859-9|windows-1254|latin5|iso8859-9)$/.test(enc)) enc = "windows-1254";
    try { return new TextDecoder(enc).decode(u8); } catch (e) { return new TextDecoder("utf-8").decode(u8); }
  }
  function xmlMi(ad, metin) { return /\.xml$/i.test(ad) || /^\s*(<\?xml|<)/.test(metin.slice(0, 200)); }

  // Dosya listesi → [{ad, metin}] (ZIP içini açar). Hatalı girdi U-04 olarak raporlanır.
  async function dosyalariOku(liste) {
    var cikti = [], on = [];
    for (var i = 0; i < liste.length; i++) {
      var f = liste[i];
      durum("Okunuyor: " + (i + 1) + "/" + liste.length + " — " + f.name);
      if (f.size > EFZ.SINIR.girdi) { on.push({ ad: f.name, hata: "Çok büyük dosya (" + Math.round(f.size / 1048576) + " MB)" }); continue; }
      var u8 = new Uint8Array(await f.arrayBuffer());
      if (u8.length > 3 && u8[0] === 0x50 && u8[1] === 0x4B) {
        try {
          var ent = await EFZ.oku(u8);
          ent.forEach(function (e) {
            if (e.hata) { on.push({ ad: f.name + "/" + e.ad, hata: e.hata }); return; }
            if (!/\.xml$/i.test(e.ad)) return;
            cikti.push({ ad: f.name + "/" + e.ad, metin: metinCoz(e.veri) });
          });
        } catch (err) { on.push({ ad: f.name, hata: "ZIP açılamadı: " + err.message }); }
      } else {
        var metin = metinCoz(u8);
        if (xmlMi(f.name, metin)) cikti.push({ ad: f.name, metin: metin });
        else on.push({ ad: f.name, hata: "XML değil" });
      }
    }
    return { dosyalar: cikti, on: on };
  }

  // Ön hata olarak gelenler: ayrıştırıcı zaten U-04 verir; ön hatayı kök öğe olmayan metin olarak yolluyoruz, sonuca ayrıca ekliyoruz.
  function sonucuCiz(sonuc, dosyaSayi) {
    var o = sonuc.ozet;
    var kutular = $("kutular"); kutular.textContent = "";
    [["Dosya", dosyaSayi, ""], ["Fatura", o.fatura, ""], ["İrsaliye", o.irsaliye, ""], ["S2 satır", o.s2, ""], ["S3 satır", o.s3, ""], ["S6 satır", o.s6, ""], ["Hata", o.hata, o.hata ? "kotu" : "iyi"], ["Uyarı", o.uyari, o.uyari ? "uy" : "iyi"]].forEach(function (k) {
      kutular.appendChild(el("div", { c: "ef-kutu " + (k[2] || "") }, [el("b", { m: String(k[1]) }), el("span", { m: k[0] })]));
    });
    var tb = $("kontrol-tablo"); tb.textContent = "";
    var bas = el("tr", {}, sonuc.kontrol[0].map(function (h) { return el("th", { m: h }); }));
    tb.appendChild(el("thead", {}, [bas]));
    var govde = el("tbody");
    sonuc.kontrol.slice(1, 1 + GOSTER).forEach(function (r) {
      govde.appendChild(el("tr", {}, r.map(function (c) { return el("td", { m: String(c) }); })));
    });
    tb.appendChild(govde);
    $("kontrol-not").textContent = sonuc.kontrol.length - 1 > GOSTER ? "İlk " + GOSTER + " bulgu gösteriliyor; tümü Excel'in Kontrol sayfasında." : (sonuc.kontrol.length - 1) + " bulgu.";
    var td = $("tablo-s2"); td.textContent = "";
    var s2 = sonuc.s2;
    td.appendChild(el("thead", {}, [el("tr", {}, s2[0].slice(0, 7).map(function (h) { return el("th", { m: h }); }))]));
    var gv = el("tbody");
    s2.slice(1, 1 + 50).forEach(function (r) { gv.appendChild(el("tr", {}, r.slice(0, 7).map(function (c) { return el("td", { m: c === null ? "" : String(c) }); }))); });
    td.appendChild(gv);
    $("s2-not").textContent = s2.length - 1 > 50 ? "S2'nin ilk 50 satırı gösteriliyor; tümü Excel'de." : "S2: " + (s2.length - 1) + " satır.";
    $("sonuc").hidden = false;
  }

  async function calistir(dosyaListesi) {
    hata("");
    SON = null;
    $("sonuc").hidden = true;
    durum("Okunuyor…");
    var oku, dosyalar, onHatalar;
    try { oku = await dosyalariOku(dosyaListesi); dosyalar = oku.dosyalar; onHatalar = oku.on; }
    catch (e) { hata("Dosyalar okunamadı: " + e.message); durum(""); return null; }
    if (!dosyalar.length && !onHatalar.length) { hata("Desteklenen XML dosyası bulunamadı."); durum(""); return null; }
    var kendi = $("kendi-vkn").value.replace(/\s+/g, "");
    if (kendi && !/^\d{10,11}$/.test(kendi)) { hata("Kendi vergi numaranız 10 ya da 11 haneli olmalı."); durum(""); return null; }
    durum("Denetleniyor…");
    var sonuc = VDK.hazirla(dosyalar, { kendiVkn: kendi });
    onHatalar.forEach(function (x) { sonuc.kontrol.push([x.ad, "—", "", "U-04", "HATA", "Dosya okunamadı", x.hata]); });
    sonuc.ozet.hata = sonuc.kontrol.slice(1).filter(function (r) { return r[4] === "HATA"; }).length;
    sonuc.ozet.uyari = sonuc.kontrol.slice(1).filter(function (r) { return r[4] === "UYARI"; }).length;
    SON = sonuc;
    sonucuCiz(sonuc, dosyalar.length + onHatalar.length);
    durum("Tamam. Excel'i indirip mali müşavirinizle kontrol edin.");
    return sonuc;
  }

  function xlsxIndir() {
    if (!SON) return;
    var bayt = EFXL.yaz(VDK.sayfalar(SON));
    var blob = new Blob([bayt], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    var a = el("a", { href: URL.createObjectURL(blob), download: "VDK-IHD-" + new Date().toISOString().slice(0, 10) + ".xlsx" });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }

  async function ornekYukle() {
    durum("Örnek dosyalar yükleniyor…");
    var liste = [];
    for (var i = 0; i < ORNEKLER.length; i++) {
      var r = await fetch("ornek/" + ORNEKLER[i]);
      if (!r.ok) { hata("Örnek dosya yüklenemedi: " + ORNEKLER[i]); durum(""); return; }
      var u8 = new Uint8Array(await r.arrayBuffer());
      liste.push(new File([u8], ORNEKLER[i], { type: "application/xml" }));
    }
    $("kendi-vkn").value = "1234567890";
    await calistir(liste);
  }

  $("dosya").addEventListener("change", function () { if (this.files && this.files.length) calistir(Array.prototype.slice.call(this.files)); });
  $("b-ornek").addEventListener("click", ornekYukle);
  $("b-excel").addEventListener("click", xlsxIndir);

  window.VDKUI = { calistir: calistir, dosyalariOku: dosyalariOku };
})();
