/* Dijitabela prototip motoru v2 — ortak araçlar (19 Ara 2026). Ayarlar window.PV'den gelir.
   Açık/kapalı · Sihirbaz (çip ya da sigorta panosu) · Talep formu → WhatsApp · Bakım / hacim / randevu araçları · Sekmeler */
(function () {
  "use strict";
  var PV = window.PV || {};
  var WA = PV.wa, AD = PV.ad || "";
  function $(s, k) { return (k || document).querySelector(s); }
  function $$(s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); }
  function wa(m) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(m); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var WAIK = '<svg class="ik wa-ik" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.2.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.1s.9 2.5 1 2.6c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>';
  function waDugme(m, yazi) { return '<a class="dg wa tam-g" href="' + wa(m) + '" target="_blank" rel="noopener">' + WAIK + "<span>" + yazi + "</span></a>"; }
  function bicim(s, o) { return String(s).replace(/\{(\w+)\}/g, function (a, k) { return o[k] != null ? o[k] : a; }); }
  function kucuk(s) { return String(s).toLocaleLowerCase("tr"); }

  /* ---------- Çalışma saatleri (Google profilinden) ---------- */
  var SAAT = PV.saat;
  function ss(h) { var d = Math.floor(h), m = Math.round((h - d) * 60); return (d % 24 < 10 ? "0" : "") + (d % 24) + ":" + (m < 10 ? "0" : "") + m; }
  var simdi = new Date(), bugun = simdi.getDay();
  $$("[data-acik]").forEach(function (el) {
    if (!SAAT) return;
    var s = SAAT[bugun], h = simdi.getHours() + simdi.getMinutes() / 60, acik = !!s && h >= s[0] && h < s[1];
    el.classList.add(acik ? "is-acik" : "is-kapali");
    el.innerHTML = "<i></i>" + (acik ? (s[1] >= 24 && s[0] === 0 ? "Şu an açık · 24 saat" : "Şu an açık · " + ss(s[1]) + "'a kadar") : "Şu an kapalı · WhatsApp'tan yazın");
  });
  $$("[data-gun]").forEach(function (el) { if (+el.getAttribute("data-gun") === bugun) el.classList.add("bugun"); });

  /* ---------- Sihirbaz ---------- */
  var SIH = PV.sih || {}, VERI = SIH.veri || {};
  $$("[data-sihirbaz]").forEach(function (sih) {
    var pano = sih.getAttribute("data-bicim") === "pano";
    var secC = null, secB = null;
    var cKutu = $(".s-cihaz", sih), bKutu = $(".s-belirti", sih), sonuc = $(".s-sonuc", sih);
    cKutu.className = "s-cihaz " + (pano ? "pano" : "cipler");
    cKutu.innerHTML = Object.keys(VERI).map(function (k) {
      return pano
        ? '<button type="button" class="sw" data-c="' + k + '" aria-pressed="false"><span class="sw-led" aria-hidden="true"></span><span class="sw-yuva" aria-hidden="true"><span class="sw-kol"></span></span><span class="sw-ad">' + esc(VERI[k].ad) + "</span></button>"
        : '<button type="button" class="cip" data-c="' + k + '" aria-pressed="false">' + esc(VERI[k].ad) + "</button>";
    }).join("");
    if (pano) { var n = Object.keys(VERI).length, bos = (4 - n % 4) % 4; for (var i = 0; i < bos; i++) cKutu.insertAdjacentHTML("beforeend", '<span class="sw-bos" aria-hidden="true"></span>'); }
    function ciz() {
      $$("[data-c]", cKutu).forEach(function (b) { var s = b.getAttribute("data-c") === secC; b.classList.toggle("sec", s); b.setAttribute("aria-pressed", s ? "true" : "false"); });
      if (!secC) { bKutu.innerHTML = '<p class="ipucu">Önce ' + esc(kucuk(SIH.adim1 || "kategori")) + " seçin.</p>"; sonuc.innerHTML = ""; return; }
      bKutu.innerHTML = '<div class="cipler">' + VERI[secC].secenek.map(function (b, i) { return '<button type="button" class="cip' + (i === secB ? " sec" : "") + '" data-b="' + i + '" aria-pressed="' + (i === secB) + '">' + esc(b[0]) + "</button>"; }).join("") + "</div>";
      if (secB == null) { sonuc.innerHTML = ""; return; }
      var b = VERI[secC].secenek[secB], et = SIH.etiketler || ["", "", ""];
      var m = bicim(SIH.wa || "Merhaba {ad}, {kategori} için yazıyorum.\n{secenek}", { ad: AD, kategori: kucuk(VERI[secC].ad), secenek: b[0] });
      sonuc.innerHTML = '<div class="s-kart"><p class="s-bas">' + esc(VERI[secC].ad) + " · " + esc(b[0]) + "</p><dl>" +
        "<dt>" + esc(et[0]) + "</dt><dd>" + esc(b[1]) + "</dd><dt>" + esc(et[1]) + "</dt><dd>" + esc(b[2]) + "</dd><dt>" + esc(et[2]) + "</dt><dd>" + esc(b[3]) + "</dd></dl>" +
        waDugme(m, esc(SIH.dugme || "WhatsApp'tan gönder")) + '<p class="not">' + esc(SIH.not || "") + "</p></div>";
      var f = $("#talep"); if (f) { var a = $("[name=not]", f); if (a && !a.value) a.value = VERI[secC].ad + ": " + b[0]; }
    }
    sih.addEventListener("click", function (e) {
      var t = e.target.closest("button"); if (!t || !sih.contains(t)) return;
      if (t.hasAttribute("data-c")) { secC = t.getAttribute("data-c"); secB = null; ciz(); }
      if (t.hasAttribute("data-b")) { secB = +t.getAttribute("data-b"); ciz(); }
    });
    ciz();
  });

  /* ---------- Talep formu → WhatsApp ---------- */
  var form = $("#talep");
  if (form) {
    var tarih = $("[name=gun]", form);
    if (tarih) { var d0 = new Date(); tarih.min = d0.toISOString().slice(0, 10); }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = function (n) { var x = form.elements[n]; return x ? String(x.value || "").trim() : ""; };
      var u = $(".f-uyari", form); u.textContent = "";
      $$("[aria-invalid]", form).forEach(function (x) { x.removeAttribute("aria-invalid"); });
      var eksik = ["ad", "tel"].filter(function (n) { return !v(n); });
      if (eksik.length) { eksik.forEach(function (n) { form.elements[n].setAttribute("aria-invalid", "true"); }); u.textContent = "Size dönebilmemiz için adınızı ve telefonunuzu yazın."; form.elements[eksik[0]].focus(); return; }
      var satir = ["Merhaba " + AD + ", web sitenizden " + (v("tur") || "talep") + " için yazıyorum:", "Ad: " + v("ad"), "Telefon: " + v("tel")];
      (PV.formAlan || []).forEach(function (a) { if (v(a[0])) satir.push(a[1] + ": " + v(a[0])); });
      if (v("gun")) satir.push("Uygun gün: " + new Date(v("gun") + "T12:00").toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" }) + (v("dilim") ? " · " + v("dilim") : ""));
      var m = satir.join("\n");
      $(".f-ok", form).innerHTML = 'Mesajınız hazır, WhatsApp açılıyor. Açılmazsa <a href="' + wa(m) + '" target="_blank" rel="noopener">buraya dokunun</a>.';
      window.open(wa(m), "_blank", "noopener");
    });
  }

  /* ---------- Araçlar ---------- */
  var A = PV.arac || {};
  $$("[data-arac]").forEach(function (kutu) {
    var tur = kutu.getAttribute("data-arac");
    var sonuc = $(".b-sonuc", kutu);
    if (tur === "bakim") {
      var hb = function () {
        var adet = $("[name=adet]", kutu).value, son = $("[name=son]", kutu).value, kul = $("[name=kul]", kutu).value, cihaz = $("[name=cihaz]", kutu).value;
        var gecik = son === "hic" || son === "2" ? "kirmizi" : son === "1" ? "sari" : "yesil";
        var hedef = cihaz === "kombi" ? [8] : (kul === "yaz" ? [3] : kul === "pansiyon" ? [2, 5, 9] : [3, 9]), sonraki = null, n = new Date();
        for (var y = 0; y < 2 && !sonraki; y++) hedef.forEach(function (h) { var t = new Date(n.getFullYear() + y, h, 15); if (!sonraki && t > n) sonraki = t; });
        if (gecik === "kirmizi") sonraki = new Date(n.getTime() + 7 * 864e5);
        if (gecik === "sari") sonraki = new Date(n.getTime() + 21 * 864e5);
        var ad = { yesil: "Bakımınız güncel", sari: "Bakım zamanı yaklaşıyor", kirmizi: "Bakım gecikmiş" }[gecik];
        var txt = cihaz === "kombi" ? "Kombide yılda bir bakım önerilir; en uygun zaman ısıtma sezonundan önce, yaz sonu ve sonbahar başıdır." :
          { yaz: "Yalnız yazın kullanılan klimada yılda bir bakım (soğutma sezonundan önce) yeterli.", ikisi: "Yaz ve kış kullanılan klimada yılda iki bakım önerilir: bahar ve sonbahar.", pansiyon: "Kiraya verilen daire ve apartlarda sezon öncesi, ortası ve sonu olmak üzere yılda üç bakım önerilir." }[kul];
        var m = "Merhaba " + AD + ", " + adet + " adet " + cihaz + " için bakım randevusu almak istiyorum.\nSon bakım: " + $("[name=son] option:checked", kutu).textContent + "\nAdres (mahalle): ";
        sonuc.innerHTML = '<div class="durum ' + gecik + '"><b>' + ad + "</b><span>Önerilen bakım: " + sonraki.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }) + "</span></div><p>" + txt + "</p>" + waDugme(m, "Bu tarihe bakım randevusu iste");
      };
      kutu.addEventListener("change", hb); hb();
    }
    if (tur === "hacim") {
      var hh = function () {
        var o = $("[name=oda]", kutu).value, y = $("[name=yog]", kutu).value, kat = $("[name=kat]", kutu).value;
        var m3 = Math.round((A.oda[o] || 20) * (A.yogunluk[y] || 1)), arac = (A.araclar || []).filter(function (a) { return m3 <= a[0]; })[0] || ["", "Büyük araç"];
        var m = "Merhaba " + AD + ", taşınma için fiyat almak istiyorum.\nEv: " + o + " (" + kucuk(y) + ")\nTahmini hacim: ~" + m3 + " m³\nBina: " + kat + "\nNereden: \nNereye: \nTarih: ";
        sonuc.innerHTML = '<div class="durum sari"><b>Yaklaşık ' + m3 + " m³ eşya</b><span>Uygun araç: " + esc(arac[1]) + "</span></div><p>Sektörde yaygın kaba hesaptır; kesin hacim ve fiyat keşifte ya da eşya fotoğraflarından çıkarılır." + (/yok/.test(kat) ? " Asansörsüz binada " + (/4\+/.test(kat) ? "dış cephe asansörü gerekebilir." : "merdiven taşıması plana eklenir.") : "") + "</p>" + waDugme(m, "Bu bilgilerle fiyat iste");
      };
      kutu.addEventListener("change", hh); hh();
    }
    if (tur === "randevu") {
      var secG = null, secS = null, sure = (A.sure_dk || 30) / 60, gunler = [];
      for (var i = 0; i < 14 && gunler.length < 6; i++) { var g = new Date(); g.setDate(g.getDate() + i); if (!SAAT || SAAT[g.getDay()]) gunler.push(g); }
      var rc = function () {
        var gk = $(".r-gun", kutu), sk = $(".r-saat", kutu);
        gk.innerHTML = '<div class="cipler">' + gunler.map(function (g, i) { return '<button type="button" class="cip gun' + (i === secG ? " sec" : "") + '" data-rg="' + i + '" aria-pressed="' + (i === secG) + '"><small>' + g.toLocaleDateString("tr-TR", { weekday: "short" }) + "</small>" + g.toLocaleDateString("tr-TR", { day: "numeric", month: "short" }) + "</button>"; }).join("") + "</div>";
        if (secG == null) { sk.innerHTML = '<p class="ipucu">Önce gün seçin.</p>'; sonuc.innerHTML = ""; return; }
        var g = gunler[secG], ar = SAAT ? SAAT[g.getDay()] : [9, 18], L = [], n = new Date();
        for (var h = ar[0]; h + sure <= Math.min(ar[1], 24); h += 0.5) {
          if (g.toDateString() === n.toDateString() && h <= n.getHours() + n.getMinutes() / 60 + 1) continue;
          L.push(h);
        }
        sk.innerHTML = L.length ? '<div class="cipler">' + L.map(function (h) { return '<button type="button" class="cip' + (h === secS ? " sec" : "") + '" data-rs="' + h + '" aria-pressed="' + (h === secS) + '">' + ss(h) + "</button>"; }).join("") + "</div>" : '<p class="ipucu">Bu gün için saat kalmadı, başka bir gün seçin.</p>';
        if (secS == null) { sonuc.innerHTML = ""; return; }
        var t = g.toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" }) + " · " + ss(secS);
        sonuc.innerHTML = '<div class="durum yesil"><b>' + t + "</b><span>Talebiniz kliniğe gider; klinik onaylayınca randevu kesinleşir.</span></div>" + waDugme("Merhaba " + AD + ", " + t + " için randevu almak istiyorum.\nAdım soyadım: \nŞikâyet / tedavi: ", "Bu saate randevu iste");
      };
      kutu.addEventListener("click", function (e) {
        var t = e.target.closest("button"); if (!t || t.disabled) return;
        if (t.hasAttribute("data-rg")) { secG = +t.getAttribute("data-rg"); secS = null; rc(); }
        if (t.hasAttribute("data-rs")) { secS = +t.getAttribute("data-rs"); rc(); }
      });
      rc();
    }
  });

  /* ---------- Sekmeler (uygulama) ---------- */
  $$("[data-sekme]").forEach(function (grup) {
    var ad = grup.getAttribute("data-sekme");
    function ac(h) {
      $$("[data-hedef]", grup).forEach(function (x) { var s = x.getAttribute("data-hedef") === h; x.classList.toggle("sec", s); x.setAttribute("aria-selected", s ? "true" : "false"); });
      $$('[data-grup="' + ad + '"]').forEach(function (p) { p.hidden = p.getAttribute("data-panel") !== h; });
    }
    grup.addEventListener("click", function (e) { var t = e.target.closest("[data-hedef]"); if (t) ac(t.getAttribute("data-hedef")); });
  });
})();
