// B&B Vita Premium — üç prototipin ortak verisi (tek kaynak). NAP Google İşletme Profili ile birebir.
window.BBV = (function () {
  "use strict";
  var V = {
    ad: "B&B VİTA PREMİUM",
    adKisa: "B&B Vita Premium",
    tel: "0543 209 03 92",
    telE164: "+905432090392",
    wa: "905432090392",
    adres: "Liman Mah. 20. Sokak No:23, 07070 Konyaaltı/Antalya",
    saat: "Her gün 10:00 – 23:00",
    acilis: 10, kapanis: 23,
    lat: 36.85507, lng: 30.61491,
    placeId: "ChIJ1033LJGTwxQRie0mfdMtvAM",
    yorum: "https://g.page/r/CYntJn3TLbwDEBM/review",
    instagram: "https://www.instagram.com/bbvitapremium/",
    haritaEmbed: "https://maps.google.com/maps?q=B%26B%20V%C4%B0TA%20PREM%C4%B0UM%2C%20Liman%20Mah.%2020.%20Sk.%20No%3A23%2C%20Konyaalt%C4%B1%2C%20Antalya&z=16&output=embed",
    yolTarifi: "https://www.google.com/maps/dir/?api=1&destination=B%26B%20V%C4%B0TA%20PREM%C4%B0UM%20Konyaalt%C4%B1&destination_place_id=ChIJ1033LJGTwxQRie0mfdMtvAM",
    // Bilinen tek fiyatlar (Instagram "Açılışa özel", 60 dk)
    fiyat: { tek: { eski: 2000, yeni: 1500 }, cift: { eski: 4000, yeni: 2500 } },
    hizmetler: [
      { id: "medikal", ad: "Medikal Masaj (Bel, Boyun, Sırt)", grup: "medikal", img: "medikal", k: "Bel, boyun, sırt ve omuz bölgesindeki kas gerginliği ve tutulmaya yönelik, bölgesel ve kontrollü basınçla uygulanan masaj." },
      { id: "bel", ad: "Bel Ağrısı İçin Masaj", grup: "medikal", img: "medikal", k: "Bel bölgesindeki kas gerginliği ve tutulmaya; bel ve kalça çevresindeki kaslara odaklanan uygulama." },
      { id: "boyun-omuz", ad: "Boyun ve Omuz Masajı", grup: "medikal", img: "anti-stres", k: "Boyun, ense ve omuz kaslarındaki gerginliğe odaklanan masaj. Uzun saatler bilgisayar başında olanlar için." },
      { id: "sirt", ad: "Sırt Ağrısı İçin Masaj", grup: "medikal", img: "medikal", k: "Kürek kemikleri arası, sırt ve omuz çevresindeki kaslarda gerginlik ve tutulmaya odaklanan masaj." },
      { id: "tutulma", ad: "Boyun Tutulması ve Kas Gerginliği Masajı", grup: "medikal", img: "anti-stres", k: "Boyun tutulması ve ense sertliği için hafif-orta basınçla uygulanan masaj." },
      { id: "derin", ad: "Derin Doku Masajı", grup: "medikal", img: "refleks", k: "Kasların derin katmanlarına yavaş ve güçlü hareketlerle uygulanan masaj." },
      { id: "tetik", ad: "Tetik Nokta Masajı", grup: "medikal", img: "medikal", k: "Kaslarda düğümlenme hissi veren hassas noktalara odaklanan, noktasal basınçlı uygulama." },
      { id: "spor", ad: "Spor Masajı", grup: "spor", img: "refleks", k: "Spor öncesi hazırlık ya da antrenman sonrası toparlanma için kas gruplarına odaklanan masaj." },
      { id: "tabanca", ad: "Masaj Tabancası ile Kas Gevşetme", grup: "spor", img: "sporcu", k: "Perküsyon masaj tabancasıyla sırt, bacak, kalça ve omuzda kas gevşetme uygulaması." },
      { id: "sicak-tas", ad: "Sıcak Taş Masajı", grup: "rahatlama", img: "sicak-tas", k: "Isıtılmış pürüzsüz taşlarla, sıcaklığın kasları gevşetmesine yardımcı olan rahatlatıcı masaj." },
      { id: "klasik", ad: "Klasik Rahatlatıcı Masaj", grup: "rahatlama", img: "anti-stres", k: "Tüm vücuda uygulanan, orta basınçlı, rahatlamaya odaklı klasik masaj." },
      { id: "cift", ad: "Çift Masajı (Aynı Odada 2 Kişi)", grup: "cift", img: "cift", k: "İki kişinin aynı odada, aynı anda masaj aldığı deneyim." }
    ],
    semtler: [
      { ad: "Liman", lat: 36.8550, lng: 30.6149 },
      { ad: "Hurma", lat: 36.8575, lng: 30.5999 },
      { ad: "Sarısu", lat: 36.8423, lng: 30.5919 },
      { ad: "Uncalı", lat: 36.8821, lng: 30.6259 },
      { ad: "Arapsuyu", lat: 36.8754, lng: 30.6494 },
      { ad: "Gürsu", lat: 36.8628, lng: 30.6331 },
      { ad: "Altınkum", lat: 36.8652, lng: 30.6373 },
      { ad: "Pınarbaşı", lat: 36.8837, lng: 30.6520 },
      { ad: "Muratpaşa merkez", lat: 36.8866, lng: 30.7030 },
      { ad: "Kepez", lat: 36.9176, lng: 30.7150 },
      { ad: "Lara", lat: 36.8491, lng: 30.8321 },
      { ad: "Havalimanı", lat: 36.8999, lng: 30.7982 }
    ]
  };
  V.waLink = function (mesaj) { return "https://wa.me/" + V.wa + "?text=" + encodeURIComponent(mesaj); };
  V.tl = function (n) { return n.toLocaleString("tr-TR") + " TL"; };
  V.mesafe = function (a, b) {
    var R = 6371, r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lng - a.lng) * r;
    var x = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
    return 2 * R * Math.asin(Math.sqrt(x));
  };
  V.ics = function (baslik, bas, dk, aciklama) {
    function f(d) { return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); }
    var bit = new Date(bas.getTime() + dk * 60000);
    var t = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//BB Vita Premium//Randevu//TR", "BEGIN:VEVENT",
      "UID:" + Date.now() + "@bbvitapremium", "DTSTAMP:" + f(new Date()), "DTSTART:" + f(bas), "DTEND:" + f(bit),
      "SUMMARY:" + baslik, "LOCATION:" + V.adres.replace(/,/g, "\\,"), "DESCRIPTION:" + aciklama,
      "BEGIN:VALARM", "TRIGGER:-PT2H", "ACTION:DISPLAY", "DESCRIPTION:" + baslik, "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([t], { type: "text/calendar" }));
    a.download = "bb-vita-randevu.ics";
    document.body.appendChild(a); a.click(); a.remove();
  };
  return V;
})();
