/* Buse Ercel v5 — ortak betik: WhatsApp bağlantıları, sessiz video döngüleri, şube haritası */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var NUM = '905316297377';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* data-wa="mesaj" -> wa.me bağlantısı */
  $$('[data-wa]').forEach(function (a) {
    a.href = 'https://wa.me/' + NUM + '?text=' + encodeURIComponent(a.getAttribute('data-wa'));
    a.target = '_blank'; a.rel = 'noopener';
  });

  /* Sessiz video döngüleri: görününce oynar, çıkınca durur. data-src zorunlu, poster .jpg */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) {
        if (!v.getAttribute('src')) { v.src = v.dataset.src; }
        var p = v.play && v.play(); if (p && p.catch) p.catch(function () {});
      } else if (v.pause) { v.pause(); }
    });
  }, { threshold: 0.25, rootMargin: '120px 0px' }) : null;
  $$('video[data-src]').forEach(function (v) {
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true;
    v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.preload = 'none';
    if (reduce) { v.removeAttribute('autoplay'); return; }
    if (io) io.observe(v); else { v.src = v.dataset.src; v.play && v.play().catch(function () {}); }
  });

  /* Görünür olunca belirme: yalnız data-in işaretli öğelerde (her şey değil) */
  var ro = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } });
  }, { threshold: 0.15 }) : null;
  $$('[data-in]').forEach(function (el) { if (ro && !reduce) ro.observe(el); else el.classList.add('in'); });

  /* Şube haritası */
  var BR = [
    { id: 'kepez', n: 'Kepez · Antalya', il: 'antalya', ad: 'Emek Mah. Sakarya Bulvarı, Tekin Apt. No: 334/A, Kepez / Antalya', tel: '0531 629 73 77', lon: 30.71, lat: 36.93, durum: 'ana', maps: 'https://www.google.com/maps/search/?api=1&query=Buse+Ercel+Beauty+Wellness+Kepez+Antalya' },
    { id: 'alanya', n: 'Alanya', il: 'antalya', ad: 'Alanya / Antalya', tel: '0531 629 73 77', lon: 32.0, lat: 36.55, durum: 'yok' },
    { id: 'tarsus', n: 'Tarsus', il: 'mersin', ad: 'Tarsus / Mersin', tel: '0531 629 73 77', lon: 34.89, lat: 36.92, durum: 'yok' },
    { id: 'urfa', n: 'Şanlıurfa', il: 'sanliurfa', ad: 'Karaköprü, Mehmet Hafız Bulvarı, Güllübağ Mah. No: 119/B', tel: '0501 566 46 63', lon: 38.79, lat: 37.16, durum: 'teyit' },
    { id: 'aydin', n: 'Aydın', il: 'aydin', ad: 'Aydın', tel: '0531 629 73 77', lon: 27.84, lat: 37.85, durum: 'yok' }
  ];
  var DURUM = { ana: 'Ana şube', teyit: 'Adres teyit edilecek', yok: 'Açık adres için WhatsApp\'tan yazın' };
  var asc = function (t) { return t.toLowerCase().replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/i̇/g, 'i'); };
  var map = $('#harita');
  if (map) {
    var ns = 'http://www.w3.org/2000/svg';
    var list = $('#sube-liste'), info = $('#sube-bilgi'), ilg = $('#harita-il'), dots = $('#harita-nokta');
    var base = map.getAttribute('data-json') || '../assets/data/tr-iller.json';
    var nodes = {};
    function select(id) {
      var b = BR.filter(function (x) { return x.id === id; })[0];
      Object.keys(nodes).forEach(function (k) { var on = k === id; nodes[k].li.classList.toggle('on', on); if (nodes[k].c) nodes[k].c.classList.toggle('on', on); });
      $$('.il', ilg).forEach(function (p) { p.classList.toggle('sel', p.dataset.k === b.il); });
      var h = '<strong>' + b.n + '</strong><span>' + b.ad + '</span><em>' + DURUM[b.durum] + '</em>';
      h += '<span class="bl"><a data-wa="Merhaba, ' + b.n + ' şubesi için randevu almak istiyorum.">WhatsApp</a>';
      if (b.maps) h += '<a href="' + b.maps + '" target="_blank" rel="noopener">Yol tarifi</a>';
      h += '</span>';
      info.innerHTML = h;
      $$('[data-wa]', info).forEach(function (a) { a.href = 'https://wa.me/' + NUM + '?text=' + encodeURIComponent(a.getAttribute('data-wa')); a.target = '_blank'; a.rel = 'noopener'; });
    }
    BR.forEach(function (b) {
      var li = document.createElement('li');
      li.innerHTML = '<button type="button"></button>';
      $('button', li).innerHTML = '<b>' + b.n + '</b><small>' + (b.durum === 'ana' ? 'ana şube' : b.durum === 'teyit' ? 'teyit edilecek' : 'adres yakında') + '</small>';
      $('button', li).addEventListener('click', function () { select(b.id); });
      list.appendChild(li); nodes[b.id] = { li: li };
    });
    fetch(base).then(function (r) { return r.json(); }).then(function (M) {
      var X = function (lon) { return (lon - M.lon0) * M.k * M.sx; }, Y = function (lat) { return (M.lat1 - lat) * M.sx; };
      var have = {}; BR.forEach(function (b) { have[b.il] = 1; });
      map.setAttribute('viewBox', '0 0 ' + M.w + ' ' + M.h);
      M.il.forEach(function (il) { var k = asc(il.n), p = document.createElementNS(ns, 'path'); p.setAttribute('d', il.d); p.setAttribute('class', 'il' + (have[k] ? ' has' : '')); p.dataset.k = k; ilg.appendChild(p); });
      BR.forEach(function (b) {
        var c = document.createElementNS(ns, 'circle'); c.setAttribute('cx', X(b.lon)); c.setAttribute('cy', Y(b.lat)); c.setAttribute('r', 7); c.setAttribute('class', 'nk');
        c.addEventListener('click', function () { select(b.id); });
        var t = document.createElementNS(ns, 'title'); t.textContent = b.n; c.appendChild(t);
        dots.appendChild(c); nodes[b.id].c = c;
      });
      select('kepez');
    }).catch(function () { select('kepez'); });
  }
})();
