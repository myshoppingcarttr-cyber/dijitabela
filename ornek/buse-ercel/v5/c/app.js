/* C: hikaye görüntüleyici (hizmet halkaları) */
(function () {
  'use strict';
  var S = window.SVC || [], el = document.getElementById('story');
  if (!el) return;
  var bar = el.querySelector('.sbar'), box = el.querySelector('.smed'), h = el.querySelector('.st h3'), p = el.querySelector('.st p'), btn = el.querySelector('.st .btn');
  var cur = 0, timer = null;
  function show(i) {
    cur = (i + S.length) % S.length;
    var s = S[cur];
    box.textContent = '';
    var m;
    if (s.vid) {
      m = document.createElement('video');
      m.src = '../assets/video/' + s.vid + '.mp4'; m.poster = '../assets/video/' + s.vid + '.jpg';
      m.muted = true; m.loop = true; m.playsInline = true; m.autoplay = true; m.setAttribute('playsinline', '');
      var pr = m.play && m.play(); if (pr && pr.catch) pr.catch(function () {});
    } else {
      m = document.createElement('img'); m.src = '../assets/img/' + s.img + '.webp'; m.alt = s.ad;
    }
    box.appendChild(m);
    h.textContent = s.ad; p.textContent = s.txt;
    btn.href = 'https://wa.me/905316297377?text=' + encodeURIComponent('Merhaba, ' + s.ad + ' için randevu almak istiyorum.');
    btn.target = '_blank'; btn.rel = 'noopener';
    bar.classList.remove('go'); void bar.offsetWidth; bar.classList.add('go');
    clearTimeout(timer); timer = setTimeout(function () { show(cur + 1); }, 6000);
  }
  function close() { el.hidden = true; box.textContent = ''; clearTimeout(timer); bar.classList.remove('go'); document.body.style.overflow = ''; }
  Array.prototype.forEach.call(document.querySelectorAll('.ring'), function (b) {
    b.addEventListener('click', function () { el.hidden = false; document.body.style.overflow = 'hidden'; show(+b.dataset.i); });
  });
  el.querySelector('.x').addEventListener('click', close);
  el.querySelector('.sn').addEventListener('click', function () { show(cur + 1); });
  el.querySelector('.sp').addEventListener('click', function () { show(cur - 1); });
  document.addEventListener('keydown', function (e) { if (el.hidden) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') show(cur + 1); if (e.key === 'ArrowLeft') show(cur - 1); });
})();
