/* Gerçek görüntü videoları: [data-vid] kapsayıcılarına sessiz döngü video ekler; görünürken oynar, kaybolunca durur. */
(function(){
  var base=(document.currentScript&&document.currentScript.getAttribute('data-base'))||'../v5/assets/video/';
  var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting){var p=v.play&&v.play();if(p&&p.catch)p.catch(function(){})}else if(v.pause){v.pause()}})},{threshold:.3}):null;
  function make(n){var v=document.createElement('video');v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.setAttribute('aria-hidden','true');v.preload='none';v.poster=base+n+'.jpg';v.src=base+n+'.mp4';v.className='vidx';if(io)io.observe(v);return v}
  window.BuseVid={make:make};
  document.querySelectorAll('[data-vid]').forEach(function(c){
    var n=c.getAttribute('data-vid');var v=make(n);c.insertBefore(v,c.firstChild);
    if(c.hasAttribute('data-fit')){var im=c.querySelector('img:not(.inset)');var fit=function(){if(im&&im.clientHeight)v.style.height=im.clientHeight+'px'};if(im){im.style.opacity='0';im.addEventListener('load',fit);window.addEventListener('resize',fit);setTimeout(fit,300);setTimeout(fit,1200);if('ResizeObserver' in window)new ResizeObserver(fit).observe(im)}}
    if(c.hasAttribute('data-live')){var b=document.createElement('span');b.className='vid-live';b.textContent='Gerçek görüntü';c.appendChild(b)}
  });
})();
