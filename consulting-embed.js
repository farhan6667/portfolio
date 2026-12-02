/* Sizes the consulting frame to its content and passes theme changes into it. */
(function () {
  'use strict';
  var f = document.getElementById('cxFrame');
  if (!f) return;
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin || e.source !== f.contentWindow) return;
    var m = e.data;
    if (!m || typeof m !== 'object' || m.type !== 'cx-height') return;
    var h = Number(m.h);
    if (!isFinite(h)) return;
    h = Math.max(300, Math.min(4000, Math.round(h)));
    f.style.height = h + 'px';
  });
  function send() {
    var t = document.documentElement.getAttribute('data-theme');
    if (t !== 'light' && t !== 'dark') return;
    try { f.contentWindow.postMessage({ type: 'cx-theme', theme: t }, location.origin); } catch (e) {}
  }
  if (window.MutationObserver) {
    new MutationObserver(send).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }
  f.addEventListener('load', send);
})();
