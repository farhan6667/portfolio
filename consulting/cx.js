/* Consulting frame: theme, height reporting and reveals. Nothing is fetched. */
(function () {
  'use strict';
  var d = document.documentElement;
  function valid(t) { return t === 'light' || t === 'dark' ? t : null; }
  function stored() { try { return valid(localStorage.getItem('sfa-theme')); } catch (e) { return null; } }

  /* dark unless the visitor picked light on the portfolio */
  d.setAttribute('data-theme', stored() || 'dark');
  d.classList.add('js');

  var embedded = false;
  try { embedded = window.parent !== window && window.parent.location.origin === location.origin; } catch (e) { embedded = false; }
  if (embedded) d.classList.add('cx-embed');

  window.addEventListener('storage', function (e) {
    if (e.key === 'sfa-theme') d.setAttribute('data-theme', valid(e.newValue) || 'dark');
  });
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin || e.source !== window.parent) return;
    var m = e.data;
    if (!m || typeof m !== 'object' || m.type !== 'cx-theme') return;
    var t = valid(m.theme);
    if (t) d.setAttribute('data-theme', t);
  });

  function report() {
    if (!embedded) return;
    var main = document.getElementById('cx');
    if (!main) return;
    var h = Math.ceil(main.getBoundingClientRect().height);
    window.parent.postMessage({ type: 'cx-height', h: h }, location.origin);
  }

  document.addEventListener('DOMContentLoaded', function () {
    var main = document.getElementById('cx');
    report();
    window.addEventListener('load', report);
    if (window.ResizeObserver && main) new ResizeObserver(report).observe(main);

    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var items = document.querySelectorAll('[data-rv]');
    var marquee = document.querySelector('.cx-marquee');
    if (!('IntersectionObserver' in window) || reduce) {
      Array.prototype.forEach.call(items, function (el) { el.classList.add('in'); });
      if (marquee && !reduce) marquee.classList.add('run');
      return;
    }
    /* inside a same-origin frame the implicit root is the page's own viewport */
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    Array.prototype.forEach.call(items, function (el) { io.observe(el); });

    /* drift only while the wall is on screen */
    if (marquee) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { marquee.classList.toggle('run', en.isIntersecting); });
      }).observe(marquee);
    }
  });
})();
