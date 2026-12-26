/* Cookie choice + late loading of Google Analytics, Microsoft Clarity and AdSense.
   All ids and switches come from #pd-config (built from src/_data/site.json). Choice: localStorage "pd_consent". */
(function () {
  'use strict';
  var el = document.getElementById('pd-config'); if (!el) return;
  var C = JSON.parse(el.textContent), KEY = 'pd_consent', saved = null, tz = '', loaded = {}, ready = false;
  try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && typeof s.ads === 'boolean') saved = s.ads; } catch (e) {}
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  var europe = /^Europe\//.test(tz) || /^Atlantic\/(Reykjavik|Madeira|Canary|Azores|Faroe)$/.test(tz);
  var googleAsks = europe && C.googleCmp && C.adsOn;     // Google's certified message handles Europe
  function allowed() { return europe ? saved === true : saved !== false; }
  function script(src, attrs) {
    if (loaded[src]) return; loaded[src] = 1;
    var t = document.createElement('script'); t.async = true; t.src = src;
    for (var k in attrs || {}) t.setAttribute(k, attrs[k]);
    document.head.appendChild(t);
  }
  function load() {
    if (!ready) return;
    if (C.gtm && allowed()) {
      window.dataLayer = window.dataLayer || [];
      if (!loaded.gtm) { loaded.gtm = 1; window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' }); }
      script('https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(C.gtm));
    }
    if (C.ga4 && allowed()) {
      window.dataLayer = window.dataLayer || [];
      if (!window.gtag) { window.gtag = function () { window.dataLayer.push(arguments); }; window.gtag('js', new Date()); window.gtag('config', C.ga4); }
      script('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(C.ga4));
    }
    if (C.clarity && allowed()) {
      window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
      script('https://www.clarity.ms/tag/' + encodeURIComponent(C.clarity));
    }
    // The AdSense script is in <head> with ad requests paused; a choice that allows ads releases them.
    if (C.adsOn && (allowed() || googleAsks)) (window.adsbygoogle = window.adsbygoogle || []).pauseAdRequests = 0;
  }
  function start() { if (ready) return; ready = true; load(); }
  // A tap on the cookie banner is a choice, not a reason to start loading.
  function touched(e) { if (e.target && e.target.closest && e.target.closest('#pd-consent')) return; start(); }
  ['scroll', 'pointerdown', 'keydown', 'touchstart'].forEach(function (n) { window.addEventListener(n, touched, { passive: true }); });
  function later() { setTimeout(start, 4000); }
  if (document.readyState === 'complete') later(); else window.addEventListener('load', later);

  function close() { var b = document.getElementById('pd-consent'); if (b) b.remove(); }
  function choose(v) {
    var before = allowed(); saved = v;
    try { localStorage.setItem(KEY, JSON.stringify({ ads: v, ts: Date.now() })); } catch (e) {}
    close();
    if (!v && before) location.reload(); else { ready = true; load(); }
  }
  function banner() {
    if (document.getElementById('pd-consent')) return;
    var b = document.createElement('div');
    b.id = 'pd-consent'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Cookie choice');
    b.className = 'fixed left-3 right-3 bottom-3 sm:right-auto max-w-lg rounded-xl p-4 shadow-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-body-sm text-body-sm';
    b.style.zIndex = '2147483000';
    b.innerHTML = '<p class="mb-3">We use cookies for analytics and advertising. Allow them? You can change this any time under "Cookie settings" at the bottom of the page. <a class="underline" href="/cookie-policy/">Cookie Policy</a></p>' +
      '<div class="flex gap-2"><button type="button" data-v="1" class="px-4 py-2 rounded-lg bg-primary text-on-primary font-label-md">Accept</button>' +
      '<button type="button" data-v="0" class="px-4 py-2 rounded-lg border border-outline-variant font-label-md">Reject</button></div>';
    b.addEventListener('click', function (e) { var v = e.target.getAttribute('data-v'); if (v) choose(v === '1'); });
    document.body.appendChild(b);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#cookie-settings"]'); if (!a) return;
    e.preventDefault();
    if (googleAsks && window.googlefc && window.googlefc.showRevocationMessage) window.googlefc.callbackQueue.push(window.googlefc.showRevocationMessage);
    else banner();
  });
  if (saved === null && !googleAsks && (C.banner === 'all' || (C.banner === 'europe' && europe))) banner();
})();
