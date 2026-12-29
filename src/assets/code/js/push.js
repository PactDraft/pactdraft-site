/* Web push opt-in. Settings come from #pd-push (src/_data/site.json). The browser prompt opens only from a tap on "Allow". */
(function () {
  'use strict';
  var el = document.getElementById('pd-push'); if (!el) return;
  var C = JSON.parse(el.textContent), SDK = 'https://www.gstatic.com/firebasejs/' + C.sdk + '/';
  var iOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var standalone = navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
  var able = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  var shown = false;
  function get(k) { try { return +localStorage.getItem(k) || 0; } catch (e) { return 0; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function days(t) { return (Date.now() - t) / 864e5; }

  function fcm() {
    return Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-messaging.js'), navigator.serviceWorker.register('/firebase-messaging-sw.js')])
      .then(function (r) {
        return navigator.serviceWorker.ready.then(function (reg) {
          var app = r[0].getApps().length ? r[0].getApp() : r[0].initializeApp(C.firebase);
          return { sdk: r[1], messaging: r[1].getMessaging(app), reg: reg };
        });
      });
  }
  function send(fid, action) {
    return fetch(C.registerUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fid: fid, action: action }) })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); });
  }
  function subscribe() {
    return fcm().then(function (f) {
      return new Promise(function (ok, fail) {
        f.sdk.onRegistered(f.messaging, function (fid) { send(fid, 'subscribe').then(function () { set('pd_push_ok', Date.now()); set('pd_push_fid', ''); try { localStorage.setItem('pd_push_fid', fid); } catch (e) {} ok(); }, fail); });
        f.sdk.register(f.messaging, { vapidKey: C.vapidKey, serviceWorkerRegistration: f.reg }).catch(fail);
      });
    });
  }
  function unsubscribe() {
    var fid = ''; try { fid = localStorage.getItem('pd_push_fid') || ''; } catch (e) {}
    set('pd_push_off', 1);
    return fcm().then(function (f) { return f.sdk.unregister(f.messaging); }).then(function () { if (fid) return send(fid, 'unsubscribe'); });
  }

  function card(text, yes, onYes) {
    var old = document.getElementById('pd-push-card'); if (old) old.remove();
    var b = document.createElement('div');
    b.id = 'pd-push-card'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'News alerts');
    b.className = 'fixed left-3 right-3 bottom-3 sm:right-auto max-w-lg rounded-xl p-4 shadow-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-body-sm text-body-sm';
    b.style.zIndex = '2147482000';
    b.innerHTML = '<div class="flex gap-3 mb-3"><img src="/assets/icons/icon-192.png" alt="" width="40" height="40" style="width:40px;height:40px;border-radius:8px"><p></p></div><div class="flex gap-2"></div>';
    b.querySelector('p').textContent = text;
    var row = b.lastChild;
    function button(label, cls, fn) { var x = document.createElement('button'); x.type = 'button'; x.textContent = label; x.className = 'px-4 py-2 rounded-lg font-label-md ' + cls; x.onclick = fn; row.appendChild(x); }
    if (yes) button(yes, 'bg-primary text-on-primary', onYes);
    button(yes ? 'Not now' : 'OK', 'border border-outline-variant', function () { set('pd_push_later', Date.now()); b.remove(); });
    document.body.appendChild(b);
  }
  function note(t) { card(t, null); }
  function allow() {
    // requestPermission must be the first thing the tap does, or the browser ignores it
    Notification.requestPermission().then(function (p) {
      if (p !== 'granted') { set('pd_push_later', Date.now()); document.getElementById('pd-push-card').remove(); return; }
      set('pd_push_off', 0);
      subscribe().then(function () { note('Alerts are on. You can turn them off with "News alerts" at the bottom of any page.'); },
        function (e) { console.warn('push', e); note('Alerts could not be switched on. Please try again later.'); });
    });
  }
  function offer(manual) {
    if (iOS && !standalone) return card('To get alerts on iPhone or iPad: tap Share, choose "Add to Home Screen", then open ' + C.name + ' from that icon.', null);
    if (!able) { if (manual) note('This browser does not support news alerts.'); return; }
    if (Notification.permission === 'denied') { if (manual) note('Notifications are blocked. Allow them for this site in your browser settings.'); return; }
    if (Notification.permission === 'granted' && !get('pd_push_off') && get('pd_push_ok')) {
      if (manual) card('News alerts are on for this browser.', 'Turn off', function () { unsubscribe().then(function () { note('Alerts are off.'); }, function () { note('Could not turn alerts off. Block notifications in your browser settings.'); }); });
      return;
    }
    card('Get ' + C.name + ' news alerts? Only a few important stories a day. Turn off any time.', 'Allow', allow);
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#push-alerts"]'); if (!a) return;
    e.preventDefault(); shown = true; offer(true);
  });
  // Returning subscribers: refresh the registration once a week.
  if (able && Notification.permission === 'granted' && !get('pd_push_off')) { if (days(get('pd_push_ok')) > 7) subscribe().catch(function (e) { console.warn('push', e); }); if (get('pd_push_ok')) return; }
  if (!able && !iOS) return;
  if (able && Notification.permission === 'denied') return;
  if (days(get('pd_push_later')) < C.cooldownDays) return;
  function trigger(e) {
    if (shown || (e.type === 'scroll' && window.scrollY < 300)) return;
    if (e.target && e.target.closest && e.target.closest('#pd-consent, a, button')) return;
    if (document.getElementById('pd-consent')) return;      // one box at a time
    shown = true; setTimeout(function () { offer(false); }, 1200);
  }
  window.addEventListener('scroll', trigger, { passive: true });
  document.addEventListener('click', trigger);
})();
