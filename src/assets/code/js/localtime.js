/* Shows every <time data-local> in the visitor's own time zone. Without JavaScript the UTC text stays. */
(function () {
  var tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return; }
  // The zone abbreviation (IST, EST, BST, AEDT) depends on the locale, so pick it from the time zone.
  var loc = /^Asia\/(Kolkata|Calcutta)$/.test(tz) ? 'en-IN' : /^Europe\//.test(tz) ? 'en-GB' : /^Australia\//.test(tz) ? 'en-AU' : /^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina)$/.test(tz) ? 'en-CA' : tz === 'Asia/Singapore' ? 'en-SG' : 'en-US';
  document.querySelectorAll('time[data-local]').forEach(function (t) {
    var d = new Date(t.getAttribute('datetime')); if (isNaN(d)) return;
    var p = {};
    new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }).formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
    var z = new Intl.DateTimeFormat(loc, { hour: 'numeric', timeZoneName: 'short' }).formatToParts(d).filter(function (x) { return x.type === 'timeZoneName'; })[0];
    t.textContent = p.day + ' ' + p.month + ' ' + p.year + ', ' + p.hour + ':' + p.minute + ' ' + p.dayPeriod + (z ? ' ' + z.value : '');
  });
})();
