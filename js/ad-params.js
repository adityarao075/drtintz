/*
 * Carry Google Ads click IDs and UTM tags from doctortintz.com over to the
 * booking site. The gtag cross-domain linker (set in each page's <head>) handles
 * Google's own cookie; this passes the raw parameters explicitly as well, so the
 * booking site can read them from its URL.
 *
 * - Values are remembered for the browser session (sessionStorage), so a visitor
 *   who lands on one page with ?gclid=... and books from another still carries it.
 * - Only links to bookdoctortintz.com (with or without www) are touched, and a
 *   parameter a link already has is never overwritten.
 * - Everything is wrapped in try/catch: if anything fails, the Book buttons keep
 *   their original href.
 */
(function () {
  try {
    var KEYS = ['gclid', 'gbraid', 'wbraid', 'utm_source', 'utm_medium', 'utm_campaign'];
    var STORE = 'dt_ad_params';
    var HOSTS = { 'bookdoctortintz.com': 1, 'www.bookdoctortintz.com': 1 };

    var saved = {};
    try { saved = JSON.parse(sessionStorage.getItem(STORE) || '{}') || {}; } catch (e) { saved = {}; }

    var incoming = new URLSearchParams(location.search);
    var changed = false;
    for (var i = 0; i < KEYS.length; i++) {
      var v = incoming.get(KEYS[i]);
      if (v) { saved[KEYS[i]] = v; changed = true; }
    }
    if (changed) { try { sessionStorage.setItem(STORE, JSON.stringify(saved)); } catch (e) {} }

    var active = [];
    for (var j = 0; j < KEYS.length; j++) { if (saved[KEYS[j]]) active.push(KEYS[j]); }
    if (!active.length) return; // no ad parameters this session: leave every link untouched

    function decorate(a) {
      try {
        var url = new URL(a.getAttribute('href'), location.href);
        if (!HOSTS[url.hostname.toLowerCase()]) return;
        var touched = false;
        for (var k = 0; k < active.length; k++) {
          if (!url.searchParams.has(active[k])) { url.searchParams.set(active[k], saved[active[k]]); touched = true; }
        }
        if (touched) a.setAttribute('href', url.toString());
      } catch (e) {}
    }

    function run() {
      var links = document.querySelectorAll('a[href*="bookdoctortintz.com"]');
      for (var n = 0; n < links.length; n++) decorate(links[n]);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
    else run();
  } catch (e) {}
})();
