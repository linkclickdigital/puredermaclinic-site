/* Amoraa Clinic: analytics and ad tracking, carried over from the old WordPress site.
   - Google tag (gtag.js) for Google Analytics 4: G-CXYFT2ZLMG
   - Meta Pixel: 317103810841196
   UK PECR / GDPR: nothing is stored until the visitor accepts.
   - Google Consent Mode v2 starts with everything denied. Before consent, GA4 sends only cookieless pings.
   - The Meta Pixel loads only after Accept.
   - The choice is kept in localStorage ("pd-consent") and can be changed from "Cookie settings" in the footer.
   Tags load only on the live domain, so local and review traffic doesn't skew the reports.
   To test elsewhere, add ?pd_tracking=1 to the URL. */
(function () {
  'use strict';
  var GA_ID = 'G-CXYFT2ZLMG';
  var PIXEL_ID = '317103810841196';
  var KEY = 'pd-consent';
  var live = /(^|\.)puredermaclinic\.com$/.test(location.hostname) || /[?&]pd_tracking=1\b/.test(location.search);

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* private mode: ask again next visit */ } }
  function googleConsent(state) {
    return { ad_storage: state, ad_user_data: state, ad_personalization: state, analytics_storage: state };
  }

  var choice = read(); /* 'granted', 'denied' or null (not asked yet) */
  var defaults = googleConsent('denied');
  defaults.wait_for_update = 500;
  gtag('consent', 'default', defaults);
  if (choice === 'granted') gtag('consent', 'update', googleConsent('granted'));

  if (live) {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA_ID);
  }

  var pixelLoaded = false;
  function loadPixel() {
    if (!live || pixelLoaded) return;
    pixelLoaded = true;
    /* Meta Pixel base code */
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0;
      t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', PIXEL_ID);
    fbq('track', 'PageView');
  }
  if (choice === 'granted') loadPixel();

  function decide(v) {
    save(v);
    gtag('consent', 'update', googleConsent(v));
    if (v === 'granted') { if (pixelLoaded && window.fbq) fbq('consent', 'grant'); else loadPixel(); }
    else if (pixelLoaded && window.fbq) fbq('consent', 'revoke');
    hide();
  }

  /* Cookie bar */
  var bar, opener;
  function show() { if (bar) { bar.hidden = false; } }
  function hide() { if (bar) { bar.hidden = true; if (opener && document.activeElement && bar.contains(document.activeElement)) opener.focus(); } }
  function wire() {
    bar = document.getElementById('consent');
    opener = document.getElementById('cookieSettings');
    if (!bar) return;
    bar.querySelectorAll('[data-consent]').forEach(function (b) {
      b.addEventListener('click', function () { decide(b.getAttribute('data-consent')); });
    });
    document.querySelectorAll('#cookieSettings, [data-open-cookies]').forEach(function (b) {
      b.addEventListener('click', function () { opener = b; show(); var first = bar.querySelector('button'); if (first) first.focus(); });
    });
    if (choice !== 'granted' && choice !== 'denied') show();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();
})();
