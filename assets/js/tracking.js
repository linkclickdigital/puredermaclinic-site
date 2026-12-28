/* Amoraa Clinic: analytics and ad tracking.
   - Google tag (gtag.js) for Google Analytics 4: G-605MCFNR13 (new property, 28 Dec 2026; the old site's was G-CXYFT2ZLMG)
   - Meta Pixel: 317103810841196
   UK PECR / GDPR: nothing is stored until the visitor accepts.
   - Google Consent Mode v2 starts with everything denied. Before consent, GA4 sends only cookieless pings.
   - The Meta Pixel loads only after Accept.
   - The choice is kept in localStorage ("pd-consent") and can be changed from "Cookie settings" in the footer.
   - Clicks on booking, WhatsApp, phone, email and map links, and call-back requests, are sent to GA4 only after Accept.
     Each event says what was clicked and where on the page. Never add names, numbers, messages or treatments.
   Tags load only on the clinic's live domains, so local and review traffic doesn't skew the reports.
   To test elsewhere, add ?pd_tracking=1 to the URL. */
(function () {
  'use strict';
  var GA_ID = 'G-605MCFNR13';
  var PIXEL_ID = '317103810841196';
  var KEY = 'pd-consent';
  var live = /(^|\.)(amoraaclinic|puredermaclinic)\.com$/.test(location.hostname) || /[?&]pd_tracking=1\b/.test(location.search);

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

  /* Click events. One listener covers every link, including links added by main.js. */
  var AREAS = [['.utility', 'top_strip'], ['.site-header', 'header'], ['.sheet', 'mobile_menu'], ['.bookbar-wrap', 'mobile_bar'],
    ['.hero', 'hero'], ['.page-head', 'page_top'], ['.contact-ways', 'contact_options'], ['.closing-actions', 'closing'], ['.closing', 'footer']];
  var SECTIONS = ['results', 'reviews', 'treatments', 'doctor', 'faq', 'visit', 'prices'];
  function area(el) {
    for (var i = 0; i < AREAS.length; i++) if (el.closest(AREAS[i][0])) return AREAS[i][1];
    var s = el.closest('section[id]');
    return s && SECTIONS.indexOf(s.id) !== -1 ? s.id : 'page';
  }
  function track(name, params) { if (choice === 'granted') gtag('event', name, params); }
  function eventFor(a) {
    var h = a.getAttribute('href') || '';
    if (/^tel:/i.test(h)) return 'phone_click';
    if (/^mailto:/i.test(h)) return 'email_click';
    if (/(^|\.)aestheticnursesoftware\.com$/.test(a.hostname)) return 'book_click';
    if (a.hostname === 'wa.me') return 'whatsapp_click';
    if (a.hostname === 'search.google.com' && a.pathname.indexOf('/local/reviews') === 0) return 'reviews_click';
    if (/(^|\.)google\.com$/.test(a.hostname) && a.pathname.indexOf('/maps') === 0) return 'directions_click';
    return null;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    var name = a && eventFor(a);
    if (name) track(name, { placement: area(a) });
  }, true);
  /* main.js announces a completed call-back form. "whatsapp" means WhatsApp was opened, not that the message was sent. */
  document.addEventListener('callback-request', function (e) { track('callback_request', { method: e.detail.method }); });

  function decide(v) {
    choice = v;
    save(v);
    gtag('consent', 'update', googleConsent(v));
    if (v === 'granted') { if (pixelLoaded && window.fbq) fbq('consent', 'grant'); else loadPixel(); }
    else if (pixelLoaded && window.fbq) fbq('consent', 'revoke');
    hide();
  }

  /* Cookie bar */
  var bar, opener = null; /* opener: the "Cookie settings" button that opened the bar. Stays null when the bar opens by itself. */
  function show() { if (bar) { bar.hidden = false; } }
  function hide() {
    if (!bar) return;
    var back = bar.contains(document.activeElement) ? opener : null;
    bar.hidden = true;
    opener = null;
    /* Return keyboard focus without moving the page: the button is in the footer. */
    if (back) back.focus({ preventScroll: true });
  }
  function wire() {
    bar = document.getElementById('consent');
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
