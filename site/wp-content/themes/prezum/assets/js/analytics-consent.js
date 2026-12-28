(function () {
 'use strict';
 var id = 'G-71XCW7F1XC';
 var key = 'prezum_cookie_choice';
 var started = false;
 function choice() { try { return localStorage.getItem(key); } catch (_) { return null; } }
 function cleanUrl(value) {
  if (!value) return '';
  try { var url = new URL(value, location.origin); return url.origin + url.pathname; } catch (_) { return ''; }
 }
 function start() {
  if (started || choice() !== 'accepted') return;
  started = true;
  window['ga-disable-' + id] = false;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', {analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  window.gtag('consent', 'update', {analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  window.gtag('js', new Date());
  window.gtag('config', id, {
   send_page_view: false,
   allow_google_signals: false,
   allow_ad_personalization_signals: false,
   page_location: cleanUrl(location.href),
   page_referrer: cleanUrl(document.referrer)
  });
  window.gtag('event', 'page_view', {send_to:id,page_location:cleanUrl(location.href),page_referrer:cleanUrl(document.referrer),page_title:document.title});
  var script = document.createElement('script');
  script.id = 'prezum-ga4'; script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.appendChild(script);
  trackReceivedEnquiry();
 }
 function trackReceivedEnquiry() {
  if (choice() !== 'accepted' || !/^\/(?:en\/)?kontakty\/$/.test(location.pathname)) return;
  if (new URLSearchParams(location.search).get('contact_status') !== 'sent') return;
  var receipt = document.cookie.match(/(?:^|;\s*)prezum_lead_receipt=([a-f0-9]{32})(?:;|$)/);
  if (!receipt) return;
  // Consume the short-lived server receipt before queuing the event: reload cannot count it twice.
  document.cookie = 'prezum_lead_receipt=; Max-Age=0; path=/; SameSite=Lax; Secure';
  window.gtag('event', 'generate_lead', {send_to:id,form_name:'consultation',page_location:cleanUrl(location.href)});
 }
 function revoke() {
  window['ga-disable-' + id] = true;
  document.cookie.split(';').forEach(function (item) {
   var name = item.split('=')[0].trim();
   if (name !== '_ga' && name.indexOf('_ga_') !== 0) return;
   ['',location.hostname,'.'+location.hostname,'.prezum.ru'].forEach(function (domain) {
    document.cookie = name+'=; Max-Age=0; path=/'+(domain?'; domain='+domain:'')+'; SameSite=Lax';
   });
  });
  // Reload to unload the third-party tag rather than keep it running without consent.
  if (started) location.reload();
 }
 document.addEventListener('click', function (event) {
  var target = event.target instanceof Element ? event.target : null;
  if (!target) return;
  var phone = target.closest('a[href]');
  if (phone && /^tel:/i.test(phone.getAttribute('href') || '') && started && choice() === 'accepted' && !window['ga-disable-' + id]) {
   var area = phone.closest('header') ? 'header' : phone.closest('footer') ? 'footer' : phone.closest('[role="dialog"], dialog') ? 'dialog' : 'content';
   window.gtag('event', 'phone_click', {
    send_to: id,
    page_location: cleanUrl(location.href),
    link_area: area
   });
  }
  var button = target.closest('[data-cookie-choice]');
  if (!button) return;
  var value = button.getAttribute('data-cookie-choice');
  try { localStorage.setItem(key,value); } catch (_) { return; }
  if (value === 'accepted') start(); else revoke();
 });
 window.addEventListener('storage', function (event) {
  if (event.key !== key) return;
  if (event.newValue === 'accepted') start(); else revoke();
 });
 start();
})();
