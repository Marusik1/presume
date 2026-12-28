(function () {
 'use strict';
 var id = 'G-71XCW7F1XC';
 var metrikaId = 114233822;
 if (window.prezumAnalyticsConsentReady) return;
 window.prezumAnalyticsConsentReady = true;
 var key = 'prezum_cookie_choice';
 var started = false;
 function choice() { try { return localStorage.getItem(key); } catch (_) { return null; } }
 function cleanUrl(value) {
  if (!value) return '';
  try { var url = new URL(value, location.origin); return url.origin + url.pathname; } catch (_) { return ''; }
 }
 function protectForms() {
  document.querySelectorAll('form').forEach(function(form) { form.classList.add('ym-hide-content','ym-disable-submit'); });
  document.querySelectorAll('input,textarea,[contenteditable="true"]').forEach(function(field) { field.classList.remove('ym-record-keys','ym-show-content'); field.classList.add('ym-disable-keys'); });
 }
 function startMetrika() {
  protectForms();
  window.prezumMetrikaId = metrikaId;
  window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
  window.ym.l = window.ym.l || Date.now();
  var source = 'https://mc.yandex.ru/metrika/tag.js?id=' + metrikaId;
  if (!document.getElementById('prezum-metrika') && !Array.prototype.some.call(document.scripts, function(s) { return s.src === source; })) {
   var tag = document.createElement('script'); tag.id = 'prezum-metrika'; tag.async = true; tag.src = source; document.head.appendChild(tag);
  }
  window.ym(metrikaId, 'init', {ssr:true,webvisor:true,clickmap:true,ecommerce:'dataLayer',referrer:cleanUrl(document.referrer),url:cleanUrl(location.href),accurateTrackBounce:true,trackLinks:true});
 }
 function metrikaGoal(name,params) {
  if (started && choice() === 'accepted' && window.ym && window.prezumMetrikaId === metrikaId) window.ym(metrikaId,'reachGoal',name,params || {});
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
  startMetrika();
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
  metrikaGoal('consultation_sent',{form_name:'consultation'});
 }
 function revoke() {
  window['ga-disable-' + id] = true;
  window.prezumMetrikaId = null;
  if (started && window.ym) window.ym(metrikaId,'destruct');
  document.cookie.split(';').forEach(function (item) {
   var name = item.split('=')[0].trim();
   if (name !== '_ga' && name.indexOf('_ga_') !== 0 && name.indexOf('_ym_') !== 0) return;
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
   metrikaGoal('phone_click',{link_area:area});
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
 protectForms();
 start();
})();
