(function () {
 'use strict';
 var english = document.documentElement.lang.indexOf('en') === 0;
 var status = new URLSearchParams(location.search).get('contact_status');
 var messages = english ? {
  sent: 'Your enquiry has been submitted. If the matter is urgent, please call +7 (499) 703-02-01.',
  error: 'Your enquiry could not be sent. Please try again or call +7 (499) 703-02-01.',
  invalid: 'Please check your name, phone number and consent before submitting.'
 } : {
  sent: 'Заявка отправлена. Если вопрос срочный, позвоните: +7 (499) 703-02-01.',
  error: 'Не удалось отправить заявку. Повторите попытку или позвоните: +7 (499) 703-02-01.',
  invalid: 'Проверьте имя, телефон и согласие на обработку данных перед отправкой.'
 };
 if (Object.prototype.hasOwnProperty.call(messages, status)) {
  var notice = document.createElement('div');
  notice.className = 'prezum-submit-status';
  notice.setAttribute('role', status === 'sent' ? 'status' : 'alert');
  notice.tabIndex = -1;
  notice.textContent = messages[status];
  var main = document.querySelector('main');
  if (main) { main.prepend(notice); notice.focus(); }
 }
 document.querySelectorAll('form[method="post"]').forEach(function (form) {
  if (!form.querySelector('input[name="site_language"]')) {
   var language = document.createElement('input');
   language.type = 'hidden'; language.name = 'site_language'; language.value = english ? 'en' : 'ru'; form.append(language);
  }
  form.addEventListener('submit', function (event) {
   if (form.dataset.submitting === 'true') { event.preventDefault(); return; }
   var analyticsConsent = form.querySelector('input[name="analytics_consent"]');
   if (!analyticsConsent) { analyticsConsent = document.createElement('input'); analyticsConsent.type = 'hidden'; analyticsConsent.name = 'analytics_consent'; form.append(analyticsConsent); }
   try { analyticsConsent.value = localStorage.getItem('prezum_cookie_choice') === 'accepted' ? 'accepted' : 'essential'; } catch (_) { analyticsConsent.value = 'essential'; }
   form.dataset.submitting = 'true'; form.setAttribute('aria-busy', 'true');
   form.querySelectorAll('[type="submit"]').forEach(function (button) { button.disabled = true; });
  });
 });
 window.addEventListener('pageshow', function () {
  document.querySelectorAll('form[data-submitting]').forEach(function (form) {
   delete form.dataset.submitting; form.removeAttribute('aria-busy');
   form.querySelectorAll('[type="submit"]').forEach(function (button) { button.disabled = false; });
  });
 });
})();
