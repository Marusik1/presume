(function () {
 var page = document.querySelector('.prezum-internal');
 if (!page) return;
 var roles = {
  'type-display': 'main h1, .internal-hero h1',
  'type-section': 'main h2, .internal-cta h2',
  'type-card': 'main h3, .internal-articles h2, .material-card h2, .materials-card h2, .material-article__body h2, .internal-team h2, .internal-feature h2, .prezum-contact-panel h2, .prezum-contact-panel h3, .cookie-banner h2',
  'type-body': 'main p, main li, main td, main label, .internal-cta p, .cookie-banner p, .prezum-request-form > p',
  'type-small': '.internal-crumbs, .internal-footer small, .prezum-consent span, .prezum-contact-panel__note span, time',
  'type-ui': '.internal-nav a, .internal-button, .internal-phone, .internal-lang, main button, .internal-tabs button, .internal-filters button, .internal-footer a, .internal-footer address, .prezum-button, .prezum-cookie-settings, .prezum-form-toggle',
  'type-label': '.internal-hero .internal-crumbs, main header > p:first-child, .materials-header__eyebrow, .material-card__category, .materials-card__category, .prezum-contact-details dt',
  'type-practice': '.internal-faq button, .service-direction-faq button, .industry-accordion button, .prices-list h3, .price-calculator h3'
 };
 function applyRoles() {
  Object.keys(roles).forEach(function (role) {
   page.querySelectorAll(roles[role]).forEach(function (element) {
    if (role === 'type-label' && element.textContent.trim().length > 90) return;
    element.classList.add(role);
   });
  });
 }
 applyRoles();
 var motion = window.matchMedia('(prefers-reduced-motion: reduce)');
 if (!motion.matches && 'IntersectionObserver' in window) {
  var observer = new IntersectionObserver(function(entries) {
   entries.forEach(function(entry) {
    if (entry.isIntersecting) { entry.target.classList.add('is-revealed'); observer.unobserve(entry.target); }
   });
  }, {threshold:0, rootMargin:'0px 0px -24px 0px'});
  page.querySelectorAll('main section, main .internal-feature, main .material-card, main .materials-card, main .practice-card, .internal-cta').forEach(function(element) {
   if (element.closest('[hidden]') || element.querySelector('section') || element.getBoundingClientRect().top < innerHeight) return;
   element.classList.add('site-reveal'); observer.observe(element);
  });
  page.addEventListener('focusin', function(event) {
   var target = event.target.closest('.site-reveal');
   if (target) { target.classList.add('is-revealed'); observer.unobserve(target); }
  });
  function showAll() { page.querySelectorAll('.site-reveal').forEach(function(element) { element.classList.add('is-revealed'); }); }
  motion.addEventListener('change', function() { if (motion.matches) { showAll(); observer.disconnect(); } });
  window.addEventListener('beforeprint', showAll);
  window.addEventListener('hashchange', showAll);
 }
 var content = page.querySelector('main');
 if (content) new MutationObserver(applyRoles).observe(content, {childList:true,subtree:true});
})();
