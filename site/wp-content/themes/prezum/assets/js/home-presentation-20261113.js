(function () {
 var page = document.querySelector('.prezum-home');
 if (!page || page.classList.contains('prezum-home-test')) return;
 var peopleImages = ['01','02','03','04','05','06'];
 peopleImages.forEach(function (number, index) {
  var card = page.querySelector('[data-help-visual="all-' + index + '"]');
  if (card) card.dataset.lazyBackground = 'url(/wp-content/themes/prezum/assets/images/help-approved/people-' + number + '.webp)';
 });
 var businessImages = { 6:'business-01-screen.webp', 8:'business-03.jpg', 9:'business-04-screen.webp', 10:'business-05.webp', 11:'business-06-screen.webp' };
 Object.keys(businessImages).forEach(function (index) {
  var card = page.querySelector('[data-help-visual="all-' + index + '"]');
  if (card) card.dataset.lazyBackground = 'url(/wp-content/themes/prezum/assets/images/help-approved/' + businessImages[index] + ')';
 });
 var specials = page.querySelector('.home-specials');
 if (specials) {
  specials.className = 'island-specials';
  specials.setAttribute('aria-labelledby','home-specials-title');
  specials.innerHTML = '<div class="island-shell"><header class="island-section-head"><p>Отдельные направления</p><h2 id="home-specials-title">Помощь в особых ситуациях</h2><em>Социально значимые случаи, где особенно важны сроки, документы и аккуратная правовая позиция.</em></header><div class="island-specials-grid"><a href="/specialnye-napravleniya/nko-otchetnost-minyust/" class="island-special"><figure><img src="/wp-content/themes/prezum/assets/images/help-approved/ministry-of-justice-screen.webp" alt="Здание Министерства юстиции Российской Федерации" loading="lazy" decoding="async"></figure><p>Для некоммерческих организаций</p><h3>Электронная отчётность НКО в Минюст</h3><span>Поможем подготовить отчётность, проверить сведения и сопроводить электронную подачу.</span><b>Подробнее об услуге →</b></a><a href="/specialnye-napravleniya/pomoshch-postradavshim-ot-bpla/" class="island-special"><figure><img src="/wp-content/themes/prezum/assets/images/help-approved/damaged-house.webp" alt="Разрушенное здание — иллюстрация повреждения имущества" loading="lazy" decoding="async"></figure><p>Помощь пострадавшим</p><h3>Юридическая помощь пострадавшим от атак БПЛА</h3><span>Поможем разобраться с фиксацией ущерба, получением положенных выплат и защитой права на возмещение вреда.</span><b>Порядок получения помощи →</b></a></div></div>';
 }
 var roles = {
  'type-section': '.prezum-proof__header h2, .help-directions__header h2, .island-section-head h2, .prezum-media > .prezum-shell > h2, .prezum-contact h2',
  'type-card': '.prezum-practice-card:not(.prezum-practice-card--years) h3, .help-visual-card h3, .island-special h3, .prezum-media-dialog h2, .prezum-contact-panel h2, .prezum-contact-panel h3, .cookie-banner h2',
  'type-body': '.prezum-proof .prezum-lead, .help-directions__header > div, .island-section-head em, .island-special > span, .prezum-request-form > p, .cookie-banner p',
  'type-small': '.prezum-practice-card p, .prezum-practice-card--years em, .help-visual-card > div > span, .prezum-footer small, .prezum-copy, .prezum-consent span, .prezum-contact-panel__note span',
  'type-lead': '.prezum-contact > .prezum-shell > p',
  'type-label': '.prezum-proof__header p, .prezum-practice-card small, .help-directions__header > p, .help-audience-group > p, .help-visual-card p, .island-section-head p, .island-special > p, .prezum-contact-details dt',
  'type-ui': '.prezum-nav a, .prezum-button, .prezum-phone, .prezum-lang, .prezum-proof__header > a, .prezum-practice-card > div > span, .help-audience-all, .help-visual-card b, .island-special > b, .prezum-media-more, .prezum-footer a, .prezum-footer address, .prezum-cookie-settings, .prezum-form-toggle, .cookie-banner > a',
  'type-practice': '.help-audience-row b',
  'type-number': '.help-audience-row > span',
  'type-metric': '.prezum-practice-card--years b',
  'type-metric-label': '.prezum-practice-card--years h3'
 };
 Object.keys(roles).forEach(function (role) {
  page.querySelectorAll(roles[role]).forEach(function (element) { element.classList.add(role); });
 });
 function loadBackground(element) {
  if (element && element.dataset.lazyBackground) {
   element.style.backgroundImage = element.dataset.lazyBackground;
   delete element.dataset.lazyBackground;
  }
 }
 var helpVisuals = page.querySelector('.help-audience-visuals');
 function loadActivePractice() {
  if (helpVisuals && helpVisuals.dataset.inView === 'true') loadBackground(helpVisuals.querySelector('.help-visual-card.is-active'));
 }
 page.addEventListener('prezum:help-change', loadActivePractice);
 if ('IntersectionObserver' in window) {
  var imagesObserver = new IntersectionObserver(function (entries) {
   entries.forEach(function (entry) {
    if (!entry.isIntersecting) return;
    if (entry.target === helpVisuals) { helpVisuals.dataset.inView = 'true'; loadActivePractice(); }
    else loadBackground(entry.target);
    imagesObserver.unobserve(entry.target);
   });
  }, { rootMargin: '600px 0px' });
  page.querySelectorAll('.prezum-practice-card[data-lazy-background]').forEach(function (card) { imagesObserver.observe(card); });
  if (helpVisuals) imagesObserver.observe(helpVisuals);
 } else {
  page.querySelectorAll('[data-lazy-background]').forEach(loadBackground);
 }
 var motion = window.matchMedia('(prefers-reduced-motion: reduce)');
 if (motion.matches || !('IntersectionObserver' in window)) return;
 var observer = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
   if (entry.isIntersecting) {
    entry.target.classList.add('is-revealed');
    observer.unobserve(entry.target);
   }
  });
 }, { threshold: .06 });
 page.querySelectorAll('main > section:not(.prezum-hero)').forEach(function (section) {
  var parts = section.querySelectorAll('.prezum-proof__header, .prezum-lead, .prezum-practice-card, .help-directions__header, .help-audience-list, .help-audience-visuals, .island-section-head, .island-special, .prezum-media > .prezum-shell, .prezum-contact > .prezum-shell');
  parts.forEach(function (element, index) {
   if (element.getBoundingClientRect().top < innerHeight) return;
   element.classList.add('prezum-reveal');
   element.style.setProperty('--reveal-delay', Math.min(index, 3) * 90 + 'ms');
   observer.observe(element);
  });
 });
 page.addEventListener('focusin', function (event) {
  var target = event.target.closest('.prezum-reveal');
  if (target) { target.classList.add('is-revealed'); observer.unobserve(target); }
 });
 motion.addEventListener('change', function () {
  if (!motion.matches) return;
  page.querySelectorAll('.prezum-reveal').forEach(function (element) { element.classList.add('is-revealed'); });
  observer.disconnect();
 });
})();
