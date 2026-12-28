(function () {
	var page = document.querySelector('.prezum-home-test');
	if (!page) return;

	var proof = page.querySelector('.prezum-proof');
	var help = page.querySelector('[data-home-help]');
	var specials = page.querySelector('.home-specials');
	if (!proof || !help || !specials) return;

	proof.innerHTML =
		'<div class="prezum-shell">' +
			'<header class="island-section-head island-section-head--split">' +
				'<div><p>Адвокатская практика</p><h2>Опыт, который можно проверить</h2><span aria-hidden="true"></span><em>Факты, судебные процессы и многолетняя практика — без общих обещаний.</em></div>' +
				'<a href="/dela/">Посмотреть судебную практику →</a>' +
			'</header>' +
			'<div class="island-proof-grid">' +
				'<a class="island-proof-card island-proof-card--years" href="/o-nas/" style="background-image:url(/wp-content/themes/prezum/assets/images/home/sivtsev-vrazhek-43.jpg)"><div><b>20<sup>+</sup></b><h3>лет практики</h3><p>Коллегия работает с 2003 года</p><span>О коллегии →</span></div></a>' +
				'<a class="island-proof-card island-proof-card--photo" href="/dela/" style="background-image:url(/wp-content/themes/prezum/assets/images/home/echr-hearing.jpg)"><div><small>Международная практика</small><h3>Опыт представительства в Европейском суде</h3><p>Опыт работы с обеспечительными мерами и международными механизмами защиты.</p><span>Подробнее о практике →</span></div></a>' +
				'<a class="island-proof-card island-proof-card--photo" href="/dela/ali-feruz/" style="background-image:url(/wp-content/themes/prezum/assets/images/home/ali-feruz-court.jpg)"><div><small>Публичное дело</small><h3>Дело Али Феруза</h3><p>Судебная защита по делу, получившему широкий общественный резонанс.</p><span>Подробнее о деле →</span></div></a>' +
			'</div>' +
		'</div>';

	var groups = {
		people: {
			label: 'Физическим лицам',
			more: 'Все услуги для физических лиц →',
			moreHref: '/otrasli-prava/',
			items: [
				['Уголовные дела', '/ugolovnye-dela/', 'Защита при задержании, на следствии и в суде.', 'criminal-defense.jpg'],
				['Семейные споры и алименты', '/semejnye-dela/', 'Развод, дети, алименты и раздел имущества.', 'family-law.jpg'],
				['Наследственные дела', '/nasledstvennye-dela/', 'Документы, сроки, споры наследников и судебная защита.', 'inheritance-documents.jpg'],
				['Недвижимость и жилищные споры', '/zhilishchnye-spory/', 'Сделки, регистрация, выселение и право пользования жильем.', 'real-estate-dispute.jpg'],
				['Трудовые и страховые споры', '/otrasli-prava/', 'Защита прав работника, выплаты и споры со страховщиками.', 'labor-insurance.jpg'],
				['Защита авторских прав', '/avtorskoe-pravo/', 'Незаконное использование произведений, договоры и споры с издательствами.', 'copyright-law.jpg']
			]
		},
		business: {
			label: 'Бизнесу',
			more: 'Все услуги для бизнеса →',
			moreHref: '/otrasli-prava/',
			items: [
				['Арбитражные и корпоративные споры', '/arbitrazhnye-spory/', 'Договорные и корпоративные конфликты, взыскание и защита позиции.', 'arbitration.jpg'],
				['Экономические преступления', '/ugolovnye-dela/', 'Правовая защита руководителей и собственников в сложных проверках.', 'economic-risks.jpg'],
				['Банкротство', '/otrasli-prava/', 'Оценка рисков, документы и стратегия защиты интересов кредитора или должника.', 'corporate-conflict.jpg'],
				['Налоговые споры', '/materialy/kak-obzhalovat-reshenie-nalogovoy-inspektsii/', 'Обжалование решений инспекции и защита позиции компании.', 'tax-dispute.jpg'],
				['Юридическое сопровождение бизнеса', '/biznes/soprovozhdenie-sdelok/', 'Сделки, договоры, переговоры и ежедневная правовая поддержка.', 'contracts.jpg'],
				['Интеллектуальная собственность', '/avtorskoe-pravo/', 'Авторские права, лицензии, контент и деловая репутация.', 'intellectual-property.jpg']
			]
		}
	};

	help.className = 'island-help';
	help.setAttribute('aria-labelledby', 'island-help-title');
	help.innerHTML =
		'<div class="island-shell">' +
			'<header class="island-section-head island-section-head--dark"><p>Юридическая помощь</p><h2 id="island-help-title">С чем мы помогаем</h2><span aria-hidden="true"></span><em>Выберите свою ситуацию — покажем подходящую практику и порядок действий.</em></header>' +
			'<div class="island-help-layout">' +
				'<div class="island-help-list">' +
					'<div class="island-help-tabs" role="tablist" aria-label="Тип обращения">' +
						'<button type="button" class="is-active" role="tab" aria-selected="true" data-island-group="people"><span>01</span> Физическим лицам</button>' +
						'<button type="button" role="tab" aria-selected="false" data-island-group="business"><span>02</span> Бизнесу</button>' +
					'</div>' +
					'<div class="island-help-rows"></div>' +
					'<a class="island-help-more" href="/otrasli-prava/">Все услуги для физических лиц →</a>' +
				'</div>' +
				'<a class="island-help-visual" href="/ugolovnye-dela/"><img alt="" loading="lazy" decoding="async"><div><p>Практика / 01</p><h3></h3><span></span><b>Подробнее →</b></div></a>' +
			'</div>' +
		'</div>';

	var activeGroup = 'people';
	var activeIndex = 0;
	var hoverTimer = null;
	var visualRequest = 0;
	var mobile = window.matchMedia('(max-width: 820px)');
	var rowsBox = help.querySelector('.island-help-rows');
	var more = help.querySelector('.island-help-more');
	var visual = help.querySelector('.island-help-visual');
	var visualImg = visual.querySelector('img');
	var nextImg = document.createElement('img');
	nextImg.alt = '';
	nextImg.setAttribute('aria-hidden', 'true');
	nextImg.className = 'island-help-image-next';
	visual.insertBefore(nextImg, visual.firstChild);
	var visualMeta = visual.querySelector('p');
	var visualTitle = visual.querySelector('h3');
	var visualText = visual.querySelector('span');
	var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

	function itemNumber(index) {
		return String(index + 1).padStart(2, '0');
	}

	function setVisual(index) {
		var item = groups[activeGroup].items[index];
		activeIndex = index;
		rowsBox.querySelectorAll('[data-island-index]').forEach(function (row) {
			var active = Number(row.getAttribute('data-island-index')) === index;
			row.classList.toggle('is-active', active);
			row.querySelector('button').setAttribute('aria-expanded', String(active));
			row.querySelector('.island-help-detail').hidden = !active || !mobile.matches;
		});
		var nextSrc = '/wp-content/themes/prezum/assets/images/help-new/' + item[3];
		var request = ++visualRequest;
		var preload = new Image();
		preload.onload = function () {
			if (request !== visualRequest) return;
			var incoming = nextImg;
			incoming.src = nextSrc;
			incoming.alt = item[0];
			incoming.style.opacity = '1';
			visualImg.style.opacity = '0';
			visualImg = incoming;
			nextImg = visual.querySelector('img') === incoming ? visual.querySelectorAll('img')[1] : visual.querySelector('img');
			visual.href = item[1];
			visualMeta.textContent = 'Практика / ' + itemNumber(index);
			visualTitle.textContent = item[0];
			visualText.textContent = item[2];
		};
		preload.src = nextSrc;
	}

	function renderRows() {
		var data = groups[activeGroup];
		rowsBox.innerHTML = data.items.map(function (item, index) {
			return '<div class="island-help-row" data-island-index="' + index + '">' +
				'<a class="island-help-desktop-link" href="' + item[1] + '"><span>' + itemNumber(index) + '</span><b>' + item[0] + '</b><i aria-hidden="true">→</i></a>' +
				'<button class="island-help-trigger" type="button" aria-expanded="false" aria-controls="island-detail-' + index + '"><span>' + itemNumber(index) + '</span><b>' + item[0] + '</b><i aria-hidden="true">+</i></button>' +
				'<div class="island-help-detail" id="island-detail-' + index + '" hidden><img src="/wp-content/themes/prezum/assets/images/help-new/' + item[3] + '" alt="" loading="lazy" decoding="async"><p>' + item[2] + '</p><a href="' + item[1] + '">Подробнее →</a></div>' +
			'</div>';
		}).join('');
		more.href = data.moreHref;
		more.textContent = data.more;
		setVisual(0);
		rowsBox.querySelectorAll('[data-island-index]').forEach(function (row) {
			var index = Number(row.getAttribute('data-island-index'));
			row.addEventListener('pointerenter', function (event) {
				if (mobile.matches || event.pointerType === 'touch') return;
				window.clearTimeout(hoverTimer);
				hoverTimer = window.setTimeout(function () { setVisual(index); }, 100);
			});
			row.addEventListener('pointerleave', function () { window.clearTimeout(hoverTimer); });
			row.querySelector('.island-help-desktop-link').addEventListener('focus', function () {
				window.clearTimeout(hoverTimer);
				setVisual(index);
			});
			row.querySelector('button').addEventListener('click', function () {
				if (row.classList.contains('is-active')) {
					row.classList.remove('is-active');
					row.querySelector('button').setAttribute('aria-expanded', 'false');
					row.querySelector('.island-help-detail').hidden = true;
				} else {
					setVisual(index);
				}
			});
		});
	}

	help.querySelectorAll('[data-island-group]').forEach(function (tab) {
		tab.addEventListener('click', function () {
			window.clearTimeout(hoverTimer);
			activeGroup = tab.getAttribute('data-island-group');
			help.querySelectorAll('[data-island-group]').forEach(function (item) {
				var active = item === tab;
				item.classList.toggle('is-active', active);
				item.setAttribute('aria-selected', String(active));
			});
			renderRows();
		});
		tab.addEventListener('keydown', function (event) {
			if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
			event.preventDefault();
			var tabs = Array.from(help.querySelectorAll('[data-island-group]'));
			var target = event.key === 'Home' ? tabs[0] : event.key === 'End' ? tabs[1] : tabs.find(function (candidate) { return candidate !== tab; });
			target.click();
			target.focus();
		});
	});
	help.addEventListener('keydown', function (event) {
		if (event.key === 'Escape') {
			window.clearTimeout(hoverTimer);
			rowsBox.querySelectorAll('[data-island-index]').forEach(function (row) {
				row.classList.remove('is-active');
				row.querySelector('button').setAttribute('aria-expanded', 'false');
				row.querySelector('.island-help-detail').hidden = true;
			});
		}
	});
	mobile.addEventListener('change', function () { setVisual(activeIndex); });
	renderRows();

	specials.className = 'island-specials';
	specials.setAttribute('aria-labelledby', 'island-specials-title');
	specials.innerHTML =
		'<div class="island-shell">' +
			'<header class="island-section-head"><p>Отдельные направления</p><h2 id="island-specials-title">Помощь в особых ситуациях</h2><span aria-hidden="true"></span><em>Социально значимые случаи, где особенно важны сроки, документы и аккуратная правовая позиция.</em></header>' +
			'<div class="island-specials-grid">' +
				'<a href="/specialnye-napravleniya/" class="island-special"><figure><img src="/wp-content/themes/prezum/assets/images/help-new/contracts.jpg" alt="" loading="lazy" decoding="async"></figure><p>Для некоммерческих организаций</p><h3>Электронная отчетность НКО в Минюст</h3><span>Поможем подготовить отчетность, проверить сведения и сопроводить электронную подачу.</span><b>Подробнее об услуге →</b></a>' +
				'<a href="/materialy/ushcherb-posle-ataki-bpla/" class="island-special"><figure><img src="/wp-content/themes/prezum/assets/images/help-new/real-estate-dispute.webp" alt="" loading="lazy" decoding="async"></figure><p>Помощь пострадавшим</p><h3>Юридическая помощь пострадавшим от атак БПЛА</h3><span>Поможем разобраться с фиксацией ущерба, получением положенных выплат и защитой права на возмещение вреда.</span><b>Порядок получения помощи →</b></a>' +
			'</div>' +
		'</div>';

	[proof, help, specials].forEach(function (section, index) {
		var label = section.querySelector('.island-section-head p');
		label.textContent = '0' + (index + 1) + ' / ' + label.textContent;
	});
	proof.querySelectorAll('.island-proof-card--photo').forEach(function (card) {
		var image = document.createElement('span');
		image.className = 'island-proof-image';
		image.style.backgroundImage = card.style.backgroundImage;
		card.style.backgroundImage = 'none';
		card.prepend(image);
	});
	if (!reduceMotion.matches && 'IntersectionObserver' in window) {
		var observer = new IntersectionObserver(function (entries) {
			entries.forEach(function (entry) {
				if (entry.isIntersecting) {
					entry.target.classList.add('is-visible');
					observer.unobserve(entry.target);
				}
			});
		}, { threshold: .08 });
		[proof, help, specials].forEach(function (section) {
			section.querySelectorAll('.island-section-head, .island-proof-card, .island-help-list, .island-help-visual, .island-special').forEach(function (element, index) {
				if (element.getBoundingClientRect().top < window.innerHeight) return;
				element.setAttribute('data-island-reveal', '');
				element.style.setProperty('--reveal-delay', Math.min(index, 3) * 90 + 'ms');
				observer.observe(element);
			});
		});
		reduceMotion.addEventListener('change', function () {
			if (reduceMotion.matches) {
				page.querySelectorAll('[data-island-reveal]').forEach(function (element) { element.classList.add('is-visible'); });
				observer.disconnect();
			}
		});
	}

	var typeRoles = {
		'type-section': '.island-section-head h2, .prezum-media > .prezum-shell > h2, .prezum-contact h2',
		'type-card': '.island-proof-card--photo h3, .island-help-visual h3, .island-special h3, .prezum-media-dialog h2, .prezum-contact-panel h2, .prezum-contact-panel h3, .cookie-banner h2',
		'type-body': '.island-section-head em, .island-special > span, .island-help-detail p, .prezum-contact-panel__lead, .prezum-request-form > p, .cookie-banner p',
		'type-small': '.island-proof-card p, .island-help-visual > div > span, .prezum-footer small, .prezum-copy, .prezum-consent span, .prezum-contact-panel__note span',
		'type-lead': '.prezum-contact > .prezum-shell > p',
		'type-label': '.island-section-head p, .island-proof-card small, .island-special > p, .island-help-visual p, .prezum-contact-details dt',
		'type-ui': '.prezum-nav a, .prezum-button, .prezum-phone, .prezum-lang, .island-section-head a, .island-proof-card > div > span, .island-help-tabs button, .island-help-more, .island-help-detail a, .island-help-visual b, .island-special > b, .prezum-media-more, .prezum-footer a, .prezum-footer address, .prezum-cookie-settings, .prezum-form-toggle, .prezum-contact-panel__link, .cookie-banner > a',
		'type-practice': '.island-help-desktop-link b, .island-help-trigger b',
		'type-number': '.island-help-desktop-link > span, .island-help-trigger > span, .island-help-tabs button span',
		'type-metric': '.island-proof-card--years b',
		'type-metric-label': '.island-proof-card--years h3'
	};
	function applyTypeRoles() {
		Object.keys(typeRoles).forEach(function (role) {
			page.querySelectorAll(typeRoles[role]).forEach(function (element) { element.classList.add(role); });
		});
	}
	applyTypeRoles();
	new MutationObserver(applyTypeRoles).observe(rowsBox, { childList: true });
})();
