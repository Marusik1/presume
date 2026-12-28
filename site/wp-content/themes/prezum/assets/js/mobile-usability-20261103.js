(function () {
 'use strict';
 var mobile=matchMedia('(max-width:800px)'),root=document.documentElement;
 var header=document.querySelector('body > .prezum-header,body > .internal-header');
 if(!header)return;
 var english=document.documentElement.lang.indexOf('en')===0;
 var toggle=header.querySelector('.prezum-menu-toggle,.internal-menu-toggle');
 var nav=header.querySelector('.prezum-nav,.internal-nav');
 var panel=document.getElementById('contact-panel');
 var banner=document.querySelector('[data-cookie-banner]');
 var lastFocus=null,menuOpen=false;
 document.body.classList.add('mobile-ui-ready');
 if(nav){nav.classList.add('mobile-unified-nav');if(!nav.id)nav.id='mobile-main-menu';}
 if(toggle&&nav)toggle.setAttribute('aria-controls',nav.id);
 function setMenu(open,restore){
  menuOpen=Boolean(open&&mobile.matches);root.classList.toggle('mobile-menu-active',menuOpen);
  if(toggle){toggle.setAttribute('aria-expanded',String(menuOpen));if(mobile.matches){toggle.textContent=menuOpen?(english?'Close ×':'Закрыть ×'):(english?'Menu ☰':'Меню ☰');toggle.setAttribute('aria-label',menuOpen?(english?'Close menu':'Закрыть меню'):(english?'Open menu':'Открыть меню'));}}
  if(nav){nav.classList.remove('open','is-open');}
  root.classList.remove('internal-menu-open');
  if(menuOpen){lastFocus=document.activeElement;var first=nav.querySelector('a');if(first)first.focus();}
  else if(restore&&lastFocus&&lastFocus.focus)lastFocus.focus();
 }
 document.addEventListener('click',function(event){
  if(!mobile.matches)return;
  if(toggle&&toggle.contains(event.target)){event.preventDefault();event.stopImmediatePropagation();setMenu(!menuOpen,true);return;}
  if(menuOpen&&nav&&nav.contains(event.target)&&event.target.closest('a,button'))setMenu(false,false);
 },true);
 document.addEventListener('keydown',function(event){
  if(!menuOpen)return;
  if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();setMenu(false,true);return;}
  if(event.key!=='Tab')return;
  var nodes=[toggle].concat(Array.prototype.slice.call(nav.querySelectorAll('a[href],button'))).filter(function(el){return el&&el.getClientRects().length;});
  var first=nodes[0],last=nodes[nodes.length-1];
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
 },true);
 var intro=document.querySelector('.direction-hero > div:first-child,.service-situation__hero');
 if(intro){var actions=document.createElement('div');actions.className='mobile-service-intro-actions';var phone=document.createElement('a');phone.href='tel:+74997030201';phone.textContent=english?'Call':'Позвонить';var request=document.createElement('button');request.type='button';request.textContent=english?'Enquiry':'Консультация';request.addEventListener('click',function(){var existing=document.querySelector('.mobile-contact-bar [data-mobile-request]');if(existing)existing.click();});actions.append(phone,request);intro.appendChild(actions);}
 // Existing contact handlers open the dialog; this enhances only the new request buttons.
 document.querySelectorAll('[data-mobile-request]').forEach(function(button){button.addEventListener('click',function(){
  if(panel&&!panel.open){var trigger=document.querySelector('[data-contact-open]:not([data-mobile-request])');if(trigger)trigger.click();}
  if(panel)panel.classList.add('mobile-request-mode');
  var form=panel&&panel.querySelector('[data-contact-form]'),formToggle=panel&&panel.querySelector('[data-contact-form-toggle]');
  if(form){form.hidden=false;if(formToggle)formToggle.setAttribute('aria-expanded','true');var input=form.querySelector('input[name=client_name]');if(input){input.focus();input.scrollIntoView({block:'nearest'});}}
 });});
 if(panel)panel.addEventListener('close',function(){panel.classList.remove('mobile-request-mode');});
 var summaries=[];
 document.querySelectorAll('.material-article').forEach(function(article){
  var hero=article.querySelector('.material-article__hero'),summary=article.querySelector('.material-article__summary'),toc=article.querySelector('.material-article__toc');
  if(!hero||!toc)return;
  var details=toc.querySelector('details');
  if(!details){details=document.createElement('details');var label=document.createElement('summary');label.textContent=english?'Contents':'Содержание статьи';while(toc.firstChild)details.appendChild(toc.firstChild);details.prepend(label);toc.appendChild(details);}
  if(!toc.id)toc.id='mobile-article-contents';
  var label=details.querySelector('summary');if(label)label.textContent=english?'Contents':'Содержание статьи';
  var items=[summary,toc].filter(Boolean).map(function(el){var placeholder=document.createComment('mobile reading position');el.before(placeholder);return {el:el,placeholder:placeholder};});
  summaries.push({hero:hero,items:items,details:details});
  toc.addEventListener('click',function(event){if(!mobile.matches)return;var link=event.target.closest('a[href^="#"]');if(!link)return;var target=document.getElementById(link.hash.slice(1));if(!target)return;event.preventDefault();details.open=false;history.replaceState(null,'',link.hash);requestAnimationFrame(function(){target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});});});
  var content=article.querySelector('.material-article__content');if(content){var back=document.createElement('a');back.href='#'+toc.id;back.className='mobile-toc-return';back.textContent=english?'Back to contents ↑':'К содержанию ↑';back.addEventListener('click',function(){details.open=true;});content.appendChild(back);}
 });
 function layout(){
  setMenu(false,false);
  summaries.forEach(function(item){var photo=item.hero.querySelector('figure,.material-article__document-hero');item.items.forEach(function(entry){if(mobile.matches)item.hero.insertBefore(entry.el,photo);else entry.placeholder.after(entry.el);});item.details.open=!mobile.matches;});
  updateCovered();
 }
 function updateCovered(){
  var dialogOpen=Array.prototype.some.call(document.querySelectorAll('dialog[open],[role=dialog]:not([hidden])'),function(el){return Boolean(el.getClientRects().length);});
  root.classList.toggle('mobile-ui-covered',dialogOpen||Boolean(banner&&!banner.hidden));
 }
 var observer=new MutationObserver(updateCovered);
 if(banner)observer.observe(banner,{attributes:true,attributeFilter:['hidden']});
 document.querySelectorAll('dialog,[role=dialog]').forEach(function(el){observer.observe(el,{attributes:true,attributeFilter:['open','hidden']});});
 function keyboard(){var active=document.activeElement,editable=active&&/^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName);var reduced=window.visualViewport&&visualViewport.height<innerHeight*.75;root.classList.toggle('mobile-keyboard-active',Boolean(editable||reduced));}
 document.addEventListener('focusin',keyboard);document.addEventListener('focusout',function(){setTimeout(keyboard,0);});
 if(window.visualViewport)visualViewport.addEventListener('resize',keyboard);
 if(mobile.addEventListener)mobile.addEventListener('change',layout);else mobile.addListener(layout);
 layout();
})();
