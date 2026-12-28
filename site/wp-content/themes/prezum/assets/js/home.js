(function(){
 var toggle=document.querySelector('.prezum-menu-toggle'), nav=document.querySelector('.prezum-nav');
 if(toggle&&nav){
  toggle.addEventListener('click',function(){var open=toggle.getAttribute('aria-expanded')==='true';toggle.setAttribute('aria-expanded',String(!open));nav.classList.toggle('open',!open)});
  nav.addEventListener('click',function(event){if(event.target.closest('a')){toggle.setAttribute('aria-expanded','false');nav.classList.remove('open')}});
 }
 var mediaButton=document.querySelector('.prezum-media-more'),mediaDialog=document.querySelector('.prezum-media-dialog');if(mediaButton&&mediaDialog){var closeMedia=function(){mediaDialog.hidden=true;mediaButton.setAttribute('aria-expanded','false');mediaButton.focus()};mediaButton.addEventListener('click',function(){mediaDialog.hidden=false;mediaButton.setAttribute('aria-expanded','true');mediaDialog.querySelector('.prezum-media-dialog__close').focus()});mediaDialog.querySelectorAll('[data-media-close]').forEach(function(button){button.addEventListener('click',closeMedia)});document.addEventListener('keydown',function(event){if(event.key==='Escape'&&!mediaDialog.hidden)closeMedia()})}
 var contactPanel=document.getElementById('contact-panel'),lastContactTrigger=null;
 function openContact(event){if(event)event.preventDefault();if(!contactPanel)return;lastContactTrigger=document.activeElement;document.documentElement.classList.add('prezum-modal-open');if(typeof contactPanel.showModal==='function'){contactPanel.showModal()}else{contactPanel.setAttribute('open','open')}var first=contactPanel.querySelector('a,button,input,textarea');if(first)first.focus()}
 function closeContact(){if(!contactPanel)return;if(typeof contactPanel.close==='function'){contactPanel.close()}else{contactPanel.removeAttribute('open')}document.documentElement.classList.remove('prezum-modal-open');if(lastContactTrigger&&lastContactTrigger.focus)lastContactTrigger.focus()}
 document.querySelectorAll('[data-contact-open]').forEach(function(button){button.addEventListener('click',openContact)});
 document.querySelectorAll('[data-contact-close]').forEach(function(button){button.addEventListener('click',closeContact)});
 if(contactPanel){contactPanel.addEventListener('click',function(event){if(event.target===contactPanel)closeContact()});contactPanel.addEventListener('close',function(){document.documentElement.classList.remove('prezum-modal-open')})}
 var formToggle=document.querySelector('[data-contact-form-toggle]'),contactForm=document.querySelector('[data-contact-form]');
 if(formToggle&&contactForm)formToggle.addEventListener('click',function(){var isHidden=contactForm.hidden;contactForm.hidden=!isHidden;formToggle.setAttribute('aria-expanded',String(isHidden));if(isHidden){var input=contactForm.querySelector('input:not([type=hidden])');if(input)input.focus()}});
 var homeHelp=document.querySelector('[data-home-help]');
 if(homeHelp){
  var helpTabs=Array.prototype.slice.call(homeHelp.querySelectorAll('[data-help-group]'));
  var helpPanels=Array.prototype.slice.call(homeHelp.querySelectorAll('[data-help-panel]'));
  var mobileHelp=window.matchMedia('(max-width: 900px)');
  homeHelp.querySelectorAll('[data-help-card]').forEach(function(row){
   if(!row.getAttribute('data-help-summary')){
    var visual=homeHelp.querySelector('[data-help-visual="'+row.getAttribute('data-help-card')+'"] span');
    if(visual)row.setAttribute('data-help-summary',visual.textContent.trim());
   }
  });
  var setHelpVisual=function(key){
   homeHelp.querySelectorAll('[data-help-card]').forEach(function(row){row.classList.toggle('is-active',row.getAttribute('data-help-card')===key);});
   homeHelp.querySelectorAll('[data-help-visual]').forEach(function(card){card.classList.toggle('is-active',card.getAttribute('data-help-visual')===key);});
   homeHelp.dispatchEvent(new CustomEvent('prezum:help-change',{bubbles:true}));
  };
  var activateFirst=function(key){var first=homeHelp.querySelector('[data-help-panel="'+key+'"] [data-help-card]');if(first)setHelpVisual(first.getAttribute('data-help-card'));};
  helpTabs.forEach(function(tab){
   tab.addEventListener('click',function(){
    var key=tab.getAttribute('data-help-group');
    helpTabs.forEach(function(item){var active=item===tab;item.classList.toggle('is-active',active);item.setAttribute('aria-pressed',String(active));});
    helpPanels.forEach(function(panel){panel.classList.toggle('is-active',panel.getAttribute('data-help-panel')===key);});
    activateFirst(key);
   });
  });
  homeHelp.querySelectorAll('[data-help-card]').forEach(function(row){
   var activate=function(){setHelpVisual(row.getAttribute('data-help-card'));};
   row.addEventListener('mouseenter',activate);
   row.addEventListener('focus',activate);
   row.addEventListener('click',function(event){if(mobileHelp.matches&&!row.classList.contains('is-active')){event.preventDefault();activate();}});
  });
  homeHelp.addEventListener('keydown',function(event){
   if(event.key==='Escape'){var panel=homeHelp.querySelector('[data-help-panel].is-active');if(panel){var first=panel.querySelector('[data-help-card]');if(first){setHelpVisual(first.getAttribute('data-help-card'));first.focus();}}}
  });
 }
 var cookieBanner=document.querySelector('[data-cookie-banner]');if(cookieBanner&&!localStorage.getItem('prezum_cookie_choice')){cookieBanner.hidden=false;}document.querySelectorAll('[data-cookie-choice]').forEach(function(button){button.addEventListener('click',function(){localStorage.setItem('prezum_cookie_choice',button.getAttribute('data-cookie-choice'));if(cookieBanner){cookieBanner.hidden=true;}});});document.querySelectorAll('[data-cookie-settings]').forEach(function(button){button.addEventListener('click',function(){if(cookieBanner){cookieBanner.hidden=false;cookieBanner.querySelector('[data-cookie-choice]')?.focus();}});});
})();
