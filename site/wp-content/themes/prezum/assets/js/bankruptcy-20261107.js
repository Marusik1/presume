(function(){
  var aside=document.querySelector('.bp-detail-layout > aside');
  if(!aside)return;
  var title=aside.querySelector('h2'),nav=aside.querySelector('nav');
  if(!title||!nav)return;
  var details=document.createElement('details'),summary=document.createElement('summary');
  details.className='bp-related-nav';summary.textContent=title.textContent;
  details.appendChild(summary);details.appendChild(nav);title.remove();aside.appendChild(details);
  var mobile=window.matchMedia('(max-width: 800px)');
  function layout(){details.open=!mobile.matches;}
  layout();if(mobile.addEventListener)mobile.addEventListener('change',layout);
})();
