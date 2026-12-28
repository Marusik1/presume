(function(){
 if(document.documentElement.lang!=='en')return;
 var count=document.querySelector('[data-material-count]');
 if(count) {
  function update(){var text=count.textContent;var next=text.replace('Найдено материалов: ','Articles found: ').replace('Материалы не найдены','No articles found');if(next!==text)count.textContent=next;}
  new MutationObserver(update).observe(count,{childList:true});update();
 }
})();
