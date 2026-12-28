(function () {
 'use strict';
 if(window.prezumPhoneNotificationsReady)return;
 window.prezumPhoneNotificationsReady=true;
 function eventId(){var bytes=new Uint8Array(16),filled=false;try{if(window.crypto&&crypto.getRandomValues){crypto.getRandomValues(bytes);filled=true;}}catch(_){}if(!filled)for(var i=0;i<bytes.length;i++)bytes[i]=Math.floor(Math.random()*256);return Array.prototype.map.call(bytes,function(x){return x.toString(16).padStart(2,'0');}).join('');}
 document.addEventListener('click',function(event){
  var target=event.target instanceof Element?event.target:null;
  var anchor=target&&target.closest('a[href]');if(!anchor||!/^tel:/i.test(anchor.getAttribute('href')||''))return;
  var area=anchor.closest('.mobile-contact-bar')?'mobile_bar':anchor.closest('header')?'header':anchor.closest('footer')?'footer':anchor.closest('dialog,[role=dialog]')?'dialog':'content';
  var body=JSON.stringify({event_id:eventId(),page:location.pathname,area:area});
  // No navigation delay, consent storage, visitor identifiers, query string or form data.
  try{if(navigator.sendBeacon&&navigator.sendBeacon('/phone-click.php',new Blob([body],{type:'application/json'})))return;}catch(_){}
  try{if(window.fetch)fetch('/phone-click.php',{method:'POST',body:body,headers:{'Content-Type':'application/json'},keepalive:true,credentials:'omit'}).catch(function(){});}catch(_){}
 });
})();
