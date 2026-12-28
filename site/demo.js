(()=>{
const nav=document.querySelector('header nav'), head=nav?.closest('header')
const mobile=matchMedia('(max-width: 950px)')
let current
function close(){if(current){current.a.setAttribute('aria-expanded','false');current.p.hidden=true;current=null}}
if(nav){
for(const a of nav.querySelectorAll('a')){
 const id={'Практика':'practice','Отрасли права':'areas'}[a.textContent.trim()]
 if(!id)continue
 const tpl=document.createElement('template');tpl.innerHTML=panels[id];const p=tpl.content.firstElementChild
 p.classList.add('demo-panel');document.body.append(p)
 a.setAttribute('aria-controls',id);a.setAttribute('aria-expanded','false')
 function open(){
  close();current={a,p};p.hidden=false;a.setAttribute('aria-expanded','true')
  if(mobile.matches){a.after(p);p.style.top=''}
  else{document.body.append(p);p.style.top=(a.getBoundingClientRect().bottom-1)+'px'}
 }
 a.addEventListener('pointerenter',e=>{if(!mobile.matches&&e.pointerType==='mouse')open()})
 window.addEventListener('click',e=>{if(!a.contains(e.target))return;e.preventDefault();e.stopImmediatePropagation();if(current?.a===a&&(mobile.matches||!e.detail))close();else open()},true)
 a.onkeydown=e=>{if(e.key===' '||e.key==='ArrowDown'){e.preventDefault();open();p.querySelector('a').focus()}}
}
document.addEventListener('pointermove',e=>{if(current&&!mobile.matches&&e.pointerType==='mouse'&&!current.p.contains(e.target)&&!current.a.contains(e.target)){const r=current.a.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom+3||e.clientX<r.left-3||e.clientX>r.right+3)close()}})
document.addEventListener('click',e=>{if(current&&!current.p.contains(e.target)&&!current.a.contains(e.target))close()},true)
document.addEventListener('keydown',e=>{if(current&&e.key==='Escape'){current.a.focus();close()}})
window.addEventListener('resize',close)
window.addEventListener('scroll',()=>{if(!mobile.matches)close()})
}
document.addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation();alert('Демонстрационная версия. Заявка не отправлена.')},true)
document.addEventListener('click',e=>{const a=e.target.closest('a[href="#"],a[href^="tel:"]');if(a&&/Позвонить|499|Call/.test(a.textContent)){e.preventDefault();e.stopImmediatePropagation();alert('Телефон коллегии +7 (499) 703-02-01. В демоверсии звонки отключены.')}},true)
})()

const gallery=document.querySelector('.practice-page #experience')
if(gallery){
 const sync=()=>gallery.hidden=!!document.querySelector('[data-practice-filter]:not([data-practice-filter=all])[aria-pressed=true]')
 document.addEventListener('click',()=>setTimeout(sync,0));window.addEventListener('load',sync);sync()
}
