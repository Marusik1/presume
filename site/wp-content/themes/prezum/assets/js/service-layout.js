(function(){
 const headings=document.querySelectorAll('.direction-hero h1,.service-situation h1');
 if(!headings.length)return;
 const canvas=document.createElement('canvas');
 const context=canvas.getContext('2d');
 function fit(el) {
  el.style.removeProperty('font-size');
  const style=getComputedStyle(el);
  const size=parseFloat(style.fontSize);
  context.font=style.font;
  const longest=Math.max(...el.textContent.trim().split(/\s+/).map(word=>context.measureText(word).width));
  const width=el.clientWidth;
  if(longest>width && width>0)el.style.fontSize=Math.max(30,Math.floor(size*width/longest))+'px';
 }
 document.fonts.ready.then(()=>headings.forEach(fit));
 const observer=new ResizeObserver(entries=>entries.forEach(entry=>fit(entry.target)));
 headings.forEach(el=>observer.observe(el));
})();
