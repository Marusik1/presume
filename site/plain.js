(()=>{
const guide=document.querySelector('.serviceguide'),panel=guide.querySelector('aside'),wide=matchMedia('(min-width:901px)');
function show(row){
 if(!wide.matches)return;
 guide.querySelector('.selected')?.classList.remove('selected');
 row.classList.add('selected');
 panel.replaceChildren(row.querySelector('.branchbody').cloneNode(true));
}
const rows=guide.querySelectorAll('.branch');
rows.forEach(row=>{
 const item=row.querySelector('summary');
 item.addEventListener('mouseenter',()=>{if(!panel.contains(document.activeElement))show(row)});
 item.addEventListener('focus',()=>show(row));
 item.addEventListener('click',e=>{if(wide.matches){e.preventDefault();show(row);panel.querySelector('a').focus({preventScroll:true})}});
});
function reset(){rows.forEach(row=>row.open=wide.matches);show(rows[0])}
wide.addEventListener('change',reset);reset();
})();