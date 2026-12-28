(()=>{
const bar=document.createElement('div'),dialog=document.createElement('dialog'),key='core-note:'+document.body.dataset.review
bar.id='draftbar';dialog.id='draftnote'
bar.innerHTML='<a href="/review.html">Все 393 страницы</a><button type="button">Заметка к странице</button>'
dialog.innerHTML='<b></b><textarea rows="6" placeholder="Что изменить?"></textarea><p>Заметка сохранится только в этом браузере.</p><button>Сохранить</button> <button>Закрыть</button>'
dialog.querySelector('b').textContent=document.body.dataset.label
document.body.append(bar,dialog)
const note=dialog.querySelector('textarea')
bar.querySelector('button').onclick=()=>{note.value=localStorage.getItem(key)||'';dialog.showModal()}
dialog.querySelector('button').onclick=()=>{localStorage.setItem(key,note.value.trim());dialog.close()}
dialog.lastElementChild.onclick=()=>dialog.close()
})()
