lucide.createIcons()
const $=s=>document.querySelector(s)
const get=k=>localStorage.getItem('devtrilha:'+k)
const save=(k,v)=>localStorage.setItem('devtrilha:'+k,v)
document.body.classList.toggle('light',get('light')==='true')
$('#theme').onclick=()=>save('light',document.body.classList.toggle('light'))
let n=0
for(let i=1;i<=4;i++) if(get(i)){
 n++
 document.querySelectorAll('nav a')[i].append(' ✓')
}
$('progress').value=n
$('#percent').textContent=n*25+'%'
$('#count').textContent=n+' de 4 módulos'
if($('#done')) $('#done').onclick=()=>{save(page,1);location.href=urls[page+1]}
if(!page&&n){
 const a=$('.hero a')
 a.href=urls[[1,2,3,4].find(i=>!get(i))||5]
 a.firstChild.textContent=n===4?'Ir ao laboratório':'Continuar trilha'
}
document.querySelectorAll('[type=checkbox]').forEach(c=>{
 c.checked=get(c.id)==='true'
 c.onchange=()=>save(c.id,c.checked)
})
const forms=[...document.querySelectorAll('[data-answer]')]
function score(){ $('#score').textContent=forms.filter(f=>get(f.dataset.answer)).length+' de 6 resolvidas'}
forms.forEach(f=>{
 const a=f.dataset.answer
 const out=f.nextElementSibling
 if(get(a))out.textContent='✓ Já resolvida'
 score()
 f.onsubmit=e=>{
  e.preventDefault()
  const v=f.querySelector('input').value.trim()
  if(v===a||(a==='trim'&&['trim()','.trim()','campo.value.trim()'].includes(v))){
   save(a,1);out.textContent='✓ Correto!';score()
  }else out.textContent='Revise a resposta e tente novamente. A resolução está abaixo.'
 }
})
