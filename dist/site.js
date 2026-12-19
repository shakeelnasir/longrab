(()=>{
 const mobile=document.querySelector('#phone-gifts'),desktop=document.querySelector('#desktop-gifts');
 if(!mobile||!desktop)return;
 const narrow=matchMedia('(max-width:599.98px)');
 function displayHero(){
  for(const template of [mobile,desktop]){
   const frame=template.parentElement;
   frame.replaceChildren(template);
   if((template===mobile)===narrow.matches)frame.append(template.content.cloneNode(true));
  }
 }
 displayHero();narrow.addEventListener('change',displayHero);
})();
(()=>{
const $=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function rotation(step,delay){
 let timer;
 function reset(){
  clearInterval(timer);
  if(!reduced.matches&&!document.hidden)timer=setInterval(()=>step(1),delay);
 }
 reduced.addEventListener('change',reset);
 window.addEventListener('pageshow',reset);
 document.addEventListener('visibilitychange',reset);
 reset();
 return dir=>{step(dir);reset()}
}
if($('rail')){
 const offers=[
 ['SAPPHIRE','last-chance'],['Ndure','sale'],['Asim Jofa','sale'],
 ['Alkaram Studio','last-chance'],['Limelight','new-on-sale'],['Edenrobe','women-sale']
 ];
 const rail=$('rail');
 for(const [name,collection] of offers){
  const store=stores.find(row=>row[0]===name);
  if(!store)continue;
  const link=document.createElement('a');
  link.href=new URL('/collections/'+collection,store[1]);
  link.target='_blank';link.rel='noopener';
  link.innerHTML='<b><i></i> ON SALE</b><strong></strong><span>Shop sale <svg class="lr-arrow" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path transform="rotate(-45 12 12)" d="M3 12h18m-7-7 7 7-7 7"/></svg></span>';
  link.querySelector('strong').textContent=store[0];
  rail.append(link);
 }
if($('next')){
 const children=[...rail.children];
 for(const card of children){
  const copy=card.cloneNode(true);copy.tabIndex=-1;copy.setAttribute('aria-hidden','true');rail.append(copy)
 }
 let visible=false,hover=false,touch=false,raf=0,previous=0,position=0,span=0,stride=0,resumeAt=0;
 function measure(){
  const first=children[0].getBoundingClientRect();
  stride=children[1].getBoundingClientRect().left-first.left;
  span=rail.children[children.length].getBoundingClientRect().left-first.left;
  position=rail.scrollLeft;
 }
 function render(t){
  raf=0;
  if(!visible||document.hidden||reduced.matches||hover||touch||rail.querySelector('a:focus-visible'))return;
  const dt=previous?Math.min(64,t-previous):0;
  previous=t;
  if(t<resumeAt||Math.abs(rail.scrollLeft-position)>1)position=rail.scrollLeft;
  if(span>0&&t>=resumeAt){
   position=(position+dt*.048)%span;
   rail.scrollLeft=position;
  }
  raf=requestAnimationFrame(render)
 }
 function restart(){
  cancelAnimationFrame(raf);
  previous=0;
  raf=requestAnimationFrame(render)
 }
 new ResizeObserver(()=>{measure();restart()}).observe(rail);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;restart()}).observe(rail);
 rail.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;restart()}});
 rail.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hover=false;restart()}});
 rail.addEventListener('touchstart',()=>{touch=true;restart()},{passive:true});
 for(const event of ['touchend','touchcancel','wheel'])rail.addEventListener(event,()=>{
  touch=false;resumeAt=performance.now()+900;restart()
 },{passive:true});
 for(const event of ['focusin','focusout'])rail.addEventListener(event,restart);
 document.addEventListener('visibilitychange',restart);
 reduced.addEventListener('change',restart);
 function shift(direction){
  measure();
  if(!span)return;
  position=(position+direction*stride+span)%span;
  rail.scrollLeft=position;
  restart();
 }
 $('prev').onclick=()=>shift(-1);
 $('next').onclick=()=>shift(1);
}
}
const art=document.querySelector('.print');
if(art){
 const scenes=[['home','Minar-e-Pakistan · Lahore'],['place0','Mazar-e-Quaid · Karachi'],['place1','Faisal Masjid · Islamabad'],['place2','Bab-e-Khyber · Jamrud'],['place3','Quaid-e-Azam Residency · Ziarat']];
 const images=scenes.map(([file])=>{const img=new Image();img.src='/media/'+file+'.webp';return img});
 let index=0,active=art;
 function change(direction){
  index=(index+direction+scenes.length)%scenes.length;
  const layer=art.cloneNode(true);
  layer.removeAttribute('aria-hidden');
  layer.className='print waiting next-print';
  layer.style.setProperty('--scene','url("'+images[index].src+'")');
  layer.setAttribute('aria-label',scenes[index][1]);
  $('place').textContent=scenes[index][1];
  const old=active;old.setAttribute('aria-hidden','true');
  old.after(layer);active=layer;
  layer.getBoundingClientRect();
  layer.classList.remove('waiting');
  setTimeout(()=>old.remove(),reduced.matches?0:1450)
 }
 const turn=rotation(change,3200);
 $('before').onclick=()=>turn(-1);$('after').onclick=()=>turn(1);

}
const faqs=document.querySelectorAll('.questions details');
faqs.forEach(item=>item.ontoggle=()=>{
 if(item.open)faqs.forEach(other=>{if(other!==item)other.open=false});
});
if('IntersectionObserver' in window){
 const watch=new IntersectionObserver(entries=>{
  for(const entry of entries)entry.target.classList.toggle('playing',entry.isIntersecting);
 },{threshold:0.25});
 document.querySelectorAll('.campaign').forEach(panel=>watch.observe(panel));
}
if($('estimate')){
 const amount=$('amount'), orders=$('orders');
 const money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
 function calculate(){
  const cents=Math.round(amount.valueAsNumber*100), count=orders.valueAsNumber;
  const valid=amount.validity.valid && orders.validity.valid && Number.isSafeInteger(cents) && cents>0 && Number.isSafeInteger(count) && count>0 && count<=Number.MAX_SAFE_INTEGER/3000;
  $('fee-lines').hidden=!valid;
  if(!valid){
   $('estimate').textContent='Enter a positive dollar amount with up to two decimal places and a whole number of orders above zero.';
   return;
  }
  const fee=Math.min(3000,Math.round(cents*(cents<10000?15:10)/100));
  const annual=fee*count, difference=annual-9900;
  $('unit-fee').textContent=money.format(fee/100)+' ('+Number((fee*100/cents).toFixed(2))+'%)';
  $('year-fee').textContent=money.format(annual/100);
  $('estimate').textContent=difference===0?'Both plans cost the same this year.':
   'Save '+money.format(Math.abs(difference)/100)+' a year '+(difference>0?'with annual membership.':'by paying per order.');
 }
 amount.oninput=orders.oninput=calculate;
 calculate();
}
if(document.body.classList.contains('join-page')&&location.search.includes('refer=1'))$('refer-friend').click();
})();
(()=>{
 const toggle=document.getElementById('wa-toggle'),card=document.getElementById('wa-card');
 if(!toggle)return;
 // Let underlying controls and footer copy stay readable on phones.
 const small=matchMedia('(max-width: 766px)');
 let scheduled=false;
 function checkOverlap(){
  scheduled=false;
  const box=toggle.getBoundingClientRect();
  const blocked=small.matches && card.hidden && document.activeElement!==toggle &&
   [[.5,.5],[.1,.5],[.5,.1],[.5,.9],[.9,.5]].some(([x,y])=>
    document.elementsFromPoint(box.left+x*box.width,box.top+y*box.height)
     .some(el=>!toggle.parentElement.contains(el)&&el.closest('input,textarea,select,button,a,summary,footer p,footer small,footer span,#benefits h3,#benefits p,#personal p,#work p,textarea,.legal,.caption,#suggestions')));
  toggle.style.visibility=blocked?'hidden':'';
 }
 function queueCheck(){
  if(!scheduled){scheduled=true;requestAnimationFrame(checkOverlap)}
 }
 for(const event of ['scroll','resize','focusin','focusout','load'])window.addEventListener(event,queueCheck,{passive:true});
 new ResizeObserver(queueCheck).observe(document.body);
 queueCheck();
 function setOpen(open,restore=false){
  queueCheck();
  card.hidden=!open;
  toggle.setAttribute('aria-expanded',String(open));
  if(open)card.querySelector('a').focus({preventScroll:true});
  else if(restore)toggle.focus({preventScroll:true})
 }
 toggle.onclick=()=>setOpen(card.hidden);
 document.getElementById('wa-close').onclick=()=>setOpen(false,true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!card.hidden)setOpen(false,true)});
 document.addEventListener('click',e=>{
  if(!card.hidden&&(!toggle.parentElement.contains(e.target)||e.target.closest('#register-parcel, #wa-card a')))setOpen(false)
 });
})();