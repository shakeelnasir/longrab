(()=>{
'use strict';
const $ = id => document.getElementById(id);
const panel = $('panel'), view = $('view');
const offline = true;
const query = new URLSearchParams(location.search);
const clean = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
let bag = [], requestId = '', contact = {}, invite = query.get('ref') || '';
try {
  const stored = JSON.parse(localStorage.getItem('longrabbit-bag-1') || '{}');
  if (Array.isArray(stored.items)) bag = stored.items.filter(item => validLink(item.url)).slice(0,30);
  requestId = stored.requestId || '';
} catch {}
function validLink(raw) {
  try {
    let s = raw.trim();
    if (!s.includes('://')) s = 'https://' + s;
    const url = new URL(s);
    if (!['https:', 'http:'].includes(url.protocol) || !url.hostname.includes('.') || url.username || url.password) return '';
    return url.href;
  } catch {return '';}
}
function save(changed=true) {
  if (changed || !requestId) requestId = crypto.randomUUID();
  try {localStorage.setItem('longrabbit-bag-1', JSON.stringify({items:bag, requestId}));} catch {}
  accountLabel();
}
function display(title, body) {
  if(work){
   work.innerHTML='<h1 tabindex="-1" id="work-title">'+clean(title)+'</h1>'+body;
   $('work-title').focus({preventScroll:true});window.scrollTo(0,0);return;
  }
  view.innerHTML = '<h2 tabindex="-1" id="panel-title">'+clean(title)+'</h2>'+body;
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
  $('panel-title').focus();
}
function field(label,name,attributes='',value='') {
  return '<label>'+label+'<input name="'+name+'" '+attributes+' value="'+clean(value)+'"></label>';
}
function errorLine(){return '<div class="error" role="alert" id="problem"></div>';}
function demoNote(){return offline?'<p class="demo">Team preview. Use sample details to try this flow.</p>':'';}
function addItem(raw, index = -1) {
  const url = validLink(raw);
  if (!url) return false;
  if(!work){
    try{sessionStorage.setItem('lr-pending-product',url)}catch{return false}
    location.assign('/shop/');return true;
  }
  step(0);
  const current = bag[index] || {};
  display(index < 0?'Product details':'Edit product',
    '<p>'+clean(new URL(url).hostname)+'</p><form id="item-form">'+
    field('Product link','url','type="url" maxlength="2048" required',url)+'<p class="policy-note">Check the <a href="'+clean(url)+'" target="_blank" rel="noopener noreferrer">seller’s website</a> for its local return policy before adding this item. Some sales are final.</p>'+
    '<div class="pair">'+field('Size (optional)','size','maxlength="60"',current.size)+field('Colour (optional)','colour','maxlength="60"',current.colour)+'</div>'+
    field('Quantity','quantity','type="number" min="1" max="99" required',current.quantity||1)+
    field('Anything we should know? (optional)','notes','maxlength="400"',current.notes)+errorLine()+'<button class="primary">Save product <svg class="lr-arrow" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path transform="rotate(0 12 12)" d="M3 12h18m-7-7 7 7-7 7"/></svg></button> <button id="cancel-edit" type="button" class="quiet">Cancel</button></form>');
  $('cancel-edit').onclick=showBag;
  $('item-form').onsubmit = e => {
    e.preventDefault();const data=Object.fromEntries(new FormData(e.target)); data.url=validLink(data.url); data.quantity=Number(data.quantity);
    if (!data.url) {$('problem').textContent='Enter a valid store product link.';return;}
    if (index < 0 && bag.length>=30) {$('problem').textContent='Please submit this list before adding more items.';return;}
    if(index<0) bag.push(data); else bag[index]=data;
    save();if($('first-link')) $('first-link').value='';showBag();
  };
  return true;
}
const work=$('work');
let account=false;
try{account=sessionStorage.getItem('lr-demo-account')==='yes'}catch{}
function step(n){
 document.querySelectorAll('.way span').forEach((s,i)=>{s.classList.toggle('reached',i<=n);if(i===n)s.setAttribute('aria-current','step');else s.removeAttribute('aria-current')});
 document.querySelector('.sales').hidden=n!==0; $('personal').hidden=n!==0;document.querySelector('.way').hidden=n<0;
}
function accountLabel(){
 const a=$('account-link');
 const label=account?'My account':'Sign In';
 const icons=account && bag.length>0;
 const nav=a.closest('nav');
 nav.classList.toggle('member',account);
 nav.classList.toggle('icon-actions',icons);
 const cart=$('open-bag');
 cart.setAttribute('aria-label',bag.length?'Cart ('+bag.length+')':'Cart');
 cart.title=cart.getAttribute('aria-label');
 cart.querySelector('.cart-text').textContent=bag.length?'Cart ('+bag.length+')':'Cart';
 $('count').textContent=icons?bag.length:'';
 const footer=document.querySelector('footer a[href="/shop/?account=1"]');
 if(footer)footer.textContent=label;
 a.setAttribute('aria-label',label);a.title=label;a.querySelector('span').textContent=account?'Account':label;
}
window.addEventListener('pageshow',event=>{
 if(!event.persisted)return;
 try{
  account=sessionStorage.getItem('lr-demo-account')==='yes';
  const stored=JSON.parse(localStorage.getItem('longrabbit-bag-1')||'{}');
  bag=(stored.items||[]).filter(item=>validLink(item.url)).slice(0,30);
  requestId=stored.requestId||'';
 }catch{}
 accountLabel();
});
function profile(){
 step(-1);
 display('My account','<p class="demo">Preview account · This session only</p><p>Your shopping list has '+bag.length+' '+(bag.length===1?'product':'products')+'.</p><button class="primary" id="view-list">View shopping list <svg class="lr-arrow" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path transform="rotate(0 12 12)" d="M3 12h18m-7-7 7 7-7 7"/></svg></button> <button class="quiet" id="logout">Sign out</button>');
 $('view-list').onclick=showBag;
 $('logout').onclick=()=>{account=false;contact={};try{sessionStorage.removeItem('lr-demo-account')}catch{}accountLabel();showBag()};
}
function showAccount(login=false,standalone=false){
 if(account)return standalone?profile():showQuote();
 step(standalone?-1:1);
 display('Enter your email to sign in or create an account.',
  '<p>Keep your shopping list and quote requests together.</p>'+
  '<form id="account-form">'+field('Email','email','type="email" autocomplete="email" maxlength="200" required',contact.email)+
  '<p class="demo">Preview only. Use a sample email. No account will be created.</p><button class="primary">Continue <svg class="lr-arrow" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path transform="rotate(0 12 12)" d="M3 12h18m-7-7 7 7-7 7"/></svg></button></form>'+
  '<p><button class="quiet" id="return"><svg class="lr-arrow" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path transform="rotate(180 12 12)" d="M3 12h18m-7-7 7 7-7 7"/></svg> Back to shopping list</button></p>');
 $('return').onclick=showBag;
 $('account-form').onsubmit=e=>{
  e.preventDefault();
  const email=e.target.elements.email.value.trim().toLowerCase();
  let returning=false;
  try{returning=sessionStorage.getItem('lr-preview-user')===email}catch{}
  contact={email};
  display(returning?'Welcome back':'Finish creating your account',
   '<p>'+clean(email)+' · <button id="change-email" class="quiet">Change</button></p><form id="verify-form">'+
   (returning?'':field('First name','name','autocomplete="given-name" maxlength="80" required'))+
   field('Verification code','code','inputmode="numeric" maxlength="6" required autocomplete="off"')+
   '<p class="demo">Preview code <strong>123456</strong>. No email is sent.</p>'+errorLine()+
   '<button class="primary">'+(returning?'Sign in':'Create account')+' <svg class="lr-arrow" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path transform="rotate(0 12 12)" d="M3 12h18m-7-7 7 7-7 7"/></svg></button></form>');
  $('change-email').onclick=()=>showAccount(login,standalone);
  $('verify-form').onsubmit=event=>{
   event.preventDefault();
   if(event.target.elements.code.value!=='123456'){$('problem').textContent='Use the six-digit preview code shown above.';return}
   contact.name=event.target.elements.namedItem('name')?.value||'';
   account=true;
   try{sessionStorage.setItem('lr-preview-user',email);sessionStorage.setItem('lr-demo-account','yes')}catch{}
   accountLabel();if(standalone)profile();else showQuote()
  }
 }
}
function showBag(){
 if(!work){location.assign('/shop/');return}
 step(0);
 if(query.has('account')||location.hash.startsWith('#parcel='))history.replaceState(null,'','/shop/');
 const rows=bag.map((item,i)=>'<li><div><a target="_blank" rel="noopener" href="'+clean(item.url)+'">'+clean(new URL(item.url).hostname.replace(/^www\./,''))+' <svg class="lr-arrow" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path transform="rotate(-45 12 12)" d="M3 12h18m-7-7 7 7-7 7"/></svg></a><small>'+clean(decodePath(item.url))+'</small><small>'+clean(['Qty '+item.quantity,item.size,item.colour,item.notes].filter(Boolean).join(' · '))+'</small></div><div class="actions"><button class="remove" data-edit="'+i+'">Edit</button><button class="remove" data-remove="'+i+'">Remove</button></div></li>').join('');
 display('Your shopping list','<p>'+(rows?'Check your choices or add something from another store.':'Add a product link or tell us what you’re looking for.')+'</p><ul class="items">'+rows+'</ul><div class="methods"><button id="by-link" type="button" aria-pressed="true">Product link</button><button id="by-request" type="button" aria-pressed="false">Make a request</button></div><form id="more-form">'+field('Paste a product link','url','inputmode="url" maxlength="2048" placeholder="https://store.pk/product" required')+'<button class="quiet">Add Product</button></form><form id="ask-form" hidden><label>What can we help you find?<textarea required maxlength="600" name="details" placeholder="Tell us the item, store, size or colour. An Instagram handle works too."></textarea></label><p>Continue to WhatsApp to send your request. You can attach a photo there.</p><button class="primary">Continue to WhatsApp <svg class="lr-arrow" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path transform="rotate(-45 12 12)" d="M3 12h18m-7-7 7 7-7 7"/></svg></button></form><div class="already">Already bought it? <button class="quiet" id="bought">Register a parcel</button></div>'+
 (rows?'<p>We’ll email you a quote for the products, fees and shipping. You decide whether to pay after reviewing it.</p><button id="to-quote" class="primary">'+(account?'Review quote request':'Continue to checkout')+' <svg class="lr-arrow" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path transform="rotate(0 12 12)" d="M3 12h18m-7-7 7 7-7 7"/></svg></button>':'<a href="/brands/">Browse brands <svg class="lr-arrow" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path transform="rotate(0 12 12)" d="M3 12h18m-7-7 7 7-7 7"/></svg></a>'));
 function method(request){
  $('more-form').hidden=request;$('ask-form').hidden=!request;
  $('by-link').setAttribute('aria-pressed',String(!request));$('by-request').setAttribute('aria-pressed',String(request));
 }
 $('by-link').onclick=()=>method(false);$('by-request').onclick=()=>method(true);
 $('bought').onclick=()=>$('register-parcel').click();
 $('ask-form').onsubmit=e=>{
  e.preventDefault();const text=e.target.elements.details.value.trim();if(!text){e.target.elements.details.value='';e.target.reportValidity();return}
  const link=new URL(document.querySelector('#wa-card a').href);
  link.searchParams.set('text','Hi Long Rabbit, can you help me find this? '+text);
  window.open(link.href,'_blank','noopener,noreferrer');
 };
 $('more-form').onsubmit=e=>{e.preventDefault();checkInput(e.target.elements.url)};
 work.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>addItem(bag[+b.dataset.edit].url,+b.dataset.edit));
 work.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{bag.splice(+b.dataset.remove,1);save();showBag()});
 if($('to-quote'))$('to-quote').onclick=()=>showAccount();
}
function decodePath(url){try{return decodeURIComponent(new URL(url).pathname).slice(0,140);}catch{return new URL(url).pathname.slice(0,140);}}
function checkInput(input){input.setCustomValidity('');if(!addItem(input.value)){input.setCustomValidity('Paste a full product link, such as https://store.com/product.');input.reportValidity();input.oninput=()=>input.setCustomValidity('');}}
function destination(city='',country=''){return '<div class="pair">'+field('City','city','autocomplete="address-level2" maxlength="80" required',city)+field('Country','country','autocomplete="country-name" maxlength="80" readonly required',country)+'</div>';}
function identity(data={}){return field('First name','name','autocomplete="given-name" maxlength="80" required',data.name)+field('Email','email','type="email" autocomplete="email" maxlength="200" required',data.email);}
async function send(form,path,payload){
  const button=form.querySelector('button[type="submit"]');button.disabled=true;
  try {
    if(offline) return {reference:'PREVIEW',referralCode:'preview'};
    const res=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    const result=await res.json();if(!res.ok || !result.ok) throw new Error(result.error||'Please try again.');
    return result;
  }catch(e){$('problem').textContent=e instanceof TypeError?'Could not connect. Your details are still here. Please try again.':e.message;return null;}finally{button.disabled=false;}
}
function showQuote(){
  step(2);
  display('Review your request','<ul class="items">'+bag.map(i=>'<li><div>'+clean(new URL(i.url).hostname+decodePath(i.url))+'<small>'+clean(['Qty '+i.quantity,i.size,i.colour,i.notes].filter(Boolean).join(' · '))+'</small></div></li>').join('')+'</ul><p>Where in the UK should we deliver? We’ll email your quote for approval before you pay.</p>'+demoNote()+'<form id="quote-form">'+identity(contact)+destination(contact.city,'United Kingdom')+errorLine()+'<div class="actions"><button type="button" class="quiet" id="back">Back to list</button><button type="submit" class="primary">Request quote</button></div></form>');
  $('back').onclick=()=>{contact=Object.fromEntries(new FormData($('quote-form')));showBag();};
  $('quote-form').onsubmit=async e=>{e.preventDefault();const f=e.target;const next=Object.fromEntries(new FormData(f));contact=next;const res=await send(f,'quotes',{...next,items:bag,requestId});if(!res)return;bag=[];save();
    display(offline?'Preview complete':'Quote request received','<p>'+(offline?'Your sample quote request is complete. No order was placed or sent.':'Your request reference is <b>'+clean(res.reference)+'</b>. We’ll review your shopping list and email a quote. After purchase, you’ll verify your items before courier handover.')+'</p><button id="done" class="primary">Done</button>');$('done').onclick=()=>location.assign('/');};
}

save(false);
$('close').onclick=()=>panel.close();
$('open-bag').onclick=e=>{e.preventDefault();showBag()};
if($('quick-add')) $('quick-add').onsubmit=e=>{e.preventDefault();checkInput($('first-link'));};
const menu=$('hamburger');
menu.onclick=()=>menu.setAttribute('aria-expanded',$('links').classList.toggle('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target)){$('links').classList.remove('open');menu.setAttribute('aria-expanded',false)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('links').classList.contains('open'))menu.click()});
  function parcelReceipt(reference, key, address) {
    const manage = new URL('/shop/',location.origin);
    manage.hash = 'parcel=' + key;
    const heading = offline ? 'Your sample parcel label' : 'Your parcel label';
    const label = address ? clean(address) : 'Team preview · sample Pakistan delivery address';
    display(heading, '<p>Ask the seller to include this reference on the package so we can match it to you.</p><div class="parcel-label"><strong>'+clean(reference)+'</strong><br>'+label+'</div>'+
      '<p>Save your private link to add the courier tracking number when the seller shares it.</p><label>Private tracking update link<input readonly value="'+clean(manage.href)+'"></label><button class="primary" id="add-tracking">Add tracking number</button>');
    $('add-tracking').onclick = () => trackingForm(key);
  }
  function trackingForm(key) {
    if(work)step(-1);
    display('Add courier tracking',demoNote()+'<form id="tracking-form">'+field('Courier','courier','required maxlength="100"')+field('Tracking number','tracking','required maxlength="120"')+errorLine()+'<button class="primary" type="submit">Save tracking</button></form>');
    $('tracking-form').onsubmit = async event => {
      event.preventDefault();
      const result = await send(event.target,'parcel-tracking',{...Object.fromEntries(new FormData(event.target)),key});
      if (result) display(offline?'Sample tracking added':'Tracking saved','<p>Your courier and tracking number are linked to this parcel.</p>');
    };
  }
  if($('register-parcel')) $('register-parcel').onclick = () => {
    if(work)step(-1);const key = crypto.randomUUID();
    display('Register your parcel','<p>Tell us who you ordered from. We’ll give you a delivery label with a reference for this parcel.</p>'+demoNote()+'<form id="parcel-form">'+identity()+field('Store or Instagram seller','seller','required maxlength="120"')+field('Order number (optional)','orderNumber','maxlength="120"')+errorLine()+'<button class="primary" type="submit">Get parcel label</button></form>'+(work?'<button id="back-list" class="quiet">Back to shopping list</button>':'')+'');
    if(work)$('back-list').onclick=showBag;
    $('parcel-form').onsubmit = async event => {
      event.preventDefault();
      const result = await send(event.target,'parcels',{...Object.fromEntries(new FormData(event.target)),key});
      if(result) parcelReceipt(offline?'DEMO-'+key.slice(0,8).toUpperCase():result.reference,key,result.address);
    };
  };
  function openLinkedPanel(){
    if(location.hash==='#shopping-list') showBag();
    else if(/^#parcel=[a-f0-9-]{36}$/.test(location.hash)) trackingForm(location.hash.slice(8));
  }
  if(work){
    let pending;
    try{pending=sessionStorage.getItem('lr-pending-product');sessionStorage.removeItem('lr-pending-product')}catch{}
    if(/^#parcel=[a-f0-9-]{36}$/.test(location.hash))openLinkedPanel();
    else if(query.has('account'))showAccount(true,true);else if(!pending||!addItem(pending))showBag();
  }else openLinkedPanel();
  window.addEventListener('hashchange', openLinkedPanel);
})();