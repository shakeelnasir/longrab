(()=>{
const $=id=>document.getElementById(id), q=$('query'), dir=$('directory'), letters=$('letters'), feedback=$('feedback'), select=$('compact'), modal=$('url').closest('dialog');
const cats=['All',...new Set(stores.flatMap(s=>s[2]).sort())], alphabet=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ','0–9'];
const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^https?:\/\/(www\.)?/,'').replace(/[^a-z0-9]/g,'');
let category='All',extra=[],lastWidth=0;
const key='lr-preview-stores';
try{extra=JSON.parse(localStorage.getItem(key)||'[]').filter(s=>/^https:\/\//.test(s[1])&&cats.includes(s[2][0]))}catch{}
function element(tag,text){const el=document.createElement(tag);el.textContent=text;return el}
for(const cat of cats){
 const button=element('button',cat);button.onclick=()=>filter(cat);$('categories').append(button);
 select.add(new Option(cat==='All'?'All categories':cat,cat));
 if(cat!=='All')$('pick').add(new Option(cat,cat));
}
function filter(cat){category=cat;select.value=cat;render()}
select.onchange=()=>filter(select.value);
q.oninput=()=>render();
$('erase').onclick=()=>{q.value='';render();q.focus()};
function reset(){q.value='';filter('All')}
function render(){
 const term=clean(q.value.trim());$('erase').hidden=!q.value;
 for(const b of $('categories').children)b.setAttribute('aria-pressed',b.textContent===category);
 const matches=stores.concat(extra).filter(([name,url,tags,aliases])=>(category==='All'||tags.includes(category))&&[name,url,...aliases].some(x=>clean(x).includes(term))).sort((a,b)=>a[0].localeCompare(b[0],'en'));
 const groups=new Map();
 for(const row of matches){
  const initial=clean(row[0])[0]?.toUpperCase(),letter=alphabet.includes(initial)?initial:'0–9';
  if(!groups.has(letter))groups.set(letter,[]);
  groups.get(letter).push(row);
 }
 dir.replaceChildren();letters.replaceChildren();feedback.replaceChildren();
 if(term||category!=='All'||q.value){
  feedback.textContent=matches.length?matches.length+' '+(matches.length===1?'store':'stores'):'No matching stores.';
  const clear=element('button','Clear filters');clear.onclick=reset;feedback.append(clear)
 }
 const count=Math.min(groups.size,innerWidth<=800?2:innerWidth<=1020?3:4);
 let column,used=0,remaining=matches.length+groups.size*2,cols=count;
 for(const letter of alphabet){
  const rows=groups.get(letter);
  if(!rows){letters.append(element('span',letter));continue}
  const weight=rows.length+2;
  if(!column||(cols>1&&used+weight/2>remaining/cols)){
   if(column){remaining-=used;cols--}
   column=document.createElement('div');dir.append(column);used=0;
  }
  used+=weight;
  const section=document.createElement('section'),id='letter-'+letter;
  section.id=id;section.tabIndex=-1;section.append(element('h2',letter));
  const jump=element('a',letter);jump.href='#'+id;
  jump.onclick=e=>{e.preventDefault();for(const a of letters.children)a.removeAttribute('aria-current');jump.setAttribute('aria-current','location');section.focus({preventScroll:true});section.scrollIntoView({block:'start'})};
  letters.append(jump);
  for(const [name,url] of rows){
   const a=element('a',name);a.href=url;a.target='_blank';a.rel='noopener noreferrer';section.append(a)
  }
  column.append(section)
 }
 lastWidth=innerWidth;
}
window.addEventListener('resize',()=>{if(innerWidth!==lastWidth)render()});
$('add').onclick=()=>modal.showModal();
modal.querySelector('.close').onclick=()=>modal.close();
const field=$('url');
field.oninput=()=>field.setCustomValidity('');
modal.querySelector('form').onsubmit=e=>{
 e.preventDefault();
 let u;
 try{
  const value=field.value.trim();u=new URL(/^https?:\/\//i.test(value)?value:'https://'+value);
  if(!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(u.hostname)||u.username||u.password||u.port)throw Error()
 }catch{field.setCustomValidity('Enter a store website, such as example.pk');field.reportValidity();return}
 const host=u.hostname.replace(/^www\./,'');
 const social=host==='instagram.com';
 const handle=social?u.pathname.split('/')[1]:'';
 if(social&&(!/^[a-z0-9_.]{1,30}$/i.test(handle)||/^(p|reel|stories|explore|reels)$/i.test(handle))){field.setCustomValidity('Paste the Instagram shop profile link.');field.reportValidity();return}
 const website=social?'https://www.instagram.com/'+handle+'/':'https://'+u.hostname+'/';
 const exists=stores.concat(extra).some(s=>social?s[1].toLowerCase()===website.toLowerCase():new URL(s[1]).hostname.replace(/^www\./,'')===host);
 if(!exists){extra.push([social?'@'+handle:host,website,[$('pick').value],[]]);try{localStorage.setItem(key,JSON.stringify(extra))}catch{}}
 modal.close();e.target.reset();q.value=social?handle:host;filter('All');feedback.prepend(exists?'Already listed. ':'Added to this preview. ');q.focus()
};
const requested=new URLSearchParams(location.search).get('category');
filter(cats.includes(requested)?requested:'All');
})();