// يقرأ المحتوى المحفوظ. عند تعذر الاتصال يبقى محتوى الملفات كما هو.
(async()=>{
const get=p=>fetch(`${SB_URL}/rest/v1/${p}`,{headers:{apikey:SB_KEY}}).then(r=>r.ok?r.json():Promise.reject(r.status));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
try{
 const [rows,items]=await Promise.all([get('content?id=eq.1&select=data'),get('products?visible=eq.true&order=sort,id')]);
 const d=rows[0]?.data||{};
 if(items.length && !d.hidden?.includes('products')){
  $('#why').insertAdjacentHTML('beforebegin',`<section id="products"><h2 data-en="Our products">منتجاتنا</h2><div id="plist">${items.map(p=>`<article class="card">${(p.images||[]).map(u=>mediaTag(u,p.name_ar)).join('')}<h3 data-en="${esc(p.name_en||p.name_ar)}">${esc(p.name_ar)}</h3><p data-en="${esc(p.desc_en||p.desc_ar)}">${esc(p.desc_ar)}</p><b data-en="${esc(p.specs_en||p.specs_ar)}">${esc(p.specs_ar)}</b></article>`).join('')}</div></section>`);
  $('nav').insertAdjacentHTML('afterbegin','<a href="#products" data-en="Products">المنتجات</a>');
 }
 document.querySelectorAll('[data-en]').forEach(e=>{const t=e.closest('article')?null:d.texts?.[e.dataset.en];e.dataset.ar??=e.textContent;
  if(t){e.dataset.ar=t.ar;e.dataset.en=t.en}e.textContent=en?e.dataset.en:e.dataset.ar});
 for(const[k,v]of Object.entries(d.colors||{}))document.documentElement.style.setProperty('--'+k,v);
 if(d.ratings)RATINGS.splice(0,99,...d.ratings.map(v=>({ar:'استطاعة المحرك',en:'Motor rating',value:esc(v.ar),valueEn:esc(v.en||v.ar)})));
 if(d.phones?.length)nums.splice(0,99,...d.phones.map(n=>n.replace(/\D/g,'').replace(/^(?!00)/,'00')));
 if(d.social)$('#social').innerHTML=Object.entries(d.social).filter(x=>Object.hasOwn(ICONS,x[0])&&/^https:\/\//.test(x[1])).map(([k,u])=>`<a class="btn" href="${esc(u)}" target="_blank" rel="noopener">${icon(k)}${k}</a>`).join(' ');
 const images=d.images||{};
 for(const [key,selector] of [['hero','.studio'],['safety','.safety']]){
  if(images[key]===null){
   $(selector).hidden=true;
   if(key==='hero')$('#hero').style.gridTemplateColumns='1fr';
  }else if(images[key])$(selector+' img').src=images[key];
 }
 if(images.logo)$('.brand').insertAdjacentHTML('afterbegin',`<img class="logo" src="${esc(images.logo)}" alt="">`);
 if(d.brand){$('.brand small').textContent=d.brand.en;
  Array.from($('.brand').childNodes).find(n=>n.nodeType===3).nodeValue=d.brand.ar+' ';}
 if(d.title)document.title=d.title;
 const grid=$('.grid'),safety=$('.safety'),gallery=d.gallery??defaultGallery(d);
 grid.replaceChildren(safety);
 safety.insertAdjacentHTML('beforebegin',gallery.map(u=>mediaTag(u,'سبع إخوان')).join(''));
 const hidden=new Set(d.hidden||[]);
 if(!gallery.length&&safety.hidden)hidden.add('gallery');
 if(images.film===null)hidden.add('explore');
 else if(images.film&&images.film!=='assets/motor.mp4'){
  v.dataset.custom='1';
  const player=document.createElement('video');
  player.controls=true;player.playsInline=true;player.preload='metadata';player.src=images.film;
  if(images.poster)player.poster=images.poster;
  const section=$('#explore');section.classList.add('player');section.replaceChildren(player);
  v.pause();v.removeAttribute('src');v.load();
 }else if(images.poster===null)v.removeAttribute('poster');
 else if(images.poster)v.poster=images.poster;
 for(const id of hidden){
  const section=document.getElementById(id);
  if(section?.matches('section')){
   section.hidden=true;
   document.querySelectorAll('a[href^="#"]').forEach(a=>{if(a.hash==='#'+id)a.hidden=true});
  }
 }
 render();update();
}catch(e){console.warn('CMS',e)}
})();
