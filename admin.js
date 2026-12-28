const db=supabase.createClient(SB_URL,SB_KEY),$=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const say=t=>$('#msg').textContent=t;
const ok=r=>{if(r.error){say('خطأ: '+r.error.message);throw r.error}return r.data};
let data={},items=[],recovering=location.hash.includes('type=recovery');
const field=(n,l,v,area)=>`<label>${l}${area?`<textarea name="${n}">${esc(v)}</textarea>`:`<input name="${n}" value="${esc(v)}">`}</label>`;
const pages={product:'المنتجات',gallery:'معرض الصور والفيديو',main:'صور الواجهة والفيديو',colors:'ألوان الموقع',texts:'النصوص والعناوين',contact:'التواصل والاستطاعات',sections:'إظهار الأقسام'};
const defaults={hero:'assets/motor.jpg',safety:'assets/safety.jpg',film:'assets/motor.mp4',poster:'assets/poster.jpg',logo:null};
const labels={hero:'الصورة الرئيسية',logo:'شعار الشركة',film:'فيديو المحرك الرئيسي',poster:'غلاف الفيديو الرئيسي',safety:'صورة الحماية مع وصفها'};
const palette={bg:'#08090a',steel:'#1b1e22',alu:'#c9ccd1',heading:'#ffffff',amber:'#f0a23b',buttonText:'#111111'};
const names={bg:'الخلفية',steel:'الأقسام والبطاقات',alu:'النصوص',heading:'العناوين',amber:'اللون المميز والأزرار',buttonText:'نص الزر الرئيسي'};
const groups={hero:'الواجهة',explore:'عرض المحرك',products:'المنتجات',why:'لماذا نحن',power:'الاستطاعات',apps:'التطبيقات',gallery:'المعرض',contact:'التواصل'};
const pair=(a,b)=>`<div class="pairs">${a+b}</div>`;
const action=(label,id,cls='')=>`<button type="button" class="${cls}" id="${id}">${label}</button>`;
let tab='product',dirty=false,slots={},doc,selected='',busy=false;
const mark=()=>dirty=true;
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=''}};
function discard(){return !dirty||confirm('مغادرة القسم وتجاهل التعديلات غير المنشورة؟')}
async function run(fn){
 if(busy)return;
 busy=true;document.body.classList.add('busy');$('#panel').inert=true;
 try{await fn()}catch(e){say('تعذّر إكمال العملية. '+e.message)}
 finally{busy=false;$('#panel').inert=false;document.body.classList.remove('busy')}
}
function clearSlots(){
 for(const slot of Object.values(slots))for(const x of slot.list)if(x.file)URL.revokeObjectURL(x.url);
 slots={};
}
function slot(key,title,urls,kind='both',single=false){
 slots[key]={list:urls.filter(Boolean).map(url=>({url})),kind,single};
 const types=[kind!=='video'?'image/jpeg,image/png,image/webp':'',kind!=='image'?'video/mp4,video/webm':''].filter(Boolean).join(',');
 return `<article><h3>${title}</h3><div class="tiles" id="tiles-${key}"></div>
 <label>${single?'اختيار ملف بديل':'إضافة ملفات'}<input type="file" id="add-${key}" accept="${types}" ${single?'':'multiple'}></label>
 ${single&&defaults[key]?action('استعادة الأصلي','restore-'+key):''}</article>`
}
function bindSlots(){
 for(const [key,s] of Object.entries(slots)){
  const box=$('#tiles-'+key),input=$('#add-'+key);
  function draw(){
   box.innerHTML=s.list.map(({file,url},i)=>{
    const video=file?file.type.startsWith('video/'):isMovie(url);
    return `<figure>${video?`<video src="${esc(url)}" controls playsinline preload="metadata"></video>`:`<img src="${esc(url)}" alt="معاينة">`}
    ${s.single?'':`<button type="button" data-i="${i}" data-op="-1" ${i?'':'disabled'}>تقديم</button><button type="button" data-i="${i}" data-op="1" ${i===s.list.length-1?'disabled':''}>تأخير</button><button type="button" data-i="${i}" data-op="swap">استبدال</button>`}
    <button class="danger" type="button" data-i="${i}" data-op="remove">إزالة</button></figure>`
   }).join('')||'<small>لا توجد ملفات</small>';
  }
  function drop(i){const x=s.list.splice(i,1)[0];if(x?.file)URL.revokeObjectURL(x.url)}
  box.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   const i=+b.dataset.i,op=b.dataset.op;
   if(op==='swap'){input.dataset.swap=i;input.multiple=false;input.click();return}
   if(op==='remove')drop(i);else s.list.splice(i+Number(op),0,s.list.splice(i,1)[0]);
   mark();draw()
  };
  function reset(){delete input.dataset.swap;input.multiple=!s.single;input.value=''}
  input.oncancel=reset;
  input.onchange=()=>{
   const files=[...input.files],swap=input.dataset.swap;reset();
   if(!files.length)return;
   for(const f of files)if(!f.size||!input.accept.split(',').includes(f.type)||f.size>(f.type.startsWith('video')?50:5)*1048576)return say('اختر صورة JPG أو PNG أو WebP حتى 5 ميغا، أو فيديو MP4 أو WebM حتى 50 ميغا حسب الحقل.');
   const next=files.map(file=>({file,url:URL.createObjectURL(file)}));
   if(s.single||swap!==undefined){const i=Number(swap||0);drop(i);s.list.splice(i,0,next[0])}else s.list.push(...next);
   mark();say('');draw()
  };
  const restore=$('#restore-'+key);
  if(restore)restore.onclick=()=>{drop(0);s.list=[{url:defaults[key]}];mark();draw()};
  draw()
 }
}
async function files(key){
 const urls=[];
 for(const x of slots[key].list){
  if(x.file&&!x.saved){
   say('جارٍ رفع '+x.file.name+'…');
   const path=crypto.randomUUID()+'.'+x.file.type.split('/')[1];
   const bucket=db.storage.from('media');
   ok(await bucket.upload(path,x.file));x.saved=bucket.getPublicUrl(path).data.publicUrl
  }
  urls.push(x.saved||x.url)
 }
 return urls
}
const note='<p>الصور حتى 5 ميغا والفيديو حتى 50 ميغا. الإزالة تسحب الملف من مكانه في الموقع بعد الحفظ وتبقي نسخة التخزين.</p>';
const save='<footer><button class="main">حفظ ونشر</button>';
function show(next){
 clearSlots();dirty=false;tab=next;say('');window.scrollTo(0,0);
 $('#heading').textContent=pages[tab];
 $('nav').innerHTML=Object.entries(pages).map(([k,l])=>action(l,k+'Tab',k===tab?'active':'')).join('');
 $('nav').onclick=e=>{if(e.target.id&&discard())show(e.target.id.slice(0,-3))};
 const site=$('#site');site.hidden=tab==='product';$('#catalog').hidden=!site.hidden;
 site.innerHTML='';$('#product').innerHTML='';
 if(site.hidden)return productForm();
 let html='';
 if(tab==='gallery')html=note+slot('gallery','الملفات بالترتيب',data.gallery??defaultGallery(data))+'<p>صورة الحماية ووصفها مستقلاّن عن القائمة. يمكنك إزالتهما من صور الواجهة.</p>';
 if(tab==='main')html=note+'<p>الفيديو الأصلي تفاعلي مع التمرير. أي بديل يظهر بمشغّل عادي. إزالة الفيديو تخفي القسم. غيّر الغلاف أو أزله عند استبدال الفيديو.</p>'+Object.keys(defaults).map(k=>slot(k,labels[k],[Object.hasOwn(data.images||{},k)?data.images[k]:defaults[k]],k==='film'?'video':'image',true)).join('');
 if(tab==='colors')html='<div id="sample"><h3>سبع إخوان</h3>معاينة ألوان الموقع<br><button type="button">تواصل معنا</button></div><div class="pairs">'+Object.keys(palette).map(k=>`<label>${names[k]}<input type="color" name="${k}" value="${esc(data.colors?.[k]||palette[k])}"></label>`).join('')+'</div>'+action('استعادة الألوان الأصلية','resetColors');
 if(tab==='sections')html='<article>'+Object.entries(groups).slice(1).map(([k,l])=>`<label><input type="checkbox" name="hide" value="${k}" ${data.hidden?.includes(k)?'checked':''}> إخفاء ${l}</label>`).join('')+'</article>';
 if(tab==='texts'){
  html='<article>'+field('title','عنوان تبويب المتصفح',data.title||doc.title)+pair(field('ar','اسم الشركة',data.brand?.ar??'سبع إخوان'),field('en','English',data.brand?.en??'Saba Brothers'))+'</article>';
  const sets={};
  function add(id,key,ar){
   const t=data.texts?.[key]||{ar,en:key};
   (sets[id]??=[]).push(`<div data-key="${esc(key)}">${pair(field('a','عربي',t.ar,true),field('b','English',t.en,true))}</div>`)
  }
  doc.querySelectorAll('[data-en]').forEach(e=>add(e.closest('section')?.id||'nav',e.dataset.en,e.textContent));
  add('products','Products','المنتجات');add('products','Our products','منتجاتنا');
  html+=Object.entries(sets).map(([k,v])=>`<details><summary>${groups[k]||'القائمة العلوية'}</summary>${v.join('')}</details>`).join('')
 }
 if(tab==='contact'){
  html=`<article>${field('phones','الأرقام (رقم بكل سطر، مع 00963)',(data.phones||['00963933234738','00963937652919']).join('\n'),1)}
 ${field('Facebook','فيسبوك',data.social?.Facebook??'https://www.facebook.com/share/1DJk1xcZV8/?mibextid=wwXIfr')}${field('Instagram','إنستغرام',data.social?.Instagram??'https://www.instagram.com/sabaagroups?hvrq=MTZ4MGF0aHJ3c2tmZg==')}
 ${field('ratings','الاستطاعات (كل سطر: عربي | English)',(data.ratings||[{ar:'180 نيوتن',en:'180 Newton'},{ar:'260 نيوتن',en:'260 Newton'}]).map(r=>r.ar+' | '+r.en).join('\n'),1)}</article>`
 }
 site.innerHTML=html+save+'</footer>';bindSlots();
 if(tab==='colors'){
  const paint=()=>{
   const color=k=>site.elements[k].value;
   $('#sample').style.background='linear-gradient(130deg,'+color('steel')+','+color('bg')+')';
   $('#sample').style.color=color('alu');$('#sample h3').style.color=color('heading');
   $('#sample button').style.background=color('amber');$('#sample button').style.color=color('buttonText')
  };
  $('#resetColors').onclick=()=>{for(const k in palette)site.elements[k].value=palette[k];paint();mark()};
  site.querySelectorAll('input').forEach(e=>e.oninput=paint);paint()
 }
}
$('#site').oninput=$('#product').oninput=mark;
$('#site').onsubmit=e=>{
 e.preventDefault();
 run(async()=>{
  const f=new FormData(e.target),val=k=>f.get(k).trim(),lines=k=>val(k).split('\n').map(v=>v.trim()).filter(Boolean);
  const next=structuredClone(data);
  if(tab==='main'){
   next.gallery??=defaultGallery(data);
   next.images??={};
   for(const key in slots)next.images[key]=(await files(key))[0]??null;
   if(next.images.film==='assets/motor.mp4')delete next.images.film;
  }
  if(tab==='gallery')next.gallery=await files('gallery');
  if(tab==='colors')next.colors=Object.fromEntries(f);
  if(tab==='sections')next.hidden=f.getAll('hide');
  if(tab==='texts'){
   next.brand={ar:val('ar'),en:val('en')};next.title=val('title');
   next.texts??={};
   e.target.querySelectorAll('[data-key]').forEach(el=>{
    const [a,b]=el.querySelectorAll('textarea');next.texts[el.dataset.key]={ar:a.value,en:b.value||a.value}
   })
  }
  if(tab==='contact'){
   next.phones=lines('phones');
   if(!next.phones.length||next.phones.some(n=>!/^00\d{7,15}$/.test(n)))return say('أدخل رقماً دولياً يبدأ بـ 00 دون مسافات');
   next.social={Facebook:val('Facebook'),Instagram:val('Instagram')};
   next.ratings=lines('ratings').map(l=>{const [ar,en]=l.split('|').map(x=>x.trim());return {ar,en:en||ar}})
  }
  say('جارٍ النشر…');
  ok(await db.from('content').update({data:next}).eq('id',1).select().single());
  data=next;show(tab);say('تم النشر. حدّث صفحة الموقع لمشاهدة التغييرات.')
 })
};
function productForm(){
 const p=items.find(x=>String(x.id)===selected)||{visible:true,sort:items.length};
 $('#pick').innerHTML='<option value="">＋ إضافة منتج جديد</option>'+items.map(i=>`<option value="${i.id}">${esc(i.name_ar)}${i.visible?'':' • مخفي'}</option>`).join('');
 $('#pick').value=selected;
 $('#product').innerHTML='<article>'+[['name','اسم المنتج'],['desc','الوصف'],['specs','المواصفات']].map(([k,l])=>pair(field(k+'_ar',l,p[k+'_ar'],k!=='name'),field(k+'_en',l+' بالإنجليزية',p[k+'_en'],k!=='name'))).join('')+field('sort','الترتيب (الأصغر أولاً)',p.sort)+`<label><input type="checkbox" name="visible" ${p.visible?'checked':''}> ظاهر للزوار</label></article>`+note+slot('productMedia','صور وفيديوهات المنتج',p.images||[])+save+(p.id?action('حذف المنتج','del','danger'):'')+'</footer>';
 bindSlots();
 if(p.id)$('#del').onclick=()=>{if(confirm('حذف '+p.name_ar+' نهائياً؟'))run(async()=>{
  ok(await db.from('products').delete().eq('id',p.id).select().single());
  items=items.filter(i=>i.id!==p.id);selected='';show(tab);say('تم حذف المنتج')
 })};
}
$('#pick').onchange=e=>{if(!discard()){e.target.value=selected;return}selected=e.target.value;show(tab)};
$('#product').onsubmit=e=>{
 e.preventDefault();run(async()=>{
  const f=new FormData(e.target),row={visible:f.has('visible'),sort:parseInt(f.get('sort'))||0};
  for(const k of ['name_ar','name_en','desc_ar','desc_en','specs_ar','specs_en'])row[k]=f.get(k).trim();
  if(!row.name_ar)return say('اكتب اسم المنتج');
  row.images=await files('productMedia');
  const q=selected?db.from('products').update(row).eq('id',selected):db.from('products').insert(row);
  const saved=ok(await q.select().single());
  items=items.filter(i=>i.id!==saved.id).concat(saved).sort((a,b)=>a.sort-b.sort||a.id-b.id);
  selected=String(saved.id);show(tab);say('تم حفظ المنتج')
 })
};
async function open_(){
 const {data:{session}}=await db.auth.getSession();
 $('#reset').hidden=!recovering;$('#login').hidden=!!session;$('#panel').hidden=true;
 if(!session||recovering)return;
 if(!ok(await db.from('admins').select('user_id')).length){await db.auth.signOut();$('#login').hidden=false;return say('هذا الحساب ليس مديراً')}
 data=ok(await db.from('content').select('data').eq('id',1).single()).data;
 doc=new DOMParser().parseFromString(await (await fetch('index.html')).text(),'text/html');
 items=ok(await db.from('products').select().order('sort').order('id'));show('product');$('#panel').hidden=false;
}
$('#login').onsubmit=e=>{e.preventDefault();run(async()=>{ok(await db.auth.signInWithPassword({email:$('#email').value,password:$('#pass').value}));$('#pass').value='';say('');await open_()})};
$('#forgot').onclick=async()=>{if(!$('#email').value)return say('اكتب الإيميل أولاً');ok(await db.auth.resetPasswordForEmail($('#email').value,{redirectTo:location.origin+location.pathname}));say('إذا كان الحساب موجوداً سيصلك رابط على الإيميل')};
$('#reset').onsubmit=e=>{e.preventDefault();if($('#newpass').value!==$('#newpass2').value)return say('كلمتا المرور غير متطابقتين');run(async()=>{ok(await db.auth.updateUser({password:$('#newpass').value}));recovering=false;e.target.reset();history.replaceState(null,'',location.pathname);say('تم تغيير كلمة المرور');await open_()})};
$('#changepass').onclick=()=>{if(!discard())return;dirty=false;say('');$('#panel').hidden=true;$('#reset').hidden=false};
$('#cancelpass').onclick=()=>{recovering=false;$('#reset').reset();run(open_)};
if(location.hash.includes('error_code='))say('رابط الاستعادة منتهي أو مستخدم سابقاً. اطلب رابطاً جديداً.');
$('#logout').onclick=async()=>{if(!discard())return;dirty=false;await db.auth.signOut();location.reload()};
$('#backup').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({content:data,products:items},null,1)],{type:'application/json'}));a.download='backup.json';a.click()};
db.auth.onAuthStateChange(ev=>{if(ev==='PASSWORD_RECOVERY'){recovering=true;setTimeout(open_)}});
run(open_);
