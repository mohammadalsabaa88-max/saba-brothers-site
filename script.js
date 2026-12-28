// ===== عدّل هنا / EDIT HERE =====
const SOCIAL={Facebook:'https://www.facebook.com/share/1DJk1xcZV8/?mibextid=wwXIfr',Instagram:'https://www.instagram.com/sabaagroups?hvrq=MTZ4MGF0aHJ3c2tmZg=='}; // ضع الرابط الكامل، الزر يظهر تلقائياً
const RATINGS=[
 {ar:'استطاعة المحرك',en:'Motor rating',value:'180 نيوتن',valueEn:'180 Newton'},
 {ar:'استطاعة المحرك',en:'Motor rating',value:'260 نيوتن',valueEn:'260 Newton'}];
const SPOTS=[ // x,y نسبة مئوية من إطار الفيديو
 {x:50.8,y:17,ar:'وحدة التحكم',en:'Control Unit',low:1},
 {x:37.5,y:31,ar:'التروس',en:'Gears'},
 {x:19.5,y:59.5,ar:'محور الدوران',en:'Drive Shaft'},
 {x:31.5,y:56,ar:'الملفات',en:'Windings',low:1},
 {x:53,y:56,ar:'جسم المحرك',en:'Motor Housing'},
 {x:79,y:55,ar:'الغطاء الخلفي',en:'End Cover',low:1},
 {x:93,y:53,ar:'كابل التوصيل',en:'Connection Cable'}];
// [التمرير, ثانية الفيديو, التكبير, x, y, عنوان عربي, English]
const STEPS=[
 [0,0,1,50,50,'محرك سبع إخوان','The Saba Brothers motor'],
 [.25,3.6,1,50,50,'نظرة إلى الداخل','A look inside'],
 [.5,4.6,1,50,50,'مكوّنات المحرك','Motor components'],
 [.62,4.8,1.9,48,22,'وحدة التحكم','Control Unit'],
 [.74,5,1.9,37,57,'المحور والملفات','Shaft and windings'],
 [.83,5.5,1,50,50,'ثم يعود قطعة واحدة','Back to one piece'],
 [1,9.9,1,50,50,'جاهز لباب الشتر','Ready for your shutter']];
// ================================
const $=s=>document.querySelector(s),v=$('#video'),zoom=$('#zoom'),
 calm=matchMedia('(prefers-reduced-motion: reduce)').matches,
 edit=location.search.includes('edit');
let en=false,target=0,now=-1;
const name=o=>`${o.ar} · ${o.en}`;
SPOTS.forEach(s=>{const b=document.createElement('button');b.className='spot'+(s.low?' low':'');
 const put=()=>{b.style.left=s.x+'%';b.style.top=s.y+'%'};put();
 b.innerHTML=`<span>${name(s)}</span>`;b.setAttribute('aria-label',name(s));
 b.onclick=()=>$('#info').textContent=name(s);
 if(edit)b.onpointermove=e=>{if(!e.buttons)return;b.setPointerCapture(e.pointerId);
  const r=zoom.getBoundingClientRect();s.x=+((e.clientX-r.left)/r.width*100).toFixed(1);s.y=+((e.clientY-r.top)/r.height*100).toFixed(1);put();
  $('#info').textContent=`${s.en}: x:${s.x}, y:${s.y}`};
 $('#spots').append(b)});
function update(){
 if(v.dataset.custom || $('#explore').hidden)return;
 const r=$('#explore').getBoundingClientRect();
 let p=Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)));
 if(calm||edit)p=.5;
 let i=STEPS.findIndex((s,k)=>k&&p<=s[0]);if(i<0)i=STEPS.length-1;
 const a=STEPS[i-1],b=STEPS[i],k=(p-a[0])/(b[0]-a[0]),m=j=>a[j]+(b[j]-a[j])*k;
 target=m(1);zoom.style.scale=m(2);zoom.style.transformOrigin=`${m(3)}% ${m(4)}%`;
 $('#cap').textContent=(k<.5?a:b)[en?6:5];$('#prog').style.width=p*100+'%';
 zoom.classList.toggle('show',target>3.5&&target<5.8&&m(2)<1.1);
}
(function tick(){ // تنعيم حركة الفيديو
 if(v.dataset.custom)return;
 if(v.readyState>1&&!v.seeking){now=now<0?target:now+(target-now)*.2;
  if(Math.abs(v.currentTime-now)>.04)v.currentTime=now}
 requestAnimationFrame(tick)})();
addEventListener('scroll',update,{passive:true});addEventListener('resize',update);
addEventListener('touchstart',()=>!v.dataset.custom&&v.play().then(()=>v.pause()).catch(()=>{}),{once:true});
v.onerror=()=>{if(!v.dataset.custom)zoom.innerHTML='<img src="assets/exploded.jpg" alt="أجزاء المحرك">'};
const nums=['00963933234738','00963937652919'];
const ICONS={
 Facebook:'<path d="M14 22v-8h3l.5-4H14V8c0-1 .5-2 2-2h2V2.5S16.500 2 15 2c-3 0-5 2-5 5v3H7v4h3v8z"/>',
 Instagram:'<g fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01" stroke-linecap="round" stroke-width="3"/></g>',
 WhatsApp:'<path fill="none" stroke="currentColor" stroke-width="2" d="M3 21l1.6-4.6A9 9 0 1 1 8 19.6z"/><path d="M8.5 7.5l2-.3 1 2.500-1 1.200c1 2 2.200 3 3.800 3.700l1-1.200 2.300 1.100c0 1.500-1.200 2.300-2.600 2.200-3.500-.4-7-4-7-6.800z"/>'};
const icon=k=>`<svg class="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICONS[k]}</svg>`;
function render(){
 $('#cards').innerHTML=RATINGS.map(c=>`<div class="card">${en?c.en:c.ar}<b>${en?c.valueEn:c.value}</b><a href="https://wa.me/${nums[0].slice(2)}">${en?'Ask on WhatsApp':'استفسر عبر واتساب'}</a></div>`).join('');
 $('#phones').innerHTML=nums.map(n=>`<div><p dir="ltr">${n}</p><a class="btn main" href="tel:+${n.slice(2)}">${en?'Call':'اتصال'}</a> <a class="btn" href="https://wa.me/${n.slice(2)}" target="_blank" rel="noopener">${icon('WhatsApp')}${en?'WhatsApp':'واتساب'}</a></div>`).join('');
}
$('#social').innerHTML=Object.entries(SOCIAL).filter(x=>x[1]).map(([k,u])=>`<a class="btn" href="${u}" target="_blank" rel="noopener">${icon(k)}${k}</a>`).join(' ');
$('#lang').onclick=()=>{en=!en;const d=document.documentElement;d.lang=en?'en':'ar';d.dir=en?'ltr':'rtl';
 document.querySelectorAll('[data-en]').forEach(e=>{e.dataset.ar??=e.textContent;e.textContent=en?e.dataset.en:e.dataset.ar});
 $('#lang').textContent=en?'العربية':'English';render();update()};
$('#menu').onclick=()=>$('nav').classList.toggle('open');
$('nav').onclick=e=>{if(e.target.tagName==='A')$('nav').classList.remove('open')};
$('.shutter').onclick=e=>e.currentTarget.classList.toggle('up');
if(edit)zoom.classList.add('edit');
render();update();
