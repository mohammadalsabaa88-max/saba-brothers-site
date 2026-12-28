const isMovie=u=>/\.(mp4|webm)($|[?#])/i.test(u);
const defaultGallery=d=>[d.images?.hero||'assets/motor.jpg','assets/exploded.jpg','assets/motor.mp4'];
function mediaTag(url,label=''){
 const u=escMedia(url),alt=escMedia(label);
 return isMovie(url)?`<video controls playsinline preload="metadata" aria-label="${alt}" src="${u}" ${url==='assets/motor.mp4'?'poster="assets/poster.jpg"':''}></video>`:`<img loading="lazy" src="${u}" alt="${alt}">`;
}
function escMedia(s){return String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')}
