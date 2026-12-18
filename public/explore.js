'use strict';
let selected=-1,viewing=false,wasEn=-1,listView='all',viewerWait,modelId='',toastTimer;
let marked=new Set();
try{marked=new Set(JSON.parse(localStorage.getItem('jiang.an.saved')||'[]'))}catch{}
const isMobile=()=>matchMedia('(max-width:760px)').matches;
const map=createAtlas({root:$('atlas'),places:list,select:i=>{if(i===idx&&!$('sheet').hidden&&$('directory').hidden)scene(true);else openPlace(i)}});
function params(){
 const p=new URLSearchParams();if(en)p.set('lang','en');if(viewing)p.set('view','3d');
 return p.size?'?'+p:''
}
function updateURL(){
 if(location.protocol!=='file:')history.replaceState(null,'',location.pathname+params()+'#'+bld().id)
}
function say(s){
 const n=$('toast');n.textContent=s;n.classList.add('on');clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>n.classList.remove('on'),2300)
}
function setFav(){
 let yes=marked.has(bld().id);
 $('fav').setAttribute('aria-pressed',yes);
 $('fav').querySelector('span').textContent=yes?t('已收藏','Saved'):t('收藏','Save')
}
$('fav').onclick=()=>{
 let id=bld().id;if(marked.has(id))marked.delete(id);else marked.add(id);setFav();
 try{localStorage.setItem('jiang.an.saved',JSON.stringify([...marked]))}catch{}
 say(marked.has(id)?t('已加入我的收藏','Added to saved places'):t('已取消收藏','Removed from saved places'))
};
const addressOf=b=>b.f.address[en].split(t('的位置列为',' at ')).at(-1).slice(0,-1);
function refreshPlace(){
 $('enter3d').querySelector('span').textContent=viewing?t('返回地图','Map'):t('3D 漫游','Explore 3D');
 let b=bld(),lev=b.f.level[0],tag=lev.includes('国家级')?t('国家级文保','National'):lev.includes('省级')?t('省级文保','Provincial'):t('市级文保','Municipal');
 $('find').placeholder=t('搜索建筑、街道','Buildings, streets');$('find').ariaLabel=$('find').placeholder;
 $('q').ariaLabel=field.placeholder;
 $('badge').textContent=tag;$('badge').title=b.f.level[en];$('badge').onclick=()=>refs([b.f.level[2]]);
 $('mainImg').src=PHOTOS[b.id].src;$('mainImg').alt=b.name[en]+' · '+PHOTOS[b.id].commons.credit;
 $('showPhoto').title=PHOTOS[b.id].commons.credit;
 $('peek').querySelector('img').src='iso/'+b.id+'.webp';
 $('peek').querySelector('span').textContent=b.name[en];
 const nav=$('navigate');nav.href='https://uri.amap.com/marker?position='+CENTRES[b.id].join(',')+'&coordinate=wgs84&name='+encodeURIComponent(b.name[0]+t('（导览参考点）',' (approx.)'))+'&src=jianganwalk&callnative=1';
 nav.title=t('在高德地图中查看大致位置，入口以现场为准','Open approximate location in Amap');nav.ariaLabel=nav.title;
 nav.querySelector('span').textContent=t('高德地图','Amap');
 $('badge').ariaLabel=tag+t(' · 查阅出处',' · Source');
 nav.onclick=()=>say(t('高德地图将显示参考点，请核对现场入口','Approximate pin. Check the entrance on site.'));
 $('stepList').title=t('查看全部建筑','All places');
 if(wasEn!==en){map.lang(en,en?tags:names);wasEn=en}
 if(selected!==idx){map.setActive(idx,!viewing);selected=idx}
 setFav();if(!$('directory').hidden)drawList()
}
function toggleInfo(on){
 $('sheet').hidden=!on;$('peek').hidden=on;document.body.classList.toggle('fold',!on);
 if(!on)expandSheet(false);if(!viewing)map.redraw()
}
function expandSheet(open){
 document.body.classList.toggle('expanded',!!open);
 $('handle').setAttribute('aria-expanded',!!open);
 if(!open)$('details').scrollTop=0;
 if(!viewing)map.redraw()
}
function openPlace(i){
 endList();toggleInfo(true);expandSheet(false);hideNav();
 if(i!==idx)choose(i);else if(!viewing)map.focus(false,true);
 if(!viewing)$("layersPanel").hidden=true;
}
$('closePlace').onclick=()=>{if(viewing&&isMobile()){$('mapBack').click();return}toggleInfo(false)};
$('peek').onclick=()=>{toggleInfo(true);if(!viewing)map.focus()};
$('handle').onclick=()=>{if(!noToggle)expandSheet(!document.body.classList.contains('expanded'))};
$('sheet').addEventListener('transitionend',e=>{if(e.propertyName==='height'&&!viewing)map.redraw()});
$('atlas').addEventListener('pointerdown',e=>{if(isMobile()&&e.target===$('base')&&document.body.classList.contains('expanded'))expandSheet(false)});
let dragY=null,noToggle=false;
function swipe(e){
 if(e.pointerType!=='touch')return;dragY=e.clientY
}
$('sheet').addEventListener('pointerdown',e=>{if(e.target.closest('#handle,#cover,.address'))swipe(e)});
$('sheet').addEventListener('pointerup',e=>{
 if(dragY===null||!isMobile())return;let dy=e.clientY-dragY;dragY=null;
 if(Math.abs(dy)<24)return;
 noToggle=true;setTimeout(()=>noToggle=false,260);
 if(dy>0&&!document.body.classList.contains('expanded'))toggleInfo(false);else expandSheet(dy<0)
});
$('sheet').addEventListener('pointercancel',()=>dragY=null);
$('showPhoto').onclick=()=>{if(!noToggle)$('photo').click()};
$('prev').onclick=()=>openPlace((idx+9)%10);$('next').onclick=()=>openPlace((idx+1)%10);
$('brand').onclick=()=>{endList();if(viewing)scene(false);map.fit()};
const headerNav=one('nav'),search=$('find');
function hideNav(){headerNav.classList.remove('show')}
$('menu').onclick=()=>headerNav.classList.toggle('show');
function drawList(){
 let query=listView==='all'?search.value.trim().toLowerCase():'';
 let count=0,box=$('list');box.replaceChildren();
 for(const [i,b] of list.entries()){
  if(listView==='saved'&&!marked.has(b.id))continue;
  let clean=a=>a.toLowerCase().replace(/[\s’'·.。-]/g,'');
  if(query&&![...b.name,...b.alias,...b.f.address.slice(0,2),num(i)].some(v=>clean(v).includes(clean(query))))continue;
  let n=el('button'),img=el('img'),desc=el('span');img.src='iso/'+b.id+'.webp';img.alt='';n.className='stop';n.dataset.id=b.id;
  n.setAttribute('aria-pressed',i===idx);n.onclick=()=>openPlace(i);
  desc.append(el('b',b.name[en]),el('small',addressOf(b)));
  n.append(img,desc);
  if(marked.has(b.id))icon(n,'star');box.append(n);count++
 }
 text('directoryTitle',(query?t('搜索结果','Search results'):listView==='saved'?t('我的收藏','Saved'):t('建筑列表','Places'))+' · '+count);
 if(!count)box.append(el('p',query?t('没有匹配的建筑，换个名称或街道试试。','No matching place. Try a street name.'):t('还没有收藏。点建筑详情里的星标，就能在这里找到它。','Tap the star on a place to save it here.')));
 box.scrollTop=0;
}
function endList(){
 $('directory').hidden=true;$('find').value='';search.blur();document.body.classList.remove('listing');
 $('all').setAttribute('aria-pressed',false);$('saved').setAttribute('aria-pressed',false)
}
function directory(mode='all',toggle=false){
 if(toggle&&!$('directory').hidden&&listView===mode)return endList();
 hideNav();listView=mode;if(mode==='saved'||toggle)search.value='';
 $('directory').hidden=false;document.body.classList.add('listing');
 for(const key of ['all','saved'])$(key).setAttribute('aria-pressed',mode===key);drawList()
}
$('all').onclick=$('stepList').onclick=()=>directory('all',true);
$('saved').onclick=()=>directory('saved',true);
$('endList').onclick=endList;
search.oninput=search.onfocus=()=>directory();
function doSearch(){
 directory();if(search.value.trim()&&one('.stop'))one('.stop').click()
}
search.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();doSearch()}if(e.key==='ArrowDown')one('.stop')?.focus()};
$('search').onclick=()=>{if(!search.value.trim()&&$('directory').hidden){search.focus()}else doSearch()};
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('#menu,nav'))hideNav();
 if(!e.target.closest('#directory,.searchbar,#all,#saved,#stepList,dialog')&&!$('directory').hidden)endList()
});
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||dialog.open||$('stage').classList.contains('expand'))return;
 if(!$('directory').hidden)endList();else if(!$('layersPanel').hidden)$('layersPanel').hidden=true;
 else if(headerNav.classList.contains('show'))hideNav();else if(viewing)scene(false);else if(isMobile())expandSheet(false)
},true);
one('nav').addEventListener('click',hideNav);
$('examples').addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();$('examples').scrollLeft+=e.deltaY}},{passive:false});
$('q').onfocus=()=>{if(isMobile())expandSheet(true)};
$('sheet').addEventListener('click',e=>{if(isMobile()&&e.target.closest('#mic,#read'))expandSheet(true)});
for(let i=0;i<54;i++){
 const bar=el('i');bar.style.height=(13+Math.round(75*Math.abs(Math.sin(i*1.17)*Math.cos(i*.23))+.7*(i%7)))+'%';
 one('#wave div').append(bar)
}
function loadModel(){
 if(!viewing)return;
 const b=bld();if(V&&modelId!==b.id){V.load(b.id,pins[idx].map(r=>r[en]));modelId=b.id}
 if(!V)$('viewport').style.background='center/cover url(thumb/'+b.id+'.jpg)';
}
function initScene(){
 if(!viewerWait) viewerWait=new Promise((resolve,reject)=>{
  const sc=document.createElement('script');sc.src='scene.js';sc.onload=resolve;sc.onerror=reject;document.head.append(sc)
 });
 return viewerWait
}
async function scene(on){
 endList();hideNav();toggleInfo(true);expandSheet(false);
 if($('stage').classList.contains('expand'))$('full').click();
 viewing=on;document.body.classList.toggle('model',on);
 window.Companion?.visibility();
 $('stage').hidden=!on;$('atlas').hidden=on;$('layersPanel').hidden=true;
 $('enter3d').querySelector('span').textContent=on?t('返回地图','Map'):t('3D 漫游','Explore 3D');
 icon($('enter3d'),on?'map':'cube');updateURL();
 if(on){
  loadModel();if(!V){
   try{
    hint(t('正在载入 3D…','Loading 3D…'));await initScene();
    if(!viewing||V)return;
    V=JiangAn.viewer($('viewport'),point);loadModel();
    hint(t('拖动旋转 · 双指缩放 · 点标记看细节','Drag to orbit · Pinch to zoom · Tap a marker'),3800);
   }catch{
    V=null;$('viewport').replaceChildren();loadModel();
    for(let k of ['light','walk','auto','in','out','home'])$(k).disabled=true;
    hint(t('未启用 WebGL 2，当前为模型预览。','WebGL 2 unavailable. Showing a preview.'),12000)
   }
  }else V.reset();
 }else {V?.reset();map.resize();map.focus(true)}
}
$('enter3d').onclick=()=>scene(!viewing);
$('mapBack').onclick=()=>scene(false);
addEventListener('hashchange',()=>{
 let n=list.findIndex(p=>p.id===location.hash.slice(1));
 if(n>=0&&n!==idx)openPlace(n)
});
const firstScene=new URLSearchParams(location.search).get('view')==='3d';
localize();choose(idx);map.focus(true);
if(firstScene)scene(true);
$('track').onclick=()=>$('play').click();
if(location.protocol!=='file:')fetch('/api/status').then(r=>r.json()).then(j=>{isLive=!!j.configured;live()}).catch(()=>{});
