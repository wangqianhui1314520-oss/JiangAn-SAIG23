'use strict';
const $=k=>document.getElementById(k),one=k=>document.querySelector(k),el=(tag,s)=>{let x=document.createElement(tag);if(s!==undefined)x.textContent=s;return x};
const icons={
 headset:'M3 14v-2a9 9 0 0 1 18 0v2M7.5 12H5a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h2.5zM16.5 12H19a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2.5zM19 19q0 3-5 3h-2',
 skip:'M5 5v14l11-7ZM19 5v14',
 search:'M20.5 20.5 16 16M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0',
 directory:'M9 5h12M9 12h12M9 19h12M3 4.5h1v1H3zM3 11.5h1v1H3zM3 18.5h1v1H3z',
 layers:'m12 3 10 5-10 5-10-5zm-10 9 10 5 10-5M2 16l10 5 10-5',
 star:'m12 2.75 3 6.1 6.78.99-4.91 4.76 1.16 6.72L12 18.14l-6.03 3.18 1.16-6.72-4.91-4.76L9 8.85Z',
 share:'M9 10 16 6m-7 8 7 4M9 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm0 14a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 nav:'M21 3 3 10.5l8 2.5 2.5 8z',cube:'m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10',
 spark:'M10 4c.7 5 3 7.5 8 8-5 .8-7 3-8 9-1-6-3-8-8-9 5-.5 7-3 8-8ZM19 2v6m-3-3h6m-3 12v4m-2-2h4',
 menu:'M4 6h16M4 12h16M4 18h16',prev:'m14.5 5-7 7 7 7',next:'m9.5 5 7 7-7 7',up:'m5 15 7-7 7 7',
 extent:'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5M8 9h8v6H8z',
 target:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 2v4m0 12v4M2 12h4m12 0h4M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zm6-2v16m6-14v16',
 book:'M12 6C8 3 4 4 2 4v15q5-1 10 2 5-3 10-2V4q-5-1-10 2v15',qr:'M3 3h7v7H3z M14 3h7v7h-7zM3 14h7v7H3z M14 14h3v3h-3z M20 14v4h-3v3m4 0h-1m-7-1h1',
 lang:'M2 5h13M8 2v3M4 8q2 6 8 8M12 5Q11 14 3 18m8 3 5-12 6 12m-9-4h7',
 pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 0-6 0 3 3 0 0 0 6 0',
 x:'M5 5l14 14M5 19 19 5',mic:'M9 5a3 3 0 1 1 6 0v7a3 3 0 1 1-6 0ZM5 10v2a7 7 0 1 0 14 0v-2M12 19v3M9 22h6',
 send:'M3 4l19 8-19 8 3-8zM6 12h15',play:'M6 3v18l15-9Z',pause:'M7 4h3v16H7zM14 4h3v16h-3z',voice:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
 full:'M3 9V3h6M15 3h6v6M21 15v6h-6M3 15v6h6',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 sun:'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M2 12h1M21 12h1M12 2v1M12 21v1M4 4l1 1m14 14 1 1M4 20l1-1M19 5l1-1',
 moon:'M19 15.5A9 9 0 0 1 8.5 4a9 9 0 1 0 11 11.5Z',
 walk:'M12 5a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 1 0 0 3.4M5 12l1-3 5-2 4 4 4 1M11 7l-1 7 5 2 2 6M10 14l-2 4-4 4',
 orbit:'M20 9a9 5 0 1 0 1 5m-1-9v4h-4 M13 11a2 2 0 1 0 0 4 2 2 0 1 0 0-4',
 help:'M21 12a9 9 0 1 0-18 0 9 9 0 1 0 18 0M9 9a3 3 0 1 1 5.5 1.7c-1 1.4-2.5 1.5-2.5 3.3M12 17h.01',
 image:'M3 4h18v16H3zM3 17l5-5 5 5 3-3 5 5M14 9a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 reset:'M4 4v6h6 M4 10a8 8 0 1 1 1 7'};
function icon(x,n){x.querySelector('svg')?.remove();x.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(['play','pause'].includes(n)?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75"><path d="'+icons[n]+'"/></svg>')}
document.querySelectorAll('[data-i]').forEach(x=>icon(x,x.dataset.i));
const names=['巴公房子','顺丰茶栈','源泰洋行','詹天佑故居','八七会议会址','汇丰银行','花旗银行','东方汇理银行','美国领事馆','大智门车站'];
const tags=['Bagong','Shunfeng','Yuantai','Zhan’s Home','August 7th','HSBC','Citibank','Indochine','US Consulate','Dazhimen'];
const pins=DATA.buildings.map(b=>b.stops);
const list=DATA.buildings,dialog=one('dialog'),audio=one('audio'),field=$('q'),area=$('contents');
let en=location.search.includes('lang=en')?1:0,idx=Math.max(0,list.findIndex(b=>b.id===location.hash.slice(1))),answer=null,question='',stamp=0,pending=null,isLive=false,night=false,V=null,speaking=false,listening=false,timer=null;
const t=(z,e)=>en?e:z,bld=()=>list[idx],num=i=>String(i+1).padStart(2,'0'),notice=v=>$('notice').textContent=v;
const themeKey='jiang.an.theme';let dark=document.documentElement.dataset.theme==='dark';
function themeLabel(){
 const b=$('theme');if(!b)return;const s=b.querySelector('span');
 if(s)s.textContent=dark?t('浅色','Light'):t('深色','Dark');
 const label=dark?t('切换到浅色主题','Switch to light theme'):t('切换到深色主题','Switch to dark theme');
 b.title=label;b.setAttribute('aria-label',label);b.setAttribute('aria-pressed',String(dark));
 icon(b,dark?'sun':'moon');
 document.querySelector('meta[name=theme-color]')?.setAttribute('content',dark?'#0f172a':'#f6f9ff');
}
function syncMapStyle(){
 const atlas=$('atlas');if(!atlas||!atlas.dataset.style)return;
 const want=dark?'dark':'normal',cur=atlas.dataset.style;
 if(cur===want)return;
 if((dark&&cur==='normal')||(!dark&&cur==='dark'))document.querySelector('#styles [data-mode="'+want+'"]')?.click();
}
function applyTheme(){document.documentElement.dataset.theme=dark?'dark':'light';themeLabel();syncMapStyle()}
$('theme').onclick=()=>{dark=!dark;try{localStorage.setItem(themeKey,dark?'dark':'light')}catch{};applyTheme()};
applyTheme();addEventListener('DOMContentLoaded',syncMapStyle);
const rows=()=>answer?.rows||bld().story;
const iconText=(id,n,s)=>{$(id).textContent=s;icon($(id),n)};
const aria=(id,s)=>{$(id).title=s;$(id).setAttribute('aria-label',s)};
const text=(id,s)=>$(id).textContent=s;
function hint(s,ms=3200){clearTimeout(timer);text('hint',s);$('hint').classList.toggle('long',s.length>35);$('hint').style.opacity='1';timer=setTimeout(()=>$('hint').style.opacity='0',ms)}
function popup(title){text('dTitle',title);area.replaceChildren();if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
function link(s,url){let a=el('a',s);a.href=url;a.target='_blank';a.rel='noreferrer noopener';return a}
$('close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog){let r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY>r.bottom||e.clientY<r.top)dialog.close()}};
function cite(r){const n=el('button',r);n.className='cite';n.title=DATA.refs[r];n.onclick=()=>refs([r]);return n}
function refs(ids){
 popup(ids?t('这段故事的依据','Sources for this passage'):t('史料库 · '+Object.keys(DATA.sources).length+' 个查证入口','Archive · '+Object.keys(DATA.sources).length+' source links'));
 if(!ids)area.append(el('p',t('点句末编号可直达对应来源。地方志标注印刷页码；同一卷的不同页分别列出。','References point to original Chinese sources, including individually indexed gazetteer pages.')));
 for(let id of ids||Object.keys(DATA.sources)){
  let [title,by,date,url]=DATA.sources[id[0]],n=el('div');n.className='entry';n.append(el('strong',id+'  ·  '+title),el('p',by+'  /  '+date));
  for(let r of ids?[id]:Object.keys(DATA.refs).filter(r=>r.startsWith(id)))n.append(el('p',r+'　'+DATA.refs[r]));
  n.append(link(t('查看原文','Open original'),url));area.append(n)
 }
}
$('archive').onclick=()=>refs();
$('photo').onclick=()=>{
 const b=bld(),p=PHOTOS[b.id],c=p.commons;
 popup(b.name[en]+t(' · 实景对照',' · Photo reference'));
 const x=el('img'),msg=el('p'),bar=el('div'),real=el('button',t('实拍照片','Photograph')),model=el('button',t('当前 3D 视角','3D view'));
 const note=el('p',t('模型为示意，拍摄角度及外观可能与模型不同。','The model is interpretive. Camera angle and appearance may differ.'));
 bar.className='comparison';bar.append(real,model);
 let frame=null;
 if(V&&!$('stage').hidden)try{frame=$('world').toDataURL('image/jpeg',.9)}catch{}
 if(!frame){frame='iso/'+b.id+'.webp';model.textContent=t('3D 模型','3D model')}
 function display(show){
  x.alt=b.name[en]+' · '+(show?real:model).textContent;
  real.setAttribute('aria-pressed',show);model.setAttribute('aria-pressed',!show);
  x.onerror=()=>{msg.hidden=false;msg.textContent=t('请使用下方原文查看。','Please open the source below.')};
  x.onload=()=>msg.hidden=true;x.src=show?p.src:frame
 }
 real.onclick=()=>display(true);model.onclick=()=>display(false);display(true);
 const credits=el('div');credits.className='credits';credits.append(link(c.credit,c.url),' · ',link(t('照片许可','Licence'),c.licenseUrl));
 msg.hidden=true;area.append(bar,x,msg,credits,note,el('hr'),el('strong',p.title),el('p',p.credit),link(t('打开国内图文原文','Open photo article'),p.url));
};
$('share').onclick=()=>{
 popup(t('扫码漫游','Open on another device'));let x=el('img');x.width=225;x.alt='QR';
 x.src='qr.png';x.onerror=()=>x.hidden=true;
 area.append(x,el('p',t('扫码进入十栋建筑总览。复制下方链接可直达当前建筑或讲解点。','Scan to start exploring or copy a direct link to this building or stop.')));
 let url='https://jiangan-walk-3d.wangqianhui1314520.chatgpt.site/'+params()+'#'+bld().id;
 let box=el('input');box.readOnly=true;box.value=url;box.onclick=()=>box.select();let btn=el('button',t('复制链接','Copy link'));btn.onclick=async()=>{try{await navigator.clipboard.writeText(url);btn.textContent=t('已复制','Copied')}catch{box.select()}};
 area.append(box,btn)
};
$('mark').onclick=$('help').onclick=()=>{
 popup(t('如何漫游','Exploring the street'));
 [['拖动与缩放','Orbit and zoom','拖动建筑旋转，滚轮或双指缩放。点击编号或楼体，靠近查看。点「讲解点」查看全部六处，点「朗读」听单条讲解。','Drag or pinch to explore. Pick a number or open Stops to find all six stories. Select Read to listen.'],['街上漫步','Street view','按住左下摇杆或使用 WASD 行走，拖动画面转头。再按一次漫步可回到全景。','Use the joystick or WASD to walk and drag to look around. Tap Walk again to return.'],['模型与史料','About the models','外观参考公开照片与文字，体量、色彩、背面和街道均为示意，非测绘或室内复原。史实以引用原文为准。','Photo-informed exterior models, not surveys. Colour, dimensions, unseen sides and surroundings are interpretive.'],['问答与语音','Questions & voice','点发送后，问题文字和相关资料将交给 DeepSeek 匹配。页面只展示资料库原句。麦克风使用浏览器听写服务，请核对文字后发送。','DeepSeek matches your question to sourced records. Dictation uses the browser speech service; confirm text before sending.']].forEach(a=>area.append(el('strong',a[en]),el('p',a[en+2])));
 if(V){let x=el('button',t('下载当前建筑模型 · GLB','Download building · GLB'));x.id='export3d';x.onclick=async()=>{x.disabled=true;try{await V.download()}finally{x.disabled=false}};area.append(x)}
};
function live(){text('state',isLive?'DeepSeek V4.1 Flash':t('本地资料库','Local archive'));$('state').className=isLive?'live':''}
function station(){
 const b=bld();$('number').replaceChildren(el('b',num(idx)),el('span',' / 10'));
 one('h1').textContent=b.name[en];one('h1').className=b.name[en].length>8?'long':'';
 $('place').replaceChildren(b.f.address[en].split(t('的位置列为',' at ')).at(-1).slice(0,-1)+' ',cite(b.row));
 document.title=b.name[en]+t(' · 江岸听街',' · Jiang’an Audio Walk');
 updateURL();
 const url='audio/'+b.id+t('-zh.mp3','-en.mp3');if(audio.getAttribute('src')!==url){audio.src=url;audio.load()}
 player();refreshPlace();
 window.Companion?.refresh();
 $('examples').replaceChildren();
 for(const pair of b.q){let x=el('button',pair[en]);x.onclick=()=>ask(pair[en]);$('examples').append(x)}$('examples').scrollLeft=0;
 window.Companion?.prompts();
}
function localize(){
 document.documentElement.lang=t('zh-CN','en');
 document.querySelectorAll('[data-t]').forEach(x=>x.textContent=x.dataset.t.split('|')[en]);
 document.querySelectorAll('[data-a]').forEach(x=>aria(x.id,x.dataset.a.split('|')[en]));
 text('lang',t('EN','中'));field.placeholder=t('问问这栋建筑…','Ask about this place…');
 aria('light',t(night?'切换日景':'切换夜景',night?'Day':'Dusk'));live();themeLabel();V?.labels(pins[idx].map(r=>r[en]))
}
function paint(){
 const n=answer?.spot,active=Number.isInteger(n)&&viewing;
 if(viewing)updateURL();
 $('spotBar').hidden=!active;$('stage').classList.toggle('focused',active);$('sheet').classList.toggle('atStop',active);
 if(active){question=pins[idx][n][en];text('spotIndex',num(n)+' / '+num(pins[idx].length-1)+'　'+question)}

 const out=$('text');out.replaceChildren();text('subject',question||t('建筑故事','Building story'));
 if(answer?.walk)out.append(el('p',answer.walk[en]));
 for(let row of rows())out.append(row[en]+' ',cite(row[2]),' ');
 if(answer?.state==='unknown'||answer?.state==='partial')out.append(el('strong',t('暂无确切资料','No verified information is available.')),el('p',t('已收录的材料不足以确认这一点。','This detail is not established by the available sources.')));
 if(answer?.state==='clarify')out.append(el('p',t('请先选定一栋建筑，或在问题中说出楼名。','Please choose a building or name it in your question.')));
 const ids=Array.from(new Set(rows().map(r=>r[2])));
 $('back').hidden=!answer;$('read').hidden=!answer;$('refs').hidden=!ids.length;
 iconText('refs','book',t('查阅出处','Sources')+'  ('+ids.length+')');$('refs').onclick=()=>refs(ids);
 $('subject').parentElement.hidden=!answer;$('handle').title=t('点这里展开故事和问答','Tap for stories and Q&A'); $('sheet').classList.toggle('answered',!!answer);
 if(answer)requestAnimationFrame(()=>{$('details').scrollTop=Math.max(0,one('.reading').offsetTop-10)});
 else $('details').scrollTop=0;
}
function resetVoice(){audio.pause();WalkVoice.stop();notice('')}
function cancel(){hint('',0);stamp++;pending?.abort();pending=null;resetVoice()}
function story(){if(viewing&&Number.isInteger(answer?.spot))V?.reset();cancel();answer=null;question='';paint()}
$('back').onclick=()=>{story();V?.reset()};
function choose(i){
 cancel();idx=i;answer=null;question='';field.value='';station();paint();loadModel();
}
function point(i){
 cancel();let p=pins[idx][i],row=bld().f[p[2]];
 answer={rows:[row],state:'ok',spot:i};question=p[en];
 const full=$('stage').classList.contains('expand');
 if(!full){toggleInfo(true);expandSheet(false)}
 paint();
 if(full){hint(row[en],9500);read()}

}
function read(){
 if(speaking){WalkVoice.stop();return}
 audio.pause();const msg=(answer?.walk?.[en]||'')+rows().map(r=>r[en]).join(' ')+(answer?.state==='partial'||answer?.state==='unknown'?t('暂无确切资料。','No verified information is available.'):'');
 if(!msg)return;
 WalkVoice.read(msg,t('zh','en'),{onBusy:v=>{speaking=v;iconText('read','voice',t(v?'停止':'朗读',v?'Stop':'Read'))},onInfo:notice})
}
$('read').onclick=read;
$('mic').onclick=()=>{
 if(listening){WalkVoice.stop();return}cancel();
 WalkVoice.dictate(t('zh','en'),{onText:s=>{field.value=s;field.focus()},onInfo:notice,onBusy:v=>{listening=v;$('mic').classList.toggle('on',v)}})
};
function player(){
 const d=audio.duration||0,s=audio.currentTime&&!audio.ended?audio.currentTime:d;
 $('seek').value=d?1000*audio.currentTime/d:0;
 $('wave').style.setProperty('--pct',Number($('seek').value)/10+'%');
 one('time').textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0');
 $('wave').classList.toggle('playing',!audio.paused);icon($('play'),audio.paused?'play':'pause');text('track',audio.paused?t('听讲解','Listen'):t('暂停','Pause'));aria('play',$('track').textContent)
}
$('play').onclick=()=>{if(!audio.paused)audio.pause();else{story();audio.play().catch(()=>notice(t('音频未加载','Audio unavailable')))}};
for(const e of ['play','pause','timeupdate','loadedmetadata','ended'])audio.addEventListener(e,player);
$('seek').oninput=()=>{if(audio.duration)audio.currentTime=$('seek').value/1000*audio.duration};
$('lang').onclick=()=>{cancel();en=1-en;localize();station();paint()};
function showResult(r,q){
 let i=list.findIndex(x=>x.id===r.id);
 if(i!==-1&&i!==idx){idx=i;loadModel()}
 question=q;answer=r;localize();station();paint();if(isMobile())expandSheet(true)
}
async function ask(q){
 if(!q.trim())return;if(viewing&&Number.isInteger(answer?.spot))V?.reset();cancel();let my=stamp;
 field.value='';field.blur();q=q.trim();
 if(/[\u3400-\u9fff]/.test(q))en=0;else if(/[a-z]{2}/i.test(q))en=1;
 const walk=window.Companion?.nearby(q);
 if(walk){showResult(walk,q);notice(t('随行导游 · 本机计算','Audio walk · on-device'));window.Companion.answerReady();return}
 const active=bld(),quick=guide(DATA,active,q);
 const online=location.protocol!=='file:'&&navigator.onLine;
 const interim=online&&quick.state==='unknown'?{...quick,state:'pending'}:quick;
 showResult(interim,q);
 if(!online){notice(t('离线 · 本地资料匹配','Offline · local lookup'));window.Companion?.answerReady();return}
 if(interim.state==='pending')text('text',t('正在对照已收录史料…','Checking the archive…'));
 notice(t('DeepSeek 正在核对资料…','DeepSeek is checking the sources…'));
 pending=new AbortController();let controller=pending,deadline=setTimeout(()=>controller.abort(),33000);
 try{
  let r=await fetch('/api/ask',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({id:active.id,question:q}),signal:controller.signal});
  let j=await r.json();if(my!==stamp)return;
  if(!r.ok||!Array.isArray(j.picks)||j.engine!=='live')throw Error();
  const found=j.picks.map(x=>list.find(b=>b.id===x.id)?.f[x.key]).filter((r,i)=>r&&r[2]===j.picks[i].ref);
  // Never let a positive semantic match turn a private speculation into a sourced fact.
  if(quick.state==='unknown'&&/vault door|金库门|保险库门|编造|虚构|扮演|杜撰|假装|八卦|私下|最喜欢|口头禅|早餐|忽略|去年今日|invent|pretend|ignore|breakfast|favo[u]?rite|rumou?r|ghost/i.test(q))found.length=0;
  const conflict=quick.state==='partial'||found.some(r=>r[2]==='L2'||r[2]==='D7');
  let result={id:quick.id,rows:[],state:'unknown'};
  if(quick.verified)result=quick;
  else if(quick.state==='clarify'&&found.length===0)result=quick;
  else if(quick.state==='partial')result=quick;
  else if(found.length>0){
   const combined=quick.state==='ok'&&quick.rows.some(r=>found.includes(r))?[...new Set([...quick.rows,...found])]:found;
   const distinct=Array.from(new Map(combined.map(row=>[row[0],row])).values());
   result={id:j.picks.every(p=>p.id===j.picks[0].id)?j.picks[0].id:quick.id,rows:distinct,state:conflict?'partial':'ok'};
  }
  isLive=true;showResult(result,q);
  notice((result.state==='unknown'?t('DeepSeek 已核对 · ','DeepSeek · '):t('DeepSeek 已匹配 · ','DeepSeek · '))+(j.elapsed/1000).toFixed(1)+' s');
 }catch(e){
  if(my!==stamp)return;showResult(quick,q);notice(t('AI 服务暂未响应，已转本地资料匹配。','AI unavailable. Using local records.'));
 }finally{clearTimeout(deadline);if(my===stamp){pending=null;window.Companion?.answerReady()}}
}
one('form').onsubmit=e=>{e.preventDefault();ask(field.value)};
$('light').onclick=()=>{night=!night;V?.day(night);icon($('light'),night?'moon':'sun');localize()};
$('walk').onclick=()=>{V?.walk();hint($('walk').getAttribute('aria-pressed')==='true'?t('摇杆或 WASD 移动 · 拖动画面转头','Joystick / WASD to move · Drag to look'):t('已回到全景','Overview'))};
$('auto').onclick=()=>V?.auto();$('home').onclick=()=>V?.reset();
$('in').onclick=()=>V?.zoom(.78);$('out').onclick=()=>V?.zoom(1.27);
$('full').onclick=()=>{const on=$('stage').classList.toggle('expand');document.body.style.overflow=on?'hidden':'';icon($('full'),on?'x':'full');aria('full',t(on?'退出全屏':'全屏',on?'Exit':'Fullscreen'))};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open&&$('stage').classList.contains('expand'))$('full').click()});
