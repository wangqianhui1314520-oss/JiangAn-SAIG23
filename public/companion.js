/* Opt-in audio walks. The latest fix stays in this closure; never persist a trail. */
(() => {
 'use strict';
 const bar=$('guideBar'), detector=createProximity(CENTRES);
 const choices=['detail','history','audio'];
 const themes=()=>[t('建筑细节','Details'),t('城市往事','History'),t('仅听原声','Audio only')];
 const extraKeys={
  bagong:['corner','wings'],shunfeng:['finish','wharf'],yuantai:['cave','reuse'],
  zhan:['look','upstairs'],august:['layout','search'],hsbc:['notes','boycott'],
  citi:['design','strike'],orient:['number','branch'],consulate:['street','origin'],dazhi:['canopy','conversion']
 };
 const label=id=>(en?tags:names)[list.findIndex(b=>b.id===id)]||'';
 const distance=d=>d>=1000?(d/1000).toFixed(1)+t(' 公里',' km'):Math.round(d)+t(' 米',' m');
 const button=(id,title,cls,fn,symbol)=>{
  const x=el('button',title);x.id=id;x.className=cls;x.onclick=fn;
  if(symbol)icon(x,symbol);return x
 };
 let theme='detail', mode='off', watch=null, clock=null, epoch=0;
 let fix=null, near=null, current=null, seen=new Set(), paused=false, away=false;
 let follow=true, blocked=false, retryAudio=false, chime=false, extraSpeaking=false;
 let demo=[],demoStep=0,demoTick=0,advanceAt=0,holdUntil=0,watchError='';
 function nearby(q){
  if(mode==='off')return null;
  const next=/下一站|接下来去|下一栋(去哪|去看|推荐|在哪|楼去哪)|接着去哪|next (stop|place|building)|where (to|should i go) next/i.test(q);
  const here=/^.{0,8}(我在哪|我现在在哪|这里是哪|我离.{0,5}多远|附近(有|是|的|哪|什么)|最近的?(楼|哪栋|建筑|老房子)|离我最近|周围有)|nearest (building|landmark|place|site)|what.s nearby|where am i|what is near me/i.test(q);
  if(!next&&!here)return null;
  const reply=(zh,english,b)=>({id:bld().id,walk:[zh,english],state:'ok',rows:b?[b.f.address]:[]});
  if(!fix||!active()||!near||Date.now()-fix.timestamp>15000||['weak','stale'].includes(near.status))
   return reply('当前没有可靠的位置，请检查定位或到开阔处稍候。','No reliable position yet. Check location access or try outdoors.');
  if(near.status==='ambiguous')return reply('附近有多栋老建筑，暂时分不清。请再靠近一点。','Several landmarks are close together. Please move a little closer.');
  const points=Object.entries(CENTRES).filter(([id])=>!next||(!seen.has(id)&&!(near.distance<=50&&near.id===id)));
  if(!points.length)return reply('这十个地点你都到过或已经在附近了。可以再听一次喜欢的故事。','You have reached all ten stops. You can replay a favorite story.');
  const result=createProximity(Object.fromEntries(points)).update(fix),b=list.find(x=>x.id===result.id);
  const d=result.distance,metres=d>=1000?(d/1000).toFixed(1):Math.round(d);
  return reply((mode==='demo'?'按模拟位置，':'按本次定位，')+(next?'下一站可以看看':'十栋中最近的是')+b.name[0]+'，直线距离约 '+metres+(d>=1000?' 公里。':' 米。'),
   (mode==='demo'?'From the demo position, ':'From this location, ')+(next?'the nearest unvisited stop is ':'the closest stop is ')+b.name[1]+', about '+metres+(d>=1000?' km':' m')+' in a straight line. ',b)
 }
 function prompts(){
  document.querySelectorAll('#examples .walkQuestion').forEach(x=>x.remove());
  if(mode!=='off'){
   for(const title of [t('下一站去哪？','Where to next?'),t('附近是哪栋楼？','What’s nearby?')]){
    const x=el('button',title);x.className='walkQuestion';x.onclick=()=>ask(title);$('examples').prepend(x)
   }
   $('examples').scrollLeft=0
  }
 }
 const active=()=>mode!=='off'&&!paused&&!away;
 const busy=()=>dialog.open||!$('directory').hidden||pending||speaking||listening||extraSpeaking||
  document.activeElement===field||field.value.trim()||Date.now()<holdUntil;
 const announce=s=>text('guideNotice',s);
 function cover(heading,detail){
  const card=el('div'),img=el('img');card.className='gIntro';
  img.src='iso/'+bld().id+'.webp';img.alt='';
  card.append(el('strong',heading),el('span',detail),img);area.append(card)
 }
 function paragraph(s,cls='gNote'){let p=el('p',s);p.className=cls;area.append(p);return p}
 function launch(error=''){
  endList();hideNav();popup(t('AI 随行导游','AI audio walk'));
  if(error)paragraph(error,'gError');
  cover(t('走到哪，听到哪','Stories as you walk'),t('靠近老建筑约 50 米，自动为你讲解。','Hear a story within about 50 m of a landmark.'));
  const title=el('b',t('今天想听什么？','What interests you?'));title.className='gLabel';
  const opts=el('div');opts.className='gModes';area.append(title,opts);
  const note=paragraph('');
  function describe(){
   [...opts.children].forEach((n,i)=>n.setAttribute('aria-pressed',choices[i]===theme));
   note.textContent=t('开启后，位置只在本机判断，不保存轨迹。','Location is processed on this device. No route is stored. ')+
    (theme==='audio'?t('仅播放原声讲解，不自动请求 AI。','Recorded stories only. No automatic AI requests.'):
    t('每站听完原声，DeepSeek 再选一条有出处的资料加讲。自动选讲只发送建筑编号和主题。','After each story DeepSeek picks a sourced detail. Only the building ID and topic are sent for selection.'))
  }
  themes().forEach((s,i)=>opts.append(button('theme-'+choices[i],s,'',()=>{theme=choices[i];describe()})));
  describe();
  area.append(button('liveStart',t('开启实时导览','Start with location'),'gPrimary',()=>start('live'),'nav'),
   button('demoStart',t('模拟漫步 · 不用定位','Try a demo without GPS'),'gSecondary',()=>start('demo'),'walk'));
  paragraph(t('请保持页面在前台。可随时暂停或结束。','Keep this tab visible. Pause or end at any time.'),'gHint')
 }
 function statusPanel(){
  popup(t('随行导游','Audio walk')+' · '+(mode==='demo'?t('模拟漫步','Demo'):t('实时定位','Live location')));
  cover($('guideTop').textContent,$('guideSub').textContent);
  const n=seen.size;
  const progress=paragraph('','gStats');
  progress.textContent=t('本次已到访 '+n+' / 10 栋','Visited '+n+' / 10')+' · '+themes()[choices.indexOf(theme)];
  const line=el('div'),fill=el('i');line.className='gProgress';fill.style.width=n*10+'%';line.append(fill);area.append(line);
  const detail=paragraph('');
  const info=()=>{
   const d=near?.id&&Number.isFinite(near.distance)?t('最近：','Nearest: ')+label(near.id)+' · '+distance(near.distance):'';
   if(mode==='demo')detail.textContent=t('演示位置为模拟数据，不使用设备定位。每站讲完后自动切换，也可手动跳过。','Demo positions are simulated. Stops advance after narration, or skip ahead.');
   else detail.textContent=paused?t('定位已暂停。','Location paused.'):watchError||(!d?t('正在获取位置…','Getting location…'):
    d+t('，直线距离。定位精度约 ',' in a straight line. Accuracy ~')+distance(fix.accuracy)+t('。建筑点位仅供参考。','. Pins are approximate.'))
  };info();detail.id='guideFixInfo';detail.update=info;
  function act(id,s,fn,sym,style='gSecondary'){area.append(button(id,s,style,()=>{dialog.close();fn()},sym))}
  if(current?.id===bld().id&&current.extra&&!paused){
   const p=paragraph('','gStats');p.append(extraTitle()+' · '+current.extra[en]+' ',cite(current.extra[2]));
   act('guideHearMore',t('听加讲','Listen to the detail'),speakExtra,'voice','gPrimary')
  }
  if(!paused){
   act('guideAsk',t('向导游提问','Ask the guide'),()=>{toggleInfo(true);expandSheet(true);audio.pause();WalkVoice.stop();field.focus()},'spark');
   if(mode==='live'&&fix)act('guideNearby',t('下一站去哪？','Where to next?'),()=>{toggleInfo(true);ask(t('下一站去哪？','Where to next?'))},'map');
   if(mode==='demo')act('guideJump',t('模拟下一站','Next demo stop'),nextDemo,'skip');
   else act('guideLocate',watchError?t('重新定位','Retry location'):t('回到我的位置','Follow my position'),()=>{
    if(watchError||!fix){release();track();return}
    follow=true;map.setVisitor(null);if(!map.setVisitor(fix,true))say(t('当前位置不在江岸导览地图内。','You are outside the mapped area.'))
   },'target');
  }
  act('guideToggle',paused?t('继续导览','Resume walk'):t('暂停导览和定位','Pause audio & location'),togglePause,paused?'play':'pause');
  act('guideFinish',t('结束导览','End walk'),()=>end(true),'x','gStop')
 }
 function display(){
  bar.dataset.kind=mode;
  $('guideStart').hidden=mode!=='off';$('guideActive').hidden=mode==='off';$('guideNext').hidden=mode!=='demo'||paused;
  if(mode==='off')return;
  const demoing=mode==='demo', prefix=demoing?t('模拟','Demo'):t('随行','Live');
  const id=near?.id, title=id?label(id):t('AI 导游','AI walk');
  const count=seen.size+'/10';
  let top=prefix+' · '+title, sub=t('正在获取位置…','Getting location…');
  if(paused){top=prefix+t(' · 已暂停',' · Paused');sub=t('点击继续导览','Tap to resume')+' · '+count}
  else if(blocked){top=prefix+' · '+label(bld().id);sub=t('点播放键，开启声音','Tap play to hear audio')}
  else if(watchError){top=t('定位中断','Location unavailable');sub=t('点此查看或重试','Tap for options')}
  else if(near){
   const d=distance(near.distance), accuracy=distance(fix.accuracy);
   const playing=!audio.paused&&!chime;
   if(near.status==='weak'){top=t('定位精度不足','Low accuracy');sub=t('约 ','~')+accuracy+t(' · 移至开阔处',' · Try outside')}
   else if(near.status==='stale'&&!playing&&!extraSpeaking){top=t('正在更新位置','Refreshing location');sub=t('等待新的定位信号','Waiting for a fresh fix')}
   else if(near.status==='ambiguous'){top=t('附近有多栋建筑','Several nearby places');sub=t('请再靠近一些','Move a little closer')}
   else if(near.status==='far'){sub=t('最近 · ','Nearest · ')+d+t(' · 直线距离',' straight line')}
   else if(near.status==='near')sub=t('正在确认位置 · ','Checking · ')+d;
   else if(playing||extraSpeaking||speaking){
    top=prefix+' · '+label(bld().id);
    sub=(extraSpeaking?extraTitle():speaking?t('导游回答','Guide reply'):t('正在讲解','Playing'))+' · '+(bld().id===id&&near.status!=='stale'?d:count);
    if(!en&&current?.ai&&playing)sub+=' · AI 加讲'
   }else if(pending)sub=t('AI 正在核对史料…','Checking sources…');
   else if(!seen.has(id))sub=t('已到附近 · ','Nearby · ')+d;
   else if(demoing&&advanceAt)sub=t('即将前往下一站','Next stop shortly')+' · '+count;
   else sub=d+' · '+(count==='10/10'?t('已走完 10 站','Walk complete'):t('已到访 ','Visited ')+count)
  }
  text('guideTop',top);text('guideSub',sub);
  bar.dataset.play=blocked?'blocked':paused?'paused':'active';
  const play=blocked||paused;
  icon($('guidePlay'),play?'play':'pause');
  aria('guidePlay',blocked?t('点击播放讲解','Tap to play'):paused?t('继续导览','Resume walk'):t('暂停导览和定位','Pause walk and location'));
  aria('guideStatus',top+' · '+sub+t(' · 导览设置',' · Walk controls'));
  if(dialog.open)$('guideFixInfo')?.update?.()
 }
 function extraTitle(){return current?.ai?t('AI 选讲','AI pick'):t('资料库加讲','Archive detail')}
 function showExtra(){
  const box=$('guideExtra');box.replaceChildren();box.hidden=true;
  if(!current?.extra||current.id!==bld().id||answer)return;
  const r=current.extra,head=el('div');
  head.append(el('b',extraTitle()+' · '+themes()[choices.indexOf(theme)]),
   button('guideRead',extraSpeaking?t('停止','Stop'):t('听加讲','Listen'),'',()=>extraSpeaking?WalkVoice.stop():speakExtra(),'voice'));
  box.append(head,r[en]+' ',cite(r[2]));box.hidden=false
 }
 async function enrich(job){
  if(theme==='audio')return;
  const b=bld(),key=extraKeys[job.id][choices.indexOf(theme)];
  job.extra=b.f[key];showExtra();
  if(location.protocol==='file:'||!navigator.onLine)return;
  const limit=setTimeout(()=>job.ctrl.abort(),26500);
  try{
   const r=await fetch('/api/guide',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:b.id,theme}),signal:job.ctrl.signal});
   if(!r.ok)return;
   const x=await r.json(),pick=x.picks?.[0],row=b.f[pick?.key];
   if(current!==job||job.ctrl.signal.aborted||job.spoken||x.engine!=='live'||pick?.id!==b.id||!row||row[2]!==pick.ref||!DATA.refs[pick.ref])return;
   job.extra=row;job.ai=true;showExtra();display()
  }catch{/* The local cited entry remains available. */}
  finally{clearTimeout(limit)}
 }
 function moreLater(){
  if(mode==='demo'&&demoStep<demo.length-1&&!advanceAt)advanceAt=Date.now()+4800;
  display()
 }
 function speakExtra(){
  if(!current?.extra||!active()||bld().id!==current.id)return;
  const job=current;job.spoken=true;advanceAt=0;
  audio.pause();WalkVoice.stop();job.ctrl.abort();
  WalkVoice.read(job.extra[en],t('zh','en'),{
   onBusy:v=>{extraSpeaking=v;showExtra();display();if(!v&&current===job)moreLater()},
   onInfo:s=>{if(current===job&&s)notice(s)}
  })
 }
 function clearJob(){
  current?.ctrl.abort();current=null;blocked=false;advanceAt=0;showExtra()
 }
 function playCurrent(){
  const job=current;if(!job)return;
  blocked=false;
  audio.play().catch(e=>{
   if(current===job&&active()&&e.name!=='AbortError'){
    blocked=true;display();announce(t('请点击播放键听讲解','Tap play to hear the story'))
   }
  });display()
 }
 function arrive(id){
  const i=list.findIndex(b=>b.id===id);if(i<0)return;
  clearJob();restoreAudio();openPlace(i);story();audio.currentTime=0;
  seen.add(id);current={id,ctrl:new AbortController(),spoken:false};
  if(fix&&follow){map.setVisitor(null);map.setVisitor(fix,true)}
  announce((mode==='demo'?t('模拟到达','Demo: '):t('已靠近','Near '))+label(id));
  playCurrent();enrich(current)
 }
 function consider(){
  if(!active()||near?.status!=='ready'||seen.has(near.id)||busy()||!audio.paused||blocked||chime)return;
  arrive(near.id)
 }
 function update(p){
  if(!active())return;
  if(fix&&p.timestamp<fix.timestamp)return;
  fix=p;near=detector.update(p);watchError='';
  map.setVisitor(near.status==='stale'||near.status==='weak'?null:p,follow);
  consider();display()
 }
 function demoLocation(){
  // A short approach for each stop, not a street route or a GPS fix.
  const [lon,lat]=CENTRES[demo[demoStep]],offset=[24,12,7][Math.min(2,demoTick++)];
  update({longitude:lon+offset/95910,latitude:lat,accuracy:5,heading:270,timestamp:Date.now()})
 }
 function nextDemo(){
  if(!active()||mode!=='demo'||pending||listening||field.value.trim())return;
  if(demoStep===demo.length-1){end(true);return}
  clearJob();cancel();restoreAudio();holdUntil=0;follow=true;demoStep++;demoTick=0;
  detector.reset();demoLocation()
 }
 function tick(){
  if(!active())return;
  if(mode==='demo'){
   if(advanceAt&&Date.now()>=advanceAt&&!busy()&&audio.paused){nextDemo();return}
   demoLocation();return
  }
  if(fix&&!watchError){
   near=detector.update(fix);
   if(near.status==='stale')map.setVisitor(null);
   consider()
  }
  display()
 }
 function release(){
  epoch++;clearInterval(clock);clock=null;
  if(watch!==null){navigator.geolocation.clearWatch(watch);watch=null}
  detector.reset();near=null;fix=null;watchError='';map.setVisitor(null)
 }
 function track(){
  if(!active())return;
  follow=true;const session=++epoch;clock=setInterval(tick,1000);
  if(mode==='demo'){demoLocation();return}
  const fail=err=>{
   if(!active()||session!==epoch)return;
   if(err.code===1){
    end(false);launch(t('没有定位权限。请在浏览器的网站设置中允许位置访问，或用模拟漫步体验。','Location permission denied. Allow location in site settings or try the demo.'));return
   }
   detector.reset();map.setVisitor(null);near=null;fix=null;
   watchError=err.code===3?t('定位超时，请到室外重试。','Location timed out. Try outdoors.'):t('请检查系统定位开关和网络，或重试。','Check location services and your connection.');
   display()
  };
  try{
   const id=navigator.geolocation.watchPosition(pos=>{
    if(!active()||session!==epoch)return;
    const {longitude,latitude,accuracy,heading}=pos.coords;
    update({longitude,latitude,accuracy,heading,timestamp:pos.timestamp})
   },fail,{enableHighAccuracy:true,maximumAge:0,timeout:18000});
   if(epoch===session)watch=id;else navigator.geolocation.clearWatch(id)
  }catch{fail({code:1})}
 }
 function restoreAudio(){
  if(!chime)return;
  chime=false;
  if(audio.getAttribute('src')==='audio/welcome.mp3'){
   audio.src='audio/'+bld().id+t('-zh.mp3','-en.mp3');audio.load()
  }
 }
 function start(kind){
  if(kind==='live'&&(!window.isSecureContext||!navigator.geolocation)){
   launch(t('请使用支持定位的手机浏览器打开 HTTPS 页面，或选择模拟漫步。','Use a location-enabled browser on HTTPS, or try the demo.'));return
  }
  dialog.close();cancel();story();toggleInfo(true);expandSheet(false);
  mode=kind;seen.clear();holdUntil=0;away=false;paused=false;retryAudio=false;
  demo=[bld().id,...['bagong','shunfeng','zhan','august','yuantai','consulate','orient','hsbc','citi','dazhi'].filter(id=>id!==bld().id)];
  demoStep=demoTick=0;
  // Start the same media element from a tap; some phones still require another tap.
  chime=true;audio.src='audio/welcome.mp3';audio.play().catch(restoreAudio);
  prompts();display();track()
 }
 function end(feedback){
  const n=seen.size;
  mode='off';release();clearJob();restoreAudio();cancel();
  if(answer?.walk)story();
  seen.clear();demo=[];paused=false;retryAudio=false;prompts();display();map.redraw();
  if(feedback)say(t('导览结束 · 本次到访 '+n+' 栋','Walk ended · '+n+' places visited'))
 }
 function suspend(){
  retryAudio=!audio.paused&&!chime&&!!current;
  release();restoreAudio();audio.pause();WalkVoice.stop();display()
 }
 function resume(){
  track();
  if(retryAudio&&current&&active()){retryAudio=false;playCurrent()}
  display()
 }
 function togglePause(){
  if(!active()&&!paused)return;
  paused=!paused;
  if(paused)suspend();else if(!away)resume()
 }
 function visibility(){
  const next=document.hidden||viewing;
  if(mode==='off'||away===next)return;
  away=next;
  if(!paused){if(away)suspend();else resume()}
 }
 function refresh(){
  if(mode==='off')return;
  if(current&&current.id!==bld().id){clearJob();holdUntil=Date.now()+8000}
  showExtra();display()
 }
 function answerReady(){
  if(!active()||!answer||listening||document.activeElement===field||field.value.trim()||dialog.open)return;
  holdUntil=Date.now()+12000;
  if(WalkVoice.supported().read)read()
 }
 audio.addEventListener('ended',()=>{
  if(chime){restoreAudio();return}
  if(!active()||!current||current.id!==bld().id||answer)return;
  if(current.extra&&!current.spoken&&!busy())speakExtra();else moreLater()
 });
 audio.addEventListener('playing',()=>{if(active()&&!chime){blocked=false;advanceAt=0;display()}});
 audio.addEventListener('pause',()=>{if(active())display()});
 $('guideStart').onclick=()=>launch();$('guideStatus').onclick=statusPanel;
 $('guideEnd').onclick=()=>end(true);
 $('guideNext').onclick=nextDemo;
 $('guidePlay').onclick=()=>blocked?playCurrent():togglePause();
 $('back').addEventListener('click',showExtra);
 $('play').addEventListener('click',showExtra);
 $('lang').addEventListener('click',()=>{if(active()&&current&&!answer){audio.currentTime=0;playCurrent()}});
 const unpin=()=>{if(active())follow=false};
 $('atlas').addEventListener('pointerdown',unpin);
 $('atlas').addEventListener('wheel',unpin,{passive:true});
 document.addEventListener('visibilitychange',visibility);
 addEventListener('pagehide',()=>{if(mode!=='off')end(false)});
 window.Companion={refresh,visibility,answerReady,nearby,prompts};
 display();map.redraw();
})();
