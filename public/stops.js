'use strict';
(() => {
 // Every entry in the picker is the same record used for the model, voice and citations.
 const openStop=async i=>{
  const id=bld().id;
  if(dialog.open)dialog.close();
  if(!viewing)await scene(true);
  if(id!==bld().id||!viewing)return;
  if(V)V.go(i,true);else point(i)
 };
 function picker(section='stops'){
  const b=bld();
  popup(b.name[en]);
  const tabs=el('div'),body=el('div'),tab1=el('button',t('讲解点','Stops')+' · '+b.stops.length),
        tab2=el('button',t('知识库','Records')+' · '+Object.keys(b.f).length);
  tabs.className='stopTabs';tabs.append(tab1,tab2);area.append(tabs,body);
  function render(isList){
   body.replaceChildren();tab1.setAttribute('aria-pressed',isList);tab2.setAttribute('aria-pressed',!isList);
   if(isList){
    const note=el('p',t('点选一处，进入 3D 近看。编号是讲解位置，不代表室内实测位置。','Select a stop for a closer 3D view. Pins are interpretive, not surveyed locations.'));
    body.append(note);
    b.stops.forEach((p,i)=>{
     const line=el('button'),n=el('b',num(i)),summary=el('span'),ref=el('small',b.f[p[2]][2]);
     line.className='stopOption';line.setAttribute('aria-pressed',answer?.spot===i);
     summary.append(el('strong',p[en]),el('span',b.f[p[2]][en]));line.append(n,summary,ref);
     line.onclick=()=>openStop(i);body.append(line)
    })
   }else{
    const input=el('input'),cards=el('div');
    input.placeholder=t('搜本栋史料、提问或引注编号','Search records, questions or source codes');
    input.setAttribute('aria-label',input.placeholder);input.type='search';input.className='recordSearch';
    body.append(input,cards);
    function show(){
     const s=input.value.trim().toLowerCase(),match=v=>String(v).toLowerCase().includes(s);
     cards.replaceChildren();
     const all=Object.entries(b.f).sort(([a],[c])=>Number(!!b.prompts?.[c])-Number(!!b.prompts?.[a]));
     for(const [key,r] of all){
      const probe=b.prompts?.[key],item=el('section');
      if(s&&![...r,...(probe||[]),DATA.refs[r[2]]].some(match))continue;
      item.className='sourceCard';
      if(probe)item.append(el('strong',probe[en]));
      const message=el('div',r[en]+' ');
      message.append(cite(r[2]));
      const source=el('small',DATA.sources[r[2][0]][0]);
      item.append(message,source);cards.append(item)
     }
     if(!cards.childElementCount)cards.append(el('p',t('暂无确切资料。请换个关键词。','No matching record. Try another term.')))
    }
    input.oninput=show;show()
   }
   dialog.scrollTop=0;
  }
  tab1.onclick=()=>render(true);tab2.onclick=()=>render(false);render(section==='stops')
 }
 const change=step=>{
  const n=bld().stops.length;
  if(Number.isInteger(answer?.spot))openStop((answer.spot+step+n)%n)
 };
 $('stageSpots').onclick=$('spotMenu').onclick=$('spotIndex').onclick=()=>picker();
 $('spotNext').onclick=()=>change(1);
 $('spotPrev').onclick=()=>change(-1);
 $('spotExit').onclick=story;
 for(const id of ['home','walk','auto'])$(id).addEventListener('click',()=>{
  if(Number.isInteger(answer?.spot)){cancel();answer=null;question='';paint()}
 });
 $('viewport').addEventListener('pointerdown',e=>{
  if(e.target.id==='world'&&Number.isInteger(answer?.spot)){
   cancel();answer=null;question='';paint()
  }
 });
})();
