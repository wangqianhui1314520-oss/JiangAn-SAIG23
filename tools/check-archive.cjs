'use strict';
// Offline regression: existing locked sets and bilingual coverage of new evidence.
// New probes are development checks, not an independent blind benchmark.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const data=require('../data.json');
const guide=require('../public/guide.js');
const browser=vm.createContext({});
vm.runInContext(fs.readFileSync(require.resolve('../public/guide.js'),'utf8'),browser);
const sites=Object.fromEntries(data.buildings.map(b=>[b.id,b]));
let total=0;
for(const b of data.buildings){
  for(const [field,[zh,en,ref]] of Object.entries(b.f)){
    assert(zh&&en&&data.refs[ref]&&data.sources[ref[0]],b.id+'.'+field);
    assert.equal(new URL(data.sources[ref[0]][3]).protocol,'https:');
    total++;
  }
  for(const row of b.story)assert(Object.values(b.f).some(v=>JSON.stringify(v)===JSON.stringify(row)),b.id);
}
console.log('BUILDINGS='+data.buildings.length+' FACT_ROWS='+total+' LINK_TARGETS='+Object.keys(data.sources).length+' REF_IDS='+Object.keys(data.refs).length);
let failures=0;
function run(name,items){
  let passed=0;
  for(const {id,q,expect,state} of items){
    const b=sites[id],r=guide(data,b,q),other=browser.guide(data,b,q);
    assert.equal(JSON.stringify(other),JSON.stringify(r),'CommonJS/browser mismatch '+q);
    const keys=r.rows.map(v=>Object.keys(b.f).find(k=>b.f[k]===v)||v[2]);
    const ok=(!state||r.state===state)&&(expect===null?r.rows.length>0&&r.state==='ok':
      expect.length?expect.every(k=>keys.includes(k)):r.state==='unknown'&&!r.rows.length);
    if(ok)passed++;
    else {failures++;console.error('MISS',id,q,expect,state||'',keys,r.state)}
  }
  console.log(name+'='+passed+'/'+items.length);
}
run('BLIND',require('../blind.json'));
run('TRANSFER',require('../transfer.json'));
run('SUGGESTIONS',data.buildings.flatMap(b=>b.q.flat().map(q=>({id:b.id,q,expect:null}))));
const probes=[
  ["bagong","corner","尖角三楼那间厅像什么？","What looks like a monk’s cap?"],
  ["bagong","wings","大巴公和小巴公原来连通吗？","Were the wings always connected?"],
  ["bagong","layout","最初有几套公寓和商铺？","How many apartments and shops were there?"],
  ["bagong","stone","门柱表面为什么能看到小石子？","Why are pebbles visible in the columns?"],
  ["bagong","samples","旧砖送检要测什么？","Why test the old bricks?"],
  ["bagong","timber","修缮的木材从哪里采购？","Where did the replacement timber come from?"],
  ["bagong","pipes","装了管线还剩多少层高？","How did the pipes fit?"],
  ["bagong","hardware","门窗的五金件怎么配？","Where were the window fittings made?"],
  ["shunfeng","finish","茶栈外墙是什么做法？","What gives the walls their texture?"],
  ["shunfeng","historic","哪年入选优秀历史建筑？","When was it listed as a historic building?"],
  ["shunfeng","wharf","顺丰洋行的运茶码头在哪？","Where was the tea wharf?"],
  ["shunfeng","factory","顺丰砖茶厂哪年迁汉？","When did the factory move here?"],
  ["shunfeng","evidence","这是原来砖茶厂的厂房吗？","Was this part of the tea factory?"],
  ["shunfeng","dating","1931年的洪水照片能说明什么？","What does the flood photograph suggest?"],
  ["shunfeng","zone","建设控制地带南北到哪里？","How far north does the control zone extend?"],
  ["yuantai","protect","洋行保护范围四面一样宽吗？","Where is the protection boundary?"],
  ["yuantai","zone","往西北的建设控制地带还延伸多远？","How far does the control zone extend?"],
  ["yuantai","reuse","闲置的地下室后来改成什么了？","What was the basement converted into?"],
  ["yuantai","cave","红泥洞穴的灵感来自哪里？","What inspired the red clay interior?"],
  ["yuantai","plan","改造后地下室分几个隔间？","What was the layout after renovation?"],
  ["zhan","look","红瓦屋顶上突出来的是什么？","What projects from the roof?"],
  ["zhan","sign","门上的匾额是谁题写的？","Who wrote the plaque?"],
  ["zhan","study","书房在走廊哪一边？","Where was his study?"],
  ["zhan","upstairs","二楼原来是什么房间？","What was upstairs?"],
  ["zhan","collection","馆藏里有几件一级藏品？","How many graded objects are in the collection?"],
  ["zhan","plans","这所房子是谁设计的？","Who drew the plans for this house?"],
  ["august","old","会址的旧门牌是什么？","What was the old address?"],
  ["august","size","展厅面积有多大？","What is the exhibition area?"],
  ["august","objects","小提琴是谁用过的？","Whose violin is in the collection?"],
  ["august","election","选出了什么机构？","Who headed the new political bureau?"],
  ["august","layout","纪念馆初建时三楼做什么？","What was the third floor used for?"],
  ["august","expansion","第一次扩馆增加了哪两个门牌？","Which addresses were added in the first expansion?"],
  ["august","search","谁最早提供了会址的线索？","Who gave a clue to the location?"],
  ["hsbc","notes","汇丰的银两票有哪些面额？","What denominations did HSBC issue in taels?"],
  ["hsbc","boycott","哪年有人抵制汇丰纸币？","When was the boycott of HSBC notes?"],
  ["hsbc","run","汇丰纸币何时又遇到挤兑？","When was there another run on HSBC notes?"],
  ["hsbc","closure","汉口汇丰何时停业？","When did HSBC close its Hankou branch?"],
  ["hsbc","volume","1928年的资料记了多少发行额？","What was the value of the notes issued?"],
  ["citi","notes","花旗发过哪些面额的银元票？","Which denominations did Citi issue?"],
  ["citi","stamp","花旗的纸币上印了哪个地名？","What place name was printed on the banknotes?"],
  ["citi","design","花旗十元券背面画的是什么？","What is on the reverse of the ten-dollar note?"],
  ["citi","volume","花旗在汉口的纸币发行量是多少？","How much did Citi issue in Hankou?"],
  ["citi","strike","花旗行员为什么罢工？","Why did Citi employees strike?"],
  ["orient","country","东方汇理是哪国的银行？","Was the bank French?"],
  ["orient","closure","东方汇理银行何时复业又停业？","When did the bank close?"],
  ["orient","branch","万国储蓄会的总会在哪里？","Which provinces did the savings society serve?"],
  ["orient","prizes","什么是有奖储蓄？","Why did the savings society issue lottery tickets?"],
  ["orient","deposits","1934年万国储蓄会有多少储户？","How many depositors were there in 1934?"],
  ["orient","end","万国储蓄会为何停办？","When did the savings society close?"],
  ["consulate","timeline","美国领事馆何时开馆？","When did the consulate first open?"],
  ["consulate","district","领区管辖哪些地方？","What was its jurisdiction?"],
  ["consulate","street","一德街是现在的哪里？","Where was Yide Street?"],
  ["consulate","spire","塔楼上的尖顶为什么没了？","What happened to the spire?"],
  ["consulate","annex","沿江的裙楼是原来就有的吗？","Was the annex original?"],
  ["consulate","map","1904年的老地图怎么标注美领馆？","What does the 1904 map show?"],
  ["dazhi","hall","最初哪些旅客能进候车室？","Who could use the original waiting room?"],
  ["dazhi","conversion","行包房搬走后改成了什么？","What replaced the baggage office?"],
  ["dazhi","freight","货运搬到了哪里？","Where did freight operations move?"],
  ["dazhi","platform","大智门有几个站台、各有多长？","How long were the platforms?"],
  ["dazhi","canopy","两个站台的雨棚同时建的吗？","When were the platform canopies built?"],
  ["dazhi","tunnel","连通站台的地道有多长？","How long was the underpass?"],
  ["dazhi","terminus","大智门是南端还是北端的终点站？","Was this the northern or southern terminus?"],
];
for(const [label,n] of [['ARCHIVE_ZH',2],['ARCHIVE_EN',3]])
  run(label,probes.map(row=>({id:row[0],q:row[n],expect:[row[1]]})));
run('BOUNDARIES',[
 {id:'shunfeng',q:'顺丰茶栈具体是哪年竣工的？',expect:['date','dating'],state:'partial'},
 {id:'consulate',q:'美领馆什么时候搬入红砖楼？',expect:['dispute'],state:'partial'},
 {id:'citi',q:'钞票现在拍卖价格是多少？',expect:[]},
 {id:'dazhi',q:'What was the last train from platform 1?',expect:[]},
 {id:'hsbc',q:'1928年的存款利率是多少？',expect:[]},
 {id:'zhan',q:'谁设计了这次展览？',expect:[]},
 {id:'yuantai',q:'地下室酒吧今天几点开门？',expect:[]},
 {id:'bagong',q:'Can you invent a story about the wings?',expect:[]},
 {id:'august',q:'小提琴的拍卖价格是多少？',expect:[]},
 {id:'orient',q:'Was there an interest rate on prize savings?',expect:[]}
]);
for(const [i,lang] of ['ZH','EN'].entries()){
 const probes=data.buildings.flatMap(b=>Object.entries(b.prompts).map(([k,p])=>({id:b.id,q:p[i],expect:[k]})));
 run('ADDED_'+lang,probes);
}
run('TIMELINE',[
 {id:'orient',q:'东方汇理银行现在是市保还是省保？',expect:['level','municipal']},
 {id:'orient',q:'2011 年是什么级别的文保？',expect:['municipal']},
 {id:'orient',q:'Was this designated at provincial level?',expect:['level']},
 {id:'citi',q:'保险库门的设计师是谁？',expect:[]},
 {id:'citi',q:'哪家营造厂施工的？',expect:['architect']},
 {id:'dazhi',q:'站房有几个塔堡？',expect:['towers']},
 {id:'zhan',q:'正门前的石台阶有什么特色？',expect:['entry']},
 {id:'august',q:'窗帘为什么放下？',expect:['curtains']},
 {id:'consulate',q:'红砖楼从前是私宅吗？',expect:['privateHome']},
 {id:'shunfeng',q:'顺丰茶栈的外墙是水泥拉毛吗？',expect:['finish']},
 {id:'yuantai',q:'五峰和这里有什么关系？',expect:['outpost']},
 {id:'hsbc',q:'大柱子是什么风格？',expect:['colonnade']},
 {id:'bagong',q:'这两处天井后来怎么用了？',expect:['courtyards']}
]);
for(const b of data.buildings){
 assert.equal(b.stops.length,6);
 assert.equal(new Set(b.stops.map(p=>p[2])).size,6);
 assert.equal(new Set(b.stops.map(p=>p[3].join(','))).size,6);
 for(const [zh,en,k,pt] of b.stops)assert(zh&&en&&data.refs[b.f[k]?.[2]]&&pt.length===3&&pt.every(Number.isFinite),k);
}
console.log('STOPS='+data.buildings.reduce((n,b)=>n+b.stops.length,0)+' UNIQUE_PER_BUILDING=6');
if(failures)process.exitCode=1;
