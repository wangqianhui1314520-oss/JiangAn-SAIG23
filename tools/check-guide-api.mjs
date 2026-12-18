// Offline contract test: no credentials, browser, or external requests.
import assert from 'node:assert/strict';
import {api} from '../router.mjs';
import data from '../data.json' with {type:'json'};

const originalFetch=globalThis.fetch;
const key='unused-local-test';
let calls=0,upstream,reply;
globalThis.fetch=async (_,options)=>{
 calls++;
 const payload=JSON.parse(options.body);
 assert.equal(payload.model,'deepseek-flash');
 assert.equal(_,'https://api.deepseek.com/chat/completions');
 assert.equal(payload.thinking.type,'disabled');
 assert.equal(payload.response_format.type,'json_object');
 upstream=JSON.parse(payload.messages[1].content);
 assert.deepEqual(Object.keys(upstream).sort(),['current','question','records']);
 return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(reply)}}]});
};
function call(body,{route='guide',client='validation',env={DEEPSEEK_API_KEY:key}}={}){
 const req=new Request('https://local.invalid/api/'+route,{
  method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)
 });
 return api(req,env,client);
}
try {
 const valid={id:'bagong',theme:'detail'};
 assert.equal((await call(valid,{env:{}})).status,503);
 for(const body of [null,{},[],{id:'unknown',theme:'history'},{...valid,theme:'tour'},
  {...valid,theme:['detail']},{...valid,longitude:0},{...valid,question:'extra'}]){
  assert.equal((await call(body)).status,400);
 }
 assert.equal((await call(valid,{route:'guide?latitude=0'})).status,400);
 assert.equal(calls,0);
 const log=console.error;
 try{
  console.error=()=>{}; // Expected upstream schema failures.
  for(const bad of [{pick:[]},{pick:[0,1]},{pick:[999]},{pick:['0']},{pick:[0],story:'extra'}]){
   reply=bad;
   assert.equal((await call(valid)).status,502);
  }
 }finally{console.error=log}
 assert.equal(calls,5); // Invalid model replies were not cached.
 reply={pick:[0]};
 const start=calls;
 for(const b of data.buildings){
  for(const theme of ['detail','history']){
   const body={id:b.id,theme},opts={client:b.id};
   const res=await call(body,opts);
   assert.equal(res.status,200);
   assert.equal(upstream.current,b.name[0]);
   assert.ok(upstream.question.startsWith(theme==='detail'?'建筑与细节':'历史故事'));
   assert.ok(upstream.records.length>=2,b.id+' '+theme);
   const choices=upstream.records.map((item,i)=>{
    assert.ok(item.startsWith(i+' '));
    const [field,row]=Object.entries(b.f).find(([,r])=>item===i+' '+r[0]);
    assert.ok(!b.story.some(s=>s[0]===row[0]||s[1]===row[1]));
    assert.ok(!['D6','D7','L2','L3','L4'].includes(row[2]));
    assert.ok(data.refs[row[2]]&&row[1]);
    return {id:b.id,key:field,ref:row[2]};
   });
   const got=await res.json();
   assert.equal(got.engine,'live');
   assert.deepEqual(got.picks,[choices[0]]);
   const cached=await (await call(body,opts)).json();
   assert.equal(cached.cached,true);
   assert.deepEqual(cached.picks,got.picks);
  }
 }
 assert.equal(calls-start,20);
 for(let i=0;i<10;i++)assert.equal((await call(valid,{client:'limit'})).status,200);
 assert.equal((await call(valid,{client:'limit'})).status,429);
 const q={id:'bagong',question:'这栋楼哪年建成？'};
 reply={pick:[0,1]};
 const result=await (await call(q,{route:'ask',client:'ask'})).json();
 assert.equal(upstream.question,q.question);
 assert.equal(result.picks.length,2);
 console.log('GUIDE_API_MOCK=20/20 CACHE=20/20 PRIVACY=OK REFS=OK SCHEMA=OK RATE=OK ASK=OK');
}finally{globalThis.fetch=originalFetch}
