const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),cp=require('node:child_process');
const root=path.join(__dirname,'public'),port=Number(process.env.PORT||8323);
let key=process.env.DEEPSEEK_API_KEY;
const fp=path.join(process.env.LOCALAPPDATA||'.','JiangAnWalk','deepseek.dpapi');
if(!key&&process.platform==='win32'&&fs.existsSync(fp)){
 try{key=cp.execFileSync('pwsh.exe',['-NoProfile','-NonInteractive','-Command',"$ErrorActionPreference='Stop';$s=(Get-Content -Raw -LiteralPath (Join-Path $env:LOCALAPPDATA 'JiangAnWalk\\deepseek.dpapi'))|ConvertTo-SecureString;[Console]::Write([Net.NetworkCredential]::new('',$s).Password)"],{encoding:'utf8',windowsHide:true,stdio:['ignore','pipe','ignore']}).trim()}catch{}
}
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg','.json':'application/json; charset=utf-8','.txt':'text/plain; charset=utf-8','.glb':'model/gltf-binary'};
// SQLite（Node 内置 node:sqlite，无需额外依赖）。数据库文件位于 data/jiangan.sqlite。
let db=null;
try{
 const {DatabaseSync}=require('node:sqlite');
 const dir=path.join(__dirname,'data');fs.mkdirSync(dir,{recursive:true});
 db=new DatabaseSync(path.join(dir,'jiangan.sqlite'));
 db.exec(`PRAGMA journal_mode=WAL;
  CREATE TABLE IF NOT EXISTS qa_records(
   id INTEGER PRIMARY KEY AUTOINCREMENT,
   created_at TEXT NOT NULL,
   kind TEXT NOT NULL,
   building_id TEXT,
   question TEXT,
   theme TEXT,
   status INTEGER NOT NULL,
   error TEXT,
   picks TEXT,
   elapsed_ms INTEGER
  );
  CREATE INDEX IF NOT EXISTS idx_qa_created ON qa_records(created_at);`);
}catch(e){console.error('sqlite unavailable: '+e.message)}
const countRows=()=>{try{return db.prepare('SELECT COUNT(*) AS n FROM qa_records').get().n}catch{return 0}};
const insertRecord=db&&db.prepare('INSERT INTO qa_records(created_at,kind,building_id,question,theme,status,error,picks,elapsed_ms) VALUES(?,?,?,?,?,?,?,?,?)');
function logRecord(kind,raw,status,resp){
 if(!insertRecord)return;
 try{
  const q=JSON.parse(raw||'{}'),j=JSON.parse(resp||'{}');
  const picks=Array.isArray(j.picks)?JSON.stringify(j.picks.map(p=>p.id+':'+p.key+':'+p.ref)):null;
  const elapsed=Number.isFinite(j.elapsed)?j.elapsed:null;
  insertRecord.run(new Date().toISOString(),kind,String(q.id||'').slice(0,40),
   typeof q.question==='string'?q.question.slice(0,240):null,
   typeof q.theme==='string'?q.theme.slice(0,20):null,
   status,typeof j.error==='string'?j.error.slice(0,40):null,picks,elapsed);
 }catch(e){console.error('sqlite log failed: '+e.message)}
}
function history(limit){
 if(!db)return null;
 const n=Math.min(100,Math.max(1,Number(limit)||20));
 return db.prepare('SELECT id,created_at,kind,building_id,question,theme,status,error,picks,elapsed_ms FROM qa_records ORDER BY id DESC LIMIT ?').all(n);
}
(async()=>{
 const {api}=await import('./router.mjs');
 http.createServer(async(req,res)=>{
  const end=(status=404)=>{res.writeHead(status);res.end()};
  try{
   if(!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host))return end(403);
   const url=new URL(req.url,'http://'+req.headers.host);
   res.setHeader('X-Content-Type-Options','nosniff');
   res.setHeader('Referrer-Policy','no-referrer');
   if(url.pathname==='/api/history'&&req.method==='GET'){
    res.writeHead(200,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
    return res.end(JSON.stringify({db:db?'sqlite':'off',total:countRows(),records:history(url.searchParams.get('limit'))||[]}));
   }
   if(url.pathname.startsWith('/api/')){
    let b='';req.setEncoding('utf8');for await(let part of req){b+=part;if(b.length>2400)return end(413)}
    const r=await api(new Request(url,{method:req.method,headers:req.headers,body:b||undefined}),{DEEPSEEK_API_KEY:key},req.socket.remoteAddress);
    let text=await r.text();
    if(req.method==='POST'&&['/api/ask','/api/guide'].includes(url.pathname))logRecord(url.pathname==='/api/ask'?'ask':'guide',b,r.status,text);
    if(url.pathname==='/api/status'&&r.status===200){try{text=JSON.stringify({...JSON.parse(text),db:db?'sqlite':'off',records:countRows()})}catch{}}
    res.writeHead(r.status,Object.fromEntries(r.headers));return res.end(text);
   }
   if(!['GET','HEAD'].includes(req.method))return end(405);
   let name=decodeURIComponent(url.pathname).replace(/^\/+/,'')||'index.html';
   if(!/^[a-zA-Z0-9_/.-]+$/.test(name)||name.split('/').some(x=>x[0]==='.'))return end();
   const file=path.join(root,name),type=types[path.extname(name).toLowerCase()];
   if(!type||!fs.existsSync(file))return end();
   const size=fs.statSync(file).size;let range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
   let start=range?Number(range[1]):0,stop=range?.[2]?Math.min(size-1,Number(range[2])):size-1;
   if(stop<start)return end(416);
   if(range)res.setHeader('Content-Range','bytes '+start+'-'+stop+'/'+size);
   res.writeHead(range?206:200,{'Content-Type':type,'Content-Length':stop-start+1,'Accept-Ranges':'bytes','Cache-Control':'no-cache'});
   if(req.method==='HEAD')return res.end();
   fs.createReadStream(file,{start,end:stop}).pipe(res)
  }catch{if(!res.headersSent)end(500);else res.destroy()}
 }).listen(port,'127.0.0.1',()=>{
  const local='http://127.0.0.1:'+port+'/';
  console.log('Local: '+local+'     DeepSeek configured: '+!!key+'     SQLite: '+(db?'data/jiangan.sqlite ('+countRows()+' records)':'off'));
  if(process.platform==='win32'&&process.argv.includes('--open'))cp.execFile('rundll32.exe',['url.dll,FileProtocolHandler',local],{windowsHide:true},()=>{});
 });
})();

