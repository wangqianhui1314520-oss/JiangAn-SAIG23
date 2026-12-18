const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),cp=require('node:child_process');
const root=path.join(__dirname,'public'),port=Number(process.env.PORT||8323);
let key=process.env.DEEPSEEK_API_KEY;
const fp=path.join(process.env.LOCALAPPDATA||'.','JiangAnWalk','deepseek.dpapi');
if(!key&&process.platform==='win32'&&fs.existsSync(fp)){
 try{key=cp.execFileSync('pwsh.exe',['-NoProfile','-NonInteractive','-Command',"$ErrorActionPreference='Stop';$s=(Get-Content -Raw -LiteralPath (Join-Path $env:LOCALAPPDATA 'JiangAnWalk\\deepseek.dpapi'))|ConvertTo-SecureString;[Console]::Write([Net.NetworkCredential]::new('',$s).Password)"],{encoding:'utf8',windowsHide:true,stdio:['ignore','pipe','ignore']}).trim()}catch{}
}
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg','.json':'application/json; charset=utf-8','.txt':'text/plain; charset=utf-8','.glb':'model/gltf-binary'};
(async()=>{
 const {api}=await import('./router.mjs');
 http.createServer(async(req,res)=>{
  const end=(status=404)=>{res.writeHead(status);res.end()};
  try{
   if(!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host))return end(403);
   const url=new URL(req.url,'http://'+req.headers.host);
   res.setHeader('X-Content-Type-Options','nosniff');
   res.setHeader('Referrer-Policy','no-referrer');
   if(url.pathname.startsWith('/api/')){
    let b='';req.setEncoding('utf8');for await(let part of req){b+=part;if(b.length>2400)return end(413)}
    const r=await api(new Request(url,{method:req.method,headers:req.headers,body:b||undefined}),{DEEPSEEK_API_KEY:key},req.socket.remoteAddress);
    res.writeHead(r.status,Object.fromEntries(r.headers));return res.end(await r.text());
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
  console.log('Local: '+local+'     DeepSeek configured: '+!!key);
  if(process.platform==='win32'&&process.argv.includes('--open'))cp.execFile('rundll32.exe',['url.dll,FileProtocolHandler',local],{windowsHide:true},()=>{});
 });
})();

