const d=require('../data.json'),fs=require('node:fs');
const lines=['# 江岸听街 · 史实与出处清单','',
 '核对日期：2026-12-18。收录十栋建筑，'+d.buildings.reduce((n,b)=>n+Object.keys(b.f).length,0)+' 个中英对照字段，共 '+Object.keys(d.refs).length+' 个引文定位，指向 '+Object.keys(d.sources).length+' 个页面或文档入口。同一著作的不同页分列，不能按链接数计算独立来源数。原文为中文；英文为讲解译文。点击每行末的编号，即可打开对应原文。','',
 '[查证说明](核查补记.md) · [照片、作者与许可](照片来源说明.md) · [演示步骤](现场演示.md)','',
 '## 资料目录','','|编号|题名及链接|机构 / 载体|时间或版本|','|--|--|--|--|'];
const esc=s=>s.replaceAll('|','&#124;').replaceAll('\n',' ');
for (const [id,[title,by,date,url]] of Object.entries(d.sources))lines.push('|'+id+'|['+esc(title)+']('+url+')|'+esc(by)+'|'+date+'|');
for (const [i,b] of d.buildings.entries()){
 lines.push('','## '+String(i+1).padStart(2,'0')+' · ['+b.name[0]+'](https://jiangan-walk-3d.wangqianhui1314520.chatgpt.site/#'+b.id+') · '+b.name[1],'','|字段|中文讲解|English|出处及原文位置|','|--|--|--|--|');
 for(const [k,[zh,en,r]] of Object.entries(b.f)){
  lines.push('|'+k+'|'+esc(zh)+'|'+esc(en)+'|['+r+']('+d.sources[r[0]][3]+') '+esc(d.refs[r])+'|');
 }
}
fs.writeFileSync('出处清单.md',lines.join('\n')+'\n');console.log('Generated 出处清单.md');
