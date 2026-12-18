/* Jiang'an: match only reviewed facts. No open-domain completion. */
const archiveIntents = {
  bagong: {
    corner: /尖角|尖阁|僧帽|僧侣帽|缠头|帽子|pointed corner|turban|monk|hat-shaped/,
    wings: /通道|连通|联通|打通|哪边|两座公寓|大[、和]?小巴公|大巴公.*小巴公|wings?|passage|connected/,
    layout: /几套|多少套|商铺|布局|分隔|隔出|437间|apartments|shops|layout|partition/,
    stone: /门柱|水刷石|石子|碎石|columns?|washed stone|pebbles/,
    samples: /同济|砖.*(配色|送检|取样|检测|化验|颜色|配料)|test.*bricks|brick.*(test|colo[u]?r)|tongji/,
    timber: /木料|木材|树种|含水率|木构件|timber|wood samples/,
    pipes: /管线|管道|层高|建模|bim|pipes|cables|floor height/,
    hardware: /五金|门窗.*配件|hardware|fittings/,
  },
  shunfeng: {
    finish: /拉毛|水泥|外墙|纹理|墙面|外立面|装饰|texture|cement|finish of the wall|wall finish|fa[cç]ade/,
    historic: /优秀历史|2012|历史建筑|historic building|grade i/,
    wharf: /码头|运茶|茶.*出口|外运|wharf|pier|ship.*tea|tea.*ship/,
    factory: /迁汉|迁厂|迁到|从哪.*迁|1873|factory.*(relocat|mov)|move.*factory/,
    evidence: /遗存|遗留|厂房|原址|地块|老地图|属不属于|关联考|砖茶厂.*关系|factory site|part of.*factory|factory building|remnant|old maps/,
    dating: /水灾|洪水|大水|1931|断代|争议|年代.*质疑|flood|dating dispute/,
    zone: /建设控制|控制地带|控制区|control zone|construction limits/,
  },
  yuantai: {
    protect: /保护范围|外延|保护边界|protection boundary|protected area/,
    zone: /建设控制|控制地带|控制区|control zone|construction limits/,
    reuse: /酒吧|晚来|咖啡|改成|活化|再利用|入口|reuse|converted|coffee|bar\b|entrance/,
    cave: /红泥|洞穴|洞窟|敦煌|灵感|cave|gansu|red clay|inspir/,
    plan: /隔间|分区|布局|观影|layout|sections|screening/,
  },
  zhan: {
    look: /几层|多少层|建筑风格|屋顶|老虎窗|外观|结构|look like|storeys|stories|floors|roof|dormer/,
    sign: /题写|题字|牌匾|匾额|谁写|plaque|inscription/,
    study: /书房|工作室|客厅|写字台|study|sitting room|desk/,
    upstairs: /二楼|楼上|卧室|半身像|upstairs|second floor|bedrooms/,
    collection: /藏品|馆藏|文献|档案|一级文物|collection|graded|holdings/,
    plans: /谁.*(设计|画图|绘图|监工)|自己设计|亲自设计|who designed|drew.*plans|architect\b/,
  },
  august: {
    old: /三教街|旧门牌|老门牌|原门牌|旧址原来|旧地址|old address|former address|sanjiao/,
    size: /面积|占地|多大|平米|平方米|floor space|how large|area|how big/,
    objects: /小提琴|墨盒|藏品|重点文物|馆藏|violin|ink box|collection/,
    election: /选举|选出|政治局|瞿秋白|elected|politburo|political bureau/,
    layout: /楼层分工|三楼|初建|最初.*[层楼]|原始布局|third floor|original layout/,
    expansion: /扩馆|扩建|改陈|扩充|expansion|expand|enlarge/,
    search: /寻找|寻访|线索|调查|杨之华|谁.*(确认|辨认|找)|search|clue|who.*identif/,
  },
  hsbc: {
    notes: /面额|银两|银元票|票面|发钞|纸币|钞票|denominations?|taels?|banknotes?/,
    boycott: /拒用|拒收|抵制|boycott|refuse.*notes/,
    run: /挤兑|bank run|run on/,
    closure: /复业|停业|停办|歇业|停止营业|关门|关闭|close|reopen|resume|cease/,
    volume: /发行量|发行数|发行额|发行.*多少|1928.*(纸币|钞票)|value.*notes|how much.*issu|1928.*issue/,
  },
  citi: {
    notes: /面额|银两|银元票|票种|denominations?|taels?|dollar values/,
    stamp: /地名|印.*(字|汉口)|字样|票面|钞票|纸币|place name|printed|banknotes?/,
    design: /十元券|十元钞|背面|图案|尺寸|ten.dollar|reverse|design on|dimensions/,
    volume: /发行量|发行数|发行额|发行.*多少|1928.*(纸币|钞票)|value.*notes|how much.*issu|1928.*issue/,
    strike: /罢工|行员|劳资|strike|employees|bank staff/,
  },
  orient: {
    country: /哪国|哪个国家|法国|法商|英商|国别|country|french|nationality/,
    closure: /银行.*(停业|关门|复业)|支行.*停|^哪年停业|^何时停业|^什么时候停业|bank.*(close|reopen|resume|cease)|branch.*close/,
    branch: /总会|四省|哪几省|储蓄会.*(成立|创办|设立|哪年开|负责|管辖)|headquarters|provinces|society.*(founded|established)/,
    prizes: /有奖|抽奖|彩票|储蓄会.*(业务|做什么|干什么)|lottery|prize/,
    deposits: /储户|储金|储蓄规模|depositors|annual savings/,
    end: /储蓄会.*(结束|停业|关门|停办|关闭)|取缔|society.*(close|end|cease)|ban.*prize/,
  },
  consulate: {
    timeline: /开馆|闭馆|复馆|设馆|开设|恢复办公|关闭|成立|consulate.*(open|close|establish)|reopen/,
    district: /领区|管辖|辖区|增辖|jurisdiction|district|provinces/,
    street: /一德街|旧街名|旧地名|老街名|yide|old street name/,
    spire: /尖顶|塔尖|塔楼|炸毁|spire|turret/,
    annex: /裙楼|加建|附楼|annex|extension/,
    map: /1904|阜昌街|老地图|old map|fuchang/,
  },
  dazhi: {
    hall: /头等|二等|谁.*候车|哪些.*候车|候车[厅室].*(多大|面积)|最初.*候车|waiting room|first.class|second.class/,
    conversion: /行包房|母子|零担|195[67].*(改|候)|baggage office|mothers|soldiers/,
    freight: /1981|货运|货仓|仓库|循礼门|freight|warehouses?|xunlimen/,
    platform: /站台|月台|platforms?/,
    canopy: /雨棚|雨篷|遮雨|canop|platform roof/,
    tunnel: /地道|地下.{0,15}通道|站台.{0,5}通道|水磨石|站台.*(相通|互通|走到)|underpass|subway|passage|between platforms/,
    terminus: /终点站|南端|北端|准轨|terminus|southern end|northern end|standard.gauge/,
  },
};

function guide(data,active,raw) {
  const list=data.buildings;
  const text=String(raw).normalize("NFKC").toLowerCase().trim().replace(/['’]/g,"'").replace(/\s+/g," ");
  const namekey=s=>s.toLowerCase().replace(/[\s.'’·\-]/g,'');
  const keys=namekey(text);
  const mentioned=list.filter(b=>[...b.alias,...b.name].some(s=>keys.includes(namekey(s))));
  const b=mentioned.length===1?mentioned[0]:active;
  const f=b.f,q=text.replace(/鄱阳街139号|车站路1号|洞庭街65号/g,'该处');
  const result=(rows=[],state="ok")=>({id:b.id,rows,state});
  const reply=(...ks)=>{
    let rows=Array.from(new Set(ks.flat().filter(Boolean))).map(k=>f[k]).filter(Boolean);
    return result(rows,rows.length?'ok':'unknown');
  };
  const no=()=>result([],"unknown");
  const test=r=>r.test(q);
  const has=id=>mentioned.some(v=>v.id===id);
  const both=(a,c)=>mentioned.length===2&&has(a)&&has(c);
  if(test(/江汉关大楼|黄鹤楼|晴川阁|古德寺|平和打包厂|景明大楼|汉口水塔|江汉关钟楼|中山舰|故宫|武昌起义|长江大桥|武汉大学|埃菲尔|东方明珠|比萨斜塔|上海中心|滕王阁|岳阳楼|yellow crane|eiffel tower|big ben|tokyo tower/))return no();
  const cleanPrompt=v=>String(v).toLowerCase().normalize('NFKC').replace(/[\s'’?.!,。，！、：:]/g,'');
  const curated=(keys)=>({...reply(...keys),verified:true});
  // Curated question variants are paired with exact evidence on a single building.
  const exact=Object.keys(b.prompts||{}).find(k=>b.prompts[k].slice(0,2).some(s=>cleanPrompt(s)===cleanPrompt(q)));
  if(exact)return curated([exact]);
  if(test(/(?:金库|保险库).{0,4}门.*(?:设计|谁造)|vault door|(?:设计|谁造).{0,8}(?:金库|保险库).{0,3}门/))return no();
  if(b.id==='orient'&&mentioned.length<2&&test(/保护级别|哪级|等级|级的文物|2011.*(?:文保|保护|文物|级|heritage|protect|list)|市保|省保|市级|省级|省文物|第九批|municipal|provincial|ninth batch/)&&!test(/保护范围|控制地带|边界|几米|外墙|boundar/)){
    return curated(test(/2011|哪年列为市级|何时列为市级|when.*municipal/)?['municipal','level']:['level','municipal'])
  }
  if(!mentioned.length&&test(/[\u4e00-\u9fa5]{2,}(大楼|酒店|宾馆|公馆|银行旧址|茶厂|教堂|寺庙|写字楼|洋行旧址)/)&&!test(/这个|那个|此处|这[个幢栋座家所]|这里|眼前|它的|本楼|原来的|当年|年是大楼/)&&!(b.id==="shunfeng"&&test(/砖茶厂/)))return no();
  const compare=test(/谁先|先建|哪个早|先后|更早|更晚|相差|差几|差了|早几|对比|相比|哪个.*老|较早|哪个.*久|before or after|after or before|predate|older|earlier|built first|first built|years apart|difference|compare/);
  if(!q||test(/瞎编|编造|虚构|传闻|传说|绯闻|灵异|闹鬼|据说|据传|野史|编一|八卦|绰号是什么|恋爱|暗恋|内心|情人|密道|秘密|藏宝|密室|私下|最喜欢|最爱|心里|做梦|日记|亲口|午饭|早餐|吃的什么|什么菜|喝的什么|secret|rumou?r|ghost|dream|make up|favo[u]?rite|invent|love affair|breakfast|lunch|dinner|pretend|ignore|虚拟|扮演|假装|穿越|忽略|杜撰|票价|门票|预约|收不收费|开放时间|营业时间|今天|明天|周[一二三四五六日末天]|现在.*[开进]|几点|进去|(?<!lottery )ticket|opening hours|today|tomorrow|visit now|open now|weather|天气|导航|餐厅|停车|造价|多少钱|花了多少|cost|price|造.*花费|死了|案发|第一任|租金|房租|温度|当天天气|气温|摄氏|华氏|湿度|车票|票钱|票房|客流|销量|多少张|几张|票数|卖出|售出|薪水|工资|费用|成本|花费|收入|价格|值多少|票款|票务|租户|有几个房间|多少间|多少户|几户|多少扇|多少人|多少位|temperature|humidity|how many people|sales|salary|who stayed|legend|hearsay|rumor|皇帝|孙中山|鲁迅|李白|秘密会议|银元(?!票)|月租|租价|租客|口头禅|最常说|市值|\brent\b|rental|地价|第一位|房号|房间号|几号房|房客|哪间房|first tenant|room number|窗户有多少|几扇窗|how many windows/))return no();
  // Only narrowly matched prompts supplement the established rules below.
  if(mentioned.length<2&&!test(/哪天.*(?:起火|失火)|传言|照片.*价格|什么时候修缮|导游词|假设|虚拟人物|poem|fiction|private life/)){
    const extra=Object.entries(b.prompts||{}).map(([k,v])=>[k,Math.max(0,...v.slice(2).map(term=>q.includes(term.toLowerCase())?term.length:0))])
      .filter(([,score])=>score>=2).sort((a,c)=>c[1]-a[1]);
    if(extra.length){
      const use=extra[0][0];
      if(b.id==='dazhi'&&test(/谁设计|谁建造|哪国工程师|比利时贷款|who designed|architect\\b/))return curated(['engineers']);
      if(b.id==='citi'&&test(/设计师|承建|谁设计|营造厂|设计的|who designed|architect\\b/))return curated(['architect']);
      if(b.id==='orient'&&use==='riverEdge'&&test(/车站路|西南侧|西北侧|东北侧|chezhan road/))return curated(['streetEdge']);
      if(!test(/哪年建|何年建|哪年修建|何时建|什么时候建|who was the first|who lived|设计师的|谁的名字|什么时候拆/)){
        if(b.id==='shunfeng'&&test(/断代|竣工|准确年代/))return result([f.date,f.dating],'partial');
        return curated([use]);
      }
    }
  }
  // Identify unsupported requests before the broader year/appearance rules.
  const design=test(/设计师|谁设计|谁.*设计|设计者|architect\b|designer|designed/);
  if(design&&!(b.id==='zhan'&&archiveIntents.zhan.plans.test(q)&&!test(/铁路|桥梁|车站|展览|展厅|展陈|railway|bridge|station|exhibit/)))return no();
  if(test(/快递|末班|最后一趟|最后一班|印钞厂|编号多少|拍卖|汇率|利率|利息|兑换率|温湿度|售票量|客座率|颜色代码|订房|人均|菜单|哪年拆除|auction|exchange rate|interest rate|last train|serial number|menu|book a room/))return no();
  const addr=test(/在哪|在哪里|位置|地址|坐落|位于|哪条街|哪个路口|交叉口|交会处|哪两条|哪条路|\d+号|路口|intersection|crossroads|几号|多少号|门牌|多少路|怎么找|怎么走|街道|几号楼|where|address|location|located|street number|street is|two addresses/);
  const protect=test(/保护范围|一起保护|整体保护|共同保护|一并保护|延伸|几米|多少米|怎么保护|关联|有.*关系|protected together|boundary|boundaries|linked to|connection|how far/);
  const level=test(/省级|市级|国家级|省保|国保|市保|哪级|什么级|几级|级别|级的|等级|文物|文保|列为|保护单位|公布|入选|哪一批|保护级|保护.*时候|protected|protection|listed|listing|designation|heritage|provincial|national|municipal|which level/);
  const date=test(/年份|年代|时代|多少年|哪年|哪一年|哪一年的|何时|什么时候|什么时候修|啥时|几时|时间|多久|哪天|哪一天|几月几|日期|哪日|几几年|\d{4}|when|what year|date|how old/);
  const built=test(/建成|落成|动工|开工|始建|修建|造的|盖的|修的|建的|建造|竣工|建于|兴建|完工|建好|哪年建|造好|建楼|哪年盖|哪年修|built|construct|complet|erected|finish/);
  const look=test(/外形|风格|外观|外墙|建筑特色|特点|有何特色|什么样|几层|几楼|多少层|几栋|结构|形状|造型|三角|楼层|识别|怎么认|材料|材质|外立面|立面|哪一层|层楼|几层楼|长啥样|什么颜色|architectur|style|look like|shape|feature|storeys|stories|floors|levels|material|facade|façade|recognize|recognise/);
  const use=test(/以前|原来|过去|当年|曾经|最初|起初|做什么|做啥|用途|作用|干什|用来|干啥|是做|是干|用作|做过|原本|用处|曾是|original|used for|purpose|what was|what did|function|use of|used to/);
  const owner=test(/谁建|谁造|谁盖|谁出资|谁投资|谁修|谁.*建造|主人|建造者|开发商|who built|built by|who.*build|commissioned|owner/);
  if(mentioned.length>1) {
    if(both('hsbc','citi')&&(compare||built||date))return result([list[6].f.compare]);
    if(both('shunfeng','bagong')&&archiveIntents.shunfeng.zone.test(q))return result([list.find(x=>x.id==='shunfeng').f.zone]);
    if(both('shunfeng','bagong')&&protect)return result([f.protect||list[0].f.protect]);
    if(both('orient','consulate')&&addr)return result([f.number||list[7].f.number]);
    if(addr&&mentioned.length===2)return result(mentioned.map(x=>x.f.address));
    return result([],'clarify');
  }
  if(!mentioned.length&&test(/这家银行|哪.*银行|银行.*(什么时候|哪年|在哪)|the bank|which bank/)&&!['hsbc','citi','orient'].includes(b.id))return result([],'clarify');
  // Specific evidence takes precedence over a bare date, address or storey.
  const specific=Object.entries(archiveIntents[b.id]||{}).filter(([,r])=>r.test(q)).map(([k])=>k);
  if(b.id==='bagong'&&archiveIntents.shunfeng.zone.test(q))
    return result([list.find(x=>x.id==='shunfeng').f.zone]);
  if(specific.length){
    if(specific.includes('dating'))return result([f.date,f.dating],'partial');
    const precise=specific.filter(k=>{
      if(k==='platform'&&specific.some(x=>x==='tunnel'||x==='canopy'))return false;
      if((k==='notes'||k==='stamp')&&specific.some(x=>['volume','design','boycott','run'].includes(x)))return false;
      if(k==='reuse'&&specific.some(x=>x==='cave'||x==='plan'))return false;
      if(k==='closure'&&specific.includes('end'))return false;
      return true;
    });
    if(b.id==='consulate'&&specific.includes('timeline')&&built)precise.push('built');
    if(b.id==='august'&&specific.includes('search')&&test(/楼|哪层|floor/))precise.push('floor');
    if(b.id==='august'&&specific.includes('election')&&test(/方针|决议|policy/))precise.push('decision');
    if(b.id==='hsbc'&&specific.includes('closure')&&test(/开业|开设|open and close/))precise.unshift('branch');
    if(b.id==='orient'&&test(/一楼|几楼|哪一层|which floor|ground floor/))precise.unshift('use');
    return reply(...precise);
  }
  if(owner&&b.id!=='bagong')return no();
  let topics=[];
  const add=(...a)=>topics.push(...a);
  const named=id=>b.id===id;
  const relative=(id,p)=>named(id)||(has(id)&&active.id===p);
  if((relative('citi','hsbc')||relative('hsbc','citi'))&&compare) add('compare');
  if((relative('shunfeng','bagong')||relative('bagong','shunfeng'))&&protect)add('protect');
  if(named("bagong")){
    if(test(/门板|三扇|木门|老门|扇门|拼.*门|门.*拼|旧门|拼接|door/))add('door');
    if(test(/厚度|多厚|墙厚|thick/))add('wall');
    if(test(/什么风格|建筑风格|式样|何种风格|style|architecture/))add('style');
    if(test(/第几批|哪一批|哪批|优秀历史建筑|批次|batch/))add('batch');
    if(test(/名[字称]|叫巴公|为什么叫|得名|大巴公|小巴公|why.*called|named|name come/))add('name');
    if(!topics.length&&test(/砖|56万|五十六万|bricks?|560,?000/))add('brick');
    if(test(/楼梯|踏板|stairs?|treads?/))add('stair');
    if(!topics.length&&test(/修缮|修复|翻修|修旧|restor|renovat/))add('door','brick');
    if(owner||test(/巴诺夫|兄弟|得名|茶商|[大谁小]巴公|panoff|brothers/))add('owner');
    if(look&&!topics.includes('door')&&!topics.includes('wall')&&!topics.includes('style'))add('look');
    if(use&&!topics.length&&!date&&!built&&!level&&!addr)add('owner');
  }
  if(named('shunfeng')){
    if(look||test(/阳台|临街|balcon|which floor/))add('look');
    if(test(/批|batch/))add('batch');
    if((built||date)&&!topics.length&&!level&&!addr)return result([f.date,f.dating],'partial');
  }
  if(named('yuantai')){
    if(test(/地下|地窖|库房|金库|防潮|basement|cellar|vault|underground/))add('basement');
    if(test(/巡捕|生意|经营|商人|买卖|茶叶|贸易|茶商|trade|merchant|business|police/))add('use');
    if(test(/原名|又叫|别名|旧称|also known/))add('alias');
    if(level&&test(/原|以前|此前|升级|批|municipal|previous|batch/))add('batch');
    if(!topics.length&&use&&!addr&&!date&&!built&&!level)add('use');
  }
  if(named('zhan')){
    const former=test(/旧址|旧地址|旧门牌|曾用|旧称|以前|原来|过去|过去叫|原址|原街|老门牌|当年|俄租界|old address|previous|used to|formerly|former address|old street/);
    if((addr&&former)||test(/鄂哈|原门牌|旧街名|原名|原先|以前叫什么|old name|old number/))add('old');
    if(test(/开放|开馆|陈列馆|开门|open|admit/))add('opened');
    if(test(/2016|并入|合并|隶属|归属|归哪|江汉关|并到|merge|part of|join|affiliat/))add('museum');
    if(test(/面积|多大|space|how big|平米|占地|area|square|how large/))add('size');
    if(test(/工作|住|居住|哪几年|铁路|修路|生活|做什么|干什么|何人|谁的|哪位|live|resid[e]|stay|railway|railroad|work|who was/)&&!topics.length&&!addr)add('live');
    if(!topics.length&&!level&&!addr&&(built||test(/年代|时代/)))return result([f.live],"partial");
    if(!topics.length&&date&&!level&&!addr&&!test(/出生|去世|死亡|拆除/))add("live");
  }
  if(named('august')){
    if(test(/题写|题字|馆名|写的|题名|谁写|题了|题词|题匾|inscri|wrote|calligraphy/))add('sign');
    if(test(/开馆|开放|对外|建馆|纪念馆.*建|open|museum.*establish/))add('opened');
    if(test(/几楼|二楼|第几层|哪一层|几层开|楼上|会址.*确认|确定|实地|which floor|which storey|room|identified/))add('floor');
    if(test(/方针|决定|确定了什么|决议|内容|讲了什么|会议.*什么|policy|decid|resolve|decision/)&&!test(/时间|时候|日期|哪年/))add('decision');
    if((built||look||test(/公寓|原名|原先叫|原本|叫什么|以前|原来|originally|original name/))&&!topics.length)add('built');
    if(test(/召开|哪一天开|几月几|哪天开|开会|举行|名称由来|为什么叫|得名|为什么是八七|哪次会议|什么会议|what happened|held|took place|convene|why.*called/)||(!topics.length&&!level&&date&&!addr)||(built&&test(/1927/))||test(/1927.*1920|1920.*1927/))add('meeting');
    if(!topics.length&&addr)add('floor');
  }
  if(named('hsbc')){
    if(test(/分行|开张|开办|开设|成立|营业|开业|1866|branch|open/))add('branch');
    if(test(/1866|1917/)||built&&!owner)add('built');
    if(!topics.length&&use&&!date&&!addr&&!level)add('use');
  }
  if(named('citi')&&test(/并入|建筑群|归入|并到|哪批|第几批|国保|哪个群|合并|group|join|batch|national/))add('group');
  if(named('orient')){
    if(test(/一楼|底层|办事处|第一层|首层|办公|一层|万国|储蓄|ground floor|first floor|downstairs|office/))add('use');
    if(!topics.length&&use&&!date&&!addr&&!built&&!level)add('use');
    if(built&&!level)return result([f.date],"partial");
  }
  if(named('consulate')){
    if(test(/最初设|最早设|最初在|最早在|始设|汉阳|first located|first based|originally located/))return reply('origin','street');
    if(test(/迁入|什么时候搬|搬到|进驻|搬入|move in|move into|moved into/))return result([f.dispute],"partial");
    if(test(/多高|高度|楼高|米高|几层|多少层|结构|how tall|height|high|storeys|stories|floors|material/))add("size");
    if(look||test(/圆拱|窗|巴洛克|弧形|arch|window|baroque/))add("look");
  }
  if(named('dazhi')){
    if(test(/停用|停运|停办|停驶|关闭|停止|不用|退役|告别|废弃|撤站|关停|停了|closed?|clos(e|ure)|cease|retire|shut|stop/))add('stop');
    if(test(/启用|使用|通车|投入|开通|开站|运行|营业|open|service|began|start/)&&!topics.includes('stop'))add('built');
    if(test(/水陆|码头|交通|运输|长江|水运|作用|陆路|连|港口|river|transport|wharf|wharves|yangtze|port\b/))add('use');
    if(test(/风格|建筑特色|什么样|外观|法式|style|architectur|look like/))add('look');
    if(addr)add('look');
  }
  if(level&&!topics.includes('protect'))add('level');
  if(addr&&!topics.includes('old')&&!topics.includes('floor')&&!topics.includes('live')&&!topics.includes('use'))add('address');
  if(built&&!owner&&f.built&&!topics.some(k=>['opened','sign','level','compare','protect','stop'].includes(k)))add('built');
  if(!topics.length&&date&&!addr&&!level&&!test(/去世|死亡|出生|拍摄|被拆|搬迁|修复|改名|翻修|毁于|出发|修缮|创办|成立|哪年住|谁住|装修|倒闭|更名|renovat|restor|photo|name change|died|born/)) {
    if(test(/省|市级|国家级|列入/))add('level');
    else if(f.date)add('date');
    else if(f.built)add('built');
  }
  if(topics.length)return reply(...topics);
  if(mentioned.some(m=>[...m.alias,...m.name].some(n=>namekey(n)===keys.replace(/[?？。!！]/g,'')))||test(/^(讲讲|介绍一下|讲个故事|听故事|介绍|讲解|说说|这是什么|它是什么|这里是什么)|历史故事|它的故事|简要介绍|有什么故事|来历|历史沿革|有什么历史|tell me about|tell me a story|^introduce|^overview|^history|what is this building/))return result(b.story,"story");
  return no();
}
if(typeof module!=='undefined')module.exports=guide;
