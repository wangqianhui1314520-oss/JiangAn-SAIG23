# 江岸听街 · 随行导览与 3D 讲解

[进入地图](https://jiangan-walk-3d.wangqianhui1314520.chatgpt.site/)　[直达巴公房子 3D](https://jiangan-walk-3d.wangqianhui1314520.chatgpt.site/?view=3d#bagong)　[English](https://jiangan-walk-3d.wangqianhui1314520.chatgpt.site/?lang=en#bagong)　[扫码图](public/qr.png)
代码仓库（V7）：https://github.com/wangqianhui1314520-oss/JiangAn-SAIG23 （分支 `v7`）

## 找楼、听故事、看出处

- 搜索框支持楼名、别名、英文名称、街道和门牌。在地图上拖动，双指、滚轮或右下角按钮缩放。点击立体地标选楼，再次点选中的地标或按「3D 漫游」进入立体场景。地图按实际街区绘制；相邻地标的图标会适当错开，用引线和蓝点标识参考位置。
- 「建筑列表」查看全部十栋；底部可逐栋切换。顶部导航「深色 / 浅色」按钮（手机在右上角菜单内）切换浅色与深色两套界面主题：深色主题同步把地图切到夜间图层，选择保存在本机浏览器。地图右侧「图层」切换标准、简洁、夜间，亦可关闭地标模型或道路名称。取景框按钮总览十栋，靶心按钮回到当前楼，不会申请用户定位。收藏只保存在当前浏览器。手机点右上角菜单查看列表、收藏、史料库、主题和 EN。
- 详情卡内可听音频、提问、查证。手机向上滑动卡片标题区或点顶部短横条展开，向下收起；点实景图看署名和许可。「分享」的二维码打开总览，复制的链接可直达当前楼和当前模式。地图编号只表示站点序号，不是步行路线。
- 「讲解点」打开当前楼的 6 处讲解，选中后自动进入 3D 并拉近视角；左右切换，点「朗读」听单条讲解，点引文编号打开原始资料。还可以分享当前点位，例如[花旗银行 · 屋顶年份](https://jiangan-walk-3d.wangqianhui1314520.chatgpt.site/?view=3d&stop=4#citi)。编号表示讲解位置，不代表室内测量。点击「知识库」，可按问题、关键词或编号检索本楼的中英对照史料。10 栋共 177 条，含 142 个引文定位、44 个页面或文档入口。
- 点「AI 随行导游 → 开启实时导览」后可在附近自动播放，定位只在设备内判断。开启 AI 加讲时，随行接口仅发送建筑编号和主题。也可以选模拟体验，在室内听两站，不需要定位。请留意定位误差，参考点并非精确入口，尤其顺丰茶栈为门牌和照片推定。底图来自 [OSM](https://www.openstreetmap.org/copyright)，见[点位来源](点位来源.md)和[数据与许可](地图数据说明.md)。
- 3D：点击热点查看有关史实；拖动旋转、双指缩放，点「街上漫步」后用摇杆或 WASD 移动、拖动画面转头。可切日夜、环绕、全屏。问号里可导出当前 GLB。复原基于外观照片与文字，尺寸、背面、绿化与周边街道为示意，非扫描、实测或室内复原。需要 WebGL 2，不支持时显示预览。

## 启动、维护与测试

- 解压后在 Windows 双击 start.cmd，或在项目目录运行 `node server.cjs`，浏览器打开 [本机 8323](http://127.0.0.1:8323/)。建议 Node 22.12+。只看离线版可直接打开 public/index.html。地图、3D、20 段讲解、10 张实景和本地字段匹配均随包。在线模型、外链查证需要网络；听写取决于浏览器语音服务、授权与 HTTPS/localhost 环境。
- 托管版配置服务端 DEEPSEEK_API_KEY。迁移时只设置服务端环境变量，或在 Windows 用 `pwsh -NoProfile -File tools/setup-key.ps1` 写入当前用户加密存储并重启。密钥不在前端或交付包内。公网提问消耗网关额度，建议配置预算限制。
- 本地后端（server.cjs）使用 Node 22 内置的 `node:sqlite`，无需安装额外依赖：启动时自动建库 `data/jiangan.sqlite`（已写入 .gitignore），每次 `/api/ask`、`/api/guide` 请求的时间、建筑、问题、主题、状态、选中的史料索引和耗时都会落库。`GET /api/history?limit=20` 返回最近记录，`GET /api/status` 返回 `db: "sqlite"` 与累计条数。线上托管版是无状态的 serverless 部署，不落库。
- 点击发送后，问题文字和候选史料送往[DeepSeek V4.1 Flash](https://api-docs.deepseek.com/zh-cn/updates/)（服务端调用 https://api.deepseek.com/chat/completions ，模型名 `deepseek-flash`）。只让模型选择已审核的候选条目，服务端检查索引，客户端复核引注并显示库内原句。状态栏区分已匹配与本地查找。无依据时显示「暂无确切资料」。听写结果预填输入框，由游客核对后发送。
- `npm ci`、`npm run build`、`node tools/check-map.cjs`。地图数据已内置。若需从 GeoJSON 重新生成，运行 `python -X utf8 tools/atlas.py 输入文件.geojson`。public/atlas.js 及 public/coords-sources.json 为 ODbL 1.0 开放数据。地图几何简化到米级整数，底图居中于 114.295°E 30.589°N，范围限本地街区。地图符号为十栋自制模型的透明底渲染，Three.js 许可见 public/three-license.txt。
- 安装 Python、Playwright 和 Chrome，启动本机服务后运行 `python -X utf8 tools/map-test.py` 和 `python -X utf8 tools/tour.py`。tools/online.py 针对公网做一次真实提问；tools/live-qa.py --live 会发出 25 道计费自测题，本轮没有重跑整套线上题库。
- [史实出处](出处清单.md)　[实拍照片与许可](照片来源说明.md)　[核查补记](核查补记.md)　[5 分钟演示](现场演示.md)
