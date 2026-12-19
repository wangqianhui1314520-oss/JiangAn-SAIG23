
# 江岸听街 · 随行导览与 3D 讲解（SAIG 2026 · #23 · V7）

> 站在武汉老房子前，打开地图就能找楼、听 20 段中英讲解、进 3D 看建筑细节，还能追问 AI 导游并查回史料出处。

## 一、评委速览

| 检查项 | 状态 | 说明 |
| --- | --- | --- |
| 📱 手机适配 | ✅ 达标 | 右上角手机菜单、详情卡上滑展开、底部逐栋切换；390 宽实测 |
| 🌗 白色 / 深色双主题 | ✅ 达标（V7） | 顶部「深色 / 浅色」按钮（手机在右上角菜单内），深色同步把地图切成夜间图层；`public/theme.css`，选择存本机 |
| 🐙 提交到 GitHub | ✅ 达标 | 即本仓库（公开）；V7 代码在 `v7` 分支（现 main 已同步） |
| 🧾 代码管理 | ✅ 达标 | Git 历史完整；`tools/` 内建检查脚本可复现 |
| 🤖 AI 模型声明 | ✅ 已写明 | **DeepSeek V4.1 Flash**（服务端调用 `api.deepseek.com`，模型名 `deepseek-flash`），只发送建筑编号和主题；未配密钥时用本地字段匹配离线兜底 |
| 🖥️ 前后端分离 | ✅ 达标 | 前端 `public/`（原生 JS + Three.js 3D）；后端 `server.cjs` / `router.mjs`（`/api/ask`、`/api/guide`、`/api/history`、`/api/status`） |
| 🗄️ 数据库 | ✅ 达标（V7） | SQLite：Node 22 内置 `node:sqlite` → `data/jiangan.sqlite`，记录每次提问/导览的日志 |
| 🎬 演示视频 | ✅ 在库 | 仓库根目录 `23-江岸听街随行导览与3D讲解.mp4`；另配 `现场演示.md`（5 分钟演示脚本）+ 在线体验地址 + `public/qr.png` 扫码即看 |

## 二、项目亮点

- **十栋武汉老建筑**：地图导览 + 3D 漫游（WebGL 2）+ 20 段中英音频讲解 + 6 处/栋讲解点可单条朗读。
- **史料可查**：10 栋共 177 条中英对照史料（142 个引文定位、44 个页面/文档入口），点引文编号打开原始资料。
- **AI 随行导游**：附近自动播放（定位只在设备内判断），只发建筑编号与主题；无依据时显示「暂无确切资料」，客户端复核引注。
- **深色主题联动夜间地图图层**；分享二维码直达当前楼与模式；离线也能用（本地字段匹配）。
- 出处透明：`出处清单.md`、`照片来源说明.md`、`核查补记.md`、`点位来源.md`。

## 三、文件清单与说明

| 文件 / 目录 | 说明 |
| --- | --- |
| `README.md` | 本文件 + 原说明 |
| `server.cjs` | 本机 Node 服务：静态页 + API + SQLite 落库（`node:sqlite`） |
| `router.mjs` | API 路由逻辑：调用 DeepSeek 或本地检索，校验引注 |
| `start.cmd` | Windows 启动脚本（`node server.cjs`，打开本机 8323） |
| `data.json` / `blind.json` / `transfer.json` | 楼栋、点位、讲解与数据迁移数据 |
| `package.json` / `package-lock.json` | 依赖与脚本（`npm ci`、`npm run build`） |
| `出处清单.md`、`点位来源.md`、`照片来源说明.md`、`地图数据说明.md`、`核查补记.md`、`现场演示.md` | 出处、许可、核查与 5 分钟演示文档 |
| `public/` | 前端：`index.html`、`app.js`、`theme.css`（主题）、`atlas.js` / `map.js` / `houses.js` / `catalog.js`（地图数据与渲染）、`guide.js` / `explore.js` / `grand.js`（导览与 3D）、`companion.*`（AI 随行）、`audio/` 20 段中英 mp3、`iso/` 等距渲染图、`photos/` 十栋实景、`thumb/` 缩略图、`qr.png` |
| `tools/` | `atlas.py`（由 GeoJSON 生成地图）、`build.cjs`、`check-map.cjs` 等检查脚本、`map-test.py` / `tour.py` 浏览器测试、`online.py`、`live-qa.py`、`setup-key.ps1`（写 DeepSeek 密钥） |
| `.openai/hosting.json` | 线上托管配置（serverless，无状态） |
| `一页说明.md` | 一页速览：验收对应、自测结果、5 分钟演示与已知限制 |
| `新版截图/` | 12 张关键截图：公网首页、线上六处、线上直达、线上知识库、线上新问答、3D 漫游、屋顶年份、手机实况、后台核查、深色 / 浅色主题（桌面 + 手机） |
| `VERIFICATION.txt` | 本轮全部自测命令与原始输出（check-map / check-guide-api / tour / map-test / online 等） |
| `23-江岸听街随行导览与3D讲解.mp4` | 演示视频（讲解成片） |

---

<!-- ===== 以下为原 README 正文 ===== -->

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
