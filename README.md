# 江岸听街 · 地图导览版

[进入地图](https://jiangan-walk-3d.wangqianhui1314520.chatgpt.site/)　[直达巴公房子 3D](https://jiangan-walk-3d.wangqianhui1314520.chatgpt.site/?view=3d#bagong)　[English](https://jiangan-walk-3d.wangqianhui1314520.chatgpt.site/?lang=en#bagong)　[扫码图](public/qr.png)

## 找楼、听故事、看出处

- 搜索框支持楼名、别名、英文名称、街道和门牌。在地图上拖动，双指、滚轮或右下角按钮缩放。点击立体地标选楼，再次点选中的地标或按「3D 漫游」进入立体场景。地图按实际街区绘制；相邻地标的图标会适当错开，用引线和蓝点标识参考位置。
- 「建筑列表」查看全部十栋；底部可逐栋切换。地图右侧「图层」切换标准、简洁、夜间，亦可关闭地标模型或道路名称。取景框按钮总览十栋，靶心按钮回到当前楼，不会申请用户定位。收藏只保存在当前浏览器。手机点右上角菜单查看列表、收藏、史料库和 EN。
- 详情卡内可听音频、提问、查证。手机向上滑动卡片标题区或点顶部短横条展开，向下收起；点实景图看署名和许可。「分享」的二维码打开总览，复制的链接可直达当前楼和当前模式。地图编号只表示站点序号，不是步行路线。
- 「高德地图」按[官方 URI 单点标注格式](https://lbs.amap.com/api/uri-api/guide/mobile-web/point)传递 WGS84 参考点，打开外部地图供用户自行选择路线。地图来自 [OSM](https://www.openstreetmap.org/copyright)，不是高德底图或实时路况。参考点为楼体示意，顺丰茶栈按门牌与照片推定，非精确入口。详情见[点位来源](点位来源.md)和[数据与许可](地图数据说明.md)。
- 3D：点击热点查看有关史实；拖动旋转、双指缩放，点「街上漫步」后用摇杆或 WASD 移动、拖动画面转头。可切日夜、环绕、全屏。问号里可导出当前 GLB。复原基于外观照片与文字，尺寸、背面、绿化与周边街道为示意，非扫描、实测或室内复原。需要 WebGL 2，不支持时显示预览。

## 启动、维护与测试

- 解压后在 Windows 双击 start.cmd，或在项目目录运行 `node server.cjs`，浏览器打开 [本机 8323](http://127.0.0.1:8323/)。建议 Node 22.12+。只看离线版可直接打开 public/index.html。地图、3D、20 段讲解、10 张实景和本地字段匹配均随包。在线模型、外链查证、高德跳转需要网络；听写取决于浏览器语音服务、授权与 HTTPS/localhost 环境。
- 托管版沿用服务端 MARKYIN_API_KEY。迁移时只设置服务端环境变量，或在 Windows 用 `pwsh -NoProfile -File tools/setup-key.ps1` 写入当前用户加密存储并重启。密钥不在前端或交付包内。公网提问消耗网关额度，建议配置预算限制。
- 点击发送后，问题文字和候选史料送往指定网关 https://llm.markyin.com/v1/chat/completions 的 kimi-k3.1-pro。只让模型选择已审核的候选条目，服务端检查索引，客户端复核引注并显示库内原句。状态栏区分已匹配与本地查找。无依据时显示「暂无确切资料」。听写结果预填输入框，由游客核对后发送。
- `npm ci`、`npm run build`、`node tools/check-map.cjs`。地图数据已内置。若需从 GeoJSON 重新生成，运行 `python -X utf8 tools/atlas.py 输入文件.geojson`。public/atlas.js 及 public/coords-sources.json 为 ODbL 1.0 开放数据。地图几何简化到米级整数，底图居中于 114.295°E 30.589°N，范围限本地街区。地图符号为十栋自制模型的透明底渲染，Three.js 许可见 public/three-license.txt。
- 安装 Python、Playwright 和 Chrome，启动本机服务后运行 `python -X utf8 tools/map-test.py` 和 `python -X utf8 tools/tour.py`。tools/online.py 针对公网做一次真实提问；tools/live-qa.py --live 会发出 25 道计费自测题，本轮没有重跑整套线上题库。
- [史实出处](出处清单.md)　[实拍照片与许可](照片来源说明.md)　[核查补记](核查补记.md)　[5 分钟演示](现场演示.md)　[地图测试](verify/map.txt)　[三维测试](verify/tour.txt)　[公网复测](verify/online.txt)
