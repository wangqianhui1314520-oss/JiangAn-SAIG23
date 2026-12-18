# 江岸听街 · 武汉老建筑语音导览

[打开导览地图](https://jiangan-walk-3d.wangqianhui1314520.chatgpt.site/)　·　[直达巴公房子 3D](https://jiangan-walk-3d.wangqianhui1314520.chatgpt.site/?view=3d#bagong)　·　[English](https://jiangan-walk-3d.wangqianhui1314520.chatgpt.site/?lang=en#bagong)　·　[手机扫码](public/qr.png)

站在老房子前，打开地图，点一下眼前的楼，就能听它的故事。江岸听街收录武汉江岸区 **10 栋老建筑**，支持中英文讲解、3D 漫游和语音提问。点答案旁的编号，就能核对史料；没有依据时，页面会提示「暂无确切资料」。

[![江岸听街地图首页：选中巴公房子，左侧是实景照片、音频和问答入口](docs/screenshots/map.png)](https://jiangan-walk-3d.wangqianhui1314520.chatgpt.site/)

## 第一次体验，试试这两站

**巴公房子** · 点「3D 漫游」，拖动视角看看楼的转角，再点建筑上的标记听故事。10 栋楼共有 30 个讲解热点，支持街上漫步和日夜切换。

![巴公房子三维漫游及建筑热点](docs/screenshots/tour.png)

**大智门火车站** · 搜索「大智门」，按麦克风问「站台间的地下通道多长？」。核对文字并发送，点击回答旁的 **X2**，可查到[《武汉市志·交通邮电志》印刷第 282 页](https://www.dfz.hb.cn/dfz/onetable/browse/pdf.jsp?id=9590e061-e56a-4e38-9a16-4968d3744408&page=324)。

<p align="center">
  <img src="docs/screenshots/mobile.png" width="38%" alt="手机地图和底部建筑卡片">
  &nbsp;&nbsp;
  <img src="docs/screenshots/qa.png" width="38%" alt="大智门地道问答和引注 X2">
</p>

<details>
<summary>查看第 5 张截图 · 方志出处</summary>

![大智门地道的方志查证](docs/screenshots/source.png)

</details>

## 本地体验

安装 Node.js 22.12 或更新版本，在项目目录执行：

```sh
node server.cjs
```

浏览器打开 [127.0.0.1:8323](http://127.0.0.1:8323/)。Windows 也可以双击 `start.cmd`。无需密钥即可使用地图、3D、音频和本地史料匹配。在线问答可选：只在服务端配置 `MARKYIN_API_KEY`，重启后由 Kimi 在候选史料中匹配条目。语音输入需要浏览器支持和麦克风授权。

## 资料与演示

- [5 分钟演示稿](现场演示.md) · [完整使用说明与测试](使用说明.md) · [5 张原图](docs/screenshots)
- [史实出处清单](出处清单.md) · [核查补记](核查补记.md) · [照片来源与许可](照片来源说明.md)
- 地图数据来自 [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)。[点位](点位来源.md)是参考位置，不是精确入口。[地图数据说明](地图数据说明.md)包含授权及处理方式。3D 场景基于公开照片与资料制作，用于外观导览，不是实测扫描。

江岸老街故事讲解智能体 · SAIG #23
