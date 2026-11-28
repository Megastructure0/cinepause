<p align="center">
  <h1 align="center">幕间 · Cinepause</h1>
  <p align="center">在幕间，看一场好戏。</p>
  <p align="center">深色影院风的跨平台影视聚合播放器 · uni-app + Vue2 + uView</p>
  <p align="center">
    <img src="https://img.shields.io/badge/license-MIT-E8B44F?style=flat-square" alt="license" />
    <img src="https://img.shields.io/badge/platform-Android%20%7C%20iOS%20%7C%20H5-1C1F27?style=flat-square" alt="platform" />
    <img src="https://img.shields.io/badge/uni--app-Vue2-2B9939?style=flat-square" alt="uni-app" />
    <img src="https://img.shields.io/badge/uView-1.8-3C9CFF?style=flat-square" alt="uView" />
  </p>
</p>

> 本项目基于开源项目 [cuiocean/ZY-Player-APP](https://github.com/cuiocean/ZY-Player-APP)（MIT）二次开发：
> 保留其播放内核与数据层设计，重做了整套 UI（暗色影院主题、琥珀金强调色）、重构了页面结构与交互。
> 向原作者 [Hunlongyu](https://github.com/Hunlongyu)、[cuiocean](https://github.com/cuiocean) 致敬。

## 特性

- **深色影院风 UI**：近黑画布 + 琥珀金强调色，双列海报流、底部抽屉式详情、悬浮胶囊导航
- **自定义视频源**：支持 MacCMS JSON/XML 接口，JSON 地址一键导入、启停、置顶
- **搜索影片**：关键词搜索，结果以海报流展示
- **收藏夹**：详情页点亮星标即可收藏，长按海报取消收藏
- **播放记录**：自动保存进度、断点续播
- **剧集选集**：多集资源网格选集，支持复制播放链接
- **青少年模式**：关键词过滤敏感内容
- **纯本地数据**：收藏、历史、视频源均存于设备本地（uni.storage），无需后端

## 技术栈

| 模块 | 说明 |
| --- | --- |
| 框架 | uni-app（Vue 2） |
| UI 组件库 | uView UI 1.8（图标、开关、Toast 等基础组件） |
| 网络与解析 | uni-ajax + fast-xml-parser |
| 数据存储 | uni.storage（本地键值存储） |

## 快速开始

### 方式一：HBuilderX（推荐）

1. 安装 [HBuilderX](https://www.dcloud.io/hbuilderx.html)
2. `文件 → 导入 → 从本地目录导入`，选择本项目根目录
3. 在项目根目录执行 `npm install` 安装依赖（`uview-ui`、`uni-ajax`、`fast-xml-parser`）
4. 运行：`运行 → 运行到浏览器` 或 `运行到手机或模拟器`

### 方式二：打包为 App

1. 在 `manifest.json` 中重新获取你自己的 DCloud AppID（当前为占位值）
2. 替换 `unpackage/res/icons` 下的应用图标与启动图（本仓库不含二进制资源）
3. `发行 → 原生App-云打包`

## 视频源说明

- 视频源为第三方 MacCMS 资源接口（形如 `https://example.com/inc/api.php`）
- 入口：`我的 → 视频源管理 → 导入视频源`，粘贴 JSON 源地址即可批量导入
- 仓库内置的默认源仅供演示，第三方接口经常失效，请自行更换可用源
- 应用本身不提供、不存储任何影视资源

## 目录结构

```
├── App.vue                 # 应用入口与全局样式
├── main.js                 # Vue 初始化 / uView 注册
├── manifest.json           # 应用配置（名称、AppID、权限、H5 路由等）
├── pages.json              # 页面路由与窗口样式
├── uni.scss                # 设计变量（黑金主题色板）与 uView 主题
├── public/
│   └── index.html          # H5 模板（CLI 构建时需要，HBuilderX 可忽略）
├── components/
│   ├── cp-tabbar/          # 悬浮胶囊底部导航
│   ├── cp-picker/          # 深色底部选择器（源 / 分类 / 剧集）
│   ├── cp-poster/          # 海报卡片
│   ├── cp-empty/           # 空状态
│   └── cp-dialog/          # 深色确认弹窗
├── pages/
│   ├── home/               # 首页：搜索、筛选、双列海报流
│   ├── detail/             # 详情：模糊海报背景 + 信息抽屉
│   ├── play/               # 播放：视频、选集、收藏
│   ├── star/               # 收藏
│   ├── history/            # 播放记录（带进度条）
│   ├── site/               # 视频源管理
│   └── me/                 # 我的
└── utils/
    ├── request.js          # MacCMS 接口封装与 XML 解析
    ├── database.js         # 本地存储封装
    ├── initSite.json       # 默认视频源（演示用）
    └── initSetting.json    # 默认设置
```

## 二次开发提示

- 主题色集中定义在 `uni.scss` 的 `$cp-*` 变量中，改一处即可全局换肤
- 页面均为手写 uni-app 组件，不依赖原生 tabBar（底部导航为自绘组件）
- 视频源接口解析逻辑在 `utils/request.js`，可适配其他格式的资源站

## 免责声明

所有资源均来自用户所选第三方视频源，本应用不参与任何资源的制作、上传与储存，禁止传播违法内容。
本项目仅供学习与交流参考，请于安装后 24 小时内删除。

## License

[MIT](./LICENSE)

- 原作品 © 2020 [Hunlongyu](https://github.com/Hunlongyu) / [cuiocean](https://github.com/cuiocean)
- UI 重构与修改 © 2026 Arctic
