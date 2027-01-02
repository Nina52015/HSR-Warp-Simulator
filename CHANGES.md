# 改动清单（逐文件）

本桌面版相对上游 `Mantan21/HSR-Warp-Simulator` 的主要改动。

## electron/main.js
- 固定端口 47822（占用回退随机）：浏览器存储按源隔离，端口变化等于换站点、存档丢失
- 系统边框、启动最大化、按显示器工作区算 9:16 尺寸、最小 240×360
- 单实例锁：双开会回退随机端口，看起来像两份存档
- 外链用系统浏览器打开，不顶掉模拟器页面

## 留声机本地化
- `static/tracks/`：37 首人声曲 mp3 + 21 张专辑封面本地打包
- `src/lib/data/tracks/catalog.json`：本地曲目目录
- 封面走本地 `tracks/cover/{albumId}.jpg`，离线可显示

## src/lib/helpers/express-loader.js
- 列车动画直接引用本地 `/videos/*.mp4`，不再首次弹窗把约 62MB 视频复制进 IndexedDB

## src/routes/_warp/_footer.svelte
- Unlimited 模式奖励（余烬/星芒）始终结算，只跳过扣券

## src/lib/helpers/lazyload.js
- 先挂 load 监听再设 src + complete 兜底；新增 update 方法，地址后到自动补加载

## src/routes/+layout.svelte
- Service Worker 只在托管网站版注册，桌面版（localhost）禁用，避免更新后吃旧缓存
- 恢复右键菜单（上游为防手机长按而禁用）

## 本地化
- 移除 Google Analytics，去掉欢迎页
- 简体中文补译与术语修正（持续进行）

## 验证方式
- 本地托管 static 后用浏览器真实点击测试：切中文、留声机封面/播放、
  抽卡动画、无限模式奖励、断网（拦截全部外网请求）可用
- 未在真实 Windows 环境运行过 exe（开发环境为 Linux）
