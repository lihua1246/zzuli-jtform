<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/banner/banner-dark.webp">
  <source media="(prefers-color-scheme: light)" srcset="./docs/banner/banner-light.webp">
  <img alt="zzuli-jtform" src="./docs/banner/banner-light.webp">
</picture>

## 在线体验

**http://120.55.126.22:8080**

## 关于项目

郑州轻工业大学学生请假申请表，适配 i轻工大 2026 版新假条格式。

本项目 Fork 自 [@Dogxi](https://github.com/dogxii) 的 [zzuli-jtform](https://github.com/dogxii/zzuli-jtform)，在原基础上进行了功能完善。

### ✨ 新增功能

- **签批流程** — 根据表单填写内容自动生成办理记录时间线（申请 → 辅导员审核 → 通过）
- **时间线页面** — 独立的签批流程展示页，支持动态渲染办理环节、办理人、办理时间等信息

### 📱 原项目已有功能

- 长图导出（右上角收藏按钮）
- PWA 支持，可添加到手机主屏幕
- Android 原生客户端（Capacitor 封装）
- 适配 iOS 独立模式

## 快速开始

纯静态页面，直接浏览器打开 `index.html` 即可使用。

### 本地开发

```bash
# 全局安装 live-server（可选）
npm i live-server -g

# 启动开发服务器
live-server
```

### 构建压缩

```bash
npm i
npm run build
# 或 npx gulp
```

构建产物输出到 `public/` 目录。

## 部署

本项目已部署于阿里云 ECS，使用 Nginx 托管静态文件，详见在线体验地址。

自行部署只需将 `public/` 目录内容放到任意静态服务器即可（Nginx、GitHub Pages、Vercel 等）。

## 项目结构

```
├── index.html          # 主页面（登记表 + 签批流程）
├── preview.html        # 预览页面（长图导出）
├── src/                # 源代码
│   ├── script.js       # 表单逻辑
│   ├── preview.js      # 预览导出逻辑
│   ├── timeline.js     # 签批流程时间线
│   ├── style.css       # 主样式
│   └── preview.css     # 预览页样式
├── public/             # 构建产物
└── mobile/             # 移动端原生项目（Capacitor）
```

## 开源协议

MIT License，原作者 [@Dogxi](https://github.com/dogxii)。修改和分发需保留原署名。
