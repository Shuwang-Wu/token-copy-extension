# Token Copy Extension

一个功能强大的浏览器扩展程序，用于快速提取和复制网页中的 Token。

## ✨ 功能特性

- 🔍 **Token 提取**: 自动扫描并提取页面中的 Token（Storage、Cookie、页面内容）
- 📋 **快速复制**: 一键复制 Token 到剪贴板
- 🎨 **现代化 UI**: 渐变设计，标签页切换，响应式布局

## 🚀 快速开始

### 安装

1. 打开浏览器扩展管理页面（`chrome://extensions/` 或 `edge://extensions/`）
2. 开启"开发者模式"
3. 点击"加载已解压的扩展程序"
4. 选择本项目文件夹

### 使用

1. 点击浏览器工具栏中的扩展图标
2. 在三个标签页之间切换查看不同类型的 Token
3. 点击"复制"按钮快速复制 Token

## 📚 文档

详细文档请查看 [docs](./docs/) 目录：

- [📖 使用指南](./docs/usage.md) - 详细的使用说明
- [🛠️ 开发文档](./docs/development.md) - 开发指南和调试说明
- [📋 需求文档](./docs/requirement.md) - 项目需求说明
- [🎨 图标说明](./docs/icons.md) - 图标文件说明

## 📁 项目结构

```
token-copy-extension/
├── manifest.json          # 扩展程序配置文件
├── popup.html             # 弹窗界面 HTML
├── popup.js               # 弹窗逻辑 JavaScript
├── content.js             # 内容脚本（注入到页面）
├── background.js           # 后台服务 Worker
├── styles.css             # 样式文件
├── icons/                 # 图标文件夹
├── docs/                  # 文档目录
└── README.md              # 项目说明文档
```

## 🛠️ 技术栈

- **Manifest V3**: 最新的 Chrome 扩展 API
- **Vanilla JavaScript**: 纯 JavaScript，无依赖
- **Chrome APIs**: storage, tabs, scripting, cookies, runtime

## 📝 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

详细开发指南请查看 [开发文档](./docs/development.md)。
