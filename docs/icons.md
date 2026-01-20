# 图标文件说明

此目录应包含以下图标文件：

- `icon16.png` - 16x16 像素图标（工具栏显示）
- `icon48.png` - 48x48 像素图标（扩展管理页面）
- `icon128.png` - 128x128 像素图标（Chrome 网上应用店）

## 临时解决方案

在开发阶段，你可以：

1. 使用在线图标生成器创建图标
2. 使用任何 16x16, 48x48, 128x128 的 PNG 图片
3. 或者暂时使用占位图片

扩展程序在没有图标的情况下也能运行，但会显示默认图标。

## 图标设计建议

- 使用与 Token/认证相关的图标（如钥匙、锁、令牌等）
- 保持简洁，在小尺寸下也能清晰识别
- 使用与扩展主题色（紫色渐变）协调的颜色

## 图标位置

图标文件应放置在项目根目录的 `icons/` 文件夹中：

```
token-copy-extension/
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## 在线图标生成工具推荐

- [Favicon Generator](https://favicon.io/)
- [RealFaviconGenerator](https://realfavicongenerator.net/)
- [IconKitchen](https://icon.kitchen/)
