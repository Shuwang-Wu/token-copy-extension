# 使用指南

Token Copy Extension 的详细使用说明。

## 安装方法

### Chrome / Edge 浏览器

1. 打开浏览器，进入扩展程序管理页面：
   - Chrome: `chrome://extensions/`
   - Edge: `edge://extensions/`

2. 开启"开发者模式"（右上角开关）

3. 点击"加载已解压的扩展程序"

4. 选择本项目文件夹

5. 扩展程序安装完成！

## 使用方法

### 1. 打开扩展程序

点击浏览器工具栏中的扩展图标，打开扩展弹窗。

### 2. 查看 Storage Token

- 切换到"存储 Token"标签页
- 自动显示页面 `localStorage` 和 `sessionStorage` 中的 Token
- 系统会自动识别包含以下关键词的键：
  - `token`
  - `auth`
- 点击"刷新"按钮更新列表
- 📖 详细规则说明请查看 [Token 取值规则](./token-rules.md)

### 3. 查看 Cookie Token

- 切换到"Cookie Token"标签页
- 显示当前页面的 Cookie 中的 Token
- 系统会自动识别包含以下关键词的 Cookie：
  - `token`
  - `auth`
  - `jwt`
  - `access`
- 点击"刷新"按钮更新列表
- 📖 详细规则说明请查看 [Token 取值规则](./token-rules.md)

### 4. 查看页面 Token

- 切换到"页面 Token"标签页
- 自动扫描页面内容中的 Token
- 支持识别多种 Token 格式：
  - **JWT Token**（格式：`eyJ...`）- 自动解析并显示用户信息、过期时间等
  - **UUID Token** - UUID 格式的 Token（`xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`）
  - **Base64 Token** - 标准 Base64 编码的 Token
  - **Base64URL Token** - Base64URL 编码的 Token（使用 `-` 和 `_`）
  - **Hex Token** - 十六进制格式的 Token
  - **API Key** - API Key 格式（如 `sk_xxx`、`pk_xxx`、`api_key_xxx` 等）
  - **Session ID** - Session ID 格式（如 `JSESSIONID`、`SESS` 等）
  - **CSRF Token** - CSRF/XSRF Token
  - **OAuth2 Token** - OAuth2 格式的 Token
  - **JSON Token** - 从 JSON 格式文本中提取的 Token
  - **Bearer Token** - 从 Authorization Bearer 格式中提取的 Token
  - **通用 Token** - 其他常见的 Token 格式（32位以上的字母数字组合）
- 可以使用搜索框搜索特定关键词的 Token
- 点击"刷新"按钮重新扫描

### 5. 查看网络请求 Token

- 切换到"网络请求"标签页
- 自动捕获页面发出的网络请求中的 Authorization Token
- 显示请求的 URL、方法和时间戳
- 支持拦截 `fetch` 和 `XMLHttpRequest` 请求
- 点击"刷新"按钮更新列表
- 点击"清空记录"按钮清除所有网络请求记录
- **固定弹框**: 点击"查看完整"或"解析"按钮时，弹框会固定在屏幕中央，不会随页面滚动而移动，方便查看和操作网络请求 Token

### 6. 复制和解析 Token

- **快速复制**：点击 Token 项下方的"复制"按钮，Token 会立即复制到剪贴板
- **查看完整**：点击"查看完整"按钮，在弹窗中查看完整的 Token 内容，并可复制
- **解析 Token**：
  - **JWT Token 解析**：对于 JWT Token，点击"解析"按钮可以查看：
    - Header（头部信息）
    - Payload（载荷信息，包含用户信息、过期时间等）
    - 过期状态提示
  - **JSON 对象解析**：对于 JSON 格式的 Token，点击"解析"按钮可以：
    - 查看所有字段的列表
    - 查看每个字段的名称、类型和值
    - **单独复制字段值**：每个字段都有独立的复制按钮，可以单独复制该字段的值
    - 查看完整的 JSON 结构
- 复制成功后会显示通知提示

#### JSON 对象字段复制示例

当 Token 是 JSON 对象时（例如：`{"access_token": "xxx", "refresh_token": "yyy"}`）：

**方式一：快速复制（在列表项中）**
1. 在 Token 列表项中，会显示关键字段信息
2. 对于重要字段（如 `access_token`、`refresh_token` 等），会显示"复制 [字段名]"按钮
3. 点击字段复制按钮，该字段的值会立即复制到剪贴板

**方式二：完整解析（在解析模态框中）**
1. 点击"解析"按钮打开解析模态框
2. 在字段列表中，每个字段都会显示：
   - 字段名称（如 `access_token`）
   - 字段类型（如 `string`、`number`）
   - 字段值预览
   - **复制按钮**（可以单独复制该字段的值）
3. 点击字段旁的"复制"按钮，该字段的值会立即复制到剪贴板
4. 也可以查看底部的完整 JSON 内容

**方式三：非数组 Token 数据字段复制**
1. 对于非数组类型的 Token 数据，解析界面也会显示字段列表
2. 每个字段都有独立的复制按钮
3. 支持复制所有类型的字段值（字符串、数字、对象、数组等）
4. 对象和数组类型的字段值会序列化为 JSON 字符串后复制

📖 详细说明请查看 [JSON 对象解析指南](./json-parsing.md)

## 功能特性

### 🔍 Token 提取

- **存储 Token**: 自动扫描并提取页面 `localStorage` 和 `sessionStorage` 中的 Token
- **Cookie Token**: 提取页面 Cookie 中的认证 Token
- **页面 Token**: 智能识别页面内容中的 JWT Token 和其他格式的 Token
- **网络请求 Token**: 自动拦截并捕获网络请求中的 Authorization Token

### 🧩 Token 解析

- **JWT 解析**: 自动解析 JWT Token 的 header 和 payload
- **信息展示**: 显示用户信息、邮箱、签发者、过期时间等
- **过期检测**: 自动检测 Token 是否过期
- **完整解析**: 查看 JWT 的完整结构（Header 和 Payload）

### 📋 快速复制

- 一键复制 Token 到剪贴板
- 支持查看完整 Token 内容
- 复制成功后显示通知提示

### 🎨 用户界面

- **Bootstrap 框架**: 使用 Bootstrap 5.3.3 提供现代化的 UI 组件
- **jQuery 增强**: 使用 jQuery 简化交互和事件处理
- 现代化的渐变设计
- 标签页切换，分类查看不同类型的 Token
- **固定布局**: Header 和 Tab 导航栏固定不动，内容区域可滚动，方便浏览大量 Token
- 响应式布局，适配不同屏幕尺寸
- Bootstrap Modal 显示 Token 详情
- Bootstrap Toast 显示通知消息

## 注意事项

1. **隐私安全**: 本扩展仅在前端提取 Token，不会上传任何数据到服务器
2. **Token 格式**: 自动识别 JWT Token 和常见的 Token 格式
3. **性能优化**: 使用异步操作，不会阻塞页面加载
4. **跨域限制**: 某些网站可能有跨域限制，无法访问其存储数据
