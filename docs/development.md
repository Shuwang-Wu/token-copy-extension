# 开发文档

Token Copy Extension 的开发指南和调试说明。

## 项目结构

```
token-copy-extension/
├── manifest.json          # 扩展程序配置文件
├── popup.html             # 弹窗界面 HTML
├── popup.js               # 弹窗逻辑 JavaScript
├── content.js             # 内容脚本（注入到页面）
├── background.js           # 后台服务 Worker
├── styles.css             # 自定义样式文件
├── libs/                  # 第三方库文件
│   ├── jquery.min.js      # jQuery 3.7.1
│   ├── bootstrap.min.css  # Bootstrap 5.3.3 CSS
│   └── bootstrap.bundle.min.js  # Bootstrap 5.3.3 JS Bundle
├── icons/                 # 图标文件夹
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── docs/                  # 文档目录
│   ├── README.md
│   ├── requirement.md
│   ├── usage.md
│   ├── features.md
│   ├── token-rules.md
│   ├── json-parsing.md
│   ├── development.md
│   └── icons.md
└── README.md              # 项目说明文档
```

## 技术栈

- **Manifest V3**: 使用最新的 Chrome 扩展 API
- **jQuery 3.7.1**: DOM 操作和事件处理
- **Bootstrap 5.3.3**: UI 框架（CSS + JS Bundle）
- **Vanilla JavaScript**: 核心逻辑使用原生 JavaScript
- **Chrome APIs**:
  - `chrome.storage`: 数据存储
  - `chrome.tabs`: 标签页管理
  - `chrome.scripting`: 脚本注入
  - `chrome.cookies`: Cookie 访问
  - `chrome.runtime`: 消息传递

### 技术栈说明

- **jQuery**: 用于简化 DOM 操作、事件绑定和 AJAX 请求
- **Bootstrap**: 提供现代化的 UI 组件（模态框、标签页、按钮、表单等）
- **本地库文件**: 所有第三方库文件存储在 `libs/` 目录，避免 CSP 限制

## 权限说明

- `storage`: 用于保存用户设置和 Token 历史
- `activeTab`: 访问当前活动标签页
- `scripting`: 注入脚本提取页面数据
- `clipboardWrite`: 写入剪贴板
- `cookies`: 读取 Cookie
- `<all_urls>`: 在所有网页上运行（用于提取 Token）

📖 详细的权限使用理由和单一用途说明请查看 [单一用途说明文档](./single-purpose.md)。

## 本地开发

### 1. 环境准备

1. 克隆或下载项目
2. 确保使用支持 Manifest V3 的浏览器（Chrome 88+ 或 Edge 88+）

### 2. 加载扩展

1. 打开浏览器，进入扩展程序管理页面：
   - Chrome: `chrome://extensions/`
   - Edge: `edge://extensions/`

2. 开启"开发者模式"（右上角开关）

3. 点击"加载已解压的扩展程序"

4. 选择本项目文件夹

5. 扩展程序加载完成

### 3. 开发流程

1. 修改代码文件
2. 在扩展程序管理页面，点击扩展卡片上的"刷新"按钮（🔄）
3. 重新测试功能

## 调试方法

### Popup 调试

1. 右键点击浏览器工具栏中的扩展图标
2. 选择"检查弹出内容"
3. 打开开发者工具，可以：
   - 查看 Console 日志
   - 检查 DOM 结构
   - 调试 JavaScript 代码

### Content Script 调试

1. 在目标网页中打开开发者工具（F12）
2. 切换到 Console 标签页
3. 查看 content.js 输出的日志和错误信息
4. 注意：content.js 运行在页面上下文中，可以使用页面的 DOM API

### Background Service Worker 调试

1. 打开扩展程序管理页面
2. 找到已加载的扩展
3. 点击"service worker"链接（在扩展卡片下方）
4. 打开 Service Worker 的开发者工具，可以：
   - 查看 Console 日志
   - 调试 background.js 代码
   - 查看网络请求

## 代码说明

### popup.js

- 处理弹窗界面的交互逻辑（使用 jQuery）
- 通过 `chrome.scripting.executeScript` 注入脚本到页面
- 通过 `chrome.cookies.getAll` 获取 Cookie
- 使用 `navigator.clipboard.writeText` 复制到剪贴板
- **JWT Token 解析**: 解析 JWT 的 header 和 payload
- **JSON 对象解析**: 解析 JSON 格式的 Token，列出所有字段并支持单独复制
- **智能 Token 识别**: 识别 JWT、UUID、Base64 等不同格式的 Token
- **网络请求 Token 管理**: 加载和显示网络请求中捕获的 Token
- **Bootstrap Modal**: 使用 Bootstrap Modal API 显示 Token 详情和解析结果
  - **固定定位**: 模态框使用固定定位（position: fixed），确保在显示网络请求 Token 时保持固定，不会随页面滚动
  - **居中显示**: 模态框始终居中显示在屏幕中央
- **Bootstrap Toast**: 使用 Bootstrap Toast 显示通知消息

### content.js

- 运行在页面上下文中
- 可以访问页面的 `localStorage`、`sessionStorage` 和 DOM
- 监听来自 popup 的消息，执行 Token 提取任务
- **网络请求拦截**: 拦截 `fetch` 和 `XMLHttpRequest` 请求
- **Token 提取**: 从请求头中提取 Authorization Token
- **自动保存**: 将捕获的 Token 发送到 background.js 保存

### background.js

- Service Worker，处理后台任务
- 管理 Token 存储（使用 `chrome.storage.local`）
- 处理扩展安装和更新事件
- **网络 Token 存储**: 保存从网络请求中捕获的 Token
- **消息处理**: 处理来自 content script 的 Token 保存请求

## 常见问题

### 1. 无法访问 localStorage/sessionStorage

**原因**: 
- 当前页面是特殊页面（chrome://、edge:// 等）
- 某些网站可能有跨域限制或使用了特殊的存储机制
- 页面尚未完全加载

**解决**: 
- 确保在普通网页（http:// 或 https://）上使用扩展
- 刷新页面后重试
- 检查浏览器控制台的错误信息，确认是否有权限问题
- 扩展会自动显示详细的错误提示

### 2. 无法复制到剪贴板

**原因**: 浏览器可能阻止了剪贴板访问。

**解决**: 代码中已包含降级方案，使用 `document.execCommand('copy')` 作为备选。

### 3. Service Worker 未运行

**原因**: Service Worker 在 Manifest V3 中会在需要时自动启动和停止。

**解决**: 在扩展管理页面点击 "service worker" 链接来激活它。

### 4. CSP 错误（Content Security Policy）

**原因**: 浏览器扩展的 CSP 不允许从 CDN 加载外部脚本。

**解决**: 
- 项目已使用本地库文件（存储在 `libs/` 目录）
- 确保 `libs/` 目录中的文件完整：
  - `jquery.min.js`
  - `bootstrap.min.css`
  - `bootstrap.bundle.min.js`

### 5. jQuery 未定义错误

**原因**: jQuery 文件未正确加载。

**解决**: 
- 检查 `libs/jquery.min.js` 文件是否存在
- 检查 `popup.html` 中的脚本引用路径是否正确
- 确保文件路径是相对于 `popup.html` 的

### 6. 性能分析功能失败

**原因**: 
- 当前页面是特殊页面
- 无法访问页面存储或 Cookie
- 规则匹配函数未定义

**解决**: 
- 确保在普通网页上使用此功能
- 检查错误提示中的具体原因
- 刷新页面后重试

## 核心功能实现

### JWT Token 解析

```javascript
// 解析 JWT Token
function parseJWT(token) {
  const parts = token.split('.');
  const header = JSON.parse(atob(parts[0]));
  const payload = JSON.parse(atob(parts[1]));
  return { header, payload, signature: parts[2] };
}
```

### Token 取值规则

```javascript
// Storage Token 匹配规则
const storageKeywords = ['token', 'auth'];
const key = localStorage.key(i);
if (storageKeywords.some(keyword => key.toLowerCase().includes(keyword))) {
  // 提取 Token
}

// Cookie Token 匹配规则
const cookieKeywords = ['token', 'auth', 'jwt', 'access'];
const cookie = cookies[i];
if (cookieKeywords.some(keyword => cookie.name.toLowerCase().includes(keyword))) {
  // 提取 Token
}
```

详细规则说明请查看 [Token 取值规则文档](../docs/token-rules.md)。

### JSON 对象解析

```javascript
// 解析 JSON Token
function parseJSONToken(value) {
  try {
    const parsed = JSON.parse(value);
    if (typeof parsed === 'object' && parsed !== null) {
      return {
        type: 'JSON',
        data: parsed,
        isArray: Array.isArray(parsed)
      };
    }
  } catch (e) {
    return null;
  }
}

// 在解析模态框中列出字段并支持复制（使用 jQuery）
if (typeof jsonData === 'object' && !Array.isArray(jsonData)) {
  const keys = Object.keys(jsonData);
  keys.forEach((key, index) => {
    const value = jsonData[key];
    // 使用 Base64 编码存储字段值，避免 HTML 转义问题
    const fieldData = btoa(unescape(encodeURIComponent(copyValue)));
    
    // 使用 jQuery 创建字段项
    const $fieldItem = $(`
      <div class="list-group-item">
        <div class="d-flex justify-content-between">
          <strong>${escapeHtml(key)}</strong>
          <button class="btn btn-sm btn-primary" data-field-data="${fieldData}">复制</button>
        </div>
      </div>
    `);
    
    // 添加复制事件监听器
    $fieldItem.find('[data-field-data]').on('click', async function() {
      const decodedValue = decodeURIComponent(escape(atob($(this).data('field-data'))));
      await copyToClipboard(decodedValue);
      showNotification(`${key} 字段已复制到剪贴板！`);
    });
  });
}
```

### 智能 Token 识别

- 验证 JWT Token 格式和标准字段
- 识别 UUID 格式的 Token
- 识别 Base64 编码的 Token
- 从 JSON 和 Bearer 格式中提取 Token

### 网络请求拦截

```javascript
// 拦截 fetch 请求
const originalFetch = window.fetch;
window.fetch = function(...args) {
  const token = extractTokenFromHeaders(options.headers);
  if (token) {
    saveNetworkToken(url, method, token);
  }
  return originalFetch.apply(this, args);
};
```

## 更新日志

### v1.3.1 (2024) - 布局优化

#### 🎨 UI 优化
- ✨ **固定布局**: Header 和 Tab 导航栏固定不动，内容区域可滚动
- ✨ **Flex 布局**: 使用 Flexbox 布局优化 popup 窗口结构
- ✨ **滚动优化**: 内容区域独立滚动，提升浏览大量 Token 时的体验
- ✅ **布局改进**: 优化容器高度计算，确保在不同屏幕尺寸下正常显示
- ✅ **滚动条优化**: 取消最外层滚动条，只有内容区域可滚动，避免双重滚动条
- ✅ **自定义滚动条**: 为内容区域添加自定义滚动条样式，提升视觉效果

---

### v1.3.0 (2024) - 技术栈升级与 Bug 修复

#### 🔄 技术栈迁移
- ✨ **jQuery + Bootstrap 集成**: 将项目从原生 JavaScript 迁移到 jQuery + Bootstrap CSS
- ✨ **本地库文件**: 下载 jQuery 3.7.1 和 Bootstrap 5.3.3 到本地 `libs/` 目录，解决 CSP 限制
- ✨ **Bootstrap UI 组件**: 使用 Bootstrap Modal、Toast、Tabs 等组件
- ✨ **响应式设计**: 使用 Bootstrap 的响应式工具类优化布局

#### 🐛 Bug 修复
- ✅ **修复 localStorage/sessionStorage Token 提取问题**: 
  - 添加了结果验证和错误处理
  - 改进了存储访问的健壮性
  - 添加了详细的错误提示
- ✅ **修复 getCustomRules 函数未定义错误**: 
  - 添加了缺失的 `getCustomRules` 函数
  - 改进了错误处理机制
- ✅ **修复性能分析功能失败问题**: 
  - 添加了 `matchesRule` 函数定义
  - 改进了 Cookie 获取的错误处理
  - 添加了页面访问检查
  - 改进了结果显示和错误提示
- ✅ **修复 CSP 错误**: 
  - 使用本地库文件替代 CDN
  - 解决了浏览器扩展的 Content Security Policy 限制
- ✅ **修复模态框相关问题**: 
  - 使用 Bootstrap Modal API
  - 修复了重复按钮和调试代码
  - 改进了事件监听器

#### ✨ 功能增强
- ✨ **字段复制功能增强**: 
  - 为非数组 Token 数据添加了字段复制功能
  - 支持复制字符串、数字、对象、数组等所有类型的字段值
  - 使用 Base64 编码避免 HTML 转义问题
- ✨ **错误处理改进**: 
  - 添加了更详细的错误信息
  - 使用 Bootstrap Alert 组件显示错误
  - 改进了用户友好的错误提示

#### 🔧 代码优化
- ✅ **代码重构**: 将所有 DOM 操作迁移到 jQuery
- ✅ **事件处理**: 使用 jQuery 事件绑定替代原生 addEventListener
- ✅ **样式优化**: 移除重复的 Bootstrap 样式，只保留必要的自定义样式
- ✅ **代码清理**: 移除了调试代码和重复代码

### v1.2.0 (2024)

- ✨ 新增 JSON 对象字段级解析功能
- ✨ 支持单独复制 JSON 对象的每个字段值
- ✨ 优化 JSON 对象解析界面，显示字段列表和类型
- ✅ 改进解析模态框，支持数组类型的 Token 解析

### v1.1.0 (2024)

- ✨ 新增 JWT Token 解析功能
- ✨ 新增网络请求 Token 捕获功能
- ✨ 新增智能 Token 识别算法
- ✨ 新增 Token 解析模态框
- ✨ 新增网络请求标签页
- ✅ 改进 Token 显示，显示解析后的信息
- ✅ 优化 Token 复制功能，确保准确复制

### v1.0.0 (2024)

- ✨ 初始版本发布
- ✅ 支持提取 Storage Token
- ✅ 支持提取 Cookie Token
- ✅ 支持提取页面 Token
- ✅ 一键复制功能
- ✅ 现代化 UI 设计

## 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request


前端基础建设
1. fed-cli
   1. x
   2. x
   3. x
2. 组件库
3. 物料库
4. 监控平台