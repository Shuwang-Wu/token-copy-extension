# 功能特性详解

本文档详细说明 Token Copy Extension 的各项功能特性。

## 🔍 Token 提取功能

### 1. 存储 Token 提取

从页面的浏览器存储中提取 Token：

- **localStorage**: 扫描所有包含 `token`、`auth` 等关键词的键
- **sessionStorage**: 扫描所有包含 `token`、`auth` 等关键词的键
- **自动识别**: 基于关键词自动过滤 Token 相关的存储项
- **取值规则**: 使用关键词匹配规则，支持自定义（详见 [Token 取值规则](./token-rules.md)）

### 2. Cookie Token 提取

从页面的 Cookie 中提取 Token：

- **关键词匹配**: 自动识别包含以下关键词的 Cookie：
  - `token`
  - `auth`
  - `jwt`
  - `access`
- **完整值提取**: 提取 Cookie 的完整值
- **取值规则**: 使用关键词匹配规则，支持自定义（详见 [Token 取值规则](./token-rules.md)）

### 3. 页面 Token 提取

从页面内容中智能识别和提取 Token：

- **JWT Token**: 识别格式为 `eyJ...` 的 JWT Token
- **JSON Token**: 从 JSON 格式文本中提取（如 `"token": "value"`）
- **Bearer Token**: 从 `Authorization: Bearer token` 格式中提取
- **API Key**: 识别 API Key 格式（如 `sk_xxx`、`pk_xxx`、`api_key_xxx` 等）
- **Base64 Token**: 识别标准 Base64 编码的 Token
- **Base64URL Token**: 识别 Base64URL 编码的 Token（使用 `-` 和 `_`）
- **Hex Token**: 识别十六进制格式的 Token
- **UUID Token**: 识别 UUID 格式的 Token
- **Session ID**: 识别 Session ID 格式（如 `JSESSIONID`、`SESS` 等）
- **CSRF Token**: 识别 CSRF/XSRF Token
- **OAuth2 Token**: 识别 OAuth2 格式的 Token
- **通用 Token**: 识别 32 位以上的字母数字组合
- **去重处理**: 自动去除重复的 Token

### 4. 网络请求 Token 捕获

自动拦截并捕获网络请求中的 Token：

- **fetch 拦截**: 拦截所有 `fetch` API 请求
- **XMLHttpRequest 拦截**: 拦截所有 `XMLHttpRequest` 请求
- **请求头提取**: 从 `Authorization` 等请求头中提取 Token
- **自动保存**: 自动保存捕获的 Token 到本地存储
- **记录管理**: 记录请求 URL、方法和时间戳
- **固定弹框**: 查看网络请求 Token 时，弹框保持固定位置，不会随页面滚动而移动

## 🧩 Token 解析功能

### JWT Token 解析

对于 JWT Token，提供完整的解析功能：

#### Header 解析

解析 JWT 的头部信息，包括：
- `alg`: 签名算法
- `typ`: Token 类型
- 其他自定义头部字段

#### Payload 解析

解析 JWT 的载荷信息，包括：
- `sub`: 用户标识
- `email`: 用户邮箱
- `username`: 用户名
- `iss`: 签发者
- `exp`: 过期时间（Unix 时间戳）
- `iat`: 签发时间（Unix 时间戳）
- 其他自定义字段

#### 过期检测

- 自动计算过期时间
- 显示过期状态（已过期/未过期）
- 显示签发时间和过期时间

### 智能 Token 识别

自动识别不同类型的 Token：

1. **JWT Token**
   - 验证格式（三部分，用 `.` 分隔）
   - 验证标准字段（`typ`、`exp`、`iat` 等）
   - 解析 Base64 编码的 header 和 payload

2. **UUID Token**
   - 匹配 UUID 格式：`xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`
   - 标准 36 字符格式（32 个十六进制字符 + 4 个连字符）

3. **Base64 Token**
   - 识别标准 Base64 编码的长字符串（使用 `+`、`/`、`=`）
   - 尝试解码并验证
   - 支持 32-500 字符长度

4. **Base64URL Token**
   - 识别 Base64URL 编码的 Token（使用 `-`、`_`，不使用 `+`、`/`）
   - URL 安全的编码格式
   - 常用于 Web 应用中的 Token 传输

5. **Hex Token**
   - 识别十六进制格式的 Token
   - 纯十六进制字符串（`0-9a-fA-F`）
   - 长度必须为偶数（完整的十六进制字节）
   - 排除纯数字字符串

6. **API Key**
   - 识别多种 API Key 格式：
     - Stripe/OpenAI 格式：`sk_xxx`、`pk_xxx`、`rk_xxx`、`ak_xxx`
     - 通用格式：`api_key_xxx`、`api-key_xxx`、`apikey_xxx`
     - 标准 API Key（20-200 字符的字母数字组合）

7. **Session ID**
   - 识别 Session ID 格式：
     - 标准 Session ID（20-40 字符）
     - `JSESSIONID` 前缀格式
     - `SESS` 前缀格式

8. **CSRF Token**
   - 识别 CSRF/XSRF Token
   - 匹配包含 `csrf`、`xsrf` 或 `_token` 关键词的 Token

9. **OAuth2 Token**
   - 识别 OAuth2 格式的 Token
   - 支持字母、数字、连字符、下划线、点字符
   - 20-500 字符长度

10. **通用 Token**
    - 识别 32 位以上的字母数字组合
    - 支持连字符、下划线、点字符
    - 过滤明显的非 Token 字符串（URL、纯数字等）

## 📋 复制功能

### 快速复制

- 一键复制 Token 到剪贴板
- 支持所有类型的 Token
- 复制成功后显示通知

### 查看完整

- 在模态框中查看完整的 Token 内容
- 支持长 Token 的完整显示
- 可在模态框中复制

### 解析查看

- **JWT Token 解析**: 对于 JWT Token，可以查看完整的解析结果
  - 显示格式化的 JSON 结构
  - 高亮显示关键信息
  - 显示 Header 和 Payload 的完整内容

- **JSON 对象解析**: 对于 JSON 格式的 Token，提供字段级别的解析
  - **字段列表**: 自动列出对象的所有字段
  - **字段信息**: 显示每个字段的名称、类型和值
  - **单独复制**: 每个字段都有独立的复制按钮，可以单独复制字段值
  - **完整 JSON**: 同时显示完整的 JSON 结构，便于查看整体内容
  - **数组支持**: 对于数组类型的 Token，列出每个数组项并支持单独复制
  - **非数组数据支持**: 对于非数组类型的 Token 数据，也支持字段级别的复制功能
  - **Base64 编码**: 使用 Base64 编码存储字段值，避免 HTML 转义问题

#### JSON 对象解析示例

当 Token 值为 JSON 对象时，例如：
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "dGhpcyBpcyBhIHJlZnJlc2g...",
  "expires_in": 3600,
  "token_type": "Bearer"
}
```

解析界面会显示：
- **字段列表**：列出所有字段（access_token、refresh_token、expires_in、token_type）
- **每个字段**：
  - 字段名称（带类型标识）
  - 字段值预览
  - 独立的复制按钮
- **完整 JSON**：显示格式化的完整 JSON 内容

## 🎨 用户界面

### 标签页设计

- **存储 Token**: 显示 localStorage 和 sessionStorage 中的 Token
- **Cookie Token**: 显示 Cookie 中的 Token
- **页面 Token**: 显示从页面内容中提取的 Token
- **网络请求**: 显示从网络请求中捕获的 Token

### 信息展示

- **Token 键名**: 显示 Token 的来源和键名
- **Token 值预览**: 显示 Token 的前 50 个字符
- **解析信息**: 
  - 对于 JWT：显示用户、邮箱、过期时间等信息
  - 对于 JSON 对象：显示关键字段的值（如 token、access_token 等）
- **操作按钮**: 复制、查看完整、解析（JWT/JSON）

### JSON 对象字段解析

当 Token 值为 JSON 对象时，提供详细的字段级解析功能：

- **字段列表展示**：
  - 自动识别并列出对象的所有字段
  - 显示字段名称、类型和值
  - 支持展开/折叠长字段值

- **字段值复制**：
  - 每个字段都有独立的复制按钮
  - 点击即可复制该字段的值
  - 支持复制字符串、数字、布尔值等所有类型的字段值
  - 对于对象或数组类型的字段值，复制为 JSON 字符串

- **完整内容查看**：
  - 在字段列表下方显示完整的 JSON 结构
  - 格式化的 JSON，便于阅读
  - 可以复制完整的 JSON 内容

- **数组支持**：
  - 如果 Token 值是数组，列出每个数组项
  - 每个数组项都有独立的复制按钮
  - 显示数组项的索引和类型

### 响应式设计

- **Bootstrap 框架**: 使用 Bootstrap 5.3.3 提供响应式布局
- **Bootstrap 组件**: 使用 Modal、Toast、Tabs、Alert 等组件
- 适配不同屏幕尺寸
- 流畅的动画效果
- 现代化的渐变设计
- **jQuery 增强**: 使用 jQuery 简化 DOM 操作和事件处理
- **固定布局**: Header 和 Tab 导航栏固定不动，内容区域可滚动，提升用户体验
- **滚动条优化**: 取消最外层滚动条，只有内容区域可滚动，避免双重滚动条
- **自定义滚动条**: 内容区域使用自定义滚动条样式，更美观

## 🔒 隐私和安全

### 数据存储

- 所有 Token 数据仅存储在本地
- 使用 Chrome 的 `chrome.storage.local` API
- 不会上传任何数据到服务器

### 权限说明

- `storage`: 用于保存 Token 记录
- `activeTab`: 访问当前活动标签页
- `scripting`: 注入脚本提取 Token
- `clipboardWrite`: 复制 Token 到剪贴板
- `cookies`: 读取 Cookie 中的 Token
- `<all_urls>`: 在所有网页上运行

📖 详细的权限使用理由和单一用途说明请查看 [单一用途说明文档](./single-purpose.md)。

### 安全建议

1. 仅在信任的网站上使用此扩展
2. 定期清理网络请求记录
3. 不要分享包含敏感 Token 的截图
4. 注意 Token 的过期时间

## ⚡ 性能优化

### 异步操作

- 所有 Token 提取操作都是异步的
- 不会阻塞页面加载
- 使用 Promise 和 async/await

### 数据去重

- 自动去除重复的 Token
- 避免重复保存相同的网络请求 Token
- 优化存储空间使用

### 记录限制

- 网络请求记录最多保存 50 条
- 自动清理最旧的记录
- 避免存储空间过度占用

## 🚀 已实现功能

- [x] 支持更多 Token 格式的识别 ✅
- [x] 添加 Token 历史记录功能 ✅
- [x] 支持 Token 的导入和导出 ✅
- [x] 添加 Token 有效性验证 ✅
- [x] 支持自定义 Token 识别规则 ✅
- [x] 添加 Token 过期提醒功能 ✅
- [x] jQuery + Bootstrap 技术栈迁移 ✅
- [x] 字段复制功能增强 ✅
- [x] 性能分析功能完善 ✅

### Token 历史记录功能

- **自动保存**: 所有提取的 Token 自动保存到历史记录
- **历史查看**: 在"历史记录"标签页查看所有历史 Token
- **有效性标识**: 显示每个 Token 的有效性状态
- **时间戳**: 记录每个 Token 的提取时间
- **导入导出**: 支持将历史记录导出为 JSON 文件，或从文件导入

### Token 导入导出功能

- **导出历史**: 将所有历史记录导出为 JSON 文件
- **导入历史**: 从 JSON 文件导入历史记录
- **数据格式**: 使用标准 JSON 格式，包含版本信息和时间戳

### Token 有效性验证

- **自动验证**: 提取 Token 时自动验证有效性
- **JWT 过期检查**: 检查 JWT Token 是否过期
- **格式验证**: 验证 Token 的基本格式和长度
- **状态显示**: 在历史记录中显示 Token 的有效性状态

### 自定义 Token 识别规则

- **图形化配置**: 在"设置"标签页中配置自定义规则
- **Storage 规则**: 自定义 localStorage 和 sessionStorage 的关键词匹配规则
- **Cookie 规则**: 自定义 Cookie 的关键词匹配规则
- **匹配模式**: 支持包含、开头、结尾、精确匹配等多种模式
- **规则模板**: 提供 OAuth2、JWT、通用等预设模板
- **规则测试**: 实时测试规则是否匹配指定的键名
- **规则导入导出**: 支持规则的导入和导出
- **规则版本管理**: 支持规则版本升级和管理
- **性能分析**: 分析规则执行性能，提供优化建议

### Token 过期提醒功能

- **自动检测**: 自动检测 JWT Token 的过期时间
- **提前提醒**: 在 Token 过期前指定时间（默认 5 分钟）提醒
- **可配置**: 可配置是否启用提醒和提醒时间
- **通知显示**: 通过通知显示过期提醒信息
