# 单一用途说明

本文档说明 Token Copy Extension 的单一用途以及每个权限的使用理由。

## 扩展的单一用途

**Token Copy Extension** 是一个专门用于帮助开发者从网页中提取、复制和管理认证 Token 的工具扩展。扩展的唯一目的是：

- 从网页的浏览器存储（localStorage、sessionStorage）中提取 Token
- 从网页的 Cookie 中提取 Token
- 从网页内容中识别和提取 Token
- 从网络请求中捕获 Token
- 提供 Token 的解析、复制和管理功能

扩展不会收集、上传或分享任何数据到外部服务器，所有数据仅存储在用户的本地浏览器中。

## 权限使用说明

### 1. `storage` 权限

**用途**：

- 保存用户的自定义 Token 识别规则配置
- 保存 Token 历史记录
- 保存网络请求中捕获的 Token 记录
- 保存用户设置（如过期提醒配置）

**使用理由**：

- 扩展需要持久化存储用户配置和历史记录
- 使用 Chrome 的 `chrome.storage.local` API 是存储扩展数据的标准方式
- 所有数据仅存储在本地，不会上传到任何服务器

**数据存储内容**：

- `customRules`: 用户自定义的 Token 识别规则
- `tokenHistory`: Token 历史记录
- `networkTokens`: 网络请求中捕获的 Token
- `settings`: 用户设置（过期提醒等）

### 2. `activeTab` 权限

**用途**：

- 访问当前活动标签页的 URL
- 获取当前标签页的信息，用于判断是否可以访问页面存储

**使用理由**：

- 扩展需要知道当前标签页的 URL，以便：
  - 判断页面是否为特殊页面（chrome://、edge:// 等）
  - 在错误提示中显示当前页面信息
  - 确保只在普通网页上执行 Token 提取操作

**使用场景**：

- 检查页面 URL 是否可访问
- 显示错误提示时包含页面信息

### 3. `scripting` 权限

**用途**：

- 向当前网页注入脚本，访问页面的 `localStorage` 和 `sessionStorage`
- 从页面 DOM 中提取 Token 内容
- 拦截页面的网络请求（fetch 和 XMLHttpRequest）

**使用理由**：

- 扩展需要访问页面的浏览器存储（localStorage、sessionStorage），这些存储位于页面上下文中
- 需要扫描页面 DOM 内容以识别 Token
- 需要拦截网络请求以捕获 Authorization Token
- 使用 `chrome.scripting.executeScript` 是 Manifest V3 中注入脚本的标准方式

**注入的脚本**：

- 访问 `localStorage` 和 `sessionStorage` 提取 Token
- 扫描页面文本内容识别 Token
- 拦截 `fetch` 和 `XMLHttpRequest` 请求

### 4. `clipboardWrite` 权限

**用途**：

- 将提取的 Token 复制到用户的剪贴板

**使用理由**：

- 扩展的核心功能是将 Token 复制到剪贴板，方便用户使用
- 使用 `navigator.clipboard.writeText` API 需要此权限
- 这是扩展的主要功能之一，用户明确点击"复制"按钮时才会执行

**使用场景**：

- 用户点击"复制"按钮时
- 用户点击字段复制按钮时
- 复制完整的 Token 或 Token 的特定字段

### 5. `cookies` 权限

**用途**：

- 读取当前网页的 Cookie，查找包含 Token 的 Cookie

**使用理由**：

- 许多网站将认证 Token 存储在 Cookie 中
- 扩展需要读取 Cookie 以提取 Token 信息
- 只读取 Cookie，不会修改或删除任何 Cookie

**使用场景**：

- 在"Cookie Token"标签页中显示包含 Token 的 Cookie
- 根据用户配置的关键词匹配规则过滤 Cookie

### 6. `<all_urls>` 主机权限

**用途**：

- 允许扩展在所有网页上运行内容脚本
- 允许扩展访问所有网页的存储和 Cookie

**使用理由**：

- Token 可能出现在任何网页上，扩展需要能够：
  - 在任何网页上提取 Token
  - 拦截任何网页的网络请求
  - 访问任何网页的存储和 Cookie
- 这是扩展的核心功能需求，用户需要在任何网站上使用此扩展

**使用限制**：

- 扩展会检查页面 URL，在特殊页面（chrome://、edge:// 等）上会显示错误提示
- 不会在特殊页面上执行任何操作
- 所有操作都需要用户主动触发（点击刷新按钮等）

## 数据隐私和安全

### 数据存储

- 所有数据仅存储在用户的本地浏览器中
- 使用 `chrome.storage.local` API，数据不会同步到云端
- 不会上传任何数据到外部服务器

### 数据访问

- 扩展只读取页面存储和 Cookie，不会修改或删除
- 只拦截网络请求以提取 Token，不会修改请求内容
- 所有操作都是只读的，不会影响网页的正常功能

### 用户控制

- 用户可以随时清空历史记录
- 用户可以导出和删除所有数据
- 用户可以自定义 Token 识别规则

## 权限最小化原则

扩展遵循权限最小化原则：

- 只请求必要的权限
- 每个权限都有明确的单一用途
- 不会滥用权限进行其他操作
- 所有权限的使用都与 Token 提取和管理功能直接相关

## 符合 Chrome Web Store 政策

本扩展符合 Chrome Web Store 的单一用途政策：

- **单一用途**：专门用于 Token 提取和管理
- **权限合理性**：所有权限都是实现核心功能所必需的
- **用户隐私**：不收集、不上传、不分享任何数据
- **透明度**：本文档详细说明了每个权限的用途和理由
