# 更新日志

本文档记录 Token Copy Extension 的所有版本更新内容。

## v1.3.1 (2024) - 布局优化

### 🎨 UI 优化

- ✨ **固定布局**: Header 和 Tab 导航栏固定不动，内容区域可滚动
- ✨ **Flex 布局**: 使用 Flexbox 布局优化 popup 窗口结构
- ✨ **滚动优化**: 内容区域独立滚动，提升浏览大量 Token 时的体验
- ✅ **布局改进**: 优化容器高度计算，确保在不同屏幕尺寸下正常显示
- ✅ **滚动条优化**: 取消最外层滚动条，只有内容区域可滚动，避免双重滚动条
- ✅ **自定义滚动条**: 为内容区域添加自定义滚动条样式，提升视觉效果

---

## v1.3.0 (2024) - 技术栈升级与 Bug 修复

### 🔄 技术栈迁移

#### jQuery + Bootstrap 集成
- ✨ **jQuery 3.7.1**: 集成 jQuery 库，简化 DOM 操作和事件处理
- ✨ **Bootstrap 5.3.3**: 集成 Bootstrap CSS 和 JS Bundle
- ✨ **本地库文件**: 所有第三方库文件存储在 `libs/` 目录
  - `libs/jquery.min.js` (87KB)
  - `libs/bootstrap.min.css` (232KB)
  - `libs/bootstrap.bundle.min.js` (80KB)
- ✨ **CSP 兼容**: 使用本地文件替代 CDN，解决浏览器扩展的 Content Security Policy 限制

#### UI 组件升级
- ✨ **Bootstrap Modal**: 使用 Bootstrap Modal API 显示 Token 详情和解析结果
- ✨ **固定弹框**: 网络请求 Token 弹框使用固定定位，保持固定位置，不会随页面滚动
- ✨ **Bootstrap Toast**: 使用 Bootstrap Toast 显示通知消息
- ✨ **Bootstrap Tabs**: 使用 Bootstrap Tabs 组件实现标签页切换
- ✨ **Bootstrap Alert**: 使用 Bootstrap Alert 组件显示错误和提示信息
- ✨ **响应式布局**: 使用 Bootstrap 的响应式工具类优化布局

### 🐛 Bug 修复

#### localStorage/sessionStorage Token 提取问题
- ✅ 添加了结果验证和错误处理
- ✅ 改进了存储访问的健壮性
- ✅ 添加了详细的错误提示
- ✅ 修复了 `container.innerHTML` 访问错误
- ✅ 改进了空值和边界情况检查

#### getCustomRules 函数未定义错误
- ✅ 添加了缺失的 `getCustomRules` 函数
- ✅ 改进了错误处理机制
- ✅ 确保函数在所有需要的地方可用

#### 性能分析功能失败问题
- ✅ 添加了 `matchesRule` 函数定义（外部可用）
- ✅ 改进了 Cookie 获取的错误处理（支持域名回退）
- ✅ 添加了页面访问检查
- ✅ 改进了结果显示和错误提示
- ✅ 添加了对 `storageResults` 的验证

#### CSP 错误修复
- ✅ 使用本地库文件替代 CDN
- ✅ 解决了浏览器扩展的 Content Security Policy 限制
- ✅ 确保所有脚本和样式文件都从本地加载

#### 模态框相关问题
- ✅ 使用 Bootstrap Modal API 替代自定义实现
- ✅ 修复了重复按钮和调试代码
- ✅ 改进了事件监听器
- ✅ 修复了模态框关闭逻辑

#### 其他 Bug 修复
- ✅ 修复了设置 tab 面板的双滚动条问题
- ✅ 修复了导航栏滚动条问题
- ✅ 修复了 popup 宽度调整问题
- ✅ 修复了各种语法错误和未定义变量

### ✨ 功能增强

#### 字段复制功能增强
- ✨ **非数组 Token 数据支持**: 为非数组类型的 Token 数据添加了字段复制功能
- ✨ **类型支持**: 支持复制字符串、数字、布尔值、对象、数组等所有类型的字段值
- ✨ **Base64 编码**: 使用 Base64 编码存储字段值，避免 HTML 转义问题
- ✨ **用户友好**: 复制成功后显示字段名称的通知提示

#### 错误处理改进
- ✨ **详细错误信息**: 添加了更详细的错误信息，包括可能的原因和解决方案
- ✨ **Bootstrap Alert**: 使用 Bootstrap Alert 组件显示错误
- ✨ **用户友好提示**: 改进了用户友好的错误提示
- ✨ **页面访问检查**: 添加了页面访问检查，提前避免错误

### 🔧 代码优化

#### 代码重构
- ✅ **jQuery 迁移**: 将所有 DOM 操作迁移到 jQuery
  - `document.getElementById` → `$('#id')`
  - `element.innerHTML` → `$element.html()`
  - `element.textContent` → `$element.text()`
  - `element.value` → `$element.val()`
  - `addEventListener` → `.on('click', ...)`
  - `createElement` → `$('<div>')`
  - `appendChild` → `.append()`

#### 事件处理优化
- ✅ **jQuery 事件绑定**: 使用 jQuery 事件绑定替代原生 addEventListener
- ✅ **事件委托**: 使用事件委托优化动态元素的事件处理
- ✅ **Bootstrap 事件**: 使用 Bootstrap 的 Tab、Modal 等组件事件

#### 样式优化
- ✅ **移除重复样式**: 移除重复的 Bootstrap 样式定义
- ✅ **自定义样式**: 只保留必要的自定义样式覆盖
- ✅ **响应式优化**: 使用 Bootstrap 的响应式工具类

#### 代码清理
- ✅ **移除调试代码**: 移除了所有调试用的 `console.log` 和测试代码
- ✅ **移除重复代码**: 移除了重复的函数定义和代码块
- ✅ **代码格式化**: 统一了代码风格和格式

### 📝 文档更新

- ✅ 更新了开发文档，记录技术栈迁移
- ✅ 更新了功能特性文档，添加新功能说明
- ✅ 更新了常见问题，添加新的问题解决方案
- ✅ 创建了更新日志文档

---

## v1.2.0 (2024)

### ✨ 新功能

- ✨ 新增 JSON 对象字段级解析功能
- ✨ 支持单独复制 JSON 对象的每个字段值
- ✨ 优化 JSON 对象解析界面，显示字段列表和类型
- ✅ 改进解析模态框，支持数组类型的 Token 解析

---

## v1.1.0 (2024)

### ✨ 新功能

- ✨ 新增 JWT Token 解析功能
- ✨ 新增网络请求 Token 捕获功能
- ✨ 新增智能 Token 识别算法
- ✨ 新增 Token 解析模态框
- ✨ 新增网络请求标签页

### ✅ 改进

- ✅ 改进 Token 显示，显示解析后的信息
- ✅ 优化 Token 复制功能，确保准确复制

---

## v1.0.0 (2024)

### ✨ 初始版本

- ✨ 初始版本发布
- ✅ 支持提取 Storage Token
- ✅ 支持提取 Cookie Token
- ✅ 支持提取页面 Token
- ✅ 一键复制功能
- ✅ 现代化 UI 设计
