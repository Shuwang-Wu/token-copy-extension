# Token 取值规则设置

本文档说明 Token Copy Extension 的 Token 取值规则和如何自定义这些规则。

## 📋 默认取值规则

### 1. Storage Token 规则

从 `localStorage` 和 `sessionStorage` 中提取 Token 时，使用以下关键词匹配规则：

#### 关键词列表
- `token` - 匹配包含 "token" 的键名（不区分大小写）
- `auth` - 匹配包含 "auth" 的键名（不区分大小写）

#### 匹配逻辑
```javascript
// 默认匹配规则
const keywords = ['token', 'auth'];
const key = localStorage.key(i);
if (keywords.some(keyword => key.toLowerCase().includes(keyword))) {
  // 提取该键的值
}
```

#### 示例
- ✅ `access_token` - 匹配（包含 "token"）
- ✅ `authToken` - 匹配（包含 "token" 和 "auth"）
- ✅ `userAuth` - 匹配（包含 "auth"）
- ✅ `JWT_TOKEN` - 匹配（包含 "token"）
- ❌ `sessionId` - 不匹配
- ❌ `userId` - 不匹配

### 2. Cookie Token 规则

从 Cookie 中提取 Token 时，使用以下关键词匹配规则：

#### 关键词列表
- `token` - 匹配包含 "token" 的 Cookie 名称
- `auth` - 匹配包含 "auth" 的 Cookie 名称
- `jwt` - 匹配包含 "jwt" 的 Cookie 名称
- `access` - 匹配包含 "access" 的 Cookie 名称

#### 匹配逻辑
```javascript
// 默认匹配规则
const keywords = ['token', 'auth', 'jwt', 'access'];
const cookie = cookies[i];
if (keywords.some(keyword => cookie.name.toLowerCase().includes(keyword))) {
  // 提取该 Cookie 的值
}
```

#### 示例
- ✅ `access_token` - 匹配（包含 "token" 和 "access"）
- ✅ `authToken` - 匹配（包含 "token" 和 "auth"）
- ✅ `jwt_token` - 匹配（包含 "jwt" 和 "token"）
- ✅ `refreshToken` - 匹配（包含 "token"）
- ❌ `sessionId` - 不匹配
- ❌ `userId` - 不匹配

### 3. JSON Token 解析规则

当获取的 Token 值为 JSON 对象时，系统会自动解析并列出各个字段：

#### 对象解析规则
- **自动识别**: 检测 Token 值是否为有效的 JSON 对象
- **字段提取**: 自动提取对象的所有字段
- **类型识别**: 识别每个字段的数据类型（string、number、boolean、object、array、null）
- **值显示**: 显示每个字段的值，长值自动截断预览

#### value 字段特殊处理 ⭐
当 JSON 对象包含 `value` 字段时，系统会进行特殊处理：

1. **自动提取**: 如果对象有 `value` 字段，系统会自动提取该字段的值作为主要 Token 值
2. **主要显示**: `value` 字段的值会作为 Token 的主要显示内容（而不是整个 JSON 对象）
3. **快速复制**: 点击"复制"按钮时，会复制 `value` 字段的值（而不是整个对象）
4. **优先级最高**: `value` 字段在重要字段列表中优先级最高，会优先显示

**示例**：
```json
{
  "value": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "type": "Bearer",
  "expires_in": 3600
}
```

在这种情况下：
- Token 的主要显示值会是 `value` 字段的值：`eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
- 点击"复制"按钮会复制 `value` 字段的值
- 在字段列表中，`value` 字段会优先显示

#### 字段复制规则
- **独立复制**: 每个字段都有独立的复制按钮
- **值类型处理**:
  - 字符串/数字/布尔值：直接复制原始值
  - 对象/数组：复制为 JSON 字符串格式
  - null：复制字符串 "null"

#### 解析显示规则
- **字段列表**: 按对象中的顺序列出所有字段，`value` 字段优先显示
- **字段信息**: 显示字段名、类型标识和值预览
- **完整 JSON**: 同时显示格式化的完整 JSON 内容

### 4. 页面 Token 识别规则

从页面内容中识别 Token 时，使用以下规则：

#### JWT Token 规则
- **格式**: `eyJ[A-Za-z0-9-_=]+\.eyJ[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*`
- **最小长度**: 20 个字符
- **验证**: 必须能够解析为有效的 JSON（header 和 payload）

#### JSON Token 规则
- **格式**: `"token": "value"` 或 `'token': 'value'`
- **支持字段**: `token`、`access_token`、`refresh_token`、`api_key`、`apikey`、`auth_token`、`bearer_token`
- **最小长度**: 16 个字符
- **匹配模式**: 正则表达式 `/["'](?:token|access_token|refresh_token|api_key|apikey|auth_token|bearer_token)["']\s*:\s*["']([^"']+)["']/gi`

#### Bearer Token 规则
- **格式**: `Authorization: Bearer token` 或 `authorization: Bearer token`
- **最小长度**: 16 个字符
- **匹配模式**: 正则表达式 `/(?:authorization|bearer)[:\s]+([A-Za-z0-9\-_\.]+)/gi`

#### API Key 规则
- **格式**: 
  - `sk_xxx`、`pk_xxx`、`rk_xxx`、`ak_xxx`（Stripe、OpenAI 等格式）
  - `api_key_xxx`、`api-key_xxx`、`apikey_xxx`
  - 通用 API Key 格式（20-200 个字符的字母数字组合）
- **最小长度**: 20 个字符
- **最大长度**: 200 个字符

#### Base64 Token 规则
- **格式**: 标准 Base64 编码字符串（使用 `+`、`/`、`=`）
- **字符集**: `[A-Za-z0-9+/=]`
- **最小长度**: 32 个字符
- **最大长度**: 500 个字符
- **验证**: 尝试 Base64 解码，如果成功则识别为 Base64 Token

#### Base64URL Token 规则
- **格式**: Base64URL 编码字符串（使用 `-`、`_`，不使用 `+`、`/`）
- **字符集**: `[A-Za-z0-9\-_]`
- **最小长度**: 32 个字符
- **最大长度**: 500 个字符
- **特点**: 常用于 URL 安全的 Token 编码

#### Hex Token 规则
- **格式**: 纯十六进制字符串
- **字符集**: `[0-9a-fA-F]`
- **最小长度**: 32 个字符
- **最大长度**: 200 个字符
- **验证**: 长度必须为偶数（完整的十六进制字节）
- **过滤**: 排除纯数字字符串

#### UUID Token 规则
- **格式**: `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`
- **字符集**: `[0-9a-fA-F]` 和连字符 `-`
- **长度**: 36 个字符（32 个十六进制字符 + 4 个连字符）
- **验证**: 必须符合标准 UUID 格式

#### Session ID 规则
- **格式**: 
  - 标准 Session ID（20-40 个字符的字母数字组合）
  - `JSESSIONID` 前缀格式
  - `SESS` 前缀格式
- **匹配模式**: `/(?:session[_-]?id|jsessionid|sessid)[:\s=]+([A-Za-z0-9]{20,})/gi`
- **最小长度**: 20 个字符
- **最大长度**: 200 个字符

#### CSRF Token 规则
- **格式**: 包含 `csrf`、`xsrf` 或 `_token` 关键词的 Token
- **匹配模式**: `/(?:csrf|xsrf|_token)[:\s=]+([A-Za-z0-9\-_]{20,})/gi`
- **最小长度**: 20 个字符
- **最大长度**: 200 个字符

#### OAuth2 Token 规则
- **格式**: OAuth2 格式的 Token（字母、数字、连字符、下划线、点）
- **字符集**: `[A-Za-z0-9\-_\.]`
- **最小长度**: 20 个字符
- **最大长度**: 500 个字符

#### 通用 Token 规则
- **格式**: 字母数字组合（可包含连字符、下划线、点）
- **字符集**: `[A-Za-z0-9\-_\.]`
- **最小长度**: 32 个字符
- **最大长度**: 500 个字符
- **过滤规则**: 
  - 排除纯数字
  - 排除包含 "http"、"https"、"www"、"://" 的字符串
  - 排除以 "data:"、"javascript:" 开头的字符串

### 5. 网络请求 Token 规则

从网络请求中提取 Token 时，使用以下规则：

#### 请求头匹配规则
- **Authorization Header**: 优先提取 `Authorization` 请求头
- **Bearer Token**: 自动识别 `Bearer <token>` 格式
- **其他 Token Header**: 识别包含 "token" 或 "auth" 的请求头名称

#### 提取逻辑
```javascript
// 从 Authorization header 提取
const authHeader = headers.get('authorization');
if (authHeader) {
  const bearerMatch = authHeader.match(/Bearer\s+([^\s]+)/i);
  if (bearerMatch) {
    return bearerMatch[1]; // 返回 token
  }
}
```

## ⚙️ 自定义规则（设计说明）

虽然当前版本使用固定的默认规则，但未来版本可以支持自定义规则。以下是设计思路：

### 规则配置结构

```javascript
{
  storage: {
    keywords: ['token', 'auth', 'jwt', 'access', 'bearer'],
    matchMode: 'contains', // 'contains' | 'startsWith' | 'endsWith' | 'exact' | 'regex'
    caseSensitive: false
  },
  cookie: {
    keywords: ['token', 'auth', 'jwt', 'access'],
    matchMode: 'contains',
    caseSensitive: false
  },
  page: {
    jwt: {
      enabled: true,
      minLength: 20,
      validateFormat: true
    },
    json: {
      enabled: true,
      minLength: 16,
      pattern: '["\']token["\']\\s*:\\s*["\']([^"\']+)["\']'
    },
    bearer: {
      enabled: true,
      minLength: 16
    },
    generic: {
      enabled: true,
      minLength: 32,
      excludePatterns: ['http', 'https', 'www']
    }
  },
  network: {
    headers: ['authorization', 'x-auth-token', 'x-access-token'],
    extractBearer: true
  }
}
```

### 规则匹配模式

1. **contains** (包含) - 默认模式
   - 键名包含关键词即匹配
   - 示例: `access_token` 匹配关键词 `token`

2. **startsWith** (开头匹配)
   - 键名以关键词开头即匹配
   - 示例: `token_abc` 匹配关键词 `token`

3. **endsWith** (结尾匹配)
   - 键名以关键词结尾即匹配
   - 示例: `user_token` 匹配关键词 `token`

4. **exact** (精确匹配)
   - 键名完全等于关键词即匹配
   - 示例: `token` 精确匹配关键词 `token`

5. **regex** (正则表达式)
   - 使用正则表达式匹配
   - 示例: `^token_.*$` 匹配所有以 `token_` 开头的键名

## 📝 规则应用场景

### 场景 1: 特定项目 Token 命名

如果项目使用特定的 Token 命名规范，可以添加自定义关键词：

```javascript
// 示例：项目使用 "api_key" 作为 Token 键名
storage: {
  keywords: ['token', 'auth', 'api_key', 'apiKey']
}
```

### 场景 2: 多语言 Token 键名

如果项目使用多语言键名，可以添加对应的关键词：

```javascript
// 示例：支持中英文键名
storage: {
  keywords: ['token', 'auth', '令牌', '认证', '授权']
}
```

### 场景 3: 严格匹配模式

如果只需要匹配特定的 Token 键名，可以使用精确匹配：

```javascript
storage: {
  keywords: ['access_token', 'refresh_token'],
  matchMode: 'exact'
}
```

### 场景 4: 正则表达式匹配

如果需要复杂的匹配规则，可以使用正则表达式：

```javascript
storage: {
  keywords: ['^.*_token$', '^auth_.*$'],
  matchMode: 'regex'
}
```

## 🔧 规则优先级

当多个规则同时匹配时，按以下优先级处理：

1. **精确匹配** > **开头/结尾匹配** > **包含匹配**
2. **更具体的关键词** > **更通用的关键词**
3. **自定义规则** > **默认规则**（如果支持自定义）

## 📊 规则性能考虑

### 优化建议

1. **关键词数量**: 建议关键词数量控制在 10 个以内，避免性能问题
2. **匹配顺序**: 将最常用的关键词放在前面，可以提前匹配成功
3. **正则表达式**: 谨慎使用复杂的正则表达式，可能影响性能
4. **缓存机制**: 对于频繁访问的存储，可以考虑缓存匹配结果

### 性能测试

```javascript
// 测试不同规则配置的性能
const testRules = [
  { keywords: ['token'], matchMode: 'contains' },
  { keywords: ['token', 'auth'], matchMode: 'contains' },
  { keywords: ['token', 'auth', 'jwt', 'access'], matchMode: 'contains' }
];

// 测量匹配时间
console.time('rule-matching');
// ... 执行匹配逻辑
console.timeEnd('rule-matching');
```

## 🚀 已实现功能

### 已实现的功能

- [x] 图形化规则配置界面 ✅
- [x] 规则导入/导出功能 ✅
- [x] 规则模板（预设常用规则） ✅
- [x] 规则测试工具 ✅
- [x] 规则性能分析 ✅
- [x] 规则版本管理 ✅

### 图形化规则配置界面

在"设置"标签页中，提供了完整的图形化规则配置界面：

- **Storage 关键词配置**: 输入框配置 Storage 关键词，用逗号分隔
- **Cookie 关键词配置**: 输入框配置 Cookie 关键词，用逗号分隔
- **实时保存**: 点击"保存设置"按钮保存配置
- **即时生效**: 保存后立即应用到 Token 提取规则

### 规则导入/导出功能

- **导出规则**: 将当前规则配置导出为 JSON 文件
- **导入规则**: 从 JSON 文件导入规则配置
- **格式标准**: 使用标准 JSON 格式，包含版本信息

### 规则模板

提供三种预设规则模板：

1. **OAuth2 标准**: 精确匹配 `access_token`、`refresh_token`、`id_token`
2. **JWT 专用**: 包含匹配 `jwt`、`jwt_token`、`bearer_token`
3. **通用模式**: 包含匹配 `token`、`auth`、`key`、`secret`

点击"应用模板"按钮即可快速应用模板配置。

### 规则测试工具

- **实时测试**: 输入键名，实时测试是否匹配当前规则
- **结果显示**: 显示 Storage 和 Cookie 规则的匹配结果
- **快速验证**: 快速验证规则配置是否正确

### 规则性能分析

- **性能测试**: 分析规则执行性能
- **匹配统计**: 显示匹配数量和总数量
- **执行时间**: 显示规则执行时间
- **优化建议**: 根据性能数据提供优化建议

### 规则版本管理

- **版本显示**: 显示当前规则版本
- **版本升级**: 支持将旧版本规则升级到最新版本
- **版本历史**: 记录规则升级历史

### 规则模板示例

```javascript
// 模板 1: OAuth2 标准
{
  storage: {
    keywords: ['access_token', 'refresh_token', 'id_token'],
    matchMode: 'exact'
  }
}

// 模板 2: JWT 专用
{
  storage: {
    keywords: ['jwt', 'jwt_token', 'bearer_token'],
    matchMode: 'contains'
  }
}

// 模板 3: 通用模式
{
  storage: {
    keywords: ['token', 'auth', 'key', 'secret'],
    matchMode: 'contains'
  }
}
```

## 📚 相关文档

- [使用指南](./usage.md) - 了解如何使用扩展
- [功能特性](./features.md) - 了解所有功能特性
- [开发文档](./development.md) - 了解开发细节

## 💡 最佳实践

1. **关键词选择**: 选择项目中实际使用的 Token 键名作为关键词
2. **规则测试**: 在添加新规则后，测试是否能正确匹配 Token
3. **性能监控**: 如果规则较多，注意监控匹配性能
4. **规则文档**: 记录自定义规则的原因和用途，便于维护
5. **定期审查**: 定期审查规则，移除不再使用的关键词
