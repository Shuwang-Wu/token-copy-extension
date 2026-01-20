// ==================== 全局配置 ====================

// 默认规则配置
const defaultRules = {
  storage: {
    keywords: ["token", "auth"],
    matchMode: "contains",
    caseSensitive: false
  },
  cookie: {
    keywords: ["token", "auth", "jwt", "access"],
    matchMode: "contains",
    caseSensitive: false
  },
  version: "1.0"
}

// 规则模板
const ruleTemplates = {
  oauth2: {
    storage: {
      keywords: ["access_token", "refresh_token", "id_token"],
      matchMode: "exact",
      caseSensitive: false
    },
    cookie: {
      keywords: ["access_token", "refresh_token", "id_token"],
      matchMode: "exact",
      caseSensitive: false
    }
  },
  jwt: {
    storage: {
      keywords: ["jwt", "jwt_token", "bearer_token"],
      matchMode: "contains",
      caseSensitive: false
    },
    cookie: {
      keywords: ["jwt", "jwt_token", "bearer_token"],
      matchMode: "contains",
      caseSensitive: false
    }
  },
  general: {
    storage: {
      keywords: ["token", "auth", "key", "secret"],
      matchMode: "contains",
      caseSensitive: false
    },
    cookie: {
      keywords: ["token", "auth", "key", "secret"],
      matchMode: "contains",
      caseSensitive: false
    }
  }
}

// ==================== 标签页切换 ====================

// 等待 DOM 和 jQuery 加载完成
$(document).ready(function () {
  // Bootstrap Tab 切换事件
  $('button[data-bs-toggle="tab"]').on("shown.bs.tab", function (e) {
    const targetId = $(e.target).data("bs-target")
    const tabName = targetId.replace("#", "").replace("-tab", "")
    loadTabData(tabName)
  })
})

// 加载标签页数据
async function loadTabData(tabName) {
  if (tabName === "storage") {
    loadStorageTokens()
  } else if (tabName === "cookie") {
    loadCookieTokens()
  } else if (tabName === "page") {
    loadPageTokens()
  } else if (tabName === "network") {
    loadNetworkTokens()
  } else if (tabName === "history") {
    loadHistoryTokens()
  } else if (tabName === "settings") {
    loadSettings()
  }
}

// 检查是否为可访问的网页
function isAccessibleWebPage(url) {
  if (!url) return false

  // 排除特殊页面
  const restrictedProtocols = [
    "chrome:",
    "edge:",
    "about:",
    "moz-extension:",
    "chrome-extension:"
  ]
  const restrictedPaths = [
    "chrome://",
    "edge://",
    "about:",
    "chrome-extension://"
  ]

  // 检查协议
  for (const protocol of restrictedProtocols) {
    if (url.startsWith(protocol)) {
      return false
    }
  }

  // 检查是否是 http 或 https
  return url.startsWith("http://") || url.startsWith("https://")
}

// 获取自定义规则
async function getCustomRules() {
  try {
    const settings = await chrome.storage.local.get(["customRules"])
    return settings.customRules || defaultRules
  } catch (error) {
    console.error("Error getting custom rules:", error)
    return defaultRules
  }
}

// 加载 Storage Token
async function loadStorageTokens() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  const $container = $("#storage-tokens")
  $container.html('<div class="empty-state">加载中...</div>')

  // 检查是否为可访问的网页
  if (!isAccessibleWebPage(tab.url)) {
    $container.html(`
      <div class="empty-state">
        <div style="font-size: 14px; margin-bottom: 10px;">⚠️ 无法访问此页面</div>
        <div style="font-size: 12px; color: #999;">
          此扩展只能在普通网页上使用（http:// 或 https://）<br>
          无法在以下页面使用：<br>
          • chrome:// 页面<br>
          • edge:// 页面<br>
          • 扩展程序页面<br>
          • about: 页面<br><br>
          请打开一个普通网页后再试。
        </div>
      </div>
    `)
    return
  }

  try {
    const rules = await getCustomRules()
    const storageKeywords =
      rules.storage?.keywords || defaultRules.storage.keywords
    const matchMode = rules.storage?.matchMode || "contains"
    const caseSensitive = rules.storage?.caseSensitive || false

    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: (keywords, matchMode, caseSensitive) => {
        const tokens = {}

        // 检查键名是否匹配规则
        function matchesRule(key, keywords, matchMode, caseSensitive) {
          if (!key || !keywords || keywords.length === 0) return false
          const keyToCheck = caseSensitive ? key : key.toLowerCase()
          return keywords.some((keyword) => {
            if (!keyword) return false
            const keywordToCheck = caseSensitive
              ? keyword
              : keyword.toLowerCase()
            if (matchMode === "exact") {
              return keyToCheck === keywordToCheck
            } else if (matchMode === "startsWith") {
              return keyToCheck.startsWith(keywordToCheck)
            } else if (matchMode === "endsWith") {
              return keyToCheck.endsWith(keywordToCheck)
            } else {
              return keyToCheck.includes(keywordToCheck)
            }
          })
        }

        // 获取 localStorage
        try {
          if (typeof localStorage !== "undefined" && localStorage !== null) {
            const storageLength = localStorage.length
            for (let i = 0; i < storageLength; i++) {
              try {
                const key = localStorage.key(i)
                if (key) {
                  const value = localStorage.getItem(key)
                  if (
                    value !== null &&
                    matchesRule(key, keywords, matchMode, caseSensitive)
                  ) {
                    tokens[`localStorage.${key}`] = value
                  }
                }
              } catch (e) {
                console.error(
                  `Error accessing localStorage key at index ${i}:`,
                  e
                )
              }
            }
          }
        } catch (e) {
          console.error("Error accessing localStorage:", e)
        }

        // 获取 sessionStorage
        try {
          if (
            typeof sessionStorage !== "undefined" &&
            sessionStorage !== null
          ) {
            const storageLength = sessionStorage.length
            for (let i = 0; i < storageLength; i++) {
              try {
                const key = sessionStorage.key(i)
                if (key) {
                  const value = sessionStorage.getItem(key)
                  if (
                    value !== null &&
                    matchesRule(key, keywords, matchMode, caseSensitive)
                  ) {
                    tokens[`sessionStorage.${key}`] = value
                  }
                }
              } catch (e) {
                console.error(
                  `Error accessing sessionStorage key at index ${i}:`,
                  e
                )
              }
            }
          }
        } catch (e) {
          console.error("Error accessing sessionStorage:", e)
        }

        return tokens
      },
      args: [storageKeywords, matchMode, caseSensitive]
    })

    // 检查返回结果
    if (!results || !Array.isArray(results) || results.length === 0) {
      console.error("No results returned from executeScript")
      $container.html(
        '<div class="empty-state">无法获取存储数据，请刷新页面后重试</div>'
      )
      return
    }

    const tokens = results[0]?.result

    // 检查 tokens 是否有效
    if (!tokens || typeof tokens !== "object") {
      console.error("Invalid tokens result:", tokens)
      $container.html(
        '<div class="empty-state">未找到 Token 或数据格式错误</div>'
      )
      return
    }

    if (Object.keys(tokens).length === 0) {
      $container.html(
        '<div class="empty-state">未找到匹配的 Token<br><small style="color: #999;">请检查设置中的关键词配置</small></div>'
      )
      return
    }

    // 解析和识别每个 token，并保存到历史记录
    for (const [key, value] of Object.entries(tokens)) {
      let tokenInfo = identifyToken(value)
      // 保存到历史记录
      saveTokenToHistory(key, value, "storage", tokenInfo)
    }

    // displayTokens 函数会自己调用 identifyToken，所以直接传递 tokens
    displayTokens($container, tokens)
  } catch (error) {
    console.error("Error loading storage tokens:", error)
    console.error("Error details:", {
      message: error.message,
      stack: error.stack,
      name: error.name
    })

    // 更详细的错误信息
    let errorMessage = "无法访问页面存储"
    let errorDetails = ""

    if (error.message) {
      if (
        error.message.includes("Cannot access") ||
        error.message.includes("Cannot access contents")
      ) {
        errorMessage = "无法访问此页面内容"
        errorDetails = "页面可能有安全限制，请确保在普通网页上使用此扩展"
      } else if (
        error.message.includes("tab") ||
        error.message.includes("No tab with id")
      ) {
        errorMessage = "无法访问标签页"
        errorDetails = "标签页可能已关闭或无法访问，请刷新页面后重试"
      } else if (error.message.includes("frame")) {
        errorMessage = "无法注入脚本"
        errorDetails = "页面可能使用了特殊的安全策略，请尝试在其他网页上使用"
      } else {
        errorDetails = `错误详情: ${error.message}`
      }
    }

    $container.html(`
      <div class="empty-state">
        <div style="font-size: 14px; margin-bottom: 10px;">⚠️ ${errorMessage}</div>
        <div style="font-size: 12px; color: #999;">
          ${errorDetails ? errorDetails + "<br><br>" : ""}
          可能的原因：<br>
          • 当前页面是特殊页面（chrome://、edge:// 等）<br>
          • 页面有安全限制（CSP、跨域等）<br>
          • 页面尚未完全加载<br>
          • 扩展权限不足<br><br>
          建议：<br>
          • 打开一个普通网页（http:// 或 https://）<br>
          • 刷新页面后重试<br>
          • 检查浏览器控制台的错误信息<br>
          • 确认扩展已正确安装并启用
        </div>
      </div>
    `)
  }
}

// 加载 Cookie Token
async function loadCookieTokens() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })

    // 检查 tab 是否存在
    if (!tab) {
      const container = $("#cookie-tokens")
      const $container = $("#cookie-tokens")
      $container.html('<div class="empty-state">无法获取当前标签页信息</div>')
      return
    }

    const $container = $("#cookie-tokens")
    $container.html('<div class="empty-state">加载中...</div>')

    // 检查 URL 是否存在
    if (!tab.url) {
      $container.html(`
        <div class="empty-state">
          <div style="font-size: 14px; margin-bottom: 10px;">⚠️ 无法获取页面 URL</div>
          <div style="font-size: 12px; color: #999;">
            当前标签页可能尚未加载完成，请稍候再试。
          </div>
        </div>
      `)
      return
    }

    // 检查是否为可访问的网页
    if (!isAccessibleWebPage(tab.url)) {
      $container.html(`
        <div class="empty-state">
          <div style="font-size: 14px; margin-bottom: 10px;">⚠️ 无法访问此页面</div>
          <div style="font-size: 12px; color: #999;">
            此扩展只能在普通网页上使用（http:// 或 https://）<br>
            请打开一个普通网页后再试。
          </div>
        </div>
      `)
      return
    }

    const rules = await getCustomRules()
    const cookieKeywords =
      rules.cookie?.keywords || defaultRules.cookie.keywords
    const matchMode = rules.cookie?.matchMode || "contains"
    const caseSensitive = rules.cookie?.caseSensitive || false

    // 获取 Cookie，如果 URL 无效则尝试使用 domain
    let cookies = []
    try {
      cookies = await chrome.cookies.getAll({ url: tab.url })
    } catch (cookieError) {
      // 如果使用完整 URL 失败，尝试使用域名
      try {
        const urlObj = new URL(tab.url)
        cookies = await chrome.cookies.getAll({ domain: urlObj.hostname })
      } catch (domainError) {
        throw cookieError // 抛出原始错误
      }
    }

    const tokenCookies = cookies.filter((cookie) =>
      matchesRule(cookie.name, cookieKeywords, matchMode, caseSensitive)
    )

    if (tokenCookies.length === 0) {
      $container.html('<div class="empty-state">未找到 Token Cookie</div>')
      return
    }

    const tokens = {}
    tokenCookies.forEach((cookie) => {
      tokens[cookie.name] = cookie.value
    })

    // 解析和识别每个 token
    const processedTokens = {}
    for (const [key, value] of Object.entries(tokens)) {
      let tokenInfo = identifyToken(value)
      processedTokens[key] = { value, tokenInfo }

      // 保存到历史记录
      saveTokenToHistory(key, value, "cookie", tokenInfo)
    }

    displayTokens($container, processedTokens)
  } catch (error) {
    console.error("Error loading cookie tokens:", error)
    const $container = $("#cookie-tokens")
    $container.html(`
      <div class="empty-state">
        <div style="font-size: 14px; margin-bottom: 10px;">⚠️ 无法访问 Cookie</div>
        <div style="font-size: 12px; color: #999;">
          错误信息: ${error.message || "未知错误"}<br><br>
          可能的原因：<br>
          • 当前页面是特殊页面<br>
          • Cookie 访问权限受限<br>
          • 页面尚未完全加载<br>
          • URL 格式无效<br><br>
          请打开一个普通网页后再试。
        </div>
      </div>
    `)
  }
}

// 解析 JWT Token
function parseJWT(token) {
  try {
    const parts = token.split(".")
    if (parts.length !== 3) {
      return null
    }

    // 解析 header
    const header = JSON.parse(
      atob(parts[0].replace(/-/g, "+").replace(/_/g, "/"))
    )

    // 解析 payload
    const payload = JSON.parse(
      atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"))
    )

    return {
      header,
      payload,
      signature: parts[2]
    }
  } catch (e) {
    return null
  }
}

// 尝试解析 JSON Token 值
function parseJSONToken(value) {
  if (!value || typeof value !== "string") {
    return null
  }

  try {
    // 尝试解析 JSON
    const parsed = JSON.parse(value)

    // 如果解析成功且是对象或数组，返回解析结果
    if (typeof parsed === "object" && parsed !== null) {
      return {
        type: "JSON",
        data: parsed,
        isArray: Array.isArray(parsed)
      }
    }
  } catch (e) {
    // 不是有效的 JSON，返回 null
    return null
  }

  return null
}

// 验证是否为有效的 JWT Token
function isValidJWT(token) {
  const parts = token.split(".")
  if (parts.length !== 3) return false

  try {
    // 尝试解析 header 和 payload
    const header = JSON.parse(
      atob(parts[0].replace(/-/g, "+").replace(/_/g, "/"))
    )
    const payload = JSON.parse(
      atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"))
    )

    // 检查是否包含 JWT 标准字段
    return (
      header &&
      payload &&
      (header.typ === "JWT" || payload.exp || payload.iat || payload.sub)
    )
  } catch (e) {
    return false
  }
}

// 智能识别 Token
function identifyToken(value) {
  if (!value || typeof value !== "string") {
    return null
  }

  // 移除可能的 Bearer 前缀
  const cleanValue = value.replace(/^Bearer\s+/i, "").trim()

  // 检查是否为 JWT Token
  if (isValidJWT(cleanValue)) {
    const parsed = parseJWT(cleanValue)
    return {
      type: "JWT Token",
      value: cleanValue,
      parsed: parsed,
      displayName:
        parsed?.payload?.sub ||
        parsed?.payload?.email ||
        parsed?.payload?.username ||
        "JWT Token"
    }
  }

  // 检查是否为 UUID 格式
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  if (uuidPattern.test(cleanValue)) {
    return {
      type: "UUID Token",
      value: cleanValue,
      parsed: null
    }
  }

  // 检查是否为 Base64 编码的长字符串（可能是 token）
  if (cleanValue.length >= 32 && /^[A-Za-z0-9+/=]+$/.test(cleanValue)) {
    // 尝试 Base64 解码
    try {
      const decoded = atob(cleanValue)
      // 如果解码后是可打印字符，可能是编码的 token
      if (/^[\x20-\x7E]+$/.test(decoded)) {
        return {
          type: "Base64 Token",
          value: cleanValue,
          parsed: { decoded: decoded }
        }
      }
    } catch (e) {
      // 不是有效的 Base64
    }

    return {
      type: "Token",
      value: cleanValue,
      parsed: null
    }
  }

  return null
}

// 加载页面 Token
async function loadPageTokens() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  const $container = $("#page-tokens")
  $container.html('<div class="empty-state">加载中...</div>')

  // 检查是否为可访问的网页
  if (!isAccessibleWebPage(tab.url)) {
    $container.html(`
      <div class="empty-state">
        <div style="font-size: 14px; margin-bottom: 10px;">⚠️ 无法访问此页面</div>
        <div style="font-size: 12px; color: #999;">
          此扩展只能在普通网页上使用（http:// 或 https://）<br>
          请打开一个普通网页后再试。
        </div>
      </div>
    `)
    return
  }

  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const tokens = []
        const foundValues = new Set() // 用于去重

        // 获取页面文本内容
        const text = document.body.innerText || document.body.textContent || ""

        // 1. 匹配 JWT token (格式: eyJ...)
        const jwtPattern =
          /eyJ[A-Za-z0-9-_=]+\.eyJ[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*/g
        const jwtMatches = text.match(jwtPattern)
        if (jwtMatches) {
          jwtMatches.forEach((token) => {
            const cleanToken = token.trim()
            if (cleanToken.length > 20 && !foundValues.has(cleanToken)) {
              foundValues.add(cleanToken)
              tokens.push({
                type: "JWT Token",
                value: cleanToken,
                raw: token
              })
            }
          })
        }

        // 2. 匹配 JSON 格式的 token 字段
        const jsonTokenPatterns = [
          /["'](?:token|access_token|refresh_token|api_key|apikey|auth_token|bearer_token)["']\s*:\s*["']([^"']+)["']/gi,
          /["'](?:token|access_token|refresh_token|api_key|apikey|auth_token|bearer_token)["']\s*:\s*["']([^"']{20,})["']/gi
        ]
        jsonTokenPatterns.forEach((pattern) => {
          let match
          while ((match = pattern.exec(text)) !== null) {
            const tokenValue = match[1]
            if (tokenValue.length >= 16 && !foundValues.has(tokenValue)) {
              foundValues.add(tokenValue)
              tokens.push({
                type: "JSON Token",
                value: tokenValue
              })
            }
          }
        })

        // 3. 匹配 Authorization: Bearer token 格式
        const bearerPattern =
          /(?:authorization|bearer)[:\s]+([A-Za-z0-9\-_\.]+)/gi
        while ((match = bearerPattern.exec(text)) !== null) {
          const tokenValue = match[1]
          if (tokenValue.length >= 16 && !foundValues.has(tokenValue)) {
            foundValues.add(tokenValue)
            tokens.push({
              type: "Bearer Token",
              value: tokenValue
            })
          }
        }

        // 4. 匹配 API Key 格式
        const apiKeyPatterns = [
          /(?:api[_-]?key|apikey)[:\s=]+([A-Za-z0-9_\-]{20,})/gi,
          /(sk|pk|rk|ak)_([A-Za-z0-9]{20,})/gi
        ]
        apiKeyPatterns.forEach((pattern) => {
          let match
          while ((match = pattern.exec(text)) !== null) {
            const tokenValue = match[1] || match[0]
            if (tokenValue.length >= 20 && !foundValues.has(tokenValue)) {
              foundValues.add(tokenValue)
              tokens.push({
                type: "API Key",
                value: tokenValue
              })
            }
          }
        })

        // 5. 匹配 Session ID 格式
        const sessionPattern =
          /(?:session[_-]?id|jsessionid|sessid)[:\s=]+([A-Za-z0-9]{20,})/gi
        while ((match = sessionPattern.exec(text)) !== null) {
          const tokenValue = match[1]
          if (tokenValue.length >= 20 && !foundValues.has(tokenValue)) {
            foundValues.add(tokenValue)
            tokens.push({
              type: "Session ID",
              value: tokenValue
            })
          }
        }

        // 6. 匹配 CSRF/XSRF Token
        const csrfPattern = /(?:csrf|xsrf|_token)[:\s=]+([A-Za-z0-9\-_]{20,})/gi
        while ((match = csrfPattern.exec(text)) !== null) {
          const tokenValue = match[1]
          if (tokenValue.length >= 20 && !foundValues.has(tokenValue)) {
            foundValues.add(tokenValue)
            tokens.push({
              type: "CSRF Token",
              value: tokenValue
            })
          }
        }

        // 7. 匹配 Base64URL 格式 (使用 - 和 _)
        const base64urlPattern = /[A-Za-z0-9\-_]{32,}/g
        const base64urlMatches = text.match(base64urlPattern)
        if (base64urlMatches) {
          base64urlMatches.forEach((token) => {
            const cleanToken = token.trim()
            if (
              cleanToken.length >= 32 &&
              !cleanToken.includes("+") &&
              !cleanToken.includes("/") &&
              !foundValues.has(cleanToken) &&
              !cleanToken.includes("http") &&
              !cleanToken.includes("www")
            ) {
              foundValues.add(cleanToken)
              tokens.push({
                type: "Base64URL Token",
                value: cleanToken
              })
            }
          })
        }

        // 8. 匹配十六进制 Token
        const hexPattern = /[0-9a-fA-F]{32,}/g
        const hexMatches = text.match(hexPattern)
        if (hexMatches) {
          hexMatches.forEach((token) => {
            const cleanToken = token.trim()
            // 排除纯数字和过长的字符串
            if (
              cleanToken.length >= 32 &&
              cleanToken.length <= 200 &&
              cleanToken.length % 2 === 0 &&
              !/^[0-9]+$/.test(cleanToken) &&
              !foundValues.has(cleanToken)
            ) {
              foundValues.add(cleanToken)
              tokens.push({
                type: "Hex Token",
                value: cleanToken
              })
            }
          })
        }

        // 9. 匹配常见的 token 格式 (32位以上的字母数字组合)
        const tokenPattern = /[A-Za-z0-9\-_\.]{32,}/g
        const tokenMatches = text.match(tokenPattern)
        if (tokenMatches) {
          tokenMatches.forEach((token) => {
            const cleanToken = token.trim()
            // 过滤掉明显不是 token 的内容
            if (
              cleanToken.length >= 32 &&
              cleanToken.length <= 500 &&
              !foundValues.has(cleanToken) &&
              !cleanToken.includes("http") &&
              !cleanToken.includes("https") &&
              !cleanToken.includes("www") &&
              !cleanToken.includes("://") &&
              !/^[0-9]+$/.test(cleanToken) &&
              !cleanToken.startsWith("data:") &&
              !cleanToken.startsWith("javascript:")
            ) {
              foundValues.add(cleanToken)
              tokens.push({
                type: "Token",
                value: cleanToken
              })
            }
          })
        }

        return tokens
      }
    })

    const rawTokens = results[0].result

    // 解析和识别每个 token
    const tokens = rawTokens.map((token) => {
      const identified = identifyToken(token.value)
      if (identified) {
        // 保存到历史记录
        saveTokenToHistory(
          token.type || "page",
          identified.value,
          "page",
          identified
        )
        return identified
      }
      // 保存到历史记录
      saveTokenToHistory(token.type || "page", token.value, "page", null)
      return token
    })

    if (tokens.length === 0) {
      $container.html('<div class="empty-state">未在页面中找到 Token</div>')
      return
    }

    displayPageTokens($container, tokens)
  } catch (error) {
    console.error("Error loading page tokens:", error)
    $container.html(`
      <div class="empty-state">
        <div style="font-size: 14px; margin-bottom: 10px;">⚠️ 加载失败</div>
        <div style="font-size: 12px; color: #999;">
          无法扫描页面内容，可能的原因：<br>
          • 当前页面是特殊页面<br>
          • 页面有安全限制<br>
          • 页面尚未完全加载<br><br>
          请打开一个普通网页后再试。
        </div>
      </div>
    `)
  }
}

// 搜索页面 Token
$(document).ready(function () {
  $("#search-btn").on("click", async function () {
    const searchTerm = $("#token-search").val().trim()
    if (!searchTerm) {
      loadPageTokens()
      return
    }

    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
    const $container = $("#page-tokens")
    $container.html('<div class="empty-state">搜索中...</div>')

    try {
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        args: [searchTerm],
        func: (term) => {
          const tokens = []
          const text =
            document.body.innerText || document.body.textContent || ""
          const regex = new RegExp(`[A-Za-z0-9+/=]{20,}`, "g")
          const matches = text.match(regex)

          if (matches) {
            matches.forEach((token) => {
              if (
                token.toLowerCase().includes(term.toLowerCase()) ||
                token.length >= 32
              ) {
                tokens.push({ type: "Token", value: token })
              }
            })
          }

          return tokens
        }
      })

      const tokens = results[0].result
      if (tokens.length === 0) {
        $container.html('<div class="empty-state">未找到匹配的 Token</div>')
        return
      }

      displayPageTokens($container, tokens)
    } catch (error) {
      $container.html('<div class="empty-state">搜索失败</div>')
      console.error("Error searching tokens:", error)
    }
  })
})

// 显示 Token 列表
function displayTokens($container, tokens) {
  if (Object.keys(tokens).length === 0) {
    $container.html('<div class="empty-state">未找到 Token</div>')
    return
  }

  $container.html("")
  Object.entries(tokens).forEach(([key, value]) => {
    // 识别和解析 token
    let tokenInfo = identifyToken(value)

    // 如果 token 值本身是 JSON，尝试解析
    if (!tokenInfo || !tokenInfo.parsed) {
      const jsonParsed = parseJSONToken(value)
      if (jsonParsed) {
        // 如果还没有 tokenInfo，创建一个
        if (!tokenInfo) {
          tokenInfo = {
            type: "JSON Token",
            value: value,
            parsed: jsonParsed
          }
        } else {
          // 如果已有 tokenInfo，添加 JSON 解析信息
          tokenInfo.parsed = tokenInfo.parsed || {}
          tokenInfo.parsed.json = jsonParsed.data
          tokenInfo.parsed.isJSON = true
        }
      }
    }

    const $item = createTokenItem(key, value, tokenInfo)
    $container.append($item)
  })
}

// 显示页面 Token 列表
function displayPageTokens($container, tokens) {
  if (tokens.length === 0) {
    $container.html('<div class="empty-state">未找到 Token</div>')
    return
  }

  $container.html("")
  tokens.forEach((token, index) => {
    // 构建显示名称
    let displayName = token.displayName || `${token.type} #${index + 1}`

    // 如果是 JWT，添加额外信息
    if (token.parsed && token.parsed.payload) {
      const payload = token.parsed.payload
      const info = []
      if (payload.exp) {
        const expDate = new Date(payload.exp * 1000)
        info.push(`过期: ${expDate.toLocaleString()}`)
      }
      if (payload.iat) {
        const iatDate = new Date(payload.iat * 1000)
        info.push(`签发: ${iatDate.toLocaleString()}`)
      }
      if (info.length > 0) {
        displayName += ` (${info.join(", ")})`
      }
    }

    const $item = createTokenItem(displayName, token.value, token)
    $container.append($item)
  })
}

// 创建 Token 项
function createTokenItem(key, value, tokenInfo = null) {
  const $item = $("<div>").addClass("token-item")

  // 检查是否是 JSON 对象且包含 value 字段
  let actualValue = value
  let displayValue = value.length > 50 ? value.substring(0, 50) + "..." : value

  if (
    tokenInfo &&
    tokenInfo.parsed &&
    (tokenInfo.parsed.isJSON || tokenInfo.parsed.json)
  ) {
    const jsonData = tokenInfo.parsed.json || tokenInfo.parsed.data
    if (
      typeof jsonData === "object" &&
      jsonData !== null &&
      !Array.isArray(jsonData)
    ) {
      // 如果对象有 value 字段，优先使用 value 字段的值
      if (
        jsonData.hasOwnProperty("value") &&
        jsonData.value !== null &&
        jsonData.value !== undefined
      ) {
        const valueField = jsonData.value
        if (typeof valueField === "string") {
          actualValue = valueField
          displayValue =
            valueField.length > 50
              ? valueField.substring(0, 50) + "..."
              : valueField
        } else if (
          typeof valueField === "number" ||
          typeof valueField === "boolean"
        ) {
          actualValue = String(valueField)
          displayValue = String(valueField)
        } else if (typeof valueField === "object") {
          actualValue = JSON.stringify(valueField)
          displayValue = `[${Array.isArray(valueField) ? "数组" : "对象"}]`
        } else {
          actualValue = String(valueField)
          displayValue = String(valueField)
        }
      }
    }
  }

  // 将原始 token 值存储在元素的 data 属性中，避免 HTML 转义问题
  $item.data("token-value", actualValue) // 使用提取的 value 字段值或原始值
  $item.data("token-key", key)
  $item.data("token-info", tokenInfo)

  // 构建额外信息显示
  let extraInfo = ""
  if (tokenInfo && tokenInfo.parsed) {
    if (tokenInfo.parsed.payload) {
      // JWT Payload 信息
      const payload = tokenInfo.parsed.payload
      const infoParts = []
      if (payload.sub) infoParts.push(`用户: ${payload.sub}`)
      if (payload.email) infoParts.push(`邮箱: ${payload.email}`)
      if (payload.iss) infoParts.push(`签发者: ${payload.iss}`)
      if (infoParts.length > 0) {
        extraInfo = `<div class="token-info">${infoParts.join(" | ")}</div>`
      }
    } else if (tokenInfo.parsed.decoded) {
      // Base64 解码信息
      extraInfo = `<div class="token-info">解码: ${escapeHtml(
        tokenInfo.parsed.decoded.substring(0, 50)
      )}...</div>`
    } else if (tokenInfo.parsed.isJSON || tokenInfo.parsed.json) {
      // JSON 解析信息
      const jsonData = tokenInfo.parsed.json || tokenInfo.parsed.data
      const infoParts = []
      const fieldCopyButtons = []

      if (typeof jsonData === "object" && jsonData !== null) {
        if (Array.isArray(jsonData)) {
          infoParts.push(`数组 (${jsonData.length} 项)`)
        } else {
          // 显示对象的所有字段（最多显示前 5 个）
          const keys = Object.keys(jsonData)
          if (keys.length > 0) {
            // 优先显示重要字段，value 字段优先级最高
            const importantKeys = [
              "value",
              "token",
              "access_token",
              "refresh_token",
              "expires_in",
              "exp",
              "iat",
              "sub",
              "email",
              "username",
              "type"
            ]
            const foundImportantKeys = importantKeys.filter((k) =>
              keys.includes(k)
            )

            // 如果存在 value 字段，优先处理
            let hasValueField = false
            if (
              jsonData.hasOwnProperty("value") &&
              jsonData.value !== null &&
              jsonData.value !== undefined
            ) {
              hasValueField = true
              const val = jsonData.value
              let displayText = ""
              let copyValue = ""

              if (typeof val === "string") {
                displayText = `value: ${
                  val.length > 50 ? val.substring(0, 50) + "..." : val
                }`
                copyValue = val
              } else if (typeof val === "number" || typeof val === "boolean") {
                displayText = `value: ${val}`
                copyValue = String(val)
              } else if (typeof val === "object") {
                displayText = `value: [${Array.isArray(val) ? "数组" : "对象"}]`
                copyValue = JSON.stringify(val)
              } else {
                displayText = `value: ${String(val)}`
                copyValue = String(val)
              }

              if (displayText) {
                infoParts.push(displayText)
                if (copyValue) {
                  const fieldData = btoa(
                    unescape(encodeURIComponent(copyValue))
                  )
                  fieldCopyButtons.push({
                    field: "value",
                    data: fieldData
                  })
                }
              }
            }

            if (foundImportantKeys.length > 0) {
              // 如果已经处理了 value 字段，跳过它
              const keysToProcess = hasValueField
                ? foundImportantKeys.filter((k) => k !== "value").slice(0, 4)
                : foundImportantKeys.slice(0, 5)

              keysToProcess.forEach((k) => {
                const val = jsonData[k]
                if (val !== null && val !== undefined) {
                  let displayText = ""
                  let copyValue = ""

                  if (typeof val === "string" && val.length < 40) {
                    displayText = `${k}: ${val}`
                    copyValue = val
                  } else if (
                    typeof val === "number" ||
                    typeof val === "boolean"
                  ) {
                    displayText = `${k}: ${val}`
                    copyValue = String(val)
                  } else if (typeof val === "object") {
                    displayText = `${k}: [${
                      Array.isArray(val) ? "数组" : "对象"
                    }]`
                    copyValue = JSON.stringify(val)
                  }

                  if (displayText) {
                    infoParts.push(displayText)
                    // 为重要字段添加快速复制按钮
                    if (copyValue) {
                      const fieldData = btoa(
                        unescape(encodeURIComponent(copyValue))
                      )
                      fieldCopyButtons.push({
                        field: k,
                        data: fieldData
                      })
                    }
                  }
                }
              })
            } else {
              // 如果没有重要字段，显示前几个字段
              keys.slice(0, 3).forEach((k) => {
                const val = jsonData[k]
                if (val !== null && val !== undefined) {
                  let displayText = ""
                  let copyValue = ""

                  if (typeof val === "string" && val.length < 30) {
                    displayText = `${k}: ${val}`
                    copyValue = val
                  } else if (
                    typeof val === "number" ||
                    typeof val === "boolean"
                  ) {
                    displayText = `${k}: ${val}`
                    copyValue = String(val)
                  } else {
                    displayText = `${k}: [${typeof val}]`
                    copyValue =
                      typeof val === "object"
                        ? JSON.stringify(val)
                        : String(val)
                  }

                  if (displayText) {
                    infoParts.push(displayText)
                    if (copyValue) {
                      const fieldData = btoa(
                        unescape(encodeURIComponent(copyValue))
                      )
                      fieldCopyButtons.push({
                        field: k,
                        data: fieldData
                      })
                    }
                  }
                }
              })
              if (keys.length > 3) {
                infoParts.push(`... (共 ${keys.length} 个字段)`)
              }
            }
          }
        }
      }

      if (infoParts.length > 0) {
        let fieldButtonsHtml = ""
        if (fieldCopyButtons.length > 0) {
          fieldButtonsHtml =
            '<div style="margin-top: 6px; display: flex; gap: 6px; flex-wrap: wrap;">'
          fieldCopyButtons.forEach((btn) => {
            fieldButtonsHtml += `<button class="btn btn-copy" style="padding: 3px 8px; font-size: 10px;" data-field-copy="${
              btn.data
            }" data-field-name="${escapeHtml(btn.field)}">复制 ${escapeHtml(
              btn.field
            )}</button>`
          })
          fieldButtonsHtml += "</div>"
        }
        extraInfo = `<div class="token-info">JSON: ${infoParts.join(
          " | "
        )}${fieldButtonsHtml}</div>`
      } else {
        extraInfo = `<div class="token-info">JSON 格式</div>`
      }
    }
  }

  $item.html(`
    <div class="token-key">${escapeHtml(key)}</div>
    ${extraInfo}
    <div class="token-value">${escapeHtml(displayValue)}</div>
    <div class="token-actions">
      <button class="btn btn-copy">复制</button>
      <button class="btn btn-view">查看完整</button>
      ${
        tokenInfo &&
        tokenInfo.parsed &&
        (tokenInfo.parsed.payload ||
          tokenInfo.parsed.isJSON ||
          tokenInfo.parsed.json)
          ? '<button class="btn btn-parse">解析</button>'
          : ""
      }
    </div>
  `)

  // 复制按钮 - 从 data 属性获取原始值
  $item
    .find(".btn-copy")
    .first()
    .on("click", async function () {
      await copyToClipboard(actualValue)
      showNotification("Token 已复制到剪贴板！")
    })

  // 查看完整按钮
  $item.find(".btn-view").on("click", function () {
    showTokenModal(key, value, tokenInfo)
  })

  // 解析按钮
  $item.find(".btn-parse").on("click", function () {
    showTokenParseModal(key, value, tokenInfo)
  })

  // 字段快速复制按钮（在 token-info 中）
  $item.find("[data-field-copy]").on("click", async function () {
    try {
      const fieldData = $(this).data("field-copy")
      const fieldName = $(this).data("field-name")
      // 从 Base64 解码
      const decodedValue = decodeURIComponent(escape(atob(fieldData)))
      await copyToClipboard(decodedValue)
      showNotification(`${fieldName} 字段已复制到剪贴板！`)
    } catch (error) {
      console.error("Error copying field value:", error)
      showNotification("复制失败，请重试")
    }
  })

  return $item[0] // 返回 DOM 元素以兼容现有代码
}

// 复制到剪贴板
async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (error) {
    // 降级方案
    const textarea = document.createElement("textarea")
    textarea.value = text
    textarea.style.position = "fixed"
    textarea.style.opacity = "0"
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand("copy")
    document.body.removeChild(textarea)
    return true
  }
}

// 显示通知 (使用 Bootstrap Toast)
function showNotification(message, type = "success") {
  const $container = $("#notification-container")
  const toastId = "toast-" + Date.now()
  const bgClass =
    type === "success"
      ? "bg-success"
      : type === "error"
      ? "bg-danger"
      : "bg-warning"

  const $toast = $(`
    <div class="toast ${bgClass} text-white" role="alert" id="${toastId}">
      <div class="toast-body">
        ${message}
      </div>
    </div>
  `)

  $container.append($toast)
  const toast = new bootstrap.Toast($toast[0])
  toast.show()

  $toast.on("hidden.bs.toast", function () {
    $toast.remove()
  })
}

// 显示 Token 模态框
function showTokenModal(key, value, tokenInfo = null) {
  let $modal = $("#token-modal")
  if ($modal.length === 0) {
    $modal = $(`
      <div class="modal fade" id="token-modal" tabindex="-1" role="dialog">
        <div class="modal-dialog modal-lg" role="document">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title" id="modal-token-key"></h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body" id="modal-token-value"></div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">关闭</button>
              ${
                tokenInfo && tokenInfo.parsed && !tokenInfo.parsed.isArray
                  ? '<button type="button" class="btn btn-primary" id="modal-parse-btn"> 解析 Token 对象 </button>'
                  : ""
              }
              <button type="button" class="btn btn-primary" id="modal-copy-btn">复制完整 Token</button>
            </div>
          </div>
        </div>
      </div>
    `)
    $("body").append($modal)

    // 为复制按钮添加事件监听器
    $modal.find("#modal-copy-btn").on("click", async function () {
      const tokenValue = $modal.data("current-token-value")
      if (tokenValue) {
        await copyToClipboard(tokenValue)
        showNotification("完整 Token 已复制到剪贴板！")
      }
    })

    // 为解析按钮添加事件监听器（如果存在）
    $modal.find("#modal-parse-btn").on("click", function () {
      debugger
      const tokenValue = $modal.data("current-token-value")
      const tokenInfo = $modal.data("current-token-info")
      const tokenKey = $modal.find("#modal-token-key").text()
      // 关闭当前模态框
      bootstrap.Modal.getInstance($modal[0])?.hide()
      // 显示解析模态框
      showTokenParseModal(tokenKey, tokenValue, tokenInfo)
    })
  }

  // 将当前的 token 值存储在模态框元素上
  $modal.data("current-token-value", value)
  $modal.data("current-token-info", tokenInfo)

  // 更新显示内容
  $modal.find("#modal-token-key").text(key)
  $modal
    .find("#modal-token-value")
    .html(`<pre class="token-display">${escapeHtml(value)}</pre>`)

  // 使用 Bootstrap Modal API 显示
  const modal = new bootstrap.Modal($modal[0])
  modal.show()
}

// 显示 Token 解析模态框
function showTokenParseModal(key, value, tokenInfo) {
  let $modal = $("#token-parse-modal")
  if ($modal.length === 0) {
    $modal = $(`
      <div class="modal fade" id="token-parse-modal" tabindex="-1" role="dialog">
        <div class="modal-dialog modal-xl" role="document">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title" id="parse-modal-title">Token 解析</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body" id="parse-modal-body"></div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">关闭</button>
              <button type="button" class="btn btn-primary" id="parse-modal-copy-btn">复制 Token</button>
            </div>
          </div>
        </div>
      </div>
    `)
    $("body").append($modal)

    // 为复制按钮添加事件监听器
    $modal.find("#parse-modal-copy-btn").on("click", async function () {
      const tokenValue = $modal.data("current-token-value")
      if (tokenValue) {
        await copyToClipboard(tokenValue)
        showNotification("Token 已复制到剪贴板！")
      }
    })
  }

  // 存储当前的 token 值
  $modal.data("current-token-value", value)
  $modal.find("#parse-modal-title").text(`Token 解析 - ${escapeHtml(key)}`)

  const $body = $modal.find("#parse-modal-body")

  if (tokenInfo && tokenInfo.parsed) {
    // JWT Token 解析
    if (tokenInfo.parsed.payload) {
      const { header, payload } = tokenInfo.parsed

      let html = `
        <div class="mb-3">
          <h5 class="mb-2">Header</h5>
          <pre class="p-3 bg-light border rounded" style="overflow-x: auto;">${escapeHtml(
            JSON.stringify(header, null, 2)
          )}</pre>
        </div>
        <div class="mb-3">
          <h5 class="mb-2">Payload</h5>
          <pre class="p-3 bg-light border rounded" style="overflow-x: auto;">${escapeHtml(
            JSON.stringify(payload, null, 2)
          )}</pre>
        </div>
      `

      // 添加关键信息
      if (payload.exp) {
        const expDate = new Date(payload.exp * 1000)
        const isExpired = expDate < new Date()
        html += `<div class="alert ${
          isExpired ? "alert-danger" : "alert-success"
        } mb-2" role="alert">
          <strong>过期时间:</strong> ${expDate.toLocaleString()} ${
          isExpired ? "(已过期)" : ""
        }
        </div>`
      }

      if (payload.iat) {
        const iatDate = new Date(payload.iat * 1000)
        html += `<div class="mb-2"><strong>签发时间:</strong> ${iatDate.toLocaleString()}</div>`
      }

      $body.html(html)
    }
    // JSON Token 解析
    else if (tokenInfo.parsed.isJSON || tokenInfo.parsed.json) {
      const jsonData = tokenInfo.parsed.json || tokenInfo.parsed.data

      let html = ""

      // 如果是对象，列出各个字段的值
      if (
        typeof jsonData === "object" &&
        jsonData !== null &&
        !Array.isArray(jsonData)
      ) {
        const keys = Object.keys(jsonData)

        html += `
          <div class="mb-4">
            <h5 class="mb-3">字段列表 (${keys.length} 个字段)</h5>
            <div class="list-group" style="max-height: 400px; overflow-y: auto;">
        `

        // 为每个字段创建可复制的项
        keys.forEach((key, index) => {
          const value = jsonData[key]
          let displayValue = ""
          let valueType = typeof value
          let copyValue = ""

          if (value === null) {
            displayValue = "null"
            valueType = "null"
            copyValue = "null"
          } else if (valueType === "object") {
            if (Array.isArray(value)) {
              displayValue = `[数组: ${value.length} 项]`
              copyValue = JSON.stringify(value)
            } else {
              displayValue = "[对象]"
              copyValue = JSON.stringify(value)
            }
          } else if (valueType === "string") {
            displayValue =
              value.length > 100 ? value.substring(0, 100) + "..." : value
            copyValue = value
          } else if (valueType === "number" || valueType === "boolean") {
            displayValue = String(value)
            copyValue = String(value)
          } else {
            displayValue = String(value)
            copyValue = String(value)
          }

          const fieldId = `json-field-${index}`
          // 使用 data 属性存储原始值，避免 HTML 转义问题
          const fieldData = btoa(unescape(encodeURIComponent(copyValue))) // Base64 编码避免特殊字符问题

          html += `
            <div class="list-group-item mb-2 border-left-primary" style="border-left: 3px solid #667eea;">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <div>
                  <strong class="text-primary">${escapeHtml(key)}</strong>
                  <small class="text-muted ml-2">(${valueType})</small>
                </div>
                <button class="btn btn-sm btn-primary" data-field-id="${fieldId}" data-field-data="${fieldData}">复制</button>
              </div>
              <div id="${fieldId}" class="p-2 bg-white border rounded" style="font-family: 'Courier New', monospace; font-size: 12px; color: #666; word-break: break-all; max-height: 100px; overflow-y: auto;">
                ${escapeHtml(displayValue)}
              </div>
            </div>
          `
        })

        html += `
            </div>
          </div>
          <div class="mb-3">
            <h5 class="mb-2">完整 JSON</h5>
            <pre class="p-3 bg-light border rounded" style="overflow-x: auto; max-height: 200px; overflow-y: auto;">${escapeHtml(
              JSON.stringify(jsonData, null, 2)
            )}</pre>
          </div>
        `
      } else if (Array.isArray(jsonData)) {
        html += `
          <div class="mb-4">
            <h5 class="mb-3">数组内容 (${jsonData.length} 项)</h5>
            <div class="list-group" style="max-height: 400px; overflow-y: auto;">
        `

        jsonData.forEach((item, index) => {
          const itemId = `json-item-${index}`
          const itemValue =
            typeof item === "object" ? JSON.stringify(item) : String(item)
          const displayValue =
            typeof item === "object"
              ? JSON.stringify(item, null, 2)
              : String(item)
          const displayShort =
            displayValue.length > 100
              ? displayValue.substring(0, 100) + "..."
              : displayValue

          // 使用 Base64 编码避免特殊字符问题
          const itemData = btoa(unescape(encodeURIComponent(itemValue)))

          html += `
            <div class="list-group-item mb-2 border-left-primary" style="border-left: 3px solid #667eea;">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <div>
                  <strong class="text-primary">[${index}]</strong>
                  <small class="text-muted ml-2">(${typeof item})</small>
                </div>
                <button class="btn btn-sm btn-primary" data-field-id="${itemId}" data-field-data="${itemData}">复制</button>
              </div>
              <div id="${itemId}" class="p-2 bg-white border rounded" style="font-family: 'Courier New', monospace; font-size: 12px; color: #666; word-break: break-all; max-height: 100px; overflow-y: auto;">
                ${escapeHtml(displayShort)}
              </div>
            </div>
          `
        })

        html += `
            </div>
          </div>
          <div class="mb-3">
            <h5 class="mb-2">完整 JSON</h5>
            <pre class="p-3 bg-light border rounded" style="overflow-x: auto; max-height: 200px; overflow-y: auto;">${escapeHtml(
              JSON.stringify(jsonData, null, 2)
            )}</pre>
          </div>
        `
      } else {
        // 非对象非数组的 JSON 值
        html += `
          <div style="margin-bottom: 20px;">
            <h4 style="margin-bottom: 10px;">JSON 内容</h4>
            <pre style="background: #f5f5f5; padding: 10px; border-radius: 4px; overflow-x: auto; max-height: 400px; overflow-y: auto;">${escapeHtml(
              JSON.stringify(jsonData, null, 2)
            )}</pre>
          </div>
        `
      }

      $body.html(html)

      // 为所有字段复制按钮添加事件监听器
      $body.find("[data-field-data]").on("click", async function () {
        try {
          const fieldData = $(this).data("field-data")
          const fieldName =
            $(this).closest(".list-group-item").find("strong").text() || "字段"
          // 从 Base64 解码
          const decodedValue = decodeURIComponent(escape(atob(fieldData)))
          await copyToClipboard(decodedValue)
          showNotification(`${fieldName} 字段已复制到剪贴板！`)
        } catch (error) {
          console.error("Error copying field value:", error)
          showNotification("复制失败，请重试")
        }
      })

      // 兼容旧的 data-field-value 属性
      $body.find("[data-field-value]").on("click", async function () {
        try {
          const fieldValue = $(this).data("field-value")
          // 解码 HTML 实体
          const decodedValue = decodeHtmlEntity(fieldValue)
          await copyToClipboard(decodedValue)
          showNotification("字段值已复制到剪贴板！")
        } catch (error) {
          console.error("Error copying field value:", error)
          showNotification("复制失败，请重试")
        }
      })
    } else if (!tokenInfo.parsed.isArray) {
      const tokenData = tokenInfo.parsed.data
      let html = ""
      if (typeof tokenData === "object" && tokenData !== null && !Array.isArray(tokenData)) {
        const keys = Object.keys(tokenData)
        
        html += `
          <div class="mb-4">
            <h5 class="mb-3">字段列表 (${keys.length} 个字段)</h5>
            <div class="list-group" style="max-height: 400px; overflow-y: auto;">
        `
        
        // 为每个字段创建可复制的项
        keys.forEach((key, index) => {
          const value = tokenData[key]
          let displayValue = ""
          let valueType = typeof value
          let copyValue = ""
          
          if (value === null) {
            displayValue = "null"
            valueType = "null"
            copyValue = "null"
          } else if (valueType === "object") {
            if (Array.isArray(value)) {
              displayValue = `[数组: ${value.length} 项]`
              copyValue = JSON.stringify(value)
            } else {
              displayValue = "[对象]"
              copyValue = JSON.stringify(value)
            }
          } else if (valueType === "string") {
            displayValue = value.length > 100 ? value.substring(0, 100) + "..." : value
            copyValue = value
          } else if (valueType === "number" || valueType === "boolean") {
            displayValue = String(value)
            copyValue = String(value)
          } else {
            displayValue = String(value)
            copyValue = String(value)
          }
          
          const fieldId = `token-field-${index}`
          // 使用 Base64 编码存储原始值，避免 HTML 转义问题
          const fieldData = btoa(unescape(encodeURIComponent(copyValue)))
          
          html += `
            <div class="list-group-item mb-2 border-left-primary" style="border-left: 3px solid #667eea;">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <div>
                  <strong class="text-primary">${escapeHtml(key)}</strong>
                  <small class="text-muted ml-2">(${valueType})</small>
                </div>
                <button class="btn btn-sm btn-primary" data-field-data="${fieldData}" data-field-name="${escapeHtml(key)}">复制</button>
              </div>
              <div id="${fieldId}" class="p-2 bg-white border rounded" style="font-family: 'Courier New', monospace; font-size: 12px; color: #666; word-break: break-all; max-height: 100px; overflow-y: auto;">
                ${escapeHtml(displayValue)}
              </div>
            </div>
          `
        })
        
        html += `
            </div>
          </div>
          <div class="mb-3">
            <h5 class="mb-2">完整数据</h5>
            <pre class="p-3 bg-light border rounded" style="overflow-x: auto; max-height: 200px; overflow-y: auto;">${escapeHtml(
              JSON.stringify(tokenData, null, 2)
            )}</pre>
          </div>
        `
      }
      $body.html(html)
      
      // 为所有字段复制按钮添加事件监听器
      $body.find("[data-field-data]").on("click", async function () {
        try {
          const fieldData = $(this).data("field-data")
          const fieldName = $(this).data("field-name") || "字段"
          // 从 Base64 解码
          const decodedValue = decodeURIComponent(escape(atob(fieldData)))
          await copyToClipboard(decodedValue)
          showNotification(`${fieldName} 字段已复制到剪贴板！`)
        } catch (error) {
          console.error("Error copying field value:", error)
          showNotification("复制失败，请重试")
        }
      })
    } else {
      $body.html("<div>无法解析此 Token</div>")
    }
  } else {
    $body.html("<div>无法解析此 Token</div>")
  }

  // 使用 Bootstrap Modal API 显示
  const modal = new bootstrap.Modal($modal[0])
  modal.show()
}

// HTML 转义
function escapeHtml(text) {
  const div = document.createElement("div")
  div.textContent = text
  return div.innerHTML
}

// HTML 实体解码
function decodeHtmlEntity(text) {
  const textarea = document.createElement("textarea")
  textarea.innerHTML = text
  return textarea.value
}

// 加载网络请求 Token
async function loadNetworkTokens() {
  const $container = $("#network-tokens")
  $container.html('<div class="empty-state">加载中...</div>')

  try {
    const result = await chrome.storage.local.get(["networkTokens"])
    const networkTokens = result.networkTokens || []

    if (networkTokens.length === 0) {
      $container.html(
        '<div class="empty-state">暂无网络请求 Token 记录<br>请刷新页面或进行网络请求</div>'
      )
      return
    }

    // 按时间倒序排列
    networkTokens.sort((a, b) => b.timestamp - a.timestamp)

    const tokens = {}
    networkTokens.forEach((item, index) => {
      const key = `${item.method} ${item.url.substring(0, 50)}... (${new Date(
        item.timestamp
      ).toLocaleTimeString()})`
      tokens[key] = item.token
    })

    // 解析和识别每个 token
    const processedTokens = {}
    for (const item of networkTokens) {
      const key = `${item.method} ${item.url.substring(0, 50)}... (${new Date(
        item.timestamp
      ).toLocaleTimeString()})`
      let tokenInfo = identifyToken(item.token)
      processedTokens[key] = { value: item.token, tokenInfo }

      // 保存到历史记录
      saveTokenToHistory(key, item.token, "network", tokenInfo)
    }

    displayTokens($container, processedTokens)
  } catch (error) {
    $container.html('<div class="empty-state">加载失败</div>')
    console.error("Error loading network tokens:", error)
  }
}

// 清空网络请求记录
$(document).ready(function () {
  $("#clear-network").on("click", async function () {
    if (confirm("确定要清空所有网络请求 Token 记录吗？")) {
      await chrome.storage.local.set({ networkTokens: [] })
      loadNetworkTokens()
      showNotification("已清空网络请求记录")
    }
  })
})

// ==================== 历史记录功能 ====================

// 保存 Token 到历史记录
async function saveTokenToHistory(key, value, source, tokenInfo = null) {
  try {
    const history = await chrome.storage.local.get(["tokenHistory"])
    const tokenHistory = history.tokenHistory || []

    const historyItem = {
      id: Date.now() + Math.random(),
      key: key,
      value: value,
      source: source, // 'storage', 'cookie', 'page', 'network'
      timestamp: new Date().toISOString(),
      tokenInfo: tokenInfo,
      isValid: await validateToken(value, tokenInfo)
    }

    // 添加到历史记录（最多保存 1000 条）
    tokenHistory.unshift(historyItem)
    if (tokenHistory.length > 1000) {
      tokenHistory.pop()
    }

    await chrome.storage.local.set({ tokenHistory: tokenHistory })

    // 检查过期提醒
    if (
      tokenInfo &&
      tokenInfo.parsed &&
      tokenInfo.parsed.payload &&
      tokenInfo.parsed.payload.exp
    ) {
      checkTokenExpiration(historyItem)
    }
  } catch (error) {
    console.error("Error saving token to history:", error)
  }
}

// 加载历史记录
async function loadHistoryTokens() {
  const $container = $("#history-tokens")
  $container.html('<div class="empty-state">加载中...</div>')

  try {
    const history = await chrome.storage.local.get(["tokenHistory"])
    const tokenHistory = history.tokenHistory || []

    if (tokenHistory.length === 0) {
      $container.html('<div class="empty-state">暂无历史记录</div>')
      return
    }

    $container.html("")
    tokenHistory.forEach((item) => {
      const date = new Date(item.timestamp)
      const isValidBadge = item.isValid
        ? '<span style="color: #4caf50; font-size: 10px;">✓ 有效</span>'
        : '<span style="color: #f44336; font-size: 10px;">✗ 无效</span>'

      const $historyItem = $("<div>").addClass("token-item").html(`
        <div class="token-key">${escapeHtml(
          item.key
        )} <span style="font-size: 10px; color: #999;">(${
        item.source
      })</span></div>
        <div style="font-size: 11px; color: #666; margin-bottom: 6px;">
          ${date.toLocaleString()} ${isValidBadge}
        </div>
        <div class="token-value">${escapeHtml(
          item.value.length > 50
            ? item.value.substring(0, 50) + "..."
            : item.value
        )}</div>
        <div class="token-actions">
          <button class="btn btn-copy">复制</button>
          <button class="btn btn-view">查看完整</button>
        </div>
      `)

      $historyItem.find(".btn-copy").on("click", async function () {
        await copyToClipboard(item.value)
        showNotification("Token 已复制到剪贴板！")
      })

      $historyItem.find(".btn-view").on("click", function () {
        showTokenModal(item.key, item.value, item.tokenInfo)
      })

      $container.append($historyItem)
    })
  } catch (error) {
    console.error("Error loading history:", error)
    $container.html('<div class="empty-state">加载历史记录失败</div>')
  }
}

// 导出历史记录
async function exportHistory() {
  try {
    const history = await chrome.storage.local.get(["tokenHistory"])
    const tokenHistory = history.tokenHistory || []

    const exportData = {
      version: "1.0",
      exportDate: new Date().toISOString(),
      count: tokenHistory.length,
      tokens: tokenHistory
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json"
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `token-history-${new Date().toISOString().split("T")[0]}.json`
    a.click()
    URL.revokeObjectURL(url)

    showNotification("历史记录已导出")
  } catch (error) {
    console.error("Error exporting history:", error)
    showNotification("导出失败")
  }
}

// 导入历史记录
async function importHistory(file) {
  try {
    const text = await file.text()
    const importData = JSON.parse(text)

    if (!importData.tokens || !Array.isArray(importData.tokens)) {
      showNotification("无效的导入文件格式")
      return
    }

    const history = await chrome.storage.local.get(["tokenHistory"])
    const tokenHistory = history.tokenHistory || []

    // 合并导入的数据
    importData.tokens.forEach((item) => {
      if (!tokenHistory.find((h) => h.id === item.id)) {
        tokenHistory.push(item)
      }
    })

    // 按时间戳排序
    tokenHistory.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))

    // 限制数量
    if (tokenHistory.length > 1000) {
      tokenHistory.splice(1000)
    }

    await chrome.storage.local.set({ tokenHistory: tokenHistory })
    showNotification(`已导入 ${importData.tokens.length} 条历史记录`)
    loadHistoryTokens()
  } catch (error) {
    console.error("Error importing history:", error)
    showNotification("导入失败")
  }
}

// ==================== Token 验证功能 ====================

// 验证 Token 有效性
async function validateToken(value, tokenInfo = null) {
  if (!value || typeof value !== "string") {
    return false
  }

  // 如果是 JWT，检查是否过期
  if (tokenInfo && tokenInfo.parsed && tokenInfo.parsed.payload) {
    const payload = tokenInfo.parsed.payload
    if (payload.exp) {
      const expDate = new Date(payload.exp * 1000)
      if (expDate < new Date()) {
        return false // 已过期
      }
    }
  }

  // 基本验证：长度、格式等
  if (value.length < 16) {
    return false
  }

  // 可以添加更多验证逻辑
  return true
}

// ==================== 自定义规则功能 ====================

// 加载设置
async function loadSettings() {
  try {
    const settings = await chrome.storage.local.get([
      "customRules",
      "expireReminder"
    ])
    const rules = settings.customRules || defaultRules
    const reminder = settings.expireReminder || { enabled: false, minutes: 5 }

    // 加载规则到界面
    $("#storage-keywords").val(rules.storage?.keywords?.join(",") || "")
    $("#cookie-keywords").val(rules.cookie?.keywords?.join(",") || "")

    // 加载过期提醒设置
    $("#expire-reminder-enabled").prop("checked", reminder.enabled || false)
    $("#expire-reminder-minutes").val(reminder.minutes || 5)

    // 显示规则版本信息
    const version = rules.version || defaultRules.version
    $("#rule-version-info").text(`当前规则版本: ${version}`)
  } catch (error) {
    console.error("Error loading settings:", error)
  }
}

// 保存设置
async function saveSettings() {
  try {
    const storageKeywords = $("#storage-keywords")
      .val()
      .split(",")
      .map((k) => k.trim())
      .filter((k) => k)
    const cookieKeywords = $("#cookie-keywords")
      .val()
      .split(",")
      .map((k) => k.trim())
      .filter((k) => k)

    const rules = {
      storage: {
        keywords:
          storageKeywords.length > 0
            ? storageKeywords
            : defaultRules.storage.keywords,
        matchMode: "contains",
        caseSensitive: false
      },
      cookie: {
        keywords:
          cookieKeywords.length > 0
            ? cookieKeywords
            : defaultRules.cookie.keywords,
        matchMode: "contains",
        caseSensitive: false
      },
      version: "1.0"
    }

    const reminder = {
      enabled: $("#expire-reminder-enabled").prop("checked"),
      minutes: parseInt($("#expire-reminder-minutes").val()) || 5
    }

    await chrome.storage.local.set({
      customRules: rules,
      expireReminder: reminder
    })

    showNotification("设置已保存")
  } catch (error) {
    console.error("Error saving settings:", error)
    showNotification("保存失败")
  }
}

// 应用规则模板
function applyRuleTemplate(templateName) {
  const template = ruleTemplates[templateName]
  if (!template) {
    showNotification("模板不存在")
    return
  }

  $("#storage-keywords").val(template.storage.keywords.join(","))
  $("#cookie-keywords").val(template.cookie.keywords.join(","))
  showNotification("模板已应用")
}

// 测试规则
function testRule() {
  const testKey = $("#test-key").val().trim()
  if (!testKey) {
    showNotification("请输入要测试的键名")
    return
  }

  const storageKeywords = $("#storage-keywords")
    .val()
    .split(",")
    .map((k) => k.trim())
    .filter((k) => k)
  const cookieKeywords = $("#cookie-keywords")
    .val()
    .split(",")
    .map((k) => k.trim())
    .filter((k) => k)

  const storageMatch = storageKeywords.some((keyword) =>
    testKey.toLowerCase().includes(keyword.toLowerCase())
  )
  const cookieMatch = cookieKeywords.some((keyword) =>
    testKey.toLowerCase().includes(keyword.toLowerCase())
  )

  const $resultDiv = $("#test-result")
  $resultDiv.show()
  $resultDiv.html(`
    <strong>测试结果:</strong><br>
    Storage 匹配: ${
      storageMatch
        ? '<span style="color: #4caf50;">✓ 匹配</span>'
        : '<span style="color: #f44336;">✗ 不匹配</span>'
    }<br>
    Cookie 匹配: ${
      cookieMatch
        ? '<span style="color: #4caf50;">✓ 匹配</span>'
        : '<span style="color: #f44336;">✗ 不匹配</span>'
    }
  `)
}

// 导出规则
async function exportRules() {
  try {
    const settings = await chrome.storage.local.get(["customRules"])
    const rules = settings.customRules || defaultRules

    const exportData = {
      version: "1.0",
      exportDate: new Date().toISOString(),
      rules: rules
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json"
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `token-rules-${new Date().toISOString().split("T")[0]}.json`
    a.click()
    URL.revokeObjectURL(url)

    showNotification("规则已导出")
  } catch (error) {
    console.error("Error exporting rules:", error)
    showNotification("导出失败")
  }
}

// 导入规则
async function importRules(file) {
  try {
    const text = await file.text()
    const importData = JSON.parse(text)

    if (!importData.rules) {
      showNotification("无效的导入文件格式")
      return
    }

    await chrome.storage.local.set({ customRules: importData.rules })

    // 更新界面
    $("#storage-keywords").val(
      importData.rules.storage?.keywords?.join(",") || ""
    )
    $("#cookie-keywords").val(
      importData.rules.cookie?.keywords?.join(",") || ""
    )

    showNotification("规则已导入")
  } catch (error) {
    console.error("Error importing rules:", error)
    showNotification("导入失败")
  }
}

// 重置规则
async function resetRules() {
  if (!confirm("确定要重置为默认规则吗？")) {
    return
  }

  await chrome.storage.local.remove(["customRules"])
  loadSettings()
  showNotification("规则已重置")
}

// 规则匹配函数（用于性能分析）
function matchesRule(key, keywords, matchMode, caseSensitive) {
  if (!key || !keywords || keywords.length === 0) return false;
  const keyToCheck = caseSensitive ? key : key.toLowerCase();
  return keywords.some((keyword) => {
    if (!keyword) return false;
    const keywordToCheck = caseSensitive ? keyword : keyword.toLowerCase();
    if (matchMode === "exact") {
      return keyToCheck === keywordToCheck;
    } else if (matchMode === "startsWith") {
      return keyToCheck.startsWith(keywordToCheck);
    } else if (matchMode === "endsWith") {
      return keyToCheck.endsWith(keywordToCheck);
    } else {
      return keyToCheck.includes(keywordToCheck);
    }
  });
}

// 规则性能分析
async function analyzeRulePerformance() {
  try {
    const rules = await getCustomRules();
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    // 检查是否为可访问的网页
    if (!isAccessibleWebPage(tab.url)) {
      showNotification("无法在特殊页面上进行性能分析", "error");
      return;
    }

    // 测试 Storage 规则性能
    const storageStart = performance.now()
    const storageResults = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: (keywords, matchMode, caseSensitive) => {
        const matches = []
        const totalKeys = localStorage.length + sessionStorage.length

        function matchesRule(key, keywords, matchMode, caseSensitive) {
          const keyToCheck = caseSensitive ? key : key.toLowerCase()
          return keywords.some((keyword) => {
            const keywordToCheck = caseSensitive
              ? keyword
              : keyword.toLowerCase()
            if (matchMode === "exact") {
              return keyToCheck === keywordToCheck
            } else if (matchMode === "startsWith") {
              return keyToCheck.startsWith(keywordToCheck)
            } else if (matchMode === "endsWith") {
              return keyToCheck.endsWith(keywordToCheck)
            } else {
              return keyToCheck.includes(keywordToCheck)
            }
          })
        }

        try {
          for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i)
            if (matchesRule(key, keywords, matchMode, caseSensitive)) {
              matches.push(key)
            }
          }
          for (let i = 0; i < sessionStorage.length; i++) {
            const key = sessionStorage.key(i)
            if (matchesRule(key, keywords, matchMode, caseSensitive)) {
              matches.push(key)
            }
          }
        } catch (e) {
          console.error("Error:", e)
        }

        return { matches: matches.length, totalKeys }
      },
      args: [
        rules.storage?.keywords || [],
        rules.storage?.matchMode || "contains",
        rules.storage?.caseSensitive || false
      ]
    })
    const storageEnd = performance.now()
    const storageTime = storageEnd - storageStart
    
    // 检查返回结果
    if (!storageResults || !Array.isArray(storageResults) || storageResults.length === 0 || !storageResults[0]?.result) {
      throw new Error("无法获取 Storage 测试结果");
    }
    
    const storageData = storageResults[0].result

    // 测试 Cookie 规则性能
    const cookieStart = performance.now()
    let cookies = []
    try {
      cookies = await chrome.cookies.getAll({ url: tab.url })
    } catch (cookieError) {
      // 如果使用完整 URL 失败，尝试使用域名
      try {
        const urlObj = new URL(tab.url)
        cookies = await chrome.cookies.getAll({ domain: urlObj.hostname })
      } catch (domainError) {
        console.error("Error getting cookies:", cookieError, domainError)
        cookies = []
      }
    }
    
    const cookieMatches = cookies.filter((cookie) =>
      matchesRule(
        cookie.name,
        rules.cookie?.keywords || [],
        rules.cookie?.matchMode || "contains",
        rules.cookie?.caseSensitive || false
      )
    )
    const cookieEnd = performance.now()
    const cookieTime = cookieEnd - cookieStart

    // 显示性能分析结果
    const $resultDiv = $("#test-result")
    $resultDiv.show()
    
    // 检查 storageData 是否存在
    if (!storageData) {
      $resultDiv.html(`
        <div class="alert alert-danger">
          <strong>Storage 规则测试失败:</strong><br>
          无法访问页面存储，请确保在普通网页上使用此功能。
        </div>
      `)
      return
    }
    
    $resultDiv.html(`
      <div class="alert alert-info">
        <strong>性能分析结果:</strong>
      </div>
      <div style="margin-top: 10px;">
        <strong>Storage 规则:</strong><br>
        - 匹配数量: ${storageData.matches || 0} / ${storageData.totalKeys || 0}<br>
        - 执行时间: ${storageTime.toFixed(2)}ms<br>
        - 关键词数量: ${rules.storage?.keywords?.length || 0}<br>
      </div>
      <div style="margin-top: 10px;">
        <strong>Cookie 规则:</strong><br>
        - 匹配数量: ${cookieMatches.length} / ${cookies.length}<br>
        - 执行时间: ${cookieTime.toFixed(2)}ms<br>
        - 关键词数量: ${rules.cookie?.keywords?.length || 0}<br>
      </div>
      <div style="margin-top: 10px; padding: 8px; background: #e3f2fd; border-radius: 4px;">
        <strong>建议:</strong><br>
        ${
          storageTime > 100
            ? "⚠️ Storage 规则执行较慢，建议减少关键词数量"
            : "✓ Storage 规则性能良好"
        }<br>
        ${
          cookieTime > 50
            ? "⚠️ Cookie 规则执行较慢，建议优化匹配模式"
            : "✓ Cookie 规则性能良好"
        }
      </div>
    `)
  } catch (error) {
    console.error("Error analyzing performance:", error)
    const $resultDiv = $("#test-result")
    $resultDiv.show()
    $resultDiv.html(`
      <div class="alert alert-danger">
        <strong>性能分析失败:</strong><br>
        ${error.message || "未知错误"}<br><br>
        可能的原因：<br>
        • 当前页面是特殊页面（chrome://、edge:// 等）<br>
        • 页面有安全限制<br>
        • 无法访问页面存储或 Cookie<br><br>
        请打开一个普通网页后再试。
      </div>
    `)
    showNotification("性能分析失败", "error")
  }
}

// 规则版本管理
async function getRuleVersion() {
  try {
    const settings = await chrome.storage.local.get(["customRules"])
    const rules = settings.customRules || defaultRules
    return rules.version || "1.0"
  } catch (error) {
    return "1.0"
  }
}

async function upgradeRules() {
  try {
    const settings = await chrome.storage.local.get(["customRules"])
    const rules = settings.customRules || defaultRules
    const currentVersion = rules.version || "1.0"

    if (currentVersion === defaultRules.version) {
      showNotification("规则已是最新版本")
      return
    }

    // 升级规则到最新版本
    const upgradedRules = {
      ...rules,
      version: defaultRules.version,
      upgradedAt: new Date().toISOString(),
      previousVersion: currentVersion
    }

    await chrome.storage.local.set({ customRules: upgradedRules })
    loadSettings()
    showNotification(
      `规则已从 ${currentVersion} 升级到 ${defaultRules.version}`
    )
  } catch (error) {
    console.error("Error upgrading rules:", error)
    showNotification("规则升级失败")
  }
}

// ==================== Token 过期提醒功能 ====================

// 检查 Token 过期
async function checkTokenExpiration(tokenItem) {
  try {
    const settings = await chrome.storage.local.get(["expireReminder"])
    const reminder = settings.expireReminder || { enabled: false, minutes: 5 }

    if (!reminder.enabled) {
      return
    }

    if (
      !tokenItem.tokenInfo ||
      !tokenItem.tokenInfo.parsed ||
      !tokenItem.tokenInfo.parsed.payload
    ) {
      return
    }

    const payload = tokenItem.tokenInfo.parsed.payload
    if (!payload.exp) {
      return
    }

    const expDate = new Date(payload.exp * 1000)
    const now = new Date()
    const minutesUntilExpiry = (expDate - now) / (1000 * 60)

    if (minutesUntilExpiry > 0 && minutesUntilExpiry <= reminder.minutes) {
      // 显示提醒
      showNotification(
        `Token 将在 ${Math.ceil(minutesUntilExpiry)} 分钟后过期！`,
        "warning"
      )
    }
  } catch (error) {
    console.error("Error checking token expiration:", error)
  }
}

// ==================== 事件监听器 ====================

$(document).ready(function () {
  // 刷新按钮
  $("#refresh-storage").on("click", loadStorageTokens)
  $("#refresh-cookie").on("click", loadCookieTokens)
  $("#refresh-page").on("click", loadPageTokens)
  $("#refresh-network").on("click", loadNetworkTokens)

  // 历史记录相关
  $("#export-history").on("click", exportHistory)
  $("#import-history").on("click", function () {
    $("#import-history-file").click()
  })
  $("#import-history-file").on("change", function (e) {
    if (e.target.files.length > 0) {
      importHistory(e.target.files[0])
      $(this).val("") // 重置文件输入
    }
  })
  $("#clear-history").on("click", async function () {
    if (confirm("确定要清空所有历史记录吗？")) {
      await chrome.storage.local.set({ tokenHistory: [] })
      loadHistoryTokens()
      showNotification("历史记录已清空")
    }
  })

  // 设置相关
  $("#save-settings").on("click", saveSettings)
  $("#apply-template").on("click", function () {
    const template = $("#rule-template").val()
    if (template) {
      applyRuleTemplate(template)
    }
  })
  $("#test-rule").on("click", testRule)
  $("#export-rules").on("click", exportRules)
  $("#import-rules").on("click", function () {
    $("#import-rules-file").click()
  })
  $("#import-rules-file").on("change", function (e) {
    if (e.target.files.length > 0) {
      importRules(e.target.files[0])
      $(this).val("") // 重置文件输入
    }
  })
  $("#reset-rules").on("click", resetRules)
  $("#analyze-performance").on("click", analyzeRulePerformance)
  $("#upgrade-rules").on("click", upgradeRules)

  // 初始化加载第一个标签页
  loadTabData("storage")
})

