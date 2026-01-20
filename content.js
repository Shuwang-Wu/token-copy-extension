// Content Script - 用于在页面中提取和监听 Token

// 监听来自 popup 的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'extractTokens') {
    const tokens = extractAllTokens();
    sendResponse({ success: true, tokens });
  } else if (request.action === 'searchTokens') {
    const tokens = searchTokens(request.keyword);
    sendResponse({ success: true, tokens });
  }
  return true; // 保持消息通道开放
});

// 提取所有 Token
function extractAllTokens() {
  const tokens = {
    storage: {},
    cookies: {},
    page: []
  };
  
  // 提取 localStorage
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      const value = localStorage.getItem(key);
      if (isTokenKey(key)) {
        tokens.storage[`localStorage.${key}`] = value;
      }
    }
  } catch (e) {
    console.error('Error accessing localStorage:', e);
  }
  
  // 提取 sessionStorage
  try {
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      const value = sessionStorage.getItem(key);
      if (isTokenKey(key)) {
        tokens.storage[`sessionStorage.${key}`] = value;
      }
    }
  } catch (e) {
    console.error('Error accessing sessionStorage:', e);
  }
  
  // 提取页面中的 Token
  tokens.page = extractPageTokens();
  
  return tokens;
}

// 判断是否是 Token 相关的键
function isTokenKey(key) {
  const tokenKeywords = ['token', 'auth', 'jwt', 'access', 'refresh', 'bearer', 'session'];
  const lowerKey = key.toLowerCase();
  return tokenKeywords.some(keyword => lowerKey.includes(keyword));
}

// 从页面内容中提取 Token
function extractPageTokens() {
  const tokens = [];
  const text = document.body.innerText || document.body.textContent || '';
  
  // 匹配 JWT token
  const jwtPattern = /eyJ[A-Za-z0-9-_=]+\.eyJ[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*/g;
  const jwtMatches = text.match(jwtPattern);
  if (jwtMatches) {
    jwtMatches.forEach(token => {
      if (token.length > 20 && !tokens.includes(token)) {
        tokens.push({
          type: 'JWT',
          value: token,
          source: 'page'
        });
      }
    });
  }
  
  // 匹配常见的 token 格式
  const tokenPattern = /[A-Za-z0-9+/=]{32,}/g;
  const tokenMatches = text.match(tokenPattern);
  if (tokenMatches) {
    tokenMatches.forEach(token => {
      if (token.length >= 32 && 
          !tokens.some(t => t.value === token) &&
          !isLikelyNotToken(token)) {
        tokens.push({
          type: 'Token',
          value: token,
          source: 'page'
        });
      }
    });
  }
  
  return tokens;
}

// 判断是否可能不是 Token（过滤一些常见的误匹配）
function isLikelyNotToken(str) {
  // 过滤掉纯数字、纯字母等
  if (/^\d+$/.test(str) || /^[A-Za-z]+$/.test(str)) {
    return true;
  }
  
  // 过滤掉常见的非 token 字符串
  const commonStrings = ['html', 'http', 'https', 'www', 'com', 'org', 'net'];
  const lowerStr = str.toLowerCase();
  return commonStrings.some(s => lowerStr.includes(s));
}

// 搜索 Token
function searchTokens(keyword) {
  const tokens = extractPageTokens();
  if (!keyword) {
    return tokens;
  }
  
  return tokens.filter(token => 
    token.value.toLowerCase().includes(keyword.toLowerCase())
  );
}

// 从请求头中提取 Token
function extractTokenFromHeaders(headers) {
  if (!headers) return null;
  
  // 如果是 Headers 对象
  if (headers instanceof Headers) {
    const authHeader = headers.get('authorization') || headers.get('Authorization');
    if (authHeader) {
      const bearerMatch = authHeader.match(/Bearer\s+([^\s]+)/i);
      if (bearerMatch) {
        return bearerMatch[1];
      }
      if (authHeader.trim().length > 10) {
        return authHeader.trim();
      }
    }
    
    // 检查其他可能的 token header
    for (const [name, value] of headers.entries()) {
      if ((name.toLowerCase().includes('token') || name.toLowerCase().includes('auth')) && value) {
        const tokenMatch = value.match(/([A-Za-z0-9\-_\.]+)/);
        if (tokenMatch && tokenMatch[1].length >= 16) {
          return tokenMatch[1];
        }
      }
    }
  }
  
  // 如果是普通对象
  if (typeof headers === 'object') {
    for (const [name, value] of Object.entries(headers)) {
      const lowerName = name.toLowerCase();
      if (lowerName === 'authorization' || lowerName.includes('token') || lowerName.includes('auth')) {
        if (value) {
          const bearerMatch = String(value).match(/Bearer\s+([^\s]+)/i);
          if (bearerMatch) {
            return bearerMatch[1];
          }
          const tokenMatch = String(value).match(/([A-Za-z0-9\-_\.]+)/);
          if (tokenMatch && tokenMatch[1].length >= 16) {
            return tokenMatch[1];
          }
        }
      }
    }
  }
  
  return null;
}

// 保存网络请求 Token
function saveNetworkToken(url, method, token) {
  if (token && chrome && chrome.runtime) {
    chrome.runtime.sendMessage({
      action: 'saveNetworkToken',
      url: url,
      method: method,
      token: token
    }).catch(() => {
      // 忽略错误
    });
  }
}

// 拦截 fetch 请求
const originalFetch = window.fetch;
window.fetch = function(...args) {
  const [url, options = {}] = args;
  const method = options.method || 'GET';
  const headers = options.headers || {};
  
  const token = extractTokenFromHeaders(headers);
  if (token) {
    const urlString = typeof url === 'string' ? url : url.url || url.toString();
    saveNetworkToken(urlString, method, token);
  }
  
  return originalFetch.apply(this, args);
};

// 拦截 XMLHttpRequest
const originalXHROpen = XMLHttpRequest.prototype.open;
const originalXHRSend = XMLHttpRequest.prototype.send;

XMLHttpRequest.prototype.open = function(method, url, ...rest) {
  this._method = method;
  this._url = url;
  return originalXHROpen.apply(this, [method, url, ...rest]);
};

XMLHttpRequest.prototype.send = function(...args) {
  if (this._url) {
    const headers = {};
    // 尝试获取请求头（某些情况下可能无法访问）
    try {
      const authHeader = this.getRequestHeader('Authorization') || this.getRequestHeader('authorization');
      if (authHeader) {
        headers['authorization'] = authHeader;
      }
    } catch (e) {
      // 无法访问请求头，跳过
    }
    
    const token = extractTokenFromHeaders(headers);
    if (token) {
      saveNetworkToken(this._url, this._method || 'GET', token);
    }
  }
  
  return originalXHRSend.apply(this, args);
};
