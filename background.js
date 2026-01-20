// Background Service Worker - 处理后台任务和 Token 存储

// 安装时的初始化
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('Token Copy Extension installed');
    // 可以在这里设置默认配置
    chrome.storage.local.set({
      settings: {
        autoDetect: true,
        showNotifications: true
      }
    });
  } else if (details.reason === 'update') {
    console.log('Token Copy Extension updated');
  }
});

// 监听来自 popup 或 content script 的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'saveToken') {
    saveToken(request.token).then(() => {
      sendResponse({ success: true });
    });
    return true; // 保持消息通道开放
  } else if (request.action === 'getSavedTokens') {
    getSavedTokens().then(tokens => {
      sendResponse({ success: true, tokens });
    });
    return true;
  } else if (request.action === 'copyToken') {
    // 复制 Token 到剪贴板（通过 content script）
    copyTokenToClipboard(request.token, sender.tab.id).then(() => {
      sendResponse({ success: true });
    });
    return true;
  } else if (request.action === 'saveNetworkToken') {
    saveNetworkToken(request.url, request.method, request.token).then(() => {
      sendResponse({ success: true });
    });
    return true;
  }
});

// 保存 Token
async function saveToken(token) {
  try {
    const result = await chrome.storage.local.get(['savedTokens']);
    const savedTokens = result.savedTokens || [];
    
    // 避免重复保存
    if (!savedTokens.find(t => t.value === token.value && t.key === token.key)) {
      savedTokens.push({
        ...token,
        savedAt: new Date().toISOString()
      });
      
      // 只保留最近 100 个
      if (savedTokens.length > 100) {
        savedTokens.shift();
      }
      
      await chrome.storage.local.set({ savedTokens });
    }
  } catch (error) {
    console.error('Error saving token:', error);
  }
}

// 获取保存的 Token
async function getSavedTokens() {
  try {
    const result = await chrome.storage.local.get(['savedTokens']);
    return result.savedTokens || [];
  } catch (error) {
    console.error('Error getting saved tokens:', error);
    return [];
  }
}

// 复制 Token 到剪贴板（通过 content script）
async function copyTokenToClipboard(token, tabId) {
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      func: (text) => {
        navigator.clipboard.writeText(text).catch(() => {
          // 降级方案
          const textarea = document.createElement('textarea');
          textarea.value = text;
          textarea.style.position = 'fixed';
          textarea.style.opacity = '0';
          document.body.appendChild(textarea);
          textarea.select();
          document.execCommand('copy');
          document.body.removeChild(textarea);
        });
      },
      args: [token]
    });
  } catch (error) {
    console.error('Error copying token:', error);
  }
}

// 保存网络请求 Token
async function saveNetworkToken(url, method, token) {
  try {
    const result = await chrome.storage.local.get(['networkTokens']);
    const networkTokens = result.networkTokens || [];
    
    // 避免重复保存相同的 token（相同 URL 和 token）
    const isDuplicate = networkTokens.some(
      item => item.url === url && item.token === token
    );
    
    if (!isDuplicate) {
      networkTokens.push({
        url: url,
        method: method,
        token: token,
        timestamp: Date.now()
      });
      
      // 只保留最近 50 条记录
      if (networkTokens.length > 50) {
        networkTokens.shift();
      }
      
      await chrome.storage.local.set({ networkTokens });
    }
  } catch (error) {
    console.error('Error saving network token:', error);
  }
}

// 监听标签页更新（可选：自动检测 Token）
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    // 可以在这里添加自动检测逻辑
    // 注意：这可能会影响性能，建议作为可选功能
  }
});
