// Popup script for LinkedIn Cringe Blocker extension

document.addEventListener('DOMContentLoaded', async () => {
  const settingsBtn = document.getElementById('settingsBtn');
  const currentProvider = document.getElementById('currentProvider');
  const connectionStatus = document.getElementById('connectionStatus');
  const hiddenCount = document.getElementById('hiddenCount');
  const processedCount = document.getElementById('processedCount');
  const enableToggle = document.getElementById('enableToggle');
  const batchSlider = document.getElementById('batchSlider');
  const batchValue = document.getElementById('batchValue');
  const resetStatsBtn = document.getElementById('resetStatsBtn');

  // Load current settings and stats
  await updateStatus();
  await updateStats();

  // Settings button click
  settingsBtn.addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });

  // Enable toggle change
  enableToggle.addEventListener('change', async () => {
    const enabled = enableToggle.checked;
    await chrome.storage.sync.set({ enabled });
    
    // Send message to content script
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab.url.includes('linkedin.com')) {
        await chrome.tabs.sendMessage(tab.id, { 
          action: 'toggle-enabled', 
          enabled 
        });
      }
    } catch (error) {
      console.error('Error sending toggle message:', error);
    }
  });

  // Batch size slider change
  batchSlider.addEventListener('input', () => {
    const value = batchSlider.value;
    batchValue.textContent = value;
  });

  batchSlider.addEventListener('change', async () => {
    const batchSize = parseInt(batchSlider.value);
    await chrome.storage.sync.set({ batchSize });
    showNotification('Batch size updated', 'success');
  });

  // Reset stats button
  resetStatsBtn.addEventListener('click', async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab.url.includes('linkedin.com')) {
        await chrome.tabs.sendMessage(tab.id, { action: 'reset-stats' });
        await updateStats();
        showNotification('Stats reset successfully', 'success');
      } else {
        showNotification('Please navigate to LinkedIn first', 'error');
      }
    } catch (error) {
      console.error('Error resetting stats:', error);
      showNotification('Failed to reset stats', 'error');
    }
  });

  // Update status display
  async function updateStatus() {
    try {
      const settings = await chrome.storage.sync.get([
        'selectedProvider', 
        'openaiKey', 
        'geminiKey', 
        'anthropicKey',
        'enabled',
        'batchSize'
      ]);

      const provider = settings.selectedProvider || 'openai';
      currentProvider.textContent = getProviderDisplayName(provider);

      // Update enable toggle
      enableToggle.checked = settings.enabled !== false;

      // Update batch size
      const batchSize = settings.batchSize || 10;
      batchSlider.value = batchSize;
      batchValue.textContent = batchSize;

      // Check if API key exists for selected provider
      let hasApiKey = false;
      switch (provider) {
        case 'openai':
          hasApiKey = !!settings.openaiKey;
          break;
        case 'gemini':
          hasApiKey = !!settings.geminiKey;
          break;
        case 'anthropic':
          hasApiKey = !!settings.anthropicKey;
          break;
      }

      // Update connection status with smooth transition
      connectionStatus.style.opacity = '0.5';
      
      setTimeout(() => {
        if (hasApiKey) {
          connectionStatus.className = 'connection-status status-connected';
          connectionStatus.innerHTML = '<div class="status-dot"></div>';
        } else {
          connectionStatus.className = 'connection-status status-disconnected';
          connectionStatus.innerHTML = '<div class="status-dot"></div>';
        }
        connectionStatus.style.opacity = '1';
      }, 150);
      
    } catch (error) {
      console.error('Error loading settings:', error);
      showError('Failed to load settings');
    }
  }

  // Update stats display
  async function updateStats() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab.url.includes('linkedin.com')) {
        const response = await chrome.tabs.sendMessage(tab.id, { action: 'get-stats' });
        if (response) {
          hiddenCount.textContent = response.hidden || 0;
          processedCount.textContent = response.processed || 0;
        }
      } else {
        hiddenCount.textContent = '0';
        processedCount.textContent = '0';
      }
    } catch (error) {
      // Content script might not be loaded yet
      hiddenCount.textContent = '0';
      processedCount.textContent = '0';
    }
  }

  // Get display name for provider
  function getProviderDisplayName(provider) {
    switch (provider) {
      case 'openai':
        return 'OpenAI GPT';
      case 'gemini':
        return 'Google Gemini';
      case 'anthropic':
        return 'Anthropic Claude';
      default:
        return 'Unknown';
    }
  }

  // Show notification
  function showNotification(message, type = 'info') {
    // Remove existing notification
    const existing = document.querySelector('.notification');
    if (existing) {
      existing.remove();
    }

    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.style.cssText = `
      position: fixed;
      top: 10px;
      left: 10px;
      right: 10px;
      padding: 12px 16px;
      border-radius: 8px;
      color: white;
      font-size: 13px;
      font-weight: 500;
      z-index: 1000;
      animation: slideIn 0.3s ease;
      ${type === 'success' ? 'background: linear-gradient(135deg, #10b981, #059669);' : ''}
      ${type === 'error' ? 'background: linear-gradient(135deg, #ef4444, #dc2626);' : ''}
      ${type === 'info' ? 'background: linear-gradient(135deg, #3b82f6, #2563eb);' : ''}
    `;
    
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.style.animation = 'slideIn 0.3s ease reverse';
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }

  // Show error message
  function showError(message) {
    showNotification(message, 'error');
  }

  // Listen for storage changes to update status
  chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'sync') {
      updateStatus();
    }
  });

  // Update stats periodically
  setInterval(updateStats, 2000);
});
