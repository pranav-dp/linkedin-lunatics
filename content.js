// Content script for LinkedIn Cringe Blocker extension

let isProcessing = false;
let postQueue = [];
let settings = {};
let stats = { hidden: 0, processed: 0 };

// Initialize the extension
async function initialize() {
  // Load settings
  settings = await chrome.storage.sync.get([
    'selectedProvider', 
    'openaiKey', 
    'geminiKey', 
    'anthropicKey',
    'batchSize',
    'enabled'
  ]);
  
  // Set defaults
  settings.batchSize = settings.batchSize || 10;
  settings.enabled = settings.enabled !== false; // Default to true
  settings.selectedProvider = settings.selectedProvider || 'openai';
  
  if (settings.enabled) {
    console.log('LinkedIn Cringe Blocker initialized');
    startProcessing();
  }
}

// Start the main processing loop
function startProcessing() {
  // Initial scan
  scanForPosts();
  
  // Set up mutation observer for infinite scroll
  const observer = new MutationObserver((mutations) => {
    let shouldScan = false;
    mutations.forEach((mutation) => {
      if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
        // Check if new posts were added
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            if (node.matches && (
              node.matches('div.feed-shared-update-v2') || 
              node.matches('div.feed-shared-update') ||
              node.querySelector('div.feed-shared-update-v2, div.feed-shared-update')
            )) {
              shouldScan = true;
            }
          }
        });
      }
    });
    
    if (shouldScan) {
      // Debounce scanning to avoid excessive API calls
      clearTimeout(window.linkedinScanTimeout);
      window.linkedinScanTimeout = setTimeout(scanForPosts, 1000);
    }
  });
  
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
  
  // Process queue periodically
  setInterval(processQueue, 2000);
}

// Scan for new LinkedIn posts
function scanForPosts() {
  const postSelectors = [
    'div.feed-shared-update-v2',
    'div.feed-shared-update',
    'div[data-urn*="urn:li:activity"]'
  ];
  
  let posts = [];
  postSelectors.forEach(selector => {
    const elements = document.querySelectorAll(selector);
    posts = posts.concat(Array.from(elements));
  });
  
  posts.forEach(post => {
    if (!post.dataset.cringeChecked) {
      post.dataset.cringeChecked = "pending";
      
      const text = extractPostText(post);
      if (text && text.length > 10) { // Only process posts with meaningful content
        postQueue.push({
          element: post,
          text: text,
          id: generatePostId(post)
        });
      }
    }
  });
  
  console.log(`Found ${postQueue.length} posts in queue`);
}

// Extract text content from a LinkedIn post
function extractPostText(postElement) {
  try {
    // Try multiple selectors for post content
    const contentSelectors = [
      '.feed-shared-text__text-view',
      '.feed-shared-update-v2__description',
      '.feed-shared-text',
      '.feed-shared-update-v2__commentary',
      '[data-test-id="main-feed-activity-card"] .break-words',
      '.update-components-text'
    ];
    
    let text = '';
    
    for (const selector of contentSelectors) {
      const element = postElement.querySelector(selector);
      if (element) {
        text = element.innerText || element.textContent || '';
        if (text.length > 10) break;
      }
    }
    
    // If no specific content found, get all text but filter out common UI elements
    if (!text || text.length < 10) {
      text = postElement.innerText || postElement.textContent || '';
      
      // Remove common LinkedIn UI text
      const uiTexts = [
        'Like', 'Comment', 'Share', 'Send', 'React', 'Repost',
        'connections', 'followers', 'ago', 'hours', 'minutes',
        'See more', 'See less', 'Show more', 'Show less'
      ];
      
      uiTexts.forEach(uiText => {
        text = text.replace(new RegExp(uiText, 'gi'), '');
      });
    }
    
    return text.trim().substring(0, 1000); // Limit text length
  } catch (error) {
    console.error('Error extracting post text:', error);
    return '';
  }
}

// Generate a unique ID for a post
function generatePostId(postElement) {
  // Try to get LinkedIn's data attributes first
  const urn = postElement.getAttribute('data-urn') || 
              postElement.getAttribute('data-activity-urn') ||
              postElement.getAttribute('data-id');
  
  if (urn) return urn;
  
  // Fallback to text-based hash
  const text = extractPostText(postElement);
  return btoa(text.substring(0, 100)).replace(/[^a-zA-Z0-9]/g, '').substring(0, 20);
}

// Process the queue of posts
async function processQueue() {
  if (isProcessing || postQueue.length === 0) return;
  
  // Check if we have API key
  const provider = settings.selectedProvider || 'openai';
  let apiKey;
  switch (provider) {
    case 'openai':
      apiKey = settings.openaiKey;
      break;
    case 'gemini':
      apiKey = settings.geminiKey;
      break;
    case 'anthropic':
      apiKey = settings.anthropicKey;
      break;
  }
  
  if (!apiKey) {
    console.log('No API key found, skipping classification');
    return;
  }
  
  isProcessing = true;
  
  try {
    // Take a batch from the queue
    const batchSize = Math.min(settings.batchSize, postQueue.length);
    const batch = postQueue.splice(0, batchSize);
    
    console.log(`Processing batch of ${batch.length} posts`);
    
    // Send to background script for classification
    const response = await chrome.runtime.sendMessage({
      action: 'classify-posts',
      posts: batch.map(post => ({ text: post.text })),
      provider: provider,
      apiKey: apiKey
    });
    
    if (response.success) {
      // Process classifications
      response.classifications.forEach((classification, index) => {
        if (index < batch.length) {
          const post = batch[index];
          post.element.dataset.cringeChecked = "true";
          
          if (classification.label === 'cringe') {
            hidePost(post.element, post.text);
            stats.hidden++;
          }
          stats.processed++;
        }
      });
      
      console.log(`Processed ${batch.length} posts. Hidden: ${stats.hidden}, Total processed: ${stats.processed}`);
      updateBadge();
    } else {
      console.error('Classification failed:', response.error);
      // Mark posts as checked to avoid reprocessing
      batch.forEach(post => {
        post.element.dataset.cringeChecked = "error";
      });
    }
  } catch (error) {
    console.error('Error processing queue:', error);
  } finally {
    isProcessing = false;
  }
}

// Hide a cringe post
function hidePost(postElement, text) {
  try {
    // Add a smooth fade-out animation
    postElement.style.transition = 'opacity 0.5s ease, height 0.5s ease, margin 0.5s ease';
    postElement.style.opacity = '0';
    
    setTimeout(() => {
      postElement.style.height = '0';
      postElement.style.margin = '0';
      postElement.style.padding = '0';
      postElement.style.overflow = 'hidden';
      
      setTimeout(() => {
        postElement.style.display = 'none';
      }, 500);
    }, 500);
    
    console.log('Hidden cringe post:', text.substring(0, 100) + '...');
  } catch (error) {
    console.error('Error hiding post:', error);
  }
}

// Update extension badge with hidden count
function updateBadge() {
  chrome.runtime.sendMessage({
    action: 'update-badge',
    count: stats.hidden
  }).catch(() => {
    // Ignore errors if popup is not open
  });
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'get-stats') {
    sendResponse(stats);
  } else if (request.action === 'toggle-enabled') {
    settings.enabled = request.enabled;
    if (settings.enabled) {
      startProcessing();
    }
    sendResponse({ success: true });
  } else if (request.action === 'reset-stats') {
    stats = { hidden: 0, processed: 0 };
    updateBadge();
    sendResponse({ success: true });
  }
});

// Listen for storage changes
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'sync') {
    // Reload settings
    chrome.storage.sync.get([
      'selectedProvider', 
      'openaiKey', 
      'geminiKey', 
      'anthropicKey',
      'batchSize',
      'enabled'
    ]).then(newSettings => {
      settings = newSettings;
      settings.batchSize = settings.batchSize || 10;
      settings.enabled = settings.enabled !== false;
      settings.selectedProvider = settings.selectedProvider || 'openai';
    });
  }
});

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initialize);
} else {
  initialize();
}

// Also initialize on page navigation (LinkedIn is a SPA)
let currentUrl = location.href;
new MutationObserver(() => {
  if (location.href !== currentUrl) {
    currentUrl = location.href;
    setTimeout(initialize, 1000); // Delay to let LinkedIn load
  }
}).observe(document, { subtree: true, childList: true });
