// Test script to validate LinkedIn Cringe Blocker extension
// Run this in the browser console on LinkedIn to test functionality

console.log('🚫 LinkedIn Cringe Blocker - Test Script');

// Test 1: Check if extension files are loaded
function testExtensionLoaded() {
  console.log('\n📋 Test 1: Extension Loading');
  
  // Check if content script is loaded
  if (typeof window.linkedinScanTimeout !== 'undefined' || 
      document.querySelector('[data-cringe-checked]')) {
    console.log('✅ Content script appears to be loaded');
  } else {
    console.log('❌ Content script not detected');
  }
}

// Test 2: Check LinkedIn post detection
function testPostDetection() {
  console.log('\n📋 Test 2: Post Detection');
  
  const selectors = [
    'div.feed-shared-update-v2',
    'div.feed-shared-update',
    'div[data-urn*="urn:li:activity"]'
  ];
  
  let totalPosts = 0;
  selectors.forEach(selector => {
    const posts = document.querySelectorAll(selector);
    console.log(`${selector}: ${posts.length} posts found`);
    totalPosts += posts.length;
  });
  
  if (totalPosts > 0) {
    console.log(`✅ Found ${totalPosts} total posts`);
  } else {
    console.log('❌ No posts found - make sure you\'re on the LinkedIn feed');
  }
  
  return totalPosts;
}

// Test 3: Test text extraction
function testTextExtraction() {
  console.log('\n📋 Test 3: Text Extraction');
  
  const posts = document.querySelectorAll('div.feed-shared-update-v2, div.feed-shared-update');
  if (posts.length === 0) {
    console.log('❌ No posts to test text extraction');
    return;
  }
  
  const firstPost = posts[0];
  const contentSelectors = [
    '.feed-shared-text__text-view',
    '.feed-shared-update-v2__description',
    '.feed-shared-text',
    '.feed-shared-update-v2__commentary',
    '[data-test-id="main-feed-activity-card"] .break-words',
    '.update-components-text'
  ];
  
  let extractedText = '';
  for (const selector of contentSelectors) {
    const element = firstPost.querySelector(selector);
    if (element) {
      extractedText = element.innerText || element.textContent || '';
      if (extractedText.length > 10) {
        console.log(`✅ Text extracted using selector: ${selector}`);
        console.log(`📝 Sample text: "${extractedText.substring(0, 100)}..."`);
        break;
      }
    }
  }
  
  if (!extractedText) {
    console.log('❌ Could not extract text from posts');
  }
}

// Test 4: Check extension storage
async function testExtensionStorage() {
  console.log('\n📋 Test 4: Extension Storage');
  
  try {
    // This will only work if we're in the extension context
    const settings = await chrome.storage.sync.get([
      'selectedProvider',
      'batchSize',
      'enabled'
    ]);
    
    console.log('✅ Extension storage accessible');
    console.log('⚙️ Current settings:', settings);
  } catch (error) {
    console.log('❌ Cannot access extension storage (normal if running in page context)');
  }
}

// Test 5: Simulate cringe detection
function testCringeDetection() {
  console.log('\n📋 Test 5: Cringe Detection Simulation');
  
  const testPosts = [
    "Just closed a 7-figure deal while drinking my morning coffee ☕ #hustle #blessed #entrepreneur",
    "Sharing some insights from our latest product launch and user feedback analysis.",
    "Rise and grind! 💪 Another day, another opportunity to be a 10x developer! Who's with me? #bossbabe #motivation",
    "Excited to announce my promotion to Senior Software Engineer. Grateful for the team's support.",
    "LinkedIn taught me that EVERY post needs to start with 'LinkedIn taught me' 🤔 #meta #inspiration"
  ];
  
  console.log('🧪 Sample posts for classification:');
  testPosts.forEach((post, index) => {
    const isCringe = post.includes('10x') || post.includes('rise and grind') || 
                     post.includes('boss babe') || post.includes('#blessed') ||
                     post.includes('7-figure') || post.includes('LinkedIn taught me');
    
    console.log(`${index + 1}. ${isCringe ? '🚫 CRINGE' : '✅ NORMAL'}: "${post.substring(0, 60)}..."`);
  });
}

// Run all tests
async function runAllTests() {
  console.log('🚀 Starting LinkedIn Cringe Blocker Tests...\n');
  
  testExtensionLoaded();
  const postCount = testPostDetection();
  
  if (postCount > 0) {
    testTextExtraction();
  }
  
  await testExtensionStorage();
  testCringeDetection();
  
  console.log('\n✨ Test completed! Check results above.');
  console.log('\n💡 To test the full extension:');
  console.log('1. Make sure you have an API key configured');
  console.log('2. Enable the extension in the popup');
  console.log('3. Scroll through LinkedIn and watch for posts being hidden');
  console.log('4. Check the popup for statistics');
}

// Auto-run tests
runAllTests();

// Export test functions for manual use
window.linkedinCringeBlockerTests = {
  runAllTests,
  testExtensionLoaded,
  testPostDetection,
  testTextExtraction,
  testExtensionStorage,
  testCringeDetection
};
