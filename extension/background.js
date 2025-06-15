// Twitter Content Filter - Background Service Worker
chrome.runtime.onInstalled.addListener(() => {
  console.log('Twitter Content Filter installed');
  
  // Initialize default settings
  chrome.storage.local.set({
    filterKeywords: ['Enes Batur', 'specific_creator'],
    filteringEnabled: true,
    debugMode: false,
    filteredCount: 0,
    performanceStats: {
      processingTime: '0ms',
      cpuUsage: '< 1%',
      performanceScore: 'Excellent'
    }
  });
});

// Handle extension icon click
chrome.action.onClicked.addListener((tab) => {
  // Popup will handle this, but we can add additional logic here if needed
});

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'updateStats') {
    // Update stored stats
    chrome.storage.local.set({
      filteredCount: message.filteredCount,
      performanceStats: message.performanceStats
    });
  }
});