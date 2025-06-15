// Twitter Content Filter - Content Script
(function() {
  'use strict';

  let filterKeywords = [];
  let filteringEnabled = true;
  let debugMode = false;
  let filteredCount = 0;
  let observer = null;

  // Performance tracking
  let performanceStats = {
    processingTime: 0,
    cpuUsage: '< 1%',
    performanceScore: 'Excellent'
  };

  // Load settings from chrome storage
  async function loadSettings() {
    try {
      const result = await chrome.storage.local.get(['filterKeywords', 'filteringEnabled', 'debugMode']);
      filterKeywords = result.filterKeywords || ['Enes Batur', 'specific_creator'];
      filteringEnabled = result.filteringEnabled !== false;
      debugMode = result.debugMode || false;
      
      if (debugMode) {
        console.log('[Twitter Filter] Settings loaded:', { filterKeywords, filteringEnabled });
      }
    } catch (error) {
      console.error('[Twitter Filter] Error loading settings:', error);
    }
  }

  // Save settings to chrome storage
  async function saveSettings() {
    try {
      await chrome.storage.local.set({
        filterKeywords,
        filteringEnabled,
        debugMode,
        filteredCount,
        performanceStats
      });
    } catch (error) {
      console.error('[Twitter Filter] Error saving settings:', error);
    }
  }

  // Check if text contains any blocked keywords
  function containsBlockedKeyword(text) {
    if (!text || !filteringEnabled) return false;
    
    const lowerText = text.toLowerCase();
    return filterKeywords.some(keyword => 
      lowerText.includes(keyword.toLowerCase())
    );
  }

  // Extract text content from tweet element
  function extractTweetText(tweetElement) {
    const textElements = tweetElement.querySelectorAll('[data-testid="tweetText"]');
    const usernames = tweetElement.querySelectorAll('[data-testid="User-Name"]');
    
    let text = '';
    
    // Get tweet text
    textElements.forEach(el => {
      text += ' ' + el.textContent;
    });
    
    // Get username and display name
    usernames.forEach(el => {
      text += ' ' + el.textContent;
    });
    
    // Check for YouTube links
    const links = tweetElement.querySelectorAll('a[href*="youtube.com"], a[href*="youtu.be"]');
    links.forEach(link => {
      text += ' ' + link.textContent + ' ' + link.href;
    });
    
    return text.trim();
  }

  // Hide tweet element
  function hideTweet(tweetElement, reason = 'Blocked keyword detected') {
    if (tweetElement.dataset.twitterFilterHidden === 'true') return;
    
    tweetElement.dataset.twitterFilterHidden = 'true';
    tweetElement.style.display = 'none';
    
    // Create filtered message
    const filteredDiv = document.createElement('div');
    filteredDiv.className = 'twitter-filter-hidden';
    filteredDiv.innerHTML = `
      <div style="
        padding: 16px;
        margin: 8px 0;
        background: #fef2f2;
        border: 1px solid #fecaca;
        border-left: 4px solid #ef4444;
        border-radius: 8px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      ">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="#ef4444">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
            <span style="color: #dc2626; font-weight: 500; font-size: 14px;">Content Filtered</span>
          </div>
          <button class="show-anyway-btn" style="
            background: #6b7280;
            color: white;
            border: none;
            padding: 4px 12px;
            border-radius: 4px;
            font-size: 12px;
            cursor: pointer;
            font-weight: 500;
          ">Show Anyway</button>
        </div>
        <p style="margin: 8px 0 0 0; color: #7f1d1d; font-size: 12px;">${reason}</p>
      </div>
    `;
    
    // Add show anyway functionality
    const showBtn = filteredDiv.querySelector('.show-anyway-btn');
    showBtn.addEventListener('click', () => {
      tweetElement.style.display = '';
      filteredDiv.remove();
    });
    
    tweetElement.parentNode.insertBefore(filteredDiv, tweetElement);
    filteredCount++;
    
    if (debugMode) {
      console.log('[Twitter Filter] Tweet hidden:', reason);
    }
  }

  // Process tweets in the timeline
  function processTweets() {
    const startTime = performance.now();
    
    // Twitter uses various selectors for tweets, try multiple patterns
    const tweetSelectors = [
      '[data-testid="tweet"]',
      '[data-testid="cellInnerDiv"] article',
      'article[role="article"]'
    ];
    
    let tweets = [];
    for (const selector of tweetSelectors) {
      const found = document.querySelectorAll(selector);
      if (found.length > 0) {
        tweets = Array.from(found);
        break;
      }
    }
    
    tweets.forEach(tweet => {
      if (tweet.dataset.twitterFilterProcessed === 'true') return;
      
      tweet.dataset.twitterFilterProcessed = 'true';
      
      const tweetText = extractTweetText(tweet);
      if (containsBlockedKeyword(tweetText)) {
        hideTweet(tweet, 'Contains blocked keyword');
      }
    });
    
    const endTime = performance.now();
    const processingTime = endTime - startTime;
    
    // Update performance stats
    performanceStats.processingTime = `${processingTime.toFixed(1)}ms`;
    performanceStats.performanceScore = processingTime < 5 ? 'Excellent' : 
                                      processingTime < 10 ? 'Good' : 
                                      processingTime < 20 ? 'Fair' : 'Poor';
    
    if (debugMode && tweets.length > 0) {
      console.log(`[Twitter Filter] Processed ${tweets.length} tweets in ${processingTime.toFixed(1)}ms`);
    }
  }

  // Initialize content filter
  async function initializeFilter() {
    await loadSettings();
    
    // Process existing tweets
    processTweets();
    
    // Set up mutation observer for new tweets
    observer = new MutationObserver((mutations) => {
      let shouldProcess = false;
      
      mutations.forEach(mutation => {
        if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
          mutation.addedNodes.forEach(node => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              // Check if new tweets were added
              if (node.querySelector && (
                node.querySelector('[data-testid="tweet"]') ||
                node.querySelector('article[role="article"]') ||
                node.matches('[data-testid="tweet"]') ||
                node.matches('article[role="article"]')
              )) {
                shouldProcess = true;
              }
            }
          });
        }
      });
      
      if (shouldProcess) {
        // Debounce processing to avoid excessive calls
        clearTimeout(window.twitterFilterTimeout);
        window.twitterFilterTimeout = setTimeout(processTweets, 100);
      }
    });
    
    // Start observing
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
    
    if (debugMode) {
      console.log('[Twitter Filter] Content filter initialized');
    }
  }

  // Listen for messages from popup
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    switch (message.action) {
      case 'updateSettings':
        filterKeywords = message.keywords || [];
        filteringEnabled = message.enabled !== false;
        debugMode = message.debug || false;
        saveSettings();
        
        // Refresh all tweets
        document.querySelectorAll('[data-twitter-filter-processed="true"]').forEach(tweet => {
          tweet.dataset.twitterFilterProcessed = 'false';
        });
        document.querySelectorAll('.twitter-filter-hidden').forEach(el => el.remove());
        document.querySelectorAll('[data-twitter-filter-hidden="true"]').forEach(tweet => {
          tweet.style.display = '';
          tweet.dataset.twitterFilterHidden = 'false';
        });
        
        filteredCount = 0;
        processTweets();
        break;
        
      case 'getStats':
        sendResponse({
          filteredCount,
          performanceStats,
          filterKeywords,
          filteringEnabled,
          debugMode
        });
        break;
    }
  });

  // Wait for page to load, then initialize
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeFilter);
  } else {
    // Page already loaded
    setTimeout(initializeFilter, 1000);
  }

  // Save stats periodically
  setInterval(() => {
    saveSettings();
  }, 30000);

})();