// Modern Twitter Filter Pro - Popup Script
document.addEventListener('DOMContentLoaded', function() {
  let settings = {};
  let currentTab = 'keywords';

  // Load current settings with enhanced debugging
  async function loadSettings() {
    try {
      // Get all storage data for debugging
      const allData = await chrome.storage.local.get(null);
      console.log('All Chrome storage data:', allData);
      
      const result = await chrome.storage.local.get([
        'filterKeywords', 
        'blockedCommunities',
        'filteringEnabled', 
        'debugMode',
        'filteredCount',
        'performanceStats',
        'ocrEnabled',
        'speechToTextEnabled',
        'confidenceThreshold',
        'openaiApiKey',
        'ocrDetections',
        'videoDetections',
        'avgConfidence',
        'premiumTier',
        'serverUrl'
      ]);
      
      // Only set default keywords if none exist at all
      let keywords = result.filterKeywords;
      if (!keywords || !Array.isArray(keywords)) {
        keywords = [];
        console.log('No keywords found in storage, initializing empty array');
      } else {
        console.log('Found keywords in storage:', keywords);
      }

      // Initialize blocked communities
      let communities = result.blockedCommunities;
      if (!communities || !Array.isArray(communities)) {
        communities = [];
        console.log('No communities found in storage, initializing empty array');
      } else {
        console.log('Found communities in storage:', communities);
      }
      
      settings = {
        filterKeywords: keywords,
        blockedCommunities: communities,
        filteringEnabled: result.filteringEnabled !== false,
        debugMode: result.debugMode || false,
        filteredCount: result.filteredCount || 0,
        ocrEnabled: result.ocrEnabled !== false,
        speechToTextEnabled: result.speechToTextEnabled !== false,
        confidenceThreshold: result.confidenceThreshold || 0.9,
        openaiApiKey: result.openaiApiKey || '',
        ocrDetections: result.ocrDetections || 0,
        videoDetections: result.videoDetections || 0,
        avgConfidence: result.avgConfidence || 0,
        premiumTier: result.premiumTier || false,
        serverUrl: result.serverUrl || 'http://localhost:5000',
        performanceStats: result.performanceStats || {
          processingTime: '0ms',
          cpuUsage: '< 1%',
          performanceScore: 'Excellent'
        }
      };
      
      console.log('Final loaded settings:', settings);
      return settings;
    } catch (error) {
      console.error('Error loading settings:', error);
      // Return default settings on error
      settings = {
        filterKeywords: [],
        blockedCommunities: [],
        filteringEnabled: true,
        debugMode: false,
        filteredCount: 0,
        ocrEnabled: true,
        speechToTextEnabled: true,
        confidenceThreshold: 0.9,
        openaiApiKey: '',
        ocrDetections: 0,
        videoDetections: 0,
        avgConfidence: 0,
        performanceStats: {
          processingTime: '0ms',
          cpuUsage: '< 1%',
          performanceScore: 'Excellent'
        }
      };
      return settings;
    }
  }

  // Save settings with enhanced error handling
  async function saveSettings() {
    try {
      console.log('Saving settings:', settings);
      
      // Ensure filterKeywords is properly formatted
      const dataToSave = {
        ...settings,
        filterKeywords: Array.isArray(settings.filterKeywords) ? settings.filterKeywords : []
      };
      
      await chrome.storage.local.set(dataToSave);
      
      // Verify the save worked
      const verification = await chrome.storage.local.get(['filterKeywords']);
      console.log('Verified saved keywords:', verification.filterKeywords);
      
      // Double check that the data persists
      if (JSON.stringify(verification.filterKeywords) !== JSON.stringify(settings.filterKeywords)) {
        console.error('Storage verification failed!');
        throw new Error('Keywords not saved properly');
      }
      
    } catch (error) {
      console.error('Error saving settings:', error);
      throw error;
    }
  }

  // Initialize tabs
  function initializeTabs() {
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
      button.addEventListener('click', () => {
        const tabName = button.dataset.tab;
        
        // Update button states
        tabButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        // Update content visibility
        tabContents.forEach(content => content.classList.remove('active'));
        document.getElementById(`${tabName}-tab`).classList.add('active');
        
        currentTab = tabName;
      });
    });
  }

  // Update UI
  function updateUI() {
    // Filter tab
    document.getElementById('filtering-enabled').checked = settings.filteringEnabled;
    document.getElementById('processing-time').textContent = settings.performanceStats.processingTime;
    document.getElementById('performance-score').textContent = settings.performanceStats.performanceScore;
    
    // OCR & Video tab
    document.getElementById('ocr-enabled').checked = settings.ocrEnabled;
    document.getElementById('speech-enabled').checked = settings.speechToTextEnabled;
    document.getElementById('confidence-slider').value = settings.confidenceThreshold;
    document.getElementById('confidence-value').textContent = Math.round(settings.confidenceThreshold * 100) + '%';
    
    // Settings tab
    document.getElementById('debug-mode').checked = settings.debugMode;
    
    // Update API status
    updateApiStatus();
    
    // Update status indicator
    updateStatusIndicator();
    
    // Render keywords, communities and stats
    renderKeywordsList();
    renderCommunitiesList();
    updateStats();
  }

  // Update status indicator
  function updateStatusIndicator() {
    const statusDot = document.querySelector('.dot');
    const statusText = document.getElementById('status-text');
    
    if (settings.filteringEnabled) {
      statusDot.classList.add('active');
      statusText.textContent = 'Active';
    } else {
      statusDot.classList.remove('active');
      statusText.textContent = 'Inactive';
    }
  }

  // Update API status
  function updateApiStatus() {
    const statusDot = document.querySelector('#api-status .status-dot');
    const statusText = document.getElementById('api-status-text');
    
    if (settings.openaiApiKey) {
      statusDot.classList.add('connected');
      statusText.textContent = 'API key configured';
    } else {
      statusDot.classList.remove('connected');
      statusText.textContent = 'API key not configured';
    }
  }

  // Render keywords list
  function renderKeywordsList() {
    const container = document.getElementById('keywords-list');
    if (!container) {
      console.error('Keywords list container not found');
      return;
    }
    
    container.innerHTML = '';
    
    if (!settings.filterKeywords || settings.filterKeywords.length === 0) {
      container.innerHTML = '<div style="color: #666; font-size: 12px; padding: 8px;">No keywords added yet</div>';
      return;
    }
    
    settings.filterKeywords.forEach((keyword, index) => {
      const item = document.createElement('div');
      item.className = 'keyword-item';
      item.innerHTML = `
        <span class="keyword-text">${keyword}</span>
        <button class="remove-keyword" data-index="${index}">Remove</button>
      `;
      container.appendChild(item);
    });
    
    // Add event listeners for remove buttons
    document.querySelectorAll('.remove-keyword').forEach(button => {
      button.addEventListener('click', function() {
        const index = parseInt(this.dataset.index);
        removeKeyword(index);
      });
    });
    
    console.log('Rendered keywords:', settings.filterKeywords);
  }

  // Render communities list
  function renderCommunitiesList() {
    const container = document.getElementById('communities-list');
    if (!container) {
      console.error('Communities list container not found');
      return;
    }
    
    container.innerHTML = '';
    
    if (!settings.blockedCommunities || settings.blockedCommunities.length === 0) {
      container.innerHTML = '<div style="color: #666; font-size: 12px; padding: 8px;">No communities blocked yet</div>';
      return;
    }
    
    settings.blockedCommunities.forEach((community, index) => {
      const item = document.createElement('div');
      item.className = 'keyword-item'; // Reuse same styling as keywords
      item.innerHTML = `
        <span class="keyword-text">${community}</span>
        <button class="remove-keyword" data-index="${index}">Remove</button>
      `;
      container.appendChild(item);
    });
    
    // Add event listeners for remove buttons
    container.querySelectorAll('.remove-keyword').forEach(button => {
      button.addEventListener('click', function() {
        const index = parseInt(this.dataset.index);
        removeCommunity(index);
      });
    });
    
    console.log('Rendered communities:', settings.blockedCommunities);
  }

  // Update statistics
  function updateStats() {
    document.getElementById('filtered-count').textContent = settings.filteredCount;
    document.getElementById('ocr-detections').textContent = settings.ocrDetections;
    document.getElementById('video-detections').textContent = settings.videoDetections;
    document.getElementById('avg-confidence').textContent = settings.avgConfidence + '%';
  }

  // Add keyword
  async function addKeyword() {
    const input = document.getElementById('new-keyword');
    const keyword = input.value.trim();
    
    if (keyword) {
      // Ensure filterKeywords is an array
      if (!Array.isArray(settings.filterKeywords)) {
        settings.filterKeywords = [];
      }
      
      // Check if keyword already exists
      if (!settings.filterKeywords.includes(keyword)) {
        settings.filterKeywords.push(keyword);
        console.log('Added keyword:', keyword, 'Total keywords:', settings.filterKeywords);
        
        // Save settings and update UI immediately
        await saveSettings();
        renderKeywordsList();
        
        // Notify content script of keyword changes for instant filtering
        try {
          const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
          if (tab && (tab.url.includes('twitter.com') || tab.url.includes('x.com'))) {
            chrome.tabs.sendMessage(tab.id, {
              action: 'updateSettings',
              settings: settings
            });
          }
        } catch (error) {
          console.log('Could not notify content script:', error);
        }
        
        addActivity(`Added keyword: "${keyword}"`);
      } else {
        console.log('Keyword already exists:', keyword);
      }
      
      input.value = '';
    }
  }

  // Remove keyword
  async function removeKeyword(index) {
    const removedKeyword = settings.filterKeywords[index];
    settings.filterKeywords.splice(index, 1);
    
    // Save settings and update UI immediately
    await saveSettings();
    renderKeywordsList();
    
    // Notify content script of keyword changes for instant filtering
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab && (tab.url.includes('twitter.com') || tab.url.includes('x.com'))) {
        chrome.tabs.sendMessage(tab.id, {
          action: 'updateSettings',
          settings: settings
        });
      }
    } catch (error) {
      console.log('Could not notify content script:', error);
    }
    
    addActivity(`Removed keyword: "${removedKeyword}"`);
  }

  // Add community
  async function addCommunity() {
    const input = document.getElementById('new-community');
    let community = input.value.trim();
    
    if (community) {
      // Ensure blockedCommunities is an array
      if (!Array.isArray(settings.blockedCommunities)) {
        settings.blockedCommunities = [];
      }

      // Extract community name from URL if a link is provided
      if (community.includes('twitter.com/') || community.includes('x.com/')) {
        const match = community.match(/(?:twitter\.com|x\.com)\/i\/communities\/(\d+)/);
        if (match) {
          // For community links, we'll store the community ID and try to get the name
          community = `Community-${match[1]}`;
        } else {
          // Regular profile link - extract username
          const usernameMatch = community.match(/(?:twitter\.com|x\.com)\/([^\/\?]+)/);
          if (usernameMatch) {
            community = usernameMatch[1];
          }
        }
      }
      
      // Check if community already exists
      if (!settings.blockedCommunities.includes(community)) {
        settings.blockedCommunities.push(community);
        console.log('Added community:', community, 'Total communities:', settings.blockedCommunities);
        
        // Save settings and update UI immediately
        await saveSettings();
        renderCommunitiesList();
        
        // Notify content script of community changes for instant filtering
        try {
          const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
          if (tab && (tab.url.includes('twitter.com') || tab.url.includes('x.com'))) {
            chrome.tabs.sendMessage(tab.id, {
              action: 'updateSettings',
              settings: settings
            });
          }
        } catch (error) {
          console.log('Could not notify content script:', error);
        }
        
        addActivity(`Added blocked community: "${community}"`);
      } else {
        console.log('Community already exists:', community);
      }
      
      input.value = '';
    }
  }

  // Remove community
  async function removeCommunity(index) {
    const removedCommunity = settings.blockedCommunities[index];
    settings.blockedCommunities.splice(index, 1);
    
    // Save settings and update UI immediately
    await saveSettings();
    renderCommunitiesList();
    
    // Notify content script of community changes for instant filtering
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab && (tab.url.includes('twitter.com') || tab.url.includes('x.com'))) {
        chrome.tabs.sendMessage(tab.id, {
          action: 'updateSettings',
          settings: settings
        });
      }
    } catch (error) {
      console.log('Could not notify content script:', error);
    }
    
    addActivity(`Removed blocked community: "${removedCommunity}"`);
  }

  // Save API key
  function saveApiKey() {
    const input = document.getElementById('openai-key');
    const apiKey = input.value.trim();
    
    if (apiKey) {
      settings.openaiApiKey = apiKey;
      saveSettings();
      updateApiStatus();
      input.value = '';
      
      // Test API key
      testApiKey(apiKey);
    }
  }

  // Test API key
  async function testApiKey(apiKey) {
    try {
      const response = await fetch('https://api.openai.com/v1/models', {
        headers: {
          'Authorization': `Bearer ${apiKey}`
        }
      });
      
      const statusText = document.getElementById('api-status-text');
      if (response.ok) {
        statusText.textContent = 'API key verified ✓';
      } else {
        statusText.textContent = 'API key invalid';
      }
    } catch (error) {
      document.getElementById('api-status-text').textContent = 'Connection failed';
    }
  }

  // Clear cache
  function clearCache() {
    if (confirm('Clear analysis cache? This will remove stored OCR and video analysis results.')) {
      chrome.runtime.sendMessage({ action: 'clearCache' });
      addActivity('Analysis cache cleared');
    }
  }

  // Export data
  function exportData() {
    const exportData = {
      settings: settings,
      exportDate: new Date().toISOString(),
      version: '2.0.0'
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = 'twitter-filter-data.json';
    a.click();
    
    URL.revokeObjectURL(url);
    addActivity('Filter data exported');
  }

  // Reset settings
  function resetSettings() {
    if (confirm('Reset all settings? This action cannot be undone.')) {
      chrome.storage.local.clear();
      location.reload();
    }
  }

  // Debug storage function to identify keyword persistence issues
  async function debugStorage() {
    try {
      console.log('=== DEBUG STORAGE START ===');
      
      // Get all storage data
      const allData = await chrome.storage.local.get(null);
      console.log('All storage data:', allData);
      
      // Test saving a simple keyword
      const testKeywords = ['test-keyword-' + Date.now()];
      await chrome.storage.local.set({ filterKeywords: testKeywords });
      console.log('Saved test keywords:', testKeywords);
      
      // Immediately read back
      const readBack = await chrome.storage.local.get(['filterKeywords']);
      console.log('Read back keywords:', readBack.filterKeywords);
      
      // Check if they match
      const match = JSON.stringify(testKeywords) === JSON.stringify(readBack.filterKeywords);
      console.log('Storage test passed:', match);
      
      // Clean up test data
      await chrome.storage.local.set({ filterKeywords: settings.filterKeywords });
      
      alert(`Storage Debug:\n- Test passed: ${match}\n- Current keywords: ${settings.filterKeywords.length}\n- Check console for details`);
      
      console.log('=== DEBUG STORAGE END ===');
    } catch (error) {
      console.error('Debug storage error:', error);
      alert('Debug error: ' + error.message);
    }
  }

  // Test community detection function
  async function testCommunityDetection() {
    try {
      console.log('=== COMMUNITY DEBUG START ===');
      
      // Enable debug mode temporarily
      const originalDebug = settings.debugMode;
      settings.debugMode = true;
      await saveSettings();
      
      // Send debug message to content script
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab && (tab.url.includes('twitter.com') || tab.url.includes('x.com'))) {
        chrome.tabs.sendMessage(tab.id, {
          action: 'debugCommunities',
          communities: settings.blockedCommunities
        });
        
        alert(`Community Debug Started!\n- Communities: ${settings.blockedCommunities.length}\n- Check console for detailed logs\n- Visit Twitter to test detection`);
      } else {
        alert('Please open Twitter/X in the current tab to test community detection');
      }
      
      // Restore original debug mode
      settings.debugMode = originalDebug;
      await saveSettings();
      
      console.log('=== COMMUNITY DEBUG END ===');
    } catch (error) {
      console.error('Community debug error:', error);
      alert('Debug error: ' + error.message);
    }
  }

  // Add activity log entry
  function addActivity(action) {
    const log = document.getElementById('activity-log');
    const item = document.createElement('div');
    item.className = 'activity-item';
    item.innerHTML = `
      <span class="time">${new Date().toLocaleTimeString()}</span>
      <span class="action">${action}</span>
    `;
    log.insertBefore(item, log.firstChild);
    
    // Keep only last 10 items
    while (log.children.length > 10) {
      log.removeChild(log.lastChild);
    }
  }

  // Initialize everything
  async function initialize() {
    try {
      await loadSettings();
      console.log('Popup initialized with settings:', settings);
      
      // Initialize empty arrays if none exist
      if (!Array.isArray(settings.filterKeywords)) {
        settings.filterKeywords = [];
        await saveSettings();
      }
      if (!Array.isArray(settings.blockedCommunities)) {
        settings.blockedCommunities = [];
        await saveSettings();
      }
      
      initializeTabs();
      updateUI();
      
      // Event listeners
      document.getElementById('filtering-enabled').addEventListener('change', (e) => {
        settings.filteringEnabled = e.target.checked;
        saveSettings();
        updateStatusIndicator();
        addActivity(settings.filteringEnabled ? 'Filtering enabled' : 'Filtering disabled');
      });
      
      document.getElementById('ocr-enabled').addEventListener('change', (e) => {
        settings.ocrEnabled = e.target.checked;
        saveSettings();
        addActivity(settings.ocrEnabled ? 'OCR analysis enabled' : 'OCR analysis disabled');
      });
      
      document.getElementById('speech-enabled').addEventListener('change', (e) => {
        settings.speechToTextEnabled = e.target.checked;
        saveSettings();
        addActivity(settings.speechToTextEnabled ? 'Speech-to-text enabled' : 'Speech-to-text disabled');
      });
      
      document.getElementById('confidence-slider').addEventListener('input', (e) => {
        settings.confidenceThreshold = parseFloat(e.target.value);
        document.getElementById('confidence-value').textContent = Math.round(settings.confidenceThreshold * 100) + '%';
        saveSettings();
      });
      
      document.getElementById('debug-mode').addEventListener('change', (e) => {
        settings.debugMode = e.target.checked;
        saveSettings();
        addActivity(settings.debugMode ? 'Debug mode enabled' : 'Debug mode disabled');
      });
      
      document.getElementById('add-keyword-btn').addEventListener('click', addKeyword);
      document.getElementById('add-community-btn').addEventListener('click', addCommunity);
      document.getElementById('debug-storage').addEventListener('click', debugStorage);
      
      // Add debug community button (temporary)
      if (document.getElementById('debug-storage')) {
        const debugBtn = document.createElement('button');
        debugBtn.textContent = 'Test Community';
        debugBtn.style.marginLeft = '5px';
        debugBtn.style.fontSize = '10px';
        debugBtn.addEventListener('click', testCommunityDetection);
        document.getElementById('debug-storage').parentNode.appendChild(debugBtn);
      }
      document.getElementById('save-api-key').addEventListener('click', saveApiKey);
      document.getElementById('clear-cache').addEventListener('click', clearCache);
      document.getElementById('export-data').addEventListener('click', exportData);
      document.getElementById('reset-settings').addEventListener('click', resetSettings);
      
      // Enter key for adding keywords
      document.getElementById('new-keyword').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          addKeyword();
        }
      });

      // Enter key for adding communities
      document.getElementById('new-community').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          addCommunity();
        }
      });
      
      // Refresh stats every 5 seconds
      setInterval(async () => {
        await loadSettings();
        updateStats();
      }, 5000);
      
      // Tier management event listeners
      document.getElementById('select-free-tier').addEventListener('click', selectFreeTier);
      document.getElementById('select-premium-tier').addEventListener('click', selectPremiumTier);
      document.getElementById('premium-api-key').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          selectPremiumTier();
        }
      });
      
      addActivity('Extension popup opened');
    } catch (error) {
      console.error('Error initializing popup:', error);
    }
  }

  // Tier management functions
  async function selectFreeTier() {
    try {
      await chrome.storage.local.set({
        premiumTier: false,
        openaiApiKey: ''
      });
      
      settings.premiumTier = false;
      settings.openaiApiKey = '';
      
      updateTierDisplay();
      addActivity('Switched to Free tier');
      
      // Notify content script of tier change
      chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
        if (tabs[0]) {
          chrome.tabs.sendMessage(tabs[0].id, {
            action: 'tierChanged',
            tier: 'free'
          });
        }
      });
    } catch (error) {
      console.error('Error selecting free tier:', error);
    }
  }

  async function selectPremiumTier() {
    try {
      const apiKey = document.getElementById('premium-api-key').value.trim();
      
      if (!apiKey) {
        alert('Please enter your OpenAI API key');
        return;
      }
      
      // Test API key
      document.getElementById('premium-status-text').textContent = 'Testing API key...';
      
      const isValid = await testApiKey(apiKey);
      
      if (isValid) {
        await chrome.storage.local.set({
          premiumTier: true,
          openaiApiKey: apiKey
        });
        
        settings.premiumTier = true;
        settings.openaiApiKey = apiKey;
        
        updateTierDisplay();
        addActivity('Switched to Premium tier');
        
        // Notify content script of tier change
        chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
          if (tabs[0]) {
            chrome.tabs.sendMessage(tabs[0].id, {
              action: 'tierChanged',
              tier: 'premium',
              apiKey: apiKey
            });
          }
        });
      } else {
        document.getElementById('premium-status-text').textContent = 'Invalid API key';
      }
    } catch (error) {
      console.error('Error selecting premium tier:', error);
      document.getElementById('premium-status-text').textContent = 'Error validating API key';
    }
  }

  function updateTierDisplay() {
    const currentTierDiv = document.getElementById('current-tier-display');
    const tierName = document.getElementById('current-tier-name');
    const tierStatus = document.getElementById('current-tier-status');
    
    if (settings.premiumTier && settings.openaiApiKey) {
      currentTierDiv.classList.add('premium');
      tierName.textContent = 'Premium';
      tierName.classList.add('premium');
      tierStatus.textContent = 'OpenAI API connected';
    } else {
      currentTierDiv.classList.remove('premium');
      tierName.textContent = 'Free';
      tierName.classList.remove('premium');
      tierStatus.textContent = 'Local models ready';
    }
  }

  initialize();
});