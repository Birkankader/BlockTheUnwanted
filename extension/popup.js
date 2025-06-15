// Twitter Content Filter - Popup Script
(function() {
  'use strict';

  let filterKeywords = [];
  let filteringEnabled = true;
  let debugMode = false;
  let stats = {
    filteredCount: 0,
    performanceStats: {
      processingTime: '0ms',
      performanceScore: 'Excellent'
    }
  };

  // DOM elements
  const filterToggle = document.getElementById('filterToggle');
  const keywordInput = document.getElementById('keywordInput');
  const addKeywordBtn = document.getElementById('addKeyword');
  const keywordsList = document.getElementById('keywordsList');
  const clearAllBtn = document.getElementById('clearAll');
  const debugToggleBtn = document.getElementById('debugToggle');
  const statusElement = document.getElementById('status');
  const statusText = document.getElementById('status-text');
  const filteredCountElement = document.getElementById('filteredCount');
  const processingTimeElement = document.getElementById('processingTime');
  const performanceScoreElement = document.getElementById('performanceScore');

  // Load settings from storage
  async function loadSettings() {
    try {
      const result = await chrome.storage.local.get([
        'filterKeywords', 
        'filteringEnabled', 
        'debugMode',
        'filteredCount',
        'performanceStats'
      ]);
      
      filterKeywords = result.filterKeywords || ['Enes Batur', 'specific_creator'];
      filteringEnabled = result.filteringEnabled !== false;
      debugMode = result.debugMode || false;
      stats.filteredCount = result.filteredCount || 0;
      stats.performanceStats = result.performanceStats || {
        processingTime: '0ms',
        performanceScore: 'Excellent'
      };
      
      updateUI();
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  }

  // Save settings to storage
  async function saveSettings() {
    try {
      await chrome.storage.local.set({
        filterKeywords,
        filteringEnabled,
        debugMode,
        filteredCount: stats.filteredCount,
        performanceStats: stats.performanceStats
      });
      
      // Notify content script of changes
      const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
      if (tab && (tab.url.includes('twitter.com') || tab.url.includes('x.com'))) {
        chrome.tabs.sendMessage(tab.id, {
          action: 'updateSettings',
          keywords: filterKeywords,
          enabled: filteringEnabled,
          debug: debugMode
        });
      }
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  }

  // Update UI elements
  function updateUI() {
    // Update toggle
    filterToggle.checked = filteringEnabled;
    
    // Update status
    if (filteringEnabled) {
      statusElement.classList.remove('disabled');
      statusText.textContent = 'Active';
    } else {
      statusElement.classList.add('disabled');
      statusText.textContent = 'Disabled';
    }
    
    // Update debug button
    if (debugMode) {
      debugToggleBtn.classList.add('active');
    } else {
      debugToggleBtn.classList.remove('active');
    }
    
    // Update keywords list
    renderKeywordsList();
    
    // Update stats
    filteredCountElement.textContent = stats.filteredCount;
    processingTimeElement.textContent = stats.performanceStats.processingTime;
    performanceScoreElement.textContent = stats.performanceStats.performanceScore;
    
    // Update performance score color
    const score = stats.performanceStats.performanceScore.toLowerCase();
    performanceScoreElement.className = `stat-value ${score}`;
  }

  // Render keywords list
  function renderKeywordsList() {
    if (filterKeywords.length === 0) {
      keywordsList.innerHTML = '<div class="empty-keywords">No keywords blocked</div>';
      return;
    }
    
    keywordsList.innerHTML = filterKeywords.map((keyword, index) => `
      <div class="keyword-item">
        <span class="keyword-text">${keyword}</span>
        <button class="remove-btn" data-index="${index}">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z"/>
          </svg>
        </button>
      </div>
    `).join('');
    
    // Add event listeners for remove buttons
    keywordsList.querySelectorAll('.remove-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const index = parseInt(e.currentTarget.dataset.index);
        removeKeyword(index);
      });
    });
  }

  // Add keyword
  function addKeyword() {
    const keyword = keywordInput.value.trim();
    
    if (!keyword) return;
    
    // Check if keyword already exists (case insensitive)
    if (filterKeywords.some(k => k.toLowerCase() === keyword.toLowerCase())) {
      keywordInput.value = '';
      return;
    }
    
    filterKeywords.push(keyword);
    keywordInput.value = '';
    saveSettings();
    updateUI();
  }

  // Remove keyword
  function removeKeyword(index) {
    filterKeywords.splice(index, 1);
    saveSettings();
    updateUI();
  }

  // Clear all keywords
  function clearAllKeywords() {
    if (filterKeywords.length === 0) return;
    
    if (confirm('Are you sure you want to remove all blocked keywords?')) {
      filterKeywords = [];
      saveSettings();
      updateUI();
    }
  }

  // Toggle filtering
  function toggleFiltering() {
    filteringEnabled = filterToggle.checked;
    saveSettings();
    updateUI();
  }

  // Toggle debug mode
  function toggleDebugMode() {
    debugMode = !debugMode;
    saveSettings();
    updateUI();
  }

  // Get current stats from content script
  async function refreshStats() {
    try {
      const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
      if (tab && (tab.url.includes('twitter.com') || tab.url.includes('x.com'))) {
        const response = await chrome.tabs.sendMessage(tab.id, {action: 'getStats'});
        if (response) {
          stats.filteredCount = response.filteredCount || 0;
          stats.performanceStats = response.performanceStats || stats.performanceStats;
          updateUI();
        }
      }
    } catch (error) {
      // Content script not ready or not on Twitter
      console.log('Could not get stats from content script');
    }
  }

  // Event listeners
  filterToggle.addEventListener('change', toggleFiltering);
  
  addKeywordBtn.addEventListener('click', addKeyword);
  
  keywordInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      addKeyword();
    }
  });
  
  clearAllBtn.addEventListener('click', clearAllKeywords);
  
  debugToggleBtn.addEventListener('click', toggleDebugMode);

  // Initialize popup
  document.addEventListener('DOMContentLoaded', async () => {
    await loadSettings();
    await refreshStats();
    
    // Refresh stats every 5 seconds
    setInterval(refreshStats, 5000);
  });

})();