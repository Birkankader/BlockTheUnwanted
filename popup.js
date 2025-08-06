// Modern Twitter Filter Pro - Complete Popup Script
document.addEventListener('DOMContentLoaded', function() {
  let settings = {};
  let currentTab = 'keywords';
  let selectedItems = {
    keywords: new Set(),
    communities: new Set(),
    userKeywords: new Set()
  };

  // Initialize the popup
  async function init() {
    console.log('[Popup] Initializing popup...');
    
    // Dil sistemini başlat
    initializeLanguageSystem();
    console.log('[Popup] Language system initialized');
    
    await loadSettings();
    console.log('[Popup] Settings loaded');
    
    setupEventListeners();
    console.log('[Popup] Event listeners set up');
    
    renderKeywords();
    renderCommunities();
    renderUserKeywords();
    renderBlockedUsers();
    renderUserNotes();
    console.log('[Popup] Lists rendered');
    
    updateUI();
    console.log('[Popup] UI updated');
    
    updateStats();
    updateUserStats();
    updateItemCounts();
    console.log('[Popup] Stats updated');
    
    console.log('[Popup] Initialization complete');
  }

  // Dil ve tema sistemini başlat
  function initializeLanguageSystem() {
    // Tarayıcı dilini algıla ve ayarla
    const currentLang = getCurrentLanguage();
    console.log('Current language:', currentLang);
    
    // HTML lang attribute'ünü güncelle
    const htmlElement = document.getElementById('html-root');
    if (htmlElement) {
      htmlElement.setAttribute('lang', currentLang);
    }
    
    // Tema sistemini başlat
    const currentTheme = getCurrentTheme();
    console.log('Current theme:', currentTheme);
    applyTheme(currentTheme);
    
    // Tema ve dil ikonlarını güncelle
    updateThemeIcon();
    updateLanguageIcon();
    
    // Dil çevirilerini uygula
    translatePage();
  }

  // Tema ikonunu güncelle
  function updateThemeIcon() {
    const themeIcon = document.querySelector('.theme-icon');
    const themeLabel = document.querySelector('#theme-toggle .preference-label');
    const currentTheme = getCurrentTheme();
    
    if (themeIcon) {
      switch (currentTheme) {
        case 'light':
          themeIcon.textContent = '☀️';
          if (themeLabel) themeLabel.textContent = t('light_theme');
          break;
        case 'dark':
          themeIcon.textContent = '🌙';
          if (themeLabel) themeLabel.textContent = t('dark_theme');
          break;
        case 'auto':
        default:
          themeIcon.textContent = '🌓';
          if (themeLabel) themeLabel.textContent = t('theme_auto');
          break;
      }
    }
  }

  // Dil ikonunu güncelle
  function updateLanguageIcon() {
    const languageIcon = document.querySelector('.language-icon');
    const languageLabel = document.querySelector('#language-toggle .preference-label');
    const currentLang = getCurrentLanguage();
    
    if (languageIcon) {
      languageIcon.textContent = currentLang === 'tr' ? '🇹🇷' : '🇺🇸';
    }
    
    if (languageLabel) {
      languageLabel.textContent = currentLang === 'tr' ? t('turkish') : t('english');
    }

    // Settings tab'deki dil butonunu da güncelle
    const langIconSettings = document.querySelector('#language-toggle-settings .language-icon');
    const langLabelSettings = document.querySelector('#language-toggle-settings .preference-label');
    if (langIconSettings && langLabelSettings) {
      if (currentLang === 'tr') {
        langIconSettings.textContent = '🇹🇷';
        langLabelSettings.textContent = t('turkish');
      } else {
        langIconSettings.textContent = '🇺🇸';
        langLabelSettings.textContent = t('english');
      }
    }
  }

  // Sayfayı çevir
  function translatePage() {
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach(element => {
      const key = element.getAttribute('data-i18n');
      const translation = t(key);
      element.textContent = translation;
    });

    // Placeholder çevirileri
    const placeholderElements = document.querySelectorAll('[data-i18n-placeholder]');
    placeholderElements.forEach(element => {
      const key = element.getAttribute('data-i18n-placeholder');
      const translation = t(key);
      element.placeholder = translation;
    });

    // Title çevirileri
    const titleElements = document.querySelectorAll('[data-i18n-title]');
    titleElements.forEach(element => {
      const key = element.getAttribute('data-i18n-title');
      const translation = t(key);
      element.title = translation;
    });

    // Empty state mesajlarını güncelle
    setTimeout(() => {
      updateEmptyStateMessages();
    }, 100);

    // Layout'u yeniden hesapla (dil değişikliği sonrası)
    setTimeout(() => {
      forceLayoutRecalculation();
    }, 150);
  }

  // Layout'u yeniden hesaplamaya zorla
  function forceLayoutRecalculation() {
    try {
      // Tüm flexbox containerları yeniden hesapla
      const flexContainers = document.querySelectorAll('.nav-tabs, .preferences-grid, .header-actions, .section-header, .filter-option');
      flexContainers.forEach(container => {
        const originalDisplay = container.style.display;
        container.style.display = 'none';
        container.offsetHeight; // Force reflow
        container.style.display = originalDisplay || '';
      });

      // Popup boyutunu yeniden hesapla
      const popup = document.body;
      if (popup) {
        popup.style.width = '';
        popup.offsetWidth; // Force reflow
        popup.style.width = '380px';
      }

      console.log('[Popup] 🔄 Layout recalculated after language change');
    } catch (error) {
      console.error('[Popup] ❌ Error during layout recalculation:', error);
    }
  }

  // Empty state mesajlarını güncelle
  function updateEmptyStateMessages() {
    const keywordsContainer = document.getElementById('keywords-list');
    if (keywordsContainer && keywordsContainer.querySelector('.empty-state')) {
      keywordsContainer.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🔍</div>
          ${t('no_keywords_added')}<br>
          <small>${t('no_keywords_subtitle')}</small>
        </div>
      `;
    }

    const communitiesContainer = document.getElementById('communities-list');
    if (communitiesContainer && communitiesContainer.querySelector('.empty-state')) {
      communitiesContainer.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">👥</div>
          ${t('no_communities_added')}<br>
          <small>${t('no_communities_subtitle')}</small>
        </div>
      `;
    }

    const userKeywordsContainer = document.getElementById('user-keywords-list');
    if (userKeywordsContainer && userKeywordsContainer.querySelector('.empty-state')) {
      userKeywordsContainer.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🎯</div>
          ${t('no_user_keywords_added')}<br>
          <small>${t('no_user_keywords_subtitle')}</small>
        </div>
      `;
    }
  }

  // Tema değiştirme işleyicisi
  async function handleThemeToggle() {
    const newTheme = toggleTheme();
    updateThemeIcon();
    
    // Settings tab'deki tema butonunu da güncelle
    const themeIconSettings = document.querySelector('#theme-toggle-settings .theme-icon');
    const themeLabelSettings = document.querySelector('#theme-toggle-settings .preference-label');
    if (themeIconSettings && themeLabelSettings) {
      switch (newTheme) {
        case 'light':
          themeIconSettings.textContent = '☀️';
          themeLabelSettings.textContent = t('light_theme');
          break;
        case 'dark':
          themeIconSettings.textContent = '🌙';
          themeLabelSettings.textContent = t('dark_theme');
          break;
        case 'auto':
        default:
          themeIconSettings.textContent = '🌓';
          themeLabelSettings.textContent = t('theme_auto');
          break;
      }
    }
    
    // Buton title'ını güncelle
    const themeButton = document.getElementById('theme-toggle');
    if (themeButton) {
      themeButton.title = t('theme_toggle');
    }
    
    const themeButtonSettings = document.getElementById('theme-toggle-settings');
    if (themeButtonSettings) {
      themeButtonSettings.title = t('theme_toggle');
    }
    
    console.log('[Popup] 🎨 Theme changed to:', newTheme);
    
    // Content script'e tema değişikliğini bildir
    await notifyContentScriptThemeChange(newTheme);
  }

  // Dil değiştirme işleyicisi
  async function handleLanguageToggle() {
    const newLang = toggleLanguage();
    updateLanguageIcon();
    
    // HTML lang attribute'ünü güncelle
    const htmlElement = document.getElementById('html-root');
    if (htmlElement) {
      htmlElement.setAttribute('lang', newLang);
    }
    
    // Settings tab'deki dil butonunu da güncelle
    const langIconSettings = document.querySelector('#language-toggle-settings .language-icon');
    const langLabelSettings = document.querySelector('#language-toggle-settings .preference-label');
    if (langIconSettings && langLabelSettings) {
      if (newLang === 'tr') {
        langIconSettings.textContent = '🇹🇷';
        langLabelSettings.textContent = t('turkish');
      } else {
        langIconSettings.textContent = '🇺🇸';
        langLabelSettings.textContent = t('english');
      }
    }
    
    // Sayfayı yeniden çevir
    translatePage();
    
    // Buton title'larını güncelle
    const languageButton = document.getElementById('language-toggle');
    if (languageButton) {
      languageButton.title = t('language_toggle');
    }
    
    const languageButtonSettings = document.getElementById('language-toggle-settings');
    if (languageButtonSettings) {
      languageButtonSettings.title = t('language_toggle');
    }
    
    console.log('[Popup] 🌐 Language changed to:', newLang);
    
    // Content script'e dil değişikliğini bildir
    await notifyContentScriptLanguageChange(newLang);
  }
  
  // Content script'e dil değişikliğini bildir
  async function notifyContentScriptLanguageChange(language) {
    try {
      console.log('[Popup] 🌐 Notifying content script of language change:', language);
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (tab && (tab.url.includes('twitter.com') || tab.url.includes('x.com'))) {
        const response = await chrome.tabs.sendMessage(tab.id, {
          action: 'languageChanged',
          language: language
        });
        console.log('[Popup] ✅ Language change notified. Response:', response);
      } else {
        console.log('[Popup] ⚠️ Not on Twitter/X, skipping language notification');
      }
    } catch (error) {
      console.error('[Popup] ❌ Could not notify content script of language change:', error);
    }
  }
  
  // Content script'e tema değişikliğini bildir
  async function notifyContentScriptThemeChange(theme) {
    try {
      console.log('[Popup] 🎨 Notifying content script of theme change:', theme);
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (tab && (tab.url.includes('twitter.com') || tab.url.includes('x.com'))) {
        const response = await chrome.tabs.sendMessage(tab.id, {
          action: 'themeChanged',
          theme: theme
        });
        console.log('[Popup] ✅ Theme change notified. Response:', response);
      } else {
        console.log('[Popup] ⚠️ Not on Twitter/X, skipping theme notification');
      }
    } catch (error) {
      console.error('[Popup] ❌ Could not notify content script of theme change:', error);
    }
  }

  // Content script'e anında toggle değişikliğini bildir
  async function notifyContentScriptToggleChange(toggleName, value) {
    try {
      console.log(`[Popup] 🔄 Notifying content script of ${toggleName} toggle change:`, value);
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (tab && (tab.url.includes('twitter.com') || tab.url.includes('x.com'))) {
        const response = await chrome.tabs.sendMessage(tab.id, {
          action: 'toggleChanged',
          toggleName: toggleName,
          value: value
        });
        console.log('[Popup] ✅ Toggle change notified. Response:', response);
      } else {
        console.log('[Popup] ⚠️ Not on Twitter/X, skipping toggle notification');
      }
    } catch (error) {
      console.error('[Popup] ❌ Could not notify content script of toggle change:', error);
    }
  }

  // Load settings from Chrome storage
  async function loadSettings() {
    try {
      const result = await chrome.storage.local.get([
        'filterKeywords', 
        'blockedCommunities',
        'filteringEnabled', 
        'textFiltering',
        'ocrEnabled',
        'ocrFiltering',
        'speechToTextEnabled',
        'videoFiltering',
        'communityFiltering',
        'confidenceThreshold',
        'openaiApiKey',
        'premiumTier',
        'filteredCount',
        'todayCount',
        'ocrDetections',
        'avgConfidence',
        // User analysis settings
        'userAnalysisEnabled',
        'userAnalysisKeywords', // Separate keywords for user analysis
        'blockedUsers',
        'userScores',
        'profileStats',
        'userNotes',
        'keywordManyacThreshold',
        'profileScanRatio',
        'minTweetsForAnalysis',
        // New settings
        'hideFilteredCompletely',
        'blockAdvertisements',
        'caseSensitiveFiltering'
      ]);
      
      settings = {
        filterKeywords: result.filterKeywords || [], // Start with empty keywords list
        blockedCommunities: result.blockedCommunities || [],
        filteringEnabled: result.filteringEnabled !== false,
        textFiltering: result.textFiltering !== false,
        ocrEnabled: result.ocrEnabled !== false,
        ocrFiltering: result.ocrFiltering !== false, // Default açık
        speechToTextEnabled: result.speechToTextEnabled || false,
        videoFiltering: result.videoFiltering || false,
        communityFiltering: result.communityFiltering !== false,
        confidenceThreshold: result.confidenceThreshold || 80,
        openaiApiKey: result.openaiApiKey || '',
        premiumTier: result.premiumTier || false,
        filteredCount: result.filteredCount || 0,
        todayCount: result.todayCount || 0,
        ocrDetections: result.ocrDetections || 0,
        avgConfidence: result.avgConfidence || 0,
        // User analysis settings
        userAnalysisEnabled: result.userAnalysisEnabled !== false, // Default açık
        userAnalysisKeywords: result.userAnalysisKeywords || [], // Separate keywords for user analysis
        blockedUsers: result.blockedUsers || [],
        userScores: result.userScores || {},
        profileStats: result.profileStats || {},
        userNotes: result.userNotes || {},
        keywordManyacThreshold: result.keywordManyacThreshold || 3,
        profileScanRatio: result.profileScanRatio || 0.3,
        minTweetsForAnalysis: result.minTweetsForAnalysis || 10,
        // New settings
        hideFilteredCompletely: result.hideFilteredCompletely || false,
        blockAdvertisements: result.blockAdvertisements !== false, // Default enabled
        caseSensitiveFiltering: result.caseSensitiveFiltering || false
      };
      
      console.log('Settings loaded:', settings);
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  }

  // Save settings to Chrome storage
  async function saveSettings() {
    try {
      await chrome.storage.local.set(settings);
      console.log('Settings saved');
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  }

  // Setup event listeners
  function setupEventListeners() {
    // Tab navigation
    document.querySelectorAll('.nav-tab').forEach(tab => {
      tab.addEventListener('click', () => switchTab(tab.dataset.tab));
    });

    // Master toggle
    const masterToggle = document.getElementById('master-toggle');
    if (masterToggle) {
      masterToggle.addEventListener('click', toggleMasterFilter);
    }
    
    // Keywords
    const addKeywordBtn = document.getElementById('add-keyword-btn');
    if (addKeywordBtn) {
      addKeywordBtn.addEventListener('click', showAddKeywordForm);
    }
    
    const saveKeywordBtn = document.getElementById('save-keyword');
    if (saveKeywordBtn) {
      saveKeywordBtn.addEventListener('click', saveKeyword);
    }
    
    const cancelKeywordBtn = document.getElementById('cancel-keyword');
    if (cancelKeywordBtn) {
      cancelKeywordBtn.addEventListener('click', hideAddKeywordForm);
    }
    
    const newKeywordInput = document.getElementById('new-keyword');
    if (newKeywordInput) {
      newKeywordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') saveKeyword();
      });
    }

    // Communities
    const addCommunityBtn = document.getElementById('add-community-btn');
    if (addCommunityBtn) {
      addCommunityBtn.addEventListener('click', showAddCommunityForm);
    }
    
    const saveCommunityBtn = document.getElementById('save-community');
    if (saveCommunityBtn) {
      saveCommunityBtn.addEventListener('click', saveCommunity);
    }
    
    const cancelCommunityBtn = document.getElementById('cancel-community');
    if (cancelCommunityBtn) {
      cancelCommunityBtn.addEventListener('click', hideAddCommunityForm);
    }
    
    const newCommunityInput = document.getElementById('new-community');
    if (newCommunityInput) {
      newCommunityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') saveCommunity();
      });
    }

    // Search functionality
    setupSearchListeners();

    // Bulk selection functionality
    setupBulkSelectionListeners();

    // Filter toggles with content script notification
    const textFilteringElement = document.getElementById('text-filtering');
    if (textFilteringElement) {
      textFilteringElement.addEventListener('change', async (e) => {
        console.log('[Popup] Text filtering changed to:', e.target.checked);
        settings.textFiltering = e.target.checked;
        await saveSettings();
        await notifyContentScript();
      });
    } else {
      console.error('[Popup] text-filtering element not found');
    }

    const ocrFilteringElement = document.getElementById('ocr-filtering');
    if (ocrFilteringElement) {
      ocrFilteringElement.addEventListener('change', async (e) => {
        console.log('[Popup] OCR filtering changed to:', e.target.checked);
        settings.ocrEnabled = e.target.checked;
        settings.ocrFiltering = e.target.checked;
        await saveSettings();
        await notifyContentScript();
      });
    } else {
      console.error('[Popup] ocr-filtering element not found');
    }

    // Video filtering - disabled for now (coming soon)
    const videoFilteringElement = document.getElementById('video-filtering');
    if (videoFilteringElement && !videoFilteringElement.disabled) {
      videoFilteringElement.addEventListener('change', async (e) => {
        console.log('[Popup] Video filtering changed to:', e.target.checked);
        settings.speechToTextEnabled = e.target.checked;
        settings.videoFiltering = e.target.checked;
        await saveSettings();
        await notifyContentScript();
      });
    } else {
      console.log('[Popup] Video filtering is disabled (coming soon)');
    }

    const communityFilteringElement = document.getElementById('community-filtering');
    if (communityFilteringElement) {
      communityFilteringElement.addEventListener('change', async (e) => {
        console.log('[Popup] Community filtering changed to:', e.target.checked);
        settings.communityFiltering = e.target.checked;
        await saveSettings();
        await notifyContentScript();
      });
    } else {
      console.error('[Popup] community-filtering element not found');
    }

    // Tier selection
    document.getElementById('free-tier').addEventListener('click', () => selectTier('free'));
    document.getElementById('premium-tier').addEventListener('click', () => selectTier('premium'));
    document.getElementById('save-api-key').addEventListener('click', saveApiKey);

    // User analysis settings
    const userAnalysisEnabledElement = document.getElementById('user-analysis-enabled');
    if (userAnalysisEnabledElement) {
      userAnalysisEnabledElement.addEventListener('change', async (e) => {
        console.log('[Popup] User analysis changed to:', e.target.checked);
        settings.userAnalysisEnabled = e.target.checked;
        
        // Show/hide user analysis section
        const userAnalysisSection = document.getElementById('user-analysis-section');
        if (userAnalysisSection) {
          userAnalysisSection.style.display = e.target.checked ? 'block' : 'none';
        }
        
        await saveSettings();
        await notifyContentScript();
      });
    } else {
      console.error('[Popup] user-analysis-enabled element not found');
    }

    document.getElementById('keyword-maniac-threshold').addEventListener('input', async (e) => {
      settings.keywordManyacThreshold = parseInt(e.target.value);
      await saveSettings();
    });

    document.getElementById('profile-scan-ratio').addEventListener('input', async (e) => {
      settings.profileScanRatio = parseFloat(e.target.value);
      await saveSettings();
    });

    document.getElementById('min-tweets-analysis').addEventListener('input', async (e) => {
      settings.minTweetsForAnalysis = parseInt(e.target.value);
      await saveSettings();
    });

    document.getElementById('clear-blocked-users').addEventListener('click', clearBlockedUsers);
    document.getElementById('manage-user-notes').addEventListener('click', manageUserNotes);

    // User analysis keywords
    document.getElementById('add-user-keyword-btn').addEventListener('click', showAddUserKeywordForm);
    document.getElementById('save-user-keyword').addEventListener('click', saveUserKeyword);
    document.getElementById('cancel-user-keyword').addEventListener('click', hideAddUserKeywordForm);
    document.getElementById('new-user-keyword').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') saveUserKeyword();
    });
    
    // Quick import/export buttons
    document.getElementById('import-keywords-quick').addEventListener('click', importKeywords);
    document.getElementById('export-keywords-quick').addEventListener('click', exportKeywords);
    document.getElementById('import-communities-quick').addEventListener('click', importCommunities);
    document.getElementById('export-communities-quick').addEventListener('click', exportCommunities);
    document.getElementById('import-user-keywords-quick').addEventListener('click', importUserKeywords);
    document.getElementById('export-user-keywords-quick').addEventListener('click', exportUserKeywords);

    // Action buttons
    const extensionWebsiteBtn = document.getElementById('extension-website');
    if (extensionWebsiteBtn) {
      extensionWebsiteBtn.addEventListener('click', openExtensionWebsite);
    }
    
    const clearStatsBtn = document.getElementById('clear-stats');
    if (clearStatsBtn) {
      clearStatsBtn.addEventListener('click', clearStats);
    }
    
    const exportDataBtn = document.getElementById('export-data');
    if (exportDataBtn) {
      exportDataBtn.addEventListener('click', exportData);
    }
    
    const importDataBtn = document.getElementById('import-data');
    if (importDataBtn) {
      importDataBtn.addEventListener('click', importData);
    }
    
    const resetAllBtn = document.getElementById('reset-all');
    if (resetAllBtn) {
      resetAllBtn.addEventListener('click', resetAllSettings);
    }

    // Bug report button
    const bugReportBtn = document.getElementById('bug-report-btn');
    if (bugReportBtn) {
      bugReportBtn.addEventListener('click', reportIssue);
    }

    // Donate button
    const donateBtn = document.getElementById('donate-btn');
    if (donateBtn) {
      donateBtn.addEventListener('click', openDonatePage);
    }

    // Tema ve dil butonları
    document.getElementById('theme-toggle')?.addEventListener('click', handleThemeToggle);
    document.getElementById('language-toggle')?.addEventListener('click', handleLanguageToggle);
    
    // Settings tab butonları
    const themeToggleSettingsBtn = document.getElementById('theme-toggle-settings');
    if (themeToggleSettingsBtn) {
      themeToggleSettingsBtn.addEventListener('click', handleThemeToggle);
    }
    
    const languageToggleSettingsBtn = document.getElementById('language-toggle-settings');
    if (languageToggleSettingsBtn) {
      languageToggleSettingsBtn.addEventListener('click', handleLanguageToggle);
    }
    
    const visitWebsiteBtn = document.getElementById('visit-website');
    if (visitWebsiteBtn) {
      visitWebsiteBtn.addEventListener('click', openExtensionWebsite);
    }
    
    const reportIssueBtn = document.getElementById('report-issue');
    if (reportIssueBtn) {
      reportIssueBtn.addEventListener('click', reportIssue);
    }
    
    // Settings tab event listeners
    const hideFilteredCompletelyElement = document.getElementById('hide-filtered-completely');
    if (hideFilteredCompletelyElement) {
      hideFilteredCompletelyElement.addEventListener('change', async (e) => {
        console.log('[Popup] Hide filtered completely changed to:', e.target.checked);
        settings.hideFilteredCompletely = e.target.checked;
        await saveSettings();
        
        // Send immediate toggle update to content script
        await notifyContentScriptToggleChange('hideFilteredCompletely', e.target.checked);
      });
    } else {
      console.error('[Popup] hide-filtered-completely element not found');
    }
    
    const blockAdvertisementsElement = document.getElementById('block-advertisements');
    if (blockAdvertisementsElement) {
      blockAdvertisementsElement.addEventListener('change', async (e) => {
        console.log('[Popup] Block advertisements changed to:', e.target.checked);
        settings.blockAdvertisements = e.target.checked;
        await saveSettings();
        await notifyContentScript();
      });
    } else {
      console.error('[Popup] block-advertisements element not found');
    }
    
    const caseSensitiveFilteringElement = document.getElementById('case-sensitive-filtering');
    if (caseSensitiveFilteringElement) {
      caseSensitiveFilteringElement.addEventListener('change', async (e) => {
        console.log('[Popup] Case sensitive filtering changed to:', e.target.checked);
        settings.caseSensitiveFiltering = e.target.checked;
        await saveSettings();
        await notifyContentScript();
      });
    } else {
      console.error('[Popup] case-sensitive-filtering element not found');
    }
    
    // Settings tab theme and language buttons
    const themeToggleSettings = document.getElementById('theme-toggle-settings');
    if (themeToggleSettings) {
      themeToggleSettings.addEventListener('click', handleThemeToggle);
    }
    
    const languageToggleSettings = document.getElementById('language-toggle-settings');
    if (languageToggleSettings) {
      languageToggleSettings.addEventListener('click', handleLanguageToggle);
    }
    
    // Settings tab action buttons
    document.getElementById('export-settings').addEventListener('click', exportData);
    document.getElementById('import-settings').addEventListener('click', importData);
    document.getElementById('reset-settings').addEventListener('click', resetAllSettings);
    

  }

  // Debounce utility for performance optimization
  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // Setup search listeners with debouncing
  function setupSearchListeners() {
    // Keywords search with debouncing for better performance
    const keywordsSearch = document.getElementById('keywords-search');
    if (keywordsSearch) {
      const debouncedKeywordsFilter = debounce((value) => {
        filterList('keywords', value);
        toggleClearSearchButton('keywords', value);
        
        // If no matches found, show "Add" option
        showAddOptionIfNoMatches('keywords', value);
      }, 150);
      
      keywordsSearch.addEventListener('input', (e) => {
        debouncedKeywordsFilter(e.target.value);
      });
      
      // Allow adding keyword directly from search with Enter key
      keywordsSearch.addEventListener('keypress', async (e) => {
        if (e.key === 'Enter') {
          const searchValue = e.target.value.trim();
          if (searchValue && !settings.filterKeywords.includes(searchValue)) {
            // Add the keyword
            settings.filterKeywords.push(searchValue);
            await saveSettings();
            renderKeywords();
            updateItemCounts();
            await notifyContentScript();
            
            // Clear search and update UI
            e.target.value = '';
            filterList('keywords', '');
            toggleClearSearchButton('keywords', '');
            
            // Show success feedback
            showQuickFeedback(e.target, t('keyword_added', 'Keyword added!'));
            clearSearch('keywords');
          }
        }
      });
    }

    // Communities search with debouncing
    const communitiesSearch = document.getElementById('communities-search');
    if (communitiesSearch) {
      const debouncedCommunitiesFilter = debounce((value) => {
        filterList('communities', value);
        toggleClearSearchButton('communities', value);
        
        // If no matches found, show "Add" option
        showAddOptionIfNoMatches('communities', value);
      }, 150);
      
      communitiesSearch.addEventListener('input', (e) => {
        debouncedCommunitiesFilter(e.target.value);
      });
      
      // Allow adding community directly from search with Enter key
      communitiesSearch.addEventListener('keypress', async (e) => {
        if (e.key === 'Enter') {
          const searchValue = e.target.value.trim();
          if (searchValue && !settings.blockedCommunities.includes(searchValue)) {
            // Add the community
            settings.blockedCommunities.push(searchValue);
            await saveSettings();
            renderCommunities();
            updateItemCounts();
            await notifyContentScript();
            
            // Clear search and update UI
            e.target.value = '';
            filterList('communities', '');
            toggleClearSearchButton('communities', '');
            
            // Show success feedback
            showQuickFeedback(e.target, t('community_added', 'Community added!'));
            clearSearch('communities');
          }
        }
      });
    }

    // User keywords search with debouncing
    const userKeywordsSearch = document.getElementById('user-keywords-search');
    if (userKeywordsSearch) {
      const debouncedUserKeywordsFilter = debounce((value) => {
        filterList('user-keywords', value);
        toggleClearSearchButton('user-keywords', value);
        
        // If no matches found, show "Add" option
        showAddOptionIfNoMatches('user-keywords', value);
      }, 150);
      
      userKeywordsSearch.addEventListener('input', (e) => {
        debouncedUserKeywordsFilter(e.target.value);
      });
      
      // Allow adding user keyword directly from search with Enter key
      userKeywordsSearch.addEventListener('keypress', async (e) => {
        if (e.key === 'Enter') {
          const searchValue = e.target.value.trim();
                  if (searchValue && !settings.userAnalysisKeywords.includes(searchValue)) {
          // Add the user keyword
          settings.userAnalysisKeywords.push(searchValue);
          await saveSettings();
          renderUserKeywords();
          updateItemCounts();
          await notifyContentScript();
          
          // Trigger keyword backup after adding
          await triggerKeywordBackup();
          
          // Clear search and update UI
          e.target.value = '';
          filterList('user-keywords', '');
          toggleClearSearchButton('user-keywords', '');
          
          // Show success feedback
          showQuickFeedback(e.target, t('user_keyword_added', 'User keyword added!'));
          clearSearch('user-keywords');
        }
        }
      });
    }

    // Clear search buttons
    document.getElementById('clear-keywords-search')?.addEventListener('click', () => {
      clearSearch('keywords');
    });

    document.getElementById('clear-communities-search')?.addEventListener('click', () => {
      clearSearch('communities');
    });

    document.getElementById('clear-user-keywords-search')?.addEventListener('click', () => {
      clearSearch('user-keywords');
    });
  }

  // Setup bulk selection listeners
  function setupBulkSelectionListeners() {
    // Select all buttons
    document.getElementById('select-all-keywords')?.addEventListener('click', () => {
      toggleSelectAll('keywords');
    });

    document.getElementById('select-all-communities')?.addEventListener('click', () => {
      toggleSelectAll('communities');
    });

    document.getElementById('select-all-user-keywords')?.addEventListener('click', () => {
      toggleSelectAll('user-keywords');
    });

    // Delete selected buttons
    document.getElementById('delete-selected-keywords')?.addEventListener('click', () => {
      deleteSelected('keywords');
    });

    document.getElementById('delete-selected-communities')?.addEventListener('click', () => {
      deleteSelected('communities');
    });

    document.getElementById('delete-selected-user-keywords')?.addEventListener('click', () => {
      deleteSelected('user-keywords');
    });
  }

  // Filter list based on search term
  function filterList(type, searchTerm) {
    const listId = type === 'user-keywords' ? 'user-keywords-list' : `${type}-list`;
    const items = document.querySelectorAll(`#${listId} .${type === 'user-keywords' ? 'keyword' : type.slice(0, -1)}-item`);
    
    items.forEach(item => {
      const text = item.querySelector('.keyword-text, .community-text')?.textContent.toLowerCase() || '';
      const matches = text.includes(searchTerm.toLowerCase());
      item.style.display = matches ? 'flex' : 'none';
      
      // Highlight search term
      if (searchTerm && matches) {
        highlightSearchTerm(item, searchTerm);
      } else {
        removeHighlight(item);
      }
    });
  }

  // Highlight search term in text
  function highlightSearchTerm(item, searchTerm) {
    const textElement = item.querySelector('.keyword-text, .community-text');
    if (textElement) {
      const originalText = textElement.dataset.originalText || textElement.textContent;
      textElement.dataset.originalText = originalText;
      
      const regex = new RegExp(`(${escapeRegex(searchTerm)})`, 'gi');
      const highlightedText = originalText.replace(regex, '<span class="search-highlight">$1</span>');
      textElement.innerHTML = highlightedText;
    }
  }

  // Remove highlight from text
  function removeHighlight(item) {
    const textElement = item.querySelector('.keyword-text, .community-text');
    if (textElement && textElement.dataset.originalText) {
      textElement.textContent = textElement.dataset.originalText;
      delete textElement.dataset.originalText;
    }
  }

  // Escape regex special characters
  function escapeRegex(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // Toggle clear search button visibility
  function toggleClearSearchButton(type, searchTerm) {
    const clearBtn = document.getElementById(`clear-${type}-search`);
    if (clearBtn) {
      clearBtn.style.display = searchTerm ? 'block' : 'none';
    }
  }

  // Clear search
  function clearSearch(type) {
    const searchInput = document.getElementById(`${type}-search`);
    if (searchInput) {
      searchInput.value = '';
      filterList(type, '');
      toggleClearSearchButton(type, '');
    }
  }

  // Toggle select all
  function toggleSelectAll(type) {
    const listType = type === 'user-keywords' ? 'userKeywords' : type;
    const items = type === 'user-keywords' ? settings.userAnalysisKeywords : 
                  type === 'keywords' ? settings.filterKeywords : settings.blockedCommunities;
    
    if (selectedItems[listType].size === items.length) {
      // Deselect all
      selectedItems[listType].clear();
    } else {
      // Select all visible items
      selectedItems[listType].clear();
      items.forEach(item => selectedItems[listType].add(item));
    }
    
    updateSelectionUI(type);
    updateBulkActions(type);
  }

  // Delete selected items
  async function deleteSelected(type) {
    const listType = type === 'user-keywords' ? 'userKeywords' : type;
    const selectedArray = Array.from(selectedItems[listType]);
    
    if (selectedArray.length === 0) return;
    
    const confirmMessage = `Delete ${selectedArray.length} selected ${type}?`;
    if (!confirm(confirmMessage)) return;
    
    // Remove selected items
    if (type === 'keywords') {
      settings.filterKeywords = settings.filterKeywords.filter(k => !selectedItems.keywords.has(k));
    } else if (type === 'communities') {
      settings.blockedCommunities = settings.blockedCommunities.filter(c => !selectedItems.communities.has(c));
    } else if (type === 'user-keywords') {
      settings.userAnalysisKeywords = settings.userAnalysisKeywords.filter(k => !selectedItems.userKeywords.has(k));
    }
    
    // Clear selection
    selectedItems[listType].clear();
    
    await saveSettings();
    
    // Re-render the appropriate list
    if (type === 'keywords') {
      renderKeywords();
    } else if (type === 'communities') {
      renderCommunities();
    } else if (type === 'user-keywords') {
      renderUserKeywords();
    }
    
    updateItemCounts();
    await notifyContentScript();
  }

  // Update selection UI
  function updateSelectionUI(type) {
    const listId = type === 'user-keywords' ? 'user-keywords-list' : `${type}-list`;
    const items = document.querySelectorAll(`#${listId} .${type === 'user-keywords' ? 'keyword' : type.slice(0, -1)}-item`);
    const listType = type === 'user-keywords' ? 'userKeywords' : type;
    
    items.forEach(item => {
      const checkbox = item.querySelector('.item-checkbox');
      const text = item.querySelector('.keyword-text, .community-text')?.textContent;
      
      if (checkbox && text) {
        checkbox.checked = selectedItems[listType].has(text);
        item.classList.toggle('selected', checkbox.checked);
      }
    });
  }

  // Update bulk actions visibility
  function updateBulkActions(type) {
    const listType = type === 'user-keywords' ? 'userKeywords' : type;
    const deleteBtn = document.getElementById(`delete-selected-${type}`);
    
    if (deleteBtn) {
      deleteBtn.style.display = selectedItems[listType].size > 0 ? 'block' : 'none';
    }
  }

  // Update item counts
  function updateItemCounts() {
    // Keywords count
    const keywordsCount = document.getElementById('keywords-count');
    if (keywordsCount) {
      keywordsCount.textContent = settings.filterKeywords.length;
    }

    // Communities count
    const communitiesCount = document.getElementById('communities-count');
    if (communitiesCount) {
      communitiesCount.textContent = settings.blockedCommunities.length;
    }

    // User keywords count
    const userKeywordsCount = document.getElementById('user-keywords-count');
    if (userKeywordsCount) {
      userKeywordsCount.textContent = settings.userAnalysisKeywords.length;
    }

    // Blocked users count
    const blockedUsersCount = document.getElementById('blocked-users-count');
    if (blockedUsersCount) {
      blockedUsersCount.textContent = settings.blockedUsers.length;
    }

    // Show/hide controls based on item count
    toggleListControls('keywords', settings.filterKeywords.length > 0);
    toggleListControls('communities', settings.blockedCommunities.length > 0);
    toggleListControls('user-keywords', settings.userAnalysisKeywords.length > 0);
  }

  // Toggle list controls visibility
  function toggleListControls(type, show) {
    const controls = document.getElementById(`${type}-controls`);
    if (controls) {
      controls.style.display = show ? 'flex' : 'none';
    }
  }

  // Tab switching
  function switchTab(tabName) {
    currentTab = tabName;
    
    // Update tab buttons
    document.querySelectorAll('.nav-tab').forEach(tab => {
      tab.classList.toggle('active', tab.dataset.tab === tabName);
    });
    
    // Update tab panels
    document.querySelectorAll('.tab-panel').forEach(panel => {
      panel.classList.toggle('active', panel.id === tabName + '-tab');
    });
  }

  // Master filter toggle
  async function toggleMasterFilter() {
    settings.filteringEnabled = !settings.filteringEnabled;
    console.log('[Popup] Master filter changed to:', settings.filteringEnabled);
    
    const toggle = document.getElementById('master-toggle');
    const statusText = document.getElementById('status-text');
    
    toggle.classList.toggle('active', settings.filteringEnabled);
    if (statusText) {
      statusText.classList.toggle('active', settings.filteringEnabled);
    }
    
    updateStatusText();
    await saveSettings();
    await notifyContentScript();
  }

  // Update status text
  function updateStatusText() {
    const statusText = document.getElementById('status-text');
    if (statusText) {
      statusText.textContent = settings.filteringEnabled ? t('status_active') : t('status_inactive');
    }
  }

  // Keywords management
  function showAddKeywordForm() {
    const form = document.getElementById('add-keyword-form');
    const input = document.getElementById('new-keyword');
    
    form.style.display = 'block';
    input.focus();
    
    // Add smooth animation
    form.style.opacity = '0';
    form.style.transform = 'translateY(-10px)';
    setTimeout(() => {
      form.style.transition = 'all 0.3s ease';
      form.style.opacity = '1';
      form.style.transform = 'translateY(0)';
    }, 10);
  }

  function hideAddKeywordForm() {
    const form = document.getElementById('add-keyword-form');
    const input = document.getElementById('new-keyword');
    
    form.style.transition = 'all 0.3s ease';
    form.style.opacity = '0';
    form.style.transform = 'translateY(-10px)';
    
    setTimeout(() => {
      form.style.display = 'none';
      input.value = '';
    }, 300);
  }

  async function saveKeyword() {
    const input = document.getElementById('new-keyword');
    const keyword = input.value.trim();
    
    if (keyword && !settings.filterKeywords.includes(keyword)) {
      console.log('[Popup] 🆕 Adding new keyword:', keyword);
      console.log('[Popup] Keywords before:', settings.filterKeywords);
      settings.filterKeywords.push(keyword);
      console.log('[Popup] Keywords after:', settings.filterKeywords);
      await saveSettings();
      renderKeywords();
      hideAddKeywordForm();
      updateItemCounts();
      await notifyContentScript();
      
      // Trigger keyword backup after adding
      await triggerKeywordBackup();
    }
  }

  async function deleteKeyword(keyword) {
    console.log('[Popup] 🗑️ Deleting keyword:', keyword);
    console.log('[Popup] Keywords before delete:', settings.filterKeywords);
    settings.filterKeywords = settings.filterKeywords.filter(k => k !== keyword);
    console.log('[Popup] Keywords after delete:', settings.filterKeywords);
    selectedItems.keywords.delete(keyword);
    await saveSettings();
    renderKeywords();
    updateItemCounts();
    notifyContentScript();
  }

  function renderKeywords() {
    const container = document.getElementById('keywords-list');
    
    if (settings.filterKeywords.length === 0) {
      container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">🔍</div>${t('no_keywords_added')}<br><small>${t('no_keywords_subtitle')}</small></div>`;
      return;
    }
    
    container.innerHTML = '';
    settings.filterKeywords.forEach((keyword, index) => {
      const keywordDiv = document.createElement('div');
      keywordDiv.className = 'keyword-item';
      keywordDiv.innerHTML = `
        <input type="checkbox" class="item-checkbox" ${selectedItems.keywords.has(keyword) ? 'checked' : ''}>
        <div class="keyword-text">${escapeHtml(keyword)}</div>
        <button class="delete-btn" title="Remove keyword">✕</button>
      `;
      
      // Add event listeners
      const checkbox = keywordDiv.querySelector('.item-checkbox');
      checkbox.addEventListener('change', (e) => {
        if (e.target.checked) {
          selectedItems.keywords.add(keyword);
        } else {
          selectedItems.keywords.delete(keyword);
        }
        keywordDiv.classList.toggle('selected', e.target.checked);
        updateBulkActions('keywords');
      });
      
      const deleteBtn = keywordDiv.querySelector('.delete-btn');
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteKeyword(keyword);
      });
      
      container.appendChild(keywordDiv);
    });
  }

  // Communities management
  function showAddCommunityForm() {
    const form = document.getElementById('add-community-form');
    const input = document.getElementById('new-community');
    
    form.style.display = 'block';
    input.focus();
    
    // Add smooth animation
    form.style.opacity = '0';
    form.style.transform = 'translateY(-10px)';
    setTimeout(() => {
      form.style.transition = 'all 0.3s ease';
      form.style.opacity = '1';
      form.style.transform = 'translateY(0)';
    }, 10);
  }

  function hideAddCommunityForm() {
    const form = document.getElementById('add-community-form');
    const input = document.getElementById('new-community');
    
    form.style.transition = 'all 0.3s ease';
    form.style.opacity = '0';
    form.style.transform = 'translateY(-10px)';
    
    setTimeout(() => {
      form.style.display = 'none';
      input.value = '';
    }, 300);
  }

  async function saveCommunity() {
    const input = document.getElementById('new-community');
    let community = input.value.trim();
    
    if (community) {
      // Check if it's a Twitter/X community link
      const linkPattern = /(?:twitter\.com|x\.com)\/i\/communities\/(\d+)/i;
      const match = community.match(linkPattern);
      
      if (match) {
        // Extract community ID from link
        community = match[1];
        console.log('[Popup] Extracted community ID from link:', community);
      }
      
      // Check if not already in the list
      if (!settings.blockedCommunities.includes(community)) {
        settings.blockedCommunities.push(community);
        await saveSettings();
        renderCommunities();
        hideAddCommunityForm();
        updateItemCounts();
        await notifyContentScript();
        
        // Show success feedback
        showQuickFeedback(input, t('community_added', 'Community added!'));
      } else {
        // Show already exists feedback
        showQuickFeedback(input, t('community_exists', 'Community already blocked!'));
      }
    }
  }

  async function deleteCommunity(community) {
    settings.blockedCommunities = settings.blockedCommunities.filter(c => c !== community);
    selectedItems.communities.delete(community);
    await saveSettings();
    renderCommunities();
    updateItemCounts();
    await notifyContentScript();
  }

  function renderCommunities() {
    const container = document.getElementById('communities-list');
    
    if (settings.blockedCommunities.length === 0) {
      container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">👥</div>${t('no_communities_added')}<br><small>${t('no_communities_subtitle')}</small></div>`;
      return;
    }
    
    container.innerHTML = '';
    settings.blockedCommunities.forEach((community, index) => {
      const communityDiv = document.createElement('div');
      communityDiv.className = 'community-item';
      communityDiv.innerHTML = `
        <input type="checkbox" class="item-checkbox" ${selectedItems.communities.has(community) ? 'checked' : ''}>
        <div class="community-text">${escapeHtml(community)}</div>
        <button class="delete-btn" title="Remove community">✕</button>
      `;
      
      // Add event listeners
      const checkbox = communityDiv.querySelector('.item-checkbox');
      checkbox.addEventListener('change', (e) => {
        if (e.target.checked) {
          selectedItems.communities.add(community);
        } else {
          selectedItems.communities.delete(community);
        }
        communityDiv.classList.toggle('selected', e.target.checked);
        updateBulkActions('communities');
      });
      
      const deleteBtn = communityDiv.querySelector('.delete-btn');
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteCommunity(community);
      });
      
      container.appendChild(communityDiv);
    });
  }

  // Tier management
  async function selectTier(tier) {
    if (tier === 'premium') {
      // Premium tier is coming soon
      alert(t('premium_coming_soon'));
      return;
    } else {
      settings.premiumTier = false;
      settings.openaiApiKey = '';
      updateTierDisplay();
      await saveSettings();
      await notifyContentScript();
    }
  }

  async function saveApiKey() {
    const apiKey = document.getElementById('api-key').value.trim();
    
    if (apiKey) {
      settings.openaiApiKey = apiKey;
      settings.premiumTier = true;
      await saveSettings();
      updateTierDisplay();
      document.getElementById('api-setup').style.display = 'none';
      await notifyContentScript();
    }
  }

  function updateTierDisplay() {
    const freeOption = document.getElementById('free-tier');
    const premiumOption = document.getElementById('premium-tier');
    const freeStatus = document.getElementById('free-status');
    const premiumStatus = document.getElementById('premium-status');
    
    // Always use free tier for now
    freeOption.classList.add('active');
    premiumOption.classList.remove('active');
    premiumOption.classList.add('disabled');
    freeStatus.textContent = t('tier_active');
    premiumStatus.textContent = t('tier_coming_soon');
    
    // Force free tier settings
    settings.premiumTier = false;
    settings.openaiApiKey = '';
    
    // Update free tier UI restrictions
    updateFreeTierUI();
  }

  // Update UI elements
  function updateUI() {
    console.log('[Popup] Updating UI with settings:', settings);
    
    // Update master toggle
    const masterToggle = document.getElementById('master-toggle');
    const statusText = document.getElementById('status-text');
    
    if (masterToggle) {
      masterToggle.classList.toggle('active', settings.filteringEnabled);
      console.log('[Popup] Master toggle updated:', settings.filteringEnabled);
    } else {
      console.error('[Popup] Master toggle element not found');
    }
    
    if (statusText) {
      statusText.classList.toggle('active', settings.filteringEnabled);
    } else {
      console.error('[Popup] Status text element not found');
    }
    
    // Update status
    updateStatusText();
    
    // Update filter toggles
    const textFilteringElement = document.getElementById('text-filtering');
    if (textFilteringElement) {
      textFilteringElement.checked = settings.textFiltering !== false;
      console.log('[Popup] Text filtering toggle updated:', settings.textFiltering);
    } else {
      console.error('[Popup] Text filtering element not found in updateUI');
    }
    
    const ocrFilteringElement = document.getElementById('ocr-filtering');
    if (ocrFilteringElement) {
      ocrFilteringElement.checked = settings.ocrEnabled !== false;
      console.log('[Popup] OCR filtering toggle updated:', settings.ocrEnabled);
    } else {
      console.error('[Popup] OCR filtering element not found in updateUI');
    }
    
    // Video filtering - always false when disabled (coming soon)
    const videoElement = document.getElementById('video-filtering');
    if (videoElement) {
      if (videoElement.disabled) {
        videoElement.checked = false;
      } else {
        videoElement.checked = settings.speechToTextEnabled || settings.videoFiltering || false;
      }
    }
    
    const communityFilteringElement = document.getElementById('community-filtering');
    if (communityFilteringElement) {
      communityFilteringElement.checked = settings.communityFiltering !== false;
      console.log('[Popup] Community filtering toggle updated:', settings.communityFiltering);
    } else {
      console.error('[Popup] Community filtering element not found in updateUI');
    }
    
    // Update confidence slider
    const confidenceSlider = document.getElementById('confidence-slider');
    if (confidenceSlider) {
      confidenceSlider.value = settings.confidenceThreshold;
    }
    
    const confidenceValue = document.getElementById('confidence-value');
    if (confidenceValue) {
      confidenceValue.textContent = settings.confidenceThreshold + '%';
    }
    
    // Update tier display and free tier restrictions
    updateTierDisplay();
    updateFreeTierUI();
    
    // Update user analysis UI
    updateUserAnalysisUI();
    
    // Update Settings tab UI
    const hideFilteredElement = document.getElementById('hide-filtered-completely');
    if (hideFilteredElement) {
      hideFilteredElement.checked = settings.hideFilteredCompletely || false;
      console.log('[Popup] Hide filtered completely toggle updated:', settings.hideFilteredCompletely);
    } else {
      console.error('[Popup] Hide filtered completely element not found in updateUI');
    }
    
    const blockAdsElement = document.getElementById('block-advertisements');
    if (blockAdsElement) {
      blockAdsElement.checked = settings.blockAdvertisements !== false;
      console.log('[Popup] Block advertisements toggle updated:', settings.blockAdvertisements);
    } else {
      console.error('[Popup] Block advertisements element not found in updateUI');
    }
    
    const caseSensitiveElement = document.getElementById('case-sensitive-filtering');
    if (caseSensitiveElement) {
      caseSensitiveElement.checked = settings.caseSensitiveFiltering || false;
      console.log('[Popup] Case sensitive filtering toggle updated:', settings.caseSensitiveFiltering);
    } else {
      console.error('[Popup] Case sensitive filtering element not found in updateUI');
    }
    
    // Update Settings tab theme and language buttons
    const themeIconSettings = document.querySelector('#theme-toggle-settings .theme-icon');
    const themeLabelSettings = document.querySelector('#theme-toggle-settings .preference-label');
    if (themeIconSettings && themeLabelSettings) {
      const currentTheme = getCurrentTheme();
      switch (currentTheme) {
        case 'light':
          themeIconSettings.textContent = '☀️';
          themeLabelSettings.textContent = t('light_theme');
          break;
        case 'dark':
          themeIconSettings.textContent = '🌙';
          themeLabelSettings.textContent = t('dark_theme');
          break;
        case 'auto':
        default:
          themeIconSettings.textContent = '🌓';
          themeLabelSettings.textContent = t('theme_auto');
          break;
      }
    }
    
    const languageIconSettings = document.querySelector('#language-toggle-settings .language-icon');
    const languageLabelSettings = document.querySelector('#language-toggle-settings .preference-label');
    if (languageIconSettings && languageLabelSettings) {
      const currentLang = getCurrentLanguage();
      languageIconSettings.textContent = currentLang === 'tr' ? '🇹🇷' : '🇬🇧';
      languageLabelSettings.textContent = t('current_language');
    }
  }
  
  // Update UI for free tier restrictions
  function updateFreeTierUI() {
    // Always treat as free tier since premium is coming soon
    const videoOption = document.getElementById('video-filter-option');
    const videoTitle = document.getElementById('video-title');
    const videoDesc = document.getElementById('video-desc');
    const videoToggle = document.getElementById('video-filtering');
    const ocrDesc = document.getElementById('ocr-desc');
    
    // Disable video analysis for free tier
    if (videoOption) {
      videoOption.classList.add('disabled');
    }
    // Renk ayarları CSS tarafından halledilir, burada elle ayarlamıyoruz
    if (videoDesc) {
      videoDesc.textContent = t('video_analysis_desc_coming_soon');
    }
    if (videoToggle) {
      videoToggle.disabled = true;
      videoToggle.checked = false;
    }
    
    // Force video settings to false
    settings.speechToTextEnabled = false;
    settings.videoFiltering = false;
    
    // Update OCR description to show it's local
    if (ocrDesc) {
      ocrDesc.textContent = t('image_ocr_desc');
    }
  }

  // Update statistics
  function updateStats() {
    const totalBlocked = document.getElementById('total-blocked');
    if (totalBlocked) {
      totalBlocked.textContent = settings.filteredCount;
    }
    
    const todayBlocked = document.getElementById('today-blocked');
    if (todayBlocked) {
      todayBlocked.textContent = settings.todayCount;
    }
    
    const ocrDetections = document.getElementById('ocr-detections');
    if (ocrDetections) {
      ocrDetections.textContent = settings.ocrDetections;
    }
    
    const avgConfidence = document.getElementById('avg-confidence');
    if (avgConfidence) {
      avgConfidence.textContent = settings.avgConfidence + '%';
    }
  }

  // Action functions
  function openExtensionWebsite() {
    console.log('[Popup] 📖 Opening extension website...');
    
    try {
      // Mevcut dil ve temayı al
      const currentLang = typeof getCurrentLanguage === 'function' ? getCurrentLanguage() : 'en';
      const currentTheme = typeof getCurrentTheme === 'function' ? getCurrentTheme() : 'light';
      
      // Extension içindeki website sayfasını dil ve tema parametreleriyle aç
      const websiteUrl = `https://blocktheunwanted.birkankader.dev?lang=${currentLang}&theme=${currentTheme}&from=extension`;
      chrome.tabs.create({ url: websiteUrl });
      
      console.log('[Popup] ✅ Extension website opened:', websiteUrl);
      
      // Visual feedback
      const btn = document.getElementById('extension-website');
      const originalText = btn.innerHTML;
      btn.innerHTML = '✅ ' + t('website_opened');
      btn.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
      
      setTimeout(() => {
        btn.innerHTML = originalText;
        btn.style.background = '';
      }, 2000);
      
    } catch (error) {
      console.error('[Popup] ❌ Failed to open extension website:', error);
      
      // Error feedback
      const btn = document.getElementById('extension-website');
      const originalText = btn.innerHTML;
      btn.innerHTML = '❌ ' + t('website_error');
      btn.style.background = 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)';
      
      setTimeout(() => {
        btn.innerHTML = originalText;
        btn.style.background = '';
      }, 2000);
    }
  }

  function openDonatePage() {
    chrome.tabs.create({ url: 'https://buymeacoffee.com/birkankader' });
  }

  function reportIssue() {
    chrome.tabs.create({ url: 'https://blocktheunwanted.birkankader.dev/#bug-report' });
  }

  async function clearStats() {
    settings.filteredCount = 0;
    settings.todayCount = 0;
    settings.ocrDetections = 0;
    settings.avgConfidence = 0;
    await saveSettings();
    updateStats();
    
    // Show success feedback
    const btn = document.getElementById('clear-stats');
    const originalText = btn.textContent;
    btn.textContent = '✓ ' + t('statistics_cleared');
    btn.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
    setTimeout(() => {
      btn.textContent = originalText;
      btn.style.background = '';
    }, 2000);
  }

  // Trigger keyword backup in background script
  async function triggerKeywordBackup() {
    try {
      await chrome.runtime.sendMessage({ action: 'backupKeywords' });
      console.log('[Popup] ✅ Keyword backup triggered');
    } catch (error) {
      console.warn('[Popup] ⚠️ Failed to trigger keyword backup:', error);
    }
  }

  // Export all data (settings, keywords, communities, user keywords)
  function exportAllData() {
    const data = {
      keywords: settings.filterKeywords,
      communities: settings.blockedCommunities,
      userAnalysisKeywords: settings.userAnalysisKeywords,
      settings: {
        textFiltering: settings.textFiltering,
        ocrFiltering: settings.ocrFiltering,
        videoFiltering: settings.videoFiltering,
        communityFiltering: settings.communityFiltering,
        confidenceThreshold: settings.confidenceThreshold,
        userAnalysisEnabled: settings.userAnalysisEnabled,
        keywordManyacThreshold: settings.keywordManyacThreshold,
        profileScanRatio: settings.profileScanRatio,
        minTweetsForAnalysis: settings.minTweetsForAnalysis,
        hideFilteredCompletely: settings.hideFilteredCompletely,
        blockAdvertisements: settings.blockAdvertisements,
        caseSensitiveFiltering: settings.caseSensitiveFiltering
      },
      stats: {
        filteredCount: settings.filteredCount,
        todayCount: settings.todayCount,
        ocrDetections: settings.ocrDetections,
        avgConfidence: settings.avgConfidence
      },
      exportDate: new Date().toISOString(),
      exportType: 'all'
    };
    
    downloadData(data, 'twitter-filter-all-data', 'export-all-data');
  }

  // Export only keywords
  function exportKeywords() {
    const data = {
      keywords: settings.filterKeywords,
      exportDate: new Date().toISOString(),
      exportType: 'keywords'
    };
    
    downloadData(data, 'twitter-filter-keywords', 'export-keywords');
  }

  // Export only communities
  function exportCommunities() {
    const data = {
      communities: settings.blockedCommunities,
      exportDate: new Date().toISOString(),
      exportType: 'communities'
    };
    
    downloadData(data, 'twitter-filter-communities', 'export-communities');
  }

  // Export only user analysis keywords
  function exportUserKeywords() {
    const data = {
      userAnalysisKeywords: settings.userAnalysisKeywords,
      exportDate: new Date().toISOString(),
      exportType: 'userKeywords'
    };
    
    downloadData(data, 'twitter-filter-user-keywords', 'export-user-keywords');
  }

  // Export only settings
  function exportData() {
    const data = {
      settings: {
        textFiltering: settings.textFiltering,
        ocrFiltering: settings.ocrFiltering,
        videoFiltering: settings.videoFiltering,
        communityFiltering: settings.communityFiltering,
        confidenceThreshold: settings.confidenceThreshold,
        userAnalysisEnabled: settings.userAnalysisEnabled,
        keywordManyacThreshold: settings.keywordManyacThreshold,
        profileScanRatio: settings.profileScanRatio,
        minTweetsForAnalysis: settings.minTweetsForAnalysis,
        hideFilteredCompletely: settings.hideFilteredCompletely,
        blockAdvertisements: settings.blockAdvertisements,
        caseSensitiveFiltering: settings.caseSensitiveFiltering
      },
      exportDate: new Date().toISOString(),
      exportType: 'settings'
    };
    
    downloadData(data, 'twitter-filter-settings', 'export-settings');
  }

  // Helper function to download data
  function downloadData(data, filename, buttonId) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    // Show success feedback
    const btn = document.getElementById(buttonId);
    if (btn) {
      const originalText = btn.textContent;
      btn.textContent = '✓ Dışa Aktarıldı!';
      btn.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '';
      }, 2000);
    }
  }

  // Import all data
  function importAllData() {
    importFileData('import-all-data', 'all', '⚠️ Bu işlem mevcut tüm verilerinizi değiştirecek. Devam etmek istiyor musunuz?');
  }

  // Import only keywords
  function importKeywords() {
    importFileData('import-keywords', 'keywords', '⚠️ Bu işlem mevcut anahtar kelimelerinizi değiştirecek. Devam etmek istiyor musunuz?');
  }

  // Import only communities
  function importCommunities() {
    importFileData('import-communities', 'communities', '⚠️ Bu işlem mevcut topluluk listesini değiştirecek. Devam etmek istiyor musunuz?');
  }

  // Import only user analysis keywords
  function importUserKeywords() {
    importFileData('import-user-keywords', 'userKeywords', '⚠️ Bu işlem mevcut kullanıcı analiz anahtar kelimelerinizi değiştirecek. Devam etmek istiyor musunuz?');
  }

  // Import only settings
  function importData() {
    importFileData('import-settings', 'settings', '⚠️ Bu işlem mevcut ayarlarınızı değiştirecek. Devam etmek istiyor musunuz?');
  }

  // Helper function to import file data
  function importFileData(buttonId, importType, confirmMessage) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        
        // Veri doğrulama
        if (!validateImportData(data, importType)) {
          throw new Error('Geçersiz veri formatı veya uyumsuz dosya türü');
        }
        
        // Import işlemi
        if (confirm(confirmMessage)) {
          await processImportData(data, importType);
          showImportSuccess(buttonId);
        }
      } catch (error) {
        console.error('Import hatası:', error);
        showImportError(buttonId, error.message);
      }
    };
    
    input.click();
  }

  // Validate import data
  function validateImportData(data, importType) {
    switch (importType) {
      case 'all':
        return data.keywords || data.communities || data.userAnalysisKeywords || data.settings;
      case 'keywords':
        return data.keywords && Array.isArray(data.keywords);
      case 'communities':
        return data.communities && Array.isArray(data.communities);
      case 'userKeywords':
        return data.userAnalysisKeywords && Array.isArray(data.userAnalysisKeywords);
      case 'settings':
        return data.settings && typeof data.settings === 'object';
      default:
        return false;
    }
  }

  // Process import data
  async function processImportData(data, importType) {
    let updated = false;

    // Import keywords
    if ((importType === 'all' || importType === 'keywords') && data.keywords && Array.isArray(data.keywords)) {
      const existingKeywords = settings.filterKeywords || [];
      data.keywords.forEach(keyword => {
        if (!existingKeywords.includes(keyword)) {
          existingKeywords.push(keyword);
          updated = true;
        }
      });
      settings.filterKeywords = existingKeywords;
    }
    
    // Import communities
    if ((importType === 'all' || importType === 'communities') && data.communities && Array.isArray(data.communities)) {
      const existingCommunities = settings.blockedCommunities || [];
      data.communities.forEach(community => {
        if (!existingCommunities.includes(community)) {
          existingCommunities.push(community);
          updated = true;
        }
      });
      settings.blockedCommunities = existingCommunities;
    }
    
    // Import user analysis keywords
    if ((importType === 'all' || importType === 'userKeywords') && data.userAnalysisKeywords && Array.isArray(data.userAnalysisKeywords)) {
      const existingUserKeywords = settings.userAnalysisKeywords || [];
      data.userAnalysisKeywords.forEach(keyword => {
        if (!existingUserKeywords.includes(keyword)) {
          existingUserKeywords.push(keyword);
          updated = true;
        }
      });
      settings.userAnalysisKeywords = existingUserKeywords;
    }
    
    // Import settings
    if ((importType === 'all' || importType === 'settings') && data.settings) {
      settings.textFiltering = data.settings.textFiltering !== false;
      settings.ocrFiltering = data.settings.ocrFiltering !== false;
      settings.ocrEnabled = data.settings.ocrFiltering !== false;
      settings.videoFiltering = data.settings.videoFiltering !== false;
      settings.speechToTextEnabled = data.settings.videoFiltering !== false;
      settings.communityFiltering = data.settings.communityFiltering !== false;
      settings.confidenceThreshold = data.settings.confidenceThreshold || 80;
      
      // User analysis settings
      settings.userAnalysisEnabled = data.settings.userAnalysisEnabled !== false;
      settings.keywordManyacThreshold = data.settings.keywordManyacThreshold || 3;
      settings.profileScanRatio = data.settings.profileScanRatio || 0.3;
      settings.minTweetsForAnalysis = data.settings.minTweetsForAnalysis || 10;
      
      // New settings
      if (data.settings.hideFilteredCompletely !== undefined) {
        settings.hideFilteredCompletely = data.settings.hideFilteredCompletely;
      }
      if (data.settings.blockAdvertisements !== undefined) {
        settings.blockAdvertisements = data.settings.blockAdvertisements;
      }
      if (data.settings.caseSensitiveFiltering !== undefined) {
        settings.caseSensitiveFiltering = data.settings.caseSensitiveFiltering;
      }
      
      updated = true;
    }
    
    if (updated) {
      await saveSettings();
      await loadSettings();
      renderKeywords();
      renderCommunities();
      renderUserKeywords();
      updateUI();
      updateItemCounts();
      await notifyContentScript();
    }
  }

  // Show import success
  function showImportSuccess(buttonId) {
    const btn = document.getElementById(buttonId);
    if (btn) {
      const originalText = btn.textContent;
      btn.textContent = '✓ İçe Aktarıldı!';
      btn.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '';
      }, 2000);
    }
  }

  // Show import error
  function showImportError(buttonId, errorMessage) {
    const btn = document.getElementById(buttonId);
    if (btn) {
      const originalText = btn.textContent;
      btn.textContent = '❌ Hata!';
      btn.style.background = 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)';
      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '';
      }, 3000);
    }
    alert('❌ Dosya okuma hatası: ' + errorMessage);
  }

  async function resetAllSettings() {
    if (confirm('⚠️ Are you sure you want to reset ALL settings and data? This will:\n\n• Clear all keywords and communities\n• Reset all filter settings\n• Clear all statistics\n\nThis action cannot be undone!')) {
      await chrome.storage.local.clear();
      
      // Show feedback before reload
      const btn = document.getElementById('reset-all');
      btn.textContent = '🔄 Resetting...';
      btn.disabled = true;
      
      setTimeout(() => {
        location.reload();
      }, 1000);
    }
  }

  // Utility functions
  // =================================================================
  // User Analysis Keywords Management
  // =================================================================

  function showAddUserKeywordForm() {
    const form = document.getElementById('add-user-keyword-form');
    const input = document.getElementById('new-user-keyword');
    
    form.style.display = 'block';
    input.focus();
    
    // Add smooth animation
    form.style.opacity = '0';
    form.style.transform = 'translateY(-10px)';
    setTimeout(() => {
      form.style.transition = 'all 0.3s ease';
      form.style.opacity = '1';
      form.style.transform = 'translateY(0)';
    }, 10);
  }

  function hideAddUserKeywordForm() {
    const form = document.getElementById('add-user-keyword-form');
    const input = document.getElementById('new-user-keyword');
    
    form.style.transition = 'all 0.3s ease';
    form.style.opacity = '0';
    form.style.transform = 'translateY(-10px)';
    
    setTimeout(() => {
      form.style.display = 'none';
      input.value = '';
    }, 300);
  }

  async function saveUserKeyword() {
    const input = document.getElementById('new-user-keyword');
    const keyword = input.value.trim();
    
    if (keyword && !settings.userAnalysisKeywords.includes(keyword)) {
      settings.userAnalysisKeywords.push(keyword);
      await saveSettings();
      renderUserKeywords();
      hideAddUserKeywordForm();
      updateItemCounts();
      await notifyContentScript();
      
      // Trigger keyword backup after adding
      await triggerKeywordBackup();
    }
  }

  async function deleteUserKeyword(keyword) {
    settings.userAnalysisKeywords = settings.userAnalysisKeywords.filter(k => k !== keyword);
    selectedItems.userKeywords.delete(keyword);
    await saveSettings();
    renderUserKeywords();
    updateItemCounts();
    await notifyContentScript();
  }

  function renderUserKeywords() {
    const container = document.getElementById('user-keywords-list');
    
    if (settings.userAnalysisKeywords.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🎯</div>
          ${t('no_user_keywords_added')}<br>
          <small>${t('no_user_keywords_subtitle')}</small>
        </div>
      `;
      return;
    }
    
    container.innerHTML = '';
    settings.userAnalysisKeywords.forEach((keyword, index) => {
      const keywordDiv = document.createElement('div');
      keywordDiv.className = 'keyword-item';
      keywordDiv.innerHTML = `
        <input type="checkbox" class="item-checkbox" ${selectedItems.userKeywords.has(keyword) ? 'checked' : ''}>
        <div class="keyword-text">${escapeHtml(keyword)}</div>
        <button class="delete-btn" title="Remove keyword">✕</button>
      `;
      
      // Add event listeners
      const checkbox = keywordDiv.querySelector('.item-checkbox');
      checkbox.addEventListener('change', (e) => {
        if (e.target.checked) {
          selectedItems.userKeywords.add(keyword);
        } else {
          selectedItems.userKeywords.delete(keyword);
        }
        keywordDiv.classList.toggle('selected', checkbox.checked);
        updateBulkActions('user-keywords');
      });
      
      const deleteBtn = keywordDiv.querySelector('.delete-btn');
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteUserKeyword(keyword);
      });
      
      container.appendChild(keywordDiv);
    });
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // =================================================================
  // User Management Functions
  // =================================================================

  // Render blocked users list
  function renderBlockedUsers() {
    const container = document.getElementById('blocked-users-list');
    const emptyState = document.getElementById('blocked-users-empty');
    
    console.log('[Popup] 📝 Rendering blocked users:', settings.blockedUsers);
    
    if (!settings.blockedUsers || settings.blockedUsers.length === 0) {
      if (container) container.style.display = 'none';
      if (emptyState) emptyState.style.display = 'block';
      return;
    }
    
    if (container) {
      container.style.display = 'block';
      container.innerHTML = '';
      
      settings.blockedUsers.forEach((handle) => {
        const userStats = settings.profileStats[handle] || {};
        const userScores = settings.userScores[handle] || {};
        
        // Calculate total score and triggered keywords
        let totalScore = 0;
        let triggeredKeywords = [];
        let scoreDetails = '';
        
        if (typeof userScores === 'object' && userScores !== null) {
          // New keyword-specific format
          Object.entries(userScores).forEach(([keyword, score]) => {
            totalScore += score;
            if (score >= (settings.keywordManyacThreshold || 3)) {
              triggeredKeywords.push(keyword);
            }
          });
          
          // Create score details
          const keywordScores = Object.entries(userScores)
            .map(([keyword, score]) => `${keyword}: ${score}`)
            .join(', ');
          scoreDetails = keywordScores || `Total: ${totalScore}`;
        } else if (typeof userScores === 'number') {
          // Legacy format
          totalScore = userScores;
          scoreDetails = `Score: ${totalScore}`;
        }
        
        const userDiv = document.createElement('div');
        userDiv.className = 'blocked-user-item';
        userDiv.innerHTML = `
          <div class="user-info">
            <div class="user-handle">${escapeHtml(handle)}</div>
            <div class="user-stats">
              <span class="stat">${scoreDetails}</span>
              ${triggeredKeywords.length > 0 ? `<span class="stat">Triggered: ${triggeredKeywords.join(', ')}</span>` : ''}
              ${userStats.total_tweets ? `<span class="stat">Tweets: ${userStats.total_keyword_tweets || userStats.keyword_count || 0}/${userStats.total_tweets}</span>` : ''}
              ${userStats.ratio ? `<span class="stat">Ratio: ${(userStats.ratio * 100).toFixed(1)}%</span>` : ''}
              ${userStats.blocked_at ? `<span class="stat">Blocked: ${new Date(userStats.blocked_at).toLocaleDateString()}</span>` : ''}
            </div>
          </div>
          <div class="user-actions">
            <button class="unblock-btn" title="Unblock user" data-handle="${escapeHtml(handle)}">↩️</button>
          </div>
        `;
        
        // Add event listener to unblock button
        const unblockBtn = userDiv.querySelector('.unblock-btn');
        unblockBtn.addEventListener('click', () => unblockUser(handle));
        
        container.appendChild(userDiv);
      });
    }
    
    if (emptyState) emptyState.style.display = 'none';
  }

  // Unblock user
  async function unblockUser(handle) {
    console.log('[Popup] 🔓 Unblocking user:', handle);
    
    // Remove from blocked list
    settings.blockedUsers = settings.blockedUsers.filter(u => u !== handle);
    
    // Reset user score
    if (settings.userScores[handle]) {
      settings.userScores[handle] = 0;
    }
    
    // Update profile stats
    if (settings.profileStats[handle]) {
      settings.profileStats[handle].blocked = false;
      settings.profileStats[handle].unblocked_at = new Date().toISOString();
    }
    
    await saveSettings();
    renderBlockedUsers();
    updateUserStats();
    updateItemCounts();
    await notifyContentScript();
    
    console.log('[Popup] ✅ User unblocked successfully:', handle);
  }

  // Clear all blocked users
  async function clearBlockedUsers() {
    if (settings.blockedUsers.length === 0) {
      return;
    }
    
    const confirmClear = confirm('Bu tüm engellenen kullanıcıları kaldırır ve user skorlarını sıfırlar. Devam etmek istiyor musunuz?');
    if (!confirmClear) {
      return;
    }
    
    console.log('[Popup] 🧹 Clearing all blocked users and scores');
    
    // Reset all user scores and stats completely
    settings.blockedUsers = [];
    settings.userScores = {};
    settings.profileStats = {};
    
    await saveSettings();
    renderBlockedUsers();
    updateUserStats();
    updateItemCounts();
    await notifyContentScript();
    
    console.log('[Popup] ✅ All blocked users, scores, and stats cleared');
    
    // Show success feedback
    const btn = document.getElementById('clear-blocked-users-btn');
    if (btn) {
      const originalText = btn.textContent;
      btn.textContent = '✓ Cleared!';
      btn.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '';
      }, 2000);
    }
  }

  // Render user notes list
  function renderUserNotes() {
    const container = document.getElementById('user-notes-list');
    const emptyState = document.getElementById('user-notes-empty');
    const notesCount = document.getElementById('user-notes-count');
    
    const userNotesArray = Object.entries(settings.userNotes || {});
    
    if (notesCount) {
      notesCount.textContent = userNotesArray.length;
    }
    
    if (!userNotesArray || userNotesArray.length === 0) {
      if (container) container.style.display = 'none';
      if (emptyState) emptyState.style.display = 'block';
      return;
    }
    
    if (container) {
      container.style.display = 'block';
      container.innerHTML = '';
      
      // Sort by updated date (newest first)
      userNotesArray.sort((a, b) => {
        const dateA = b[1].updatedAt || b[1].createdAt || 0;
        const dateB = a[1].updatedAt || a[1].createdAt || 0;
        return dateA - dateB;
      });
      
      userNotesArray.forEach(([username, noteData]) => {
        const noteDiv = document.createElement('div');
        noteDiv.className = 'user-note-item';
        
        const noteDate = new Date(noteData.updatedAt || noteData.createdAt);
        const formattedDate = noteDate.toLocaleDateString();
        
        noteDiv.innerHTML = `
          <div class="note-header">
            <span class="note-username">${username}</span>
            <span class="note-date">${formattedDate}</span>
          </div>
          <div class="note-content">${noteData.note}</div>
          <div class="note-actions">
            <button class="note-edit-btn" data-username="${username}">Edit</button>
            <button class="note-delete-btn" data-username="${username}">Delete</button>
          </div>
        `;
        
        container.appendChild(noteDiv);
      });
      
      // Add event listeners to edit/delete buttons
      container.querySelectorAll('.note-edit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const username = e.target.dataset.username;
          editUserNote(username);
        });
      });
      
      container.querySelectorAll('.note-delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const username = e.target.dataset.username;
          deleteUserNote(username);
        });
      });
    }
    
    if (emptyState) emptyState.style.display = 'none';
  }
  
  // Manage user notes (show all notes)
  function manageUserNotes() {
    // Simply ensure the notes are rendered when the button is clicked
    renderUserNotes();
    
    // Optionally scroll to the notes section
    const notesSection = document.querySelector('#user-notes-list-container');
    if (notesSection) {
      notesSection.scrollIntoView({ behavior: 'smooth' });
    }
  }
  
  // Edit user note
  function editUserNote(username) {
    const noteData = settings.userNotes[username];
    if (!noteData) return;
    
    const newNote = prompt(`${getTranslation('edit_note_for')} ${username}:`, noteData.note);
    if (newNote !== null && newNote.trim() !== '') {
      settings.userNotes[username] = {
        ...noteData,
        note: newNote.trim(),
        updatedAt: Date.now()
      };
      saveSettings();
      renderUserNotes();
      notifyContentScript();
    }
  }
  
  // Delete user note
  async function deleteUserNote(username) {
    const confirmDelete = confirm(`${getTranslation('delete_note_for')} ${username}?`);
    if (confirmDelete) {
      delete settings.userNotes[username];
      await saveSettings();
      renderUserNotes();
      await notifyContentScript();
    }
  }

  // Update user statistics
  function updateUserStats() {
    // Total analyzed users
    const totalAnalyzedUsers = Object.keys(settings.userScores).length;
    const totalAnalyzedElement = document.getElementById('total-analyzed-users');
    if (totalAnalyzedElement) {
      totalAnalyzedElement.textContent = totalAnalyzedUsers;
    }
    
    // Total blocked users
    const totalBlockedUsers = settings.blockedUsers.length;
    const totalBlockedElement = document.getElementById('total-blocked-users');
    if (totalBlockedElement) {
      totalBlockedElement.textContent = totalBlockedUsers;
    }
    
    // Average user score (calculate from keyword-specific scores)
    let totalScores = 0;
    let userCount = 0;
    
    Object.values(settings.userScores).forEach(userKeywordScores => {
      if (typeof userKeywordScores === 'object' && userKeywordScores !== null) {
        // New keyword-specific format
        const userTotalScore = Object.values(userKeywordScores).reduce((sum, score) => sum + score, 0);
        if (userTotalScore > 0) {
          totalScores += userTotalScore;
          userCount++;
        }
      } else if (typeof userKeywordScores === 'number') {
        // Legacy format compatibility
        if (userKeywordScores > 0) {
          totalScores += userKeywordScores;
          userCount++;
        }
      }
    });
    
    const avgScore = userCount > 0 ? (totalScores / userCount).toFixed(1) : 0;
    const avgScoreElement = document.getElementById('avg-user-score');
    if (avgScoreElement) {
      avgScoreElement.textContent = avgScore;
    }
    
    // Protection level
    let protectionLevel = 'Low';
    if (settings.userAnalysisEnabled) {
      if (settings.keywordManyacThreshold <= 2) {
        protectionLevel = 'Very High';
      } else if (settings.keywordManyacThreshold <= 3) {
        protectionLevel = 'High';
      } else if (settings.keywordManyacThreshold <= 5) {
        protectionLevel = 'Medium';
      }
    }
    const protectionElement = document.getElementById('protection-level');
    if (protectionElement) {
      protectionElement.textContent = protectionLevel;
    }
  }

  // Update UI with user analysis settings
  function updateUserAnalysisUI() {
    const userAnalysisToggle = document.getElementById('user-analysis-enabled');
    const userAnalysisSection = document.getElementById('user-analysis-section');
    const keywordThreshold = document.getElementById('keyword-maniac-threshold');
    const profileRatio = document.getElementById('profile-scan-ratio');
    const minTweets = document.getElementById('min-tweets-analysis');
    
    if (userAnalysisToggle) {
      userAnalysisToggle.checked = settings.userAnalysisEnabled;
    }
    
    if (userAnalysisSection) {
      userAnalysisSection.style.display = settings.userAnalysisEnabled ? 'block' : 'none';
    }
    
    if (keywordThreshold) {
      keywordThreshold.value = settings.keywordManyacThreshold;
    }
    
    if (profileRatio) {
      profileRatio.value = settings.profileScanRatio;
    }
    
    if (minTweets) {
      minTweets.value = settings.minTweetsForAnalysis;
    }
  }

  // Notify content script of settings changes
  async function notifyContentScript() {
    try {
      console.log('[Popup] Attempting to notify content script...');
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      console.log('[Popup] Current tab:', tab?.url);
      
      if (tab && (tab.url.includes('twitter.com') || tab.url.includes('x.com'))) {
        console.log('[Popup] Sending settingsChanged message to tab:', tab.id);
        const response = await chrome.tabs.sendMessage(tab.id, {
          action: 'settingsChanged'
        });
        console.log('[Popup] ✅ Settings updated, content script notified. Response:', response);
      } else {
        console.log('[Popup] ⚠️ Not on Twitter/X, skipping notification');
      }
    } catch (error) {
      console.error('[Popup] ❌ Could not notify content script:', error);
      
      // Try alternative method - broadcast to all tabs
      try {
        const tabs = await chrome.tabs.query({});
        for (const tab of tabs) {
          if (tab.url && (tab.url.includes('twitter.com') || tab.url.includes('x.com'))) {
            try {
              await chrome.tabs.sendMessage(tab.id, {
                action: 'settingsChanged'
              });
              console.log('[Popup] ✅ Alternative: Notified tab', tab.id);
            } catch (tabError) {
              console.log('[Popup] Failed to notify tab', tab.id, ':', tabError.message);
            }
          }
        }
      } catch (broadcastError) {
        console.error('[Popup] Broadcast also failed:', broadcastError);
      }
    }
  }

  // Show quick feedback message near an element
  function showQuickFeedback(element, message) {
    const feedback = document.createElement('div');
    feedback.className = 'quick-feedback';
    feedback.textContent = message;
    feedback.style.cssText = `
      position: absolute;
      background: #10b981;
      color: white;
      padding: 8px 16px;
      border-radius: 8px;
      font-size: 14px;
      z-index: 1000;
      opacity: 0;
      transition: opacity 0.3s ease;
      pointer-events: none;
    `;
    
    document.body.appendChild(feedback);
    
    // Position feedback above the element
    const rect = element.getBoundingClientRect();
    feedback.style.left = rect.left + 'px';
    feedback.style.top = (rect.top - 40) + 'px';
    
    // Animate in
    setTimeout(() => {
      feedback.style.opacity = '1';
    }, 10);
    
    // Remove after delay
    setTimeout(() => {
      feedback.style.opacity = '0';
      setTimeout(() => {
        feedback.remove();
      }, 300);
    }, 2000);
  }

  // Show "Add" option if no matches found during search
  function showAddOptionIfNoMatches(type, searchTerm) {
    if (!searchTerm.trim()) return;
    
    let listId, items, existingItems;
    
    switch (type) {
      case 'keywords':
        listId = 'keywords-list';
        items = settings.filterKeywords;
        break;
      case 'communities':
        listId = 'communities-list';
        items = settings.blockedCommunities;
        break;
      case 'user-keywords':
        listId = 'user-keywords-list';
        items = settings.userAnalysisKeywords;
        break;
      default:
        return;
    }
    
    const container = document.getElementById(listId);
    if (!container) return;
    
    // Check if search term matches any existing items
    const hasMatches = items.some(item => 
      item.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    // Remove any existing "add new" option
    const existingAddOption = container.querySelector('.add-new-option');
    if (existingAddOption) {
      existingAddOption.remove();
    }
    
    // If no matches and search term is not already in the list
    if (!hasMatches && !items.includes(searchTerm)) {
      const addOption = document.createElement('div');
      addOption.className = 'add-new-option';
      addOption.style.cssText = `
        padding: 12px 16px;
        background: rgba(16, 185, 129, 0.1);
        border: 1px dashed #10b981;
        border-radius: 8px;
        margin: 8px 0;
        cursor: pointer;
        transition: all 0.3s ease;
        display: flex;
        align-items: center;
        gap: 8px;
      `;
      
      addOption.innerHTML = `
        <span style="font-size: 20px;">➕</span>
        <span>${t('add_new', 'Add')}: <strong>${escapeHtml(searchTerm)}</strong></span>
      `;
      
      addOption.addEventListener('click', async () => {
        // Add the item
        items.push(searchTerm);
        await saveSettings();
        
        // Re-render the list
        switch (type) {
          case 'keywords':
            renderKeywords();
            break;
          case 'communities':
            renderCommunities();
            break;
          case 'user-keywords':
            renderUserKeywords();
            break;
        }
        
        updateItemCounts();
        await notifyContentScript();
        
        // Clear search
        const searchInput = document.getElementById(`${type}-search`);
        if (searchInput) {
          searchInput.value = '';
          filterList(type, '');
          toggleClearSearchButton(type, '');
        }
      });
      
      // Hover effect
      addOption.addEventListener('mouseenter', () => {
        addOption.style.background = 'rgba(16, 185, 129, 0.2)';
        addOption.style.transform = 'translateX(4px)';
      });
      
      addOption.addEventListener('mouseleave', () => {
        addOption.style.background = 'rgba(16, 185, 129, 0.1)';
        addOption.style.transform = 'translateX(0)';
      });
      
      // Add at the beginning of the list
      container.insertBefore(addOption, container.firstChild);
    }
  }

  // Initialize the popup
  init();
});