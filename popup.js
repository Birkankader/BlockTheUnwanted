// Modern Twitter Filter Pro - Complete Popup Script
document.addEventListener('DOMContentLoaded', function() {
  let settings = {};
  let currentTab = 'keywords';

  // Initialize the popup
  async function init() {
    // Dil sistemini başlat
    initializeLanguageSystem();
    await loadSettings();
    setupEventListeners();
    renderKeywords();
    renderCommunities();
    renderUserKeywords();
    renderBlockedUsers();
    updateUI();
    updateStats();
    updateUserStats();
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
      languageIcon.textContent = currentLang === 'tr' ? '🇹🇷' : '🇬🇧';
    }
    
    if (languageLabel) {
      languageLabel.textContent = t('current_language');
    }
  }

  // Settings tab tema ikonunu güncelle
  function updateThemeIconSettings() {
    const themeIcon = document.querySelector('#theme-toggle-settings .theme-icon');
    const themeLabel = document.querySelector('#theme-toggle-settings .preference-label');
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

  // Settings tab dil ikonunu güncelle
  function updateLanguageIconSettings() {
    const languageIcon = document.querySelector('#language-toggle-settings .language-icon');
    const languageLabel = document.querySelector('#language-toggle-settings .preference-label');
    const currentLang = getCurrentLanguage();
    
    if (languageIcon) {
      languageIcon.textContent = currentLang === 'tr' ? '🇹🇷' : '🇬🇧';
    }
    
    if (languageLabel) {
      languageLabel.textContent = t('current_language');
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
    updateThemeIconSettings(); // Also update settings tab
    
    // Buton title'larını güncelle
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
    updateLanguageIconSettings(); // Also update settings tab
    
    // HTML lang attribute'ünü güncelle
    const htmlElement = document.getElementById('html-root');
    if (htmlElement) {
      htmlElement.setAttribute('lang', newLang);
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
        'keywordManyacThreshold',
        'profileScanRatio',
        'minTweetsForAnalysis',
        // Visibility settings
        'hideFilteredCompletely',
        // Ad blocking
        'blockAdvertisements'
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
        keywordManyacThreshold: result.keywordManyacThreshold || 3,
        profileScanRatio: result.profileScanRatio || 0.3,
        minTweetsForAnalysis: result.minTweetsForAnalysis || 3,
        // Visibility settings
        hideFilteredCompletely: result.hideFilteredCompletely || false,
        // Ad blocking
        blockAdvertisements: result.blockAdvertisements !== false // Default enabled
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
    document.getElementById('add-keyword-btn').addEventListener('click', showAddKeywordForm);
    document.getElementById('save-keyword').addEventListener('click', saveKeyword);
    document.getElementById('cancel-keyword').addEventListener('click', hideAddKeywordForm);
    document.getElementById('new-keyword').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') saveKeyword();
    });

    // Communities
    document.getElementById('add-community-btn').addEventListener('click', showAddCommunityForm);
    document.getElementById('save-community').addEventListener('click', saveCommunity);
    document.getElementById('cancel-community').addEventListener('click', hideAddCommunityForm);
    document.getElementById('new-community').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') saveCommunity();
    });

    // Filter toggles with content script notification
    document.getElementById('text-filtering').addEventListener('change', async (e) => {
      console.log('[Popup] Text filtering changed to:', e.target.checked);
      settings.textFiltering = e.target.checked;
      await saveSettings();
      await notifyContentScript();
    });

    document.getElementById('ocr-filtering').addEventListener('change', async (e) => {
      console.log('[Popup] OCR filtering changed to:', e.target.checked);
      settings.ocrEnabled = e.target.checked;
      settings.ocrFiltering = e.target.checked;
      await saveSettings();
      await notifyContentScript();
    });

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

    document.getElementById('community-filtering').addEventListener('change', async (e) => {
      console.log('[Popup] Community filtering changed to:', e.target.checked);
      settings.communityFiltering = e.target.checked;
      await saveSettings();
      await notifyContentScript();
    });


    // User analysis settings
    document.getElementById('user-analysis-enabled').addEventListener('change', async (e) => {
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

    // Visibility settings
    document.getElementById('hide-filtered-completely').addEventListener('change', async (e) => {
      console.log('[Popup] Hide filtered completely changed to:', e.target.checked);
      settings.hideFilteredCompletely = e.target.checked;
      await saveSettings();
      await notifyContentScript();
    });

    // Ad blocking
    document.getElementById('block-advertisements').addEventListener('change', async (e) => {
      console.log('[Popup] Block advertisements changed to:', e.target.checked);
      settings.blockAdvertisements = e.target.checked;
      await saveSettings();
      await notifyContentScript();
    });

    // User analysis keywords
    document.getElementById('add-user-keyword-btn').addEventListener('click', showAddUserKeywordForm);
    document.getElementById('save-user-keyword').addEventListener('click', saveUserKeyword);
    document.getElementById('cancel-user-keyword').addEventListener('click', hideAddUserKeywordForm);
    document.getElementById('new-user-keyword').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') saveUserKeyword();
    });

    // Action buttons
    document.getElementById('extension-website').addEventListener('click', openExtensionWebsite);
    document.getElementById('clear-stats').addEventListener('click', clearStats);

    // Settings tab event listeners
    // Theme and language toggles in settings
    const themeToggleSettings = document.getElementById('theme-toggle-settings');
    if (themeToggleSettings) {
      themeToggleSettings.addEventListener('click', handleThemeToggle);
    }
    
    const languageToggleSettings = document.getElementById('language-toggle-settings');
    if (languageToggleSettings) {
      languageToggleSettings.addEventListener('click', handleLanguageToggle);
    }

    // Tier selection in settings
    const freeTierSettings = document.getElementById('free-tier-settings');
    if (freeTierSettings) {
      freeTierSettings.addEventListener('click', () => selectTierSettings('free'));
    }
    
    const premiumTierSettings = document.getElementById('premium-tier-settings');
    if (premiumTierSettings) {
      premiumTierSettings.addEventListener('click', () => selectTierSettings('premium'));
    }
    
    const saveApiKeySettings = document.getElementById('save-api-key-settings');
    if (saveApiKeySettings) {
      saveApiKeySettings.addEventListener('click', saveApiKeySettingsFunction);
    }

    // Data management buttons in settings
    const exportDataSettings = document.getElementById('export-data-settings');
    if (exportDataSettings) {
      exportDataSettings.addEventListener('click', exportData);
    }
    
    const importDataSettings = document.getElementById('import-data-settings');
    if (importDataSettings) {
      importDataSettings.addEventListener('click', importData);
    }
    
    const resetAllSettingsSettings = document.getElementById('reset-all-settings-settings');
    if (resetAllSettingsSettings) {
      resetAllSettingsSettings.addEventListener('click', resetAllSettings);
    }

    // Legacy theme and language buttons (keeping for compatibility)
    const themeToggleLegacy = document.getElementById('theme-toggle');
    if (themeToggleLegacy) {
      themeToggleLegacy.addEventListener('click', handleThemeToggle);
    }
    
    const languageToggleLegacy = document.getElementById('language-toggle');
    if (languageToggleLegacy) {
      languageToggleLegacy.addEventListener('click', handleLanguageToggle);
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
    const statusIndicator = document.getElementById('status-indicator');
    
    toggle.classList.toggle('active', settings.filteringEnabled);
    statusIndicator.classList.toggle('active', settings.filteringEnabled);
    
    updateStatusText();
    await saveSettings();
    await notifyContentScript();
  }

  // Update status text
  function updateStatusText() {
    const statusIndicator = document.getElementById('status-indicator');
    if (statusIndicator) {
      statusIndicator.textContent = settings.filteringEnabled ? t('status_active') : t('status_inactive');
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
      notifyContentScript();
    }
  }

  async function deleteKeyword(keyword) {
    console.log('[Popup] 🗑️ Deleting keyword:', keyword);
    console.log('[Popup] Keywords before delete:', settings.filterKeywords);
    settings.filterKeywords = settings.filterKeywords.filter(k => k !== keyword);
    console.log('[Popup] Keywords after delete:', settings.filterKeywords);
    await saveSettings();
    renderKeywords();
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
        <div class="keyword-text">${escapeHtml(keyword)}</div>
        <button class="delete-btn" title="Remove keyword">✕</button>
      `;
      
      // Add event listener to delete button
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

  // Process community input (handle both links and names)
  function processCommunityInput(input) {
    const trimmed = input.trim();
    if (!trimmed) return null;
    
    // Check if input is a community link
    const linkRegex = /(?:https?:\/\/)?(?:www\.)?(?:twitter\.com|x\.com)?\/i\/communities\/(\d+)/i;
    const match = trimmed.match(linkRegex);
    
    if (match) {
      // Extract community ID from link
      const communityId = match[1];
      console.log('[Popup] 🔗 Community link detected, extracted ID:', communityId);
      
      // Try to fetch community name from Twitter (future enhancement)
      // For now, we'll store the ID and let content script extract the name when needed
      return {
        type: 'link',
        id: communityId,
        original: trimmed,
        processed: communityId, // Store just the ID for matching
        displayName: null // Will be extracted by content script
      };
    }
    
    // Handle direct /i/communities/123456789 format
    const directLinkRegex = /^\/i\/communities\/(\d+)$/i;
    const directMatch = trimmed.match(directLinkRegex);
    
    if (directMatch) {
      const communityId = directMatch[1];
      console.log('[Popup] 🔗 Direct community link detected, extracted ID:', communityId);
      return {
        type: 'direct_link',
        id: communityId,
        original: trimmed,
        processed: communityId,
        displayName: null
      };
    }
    
    // Handle community names or other text
    console.log('[Popup] 📝 Community name detected:', trimmed);
    return {
      type: 'name',
      original: trimmed,
      processed: trimmed,
      displayName: trimmed // For names, display name is the same as processed
    };
  }

  async function saveCommunity() {
    const input = document.getElementById('new-community');
    const rawInput = input.value.trim();
    
    if (!rawInput) return;
    
    try {
      const processedCommunity = processCommunityInput(rawInput);
      
      if (!processedCommunity) {
        console.warn('[Popup] ⚠️ Invalid community input');
        return;
      }
      
      const communityToBlock = processedCommunity.processed;
      
      // Check if already exists
      if (settings.blockedCommunities.includes(communityToBlock)) {
        console.log('[Popup] ℹ️ Community already blocked:', communityToBlock);
        hideAddCommunityForm();
        return;
      }
      
      // Add to blocked communities
      settings.blockedCommunities.push(communityToBlock);
      await saveSettings();
      renderCommunities();
      hideAddCommunityForm();
      await notifyContentScript();
      
      console.log('[Popup] ✅ Community blocked:', {
        original: processedCommunity.original,
        processed: communityToBlock,
        type: processedCommunity.type
      });
      
      // Show feedback based on type
      if (processedCommunity.type === 'link' || processedCommunity.type === 'direct_link') {
        // Could show a brief success message for link processing
        console.log('[Popup] 🔗 ' + t('community_link_processed') + ':', processedCommunity.id);
      }
      
    } catch (error) {
      console.error('[Popup] ❌ Error processing community:', error);
      // Could show error message to user
      alert(t('invalid_community_link'));
    }
  }

  async function deleteCommunity(community) {
    settings.blockedCommunities = settings.blockedCommunities.filter(c => c !== community);
    await saveSettings();
    renderCommunities();
    notifyContentScript();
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
      
      // Format display text for better readability
      let displayText = community;
      let communityType = 'name';
      
      if (/^\d+$/.test(community)) {
        // If it's a numeric ID, show a more user-friendly format
        displayText = `📍 Community (ID: ${community})`;
        communityType = 'id';
      } else if (community.startsWith('Community-')) {
        // If it has the old prefix format, show just the ID
        const id = community.substring(10);
        displayText = `📍 Community (ID: ${id})`;
        communityType = 'id';
      } else {
        // For named communities, add an icon
        displayText = `👥 ${community}`;
        communityType = 'name';
      }
      
      communityDiv.innerHTML = `
        <div class="community-text ${communityType}">${escapeHtml(displayText)}</div>
        <button class="delete-btn" title="Remove community">✕</button>
      `;
      
      // Add event listener to delete button
      const deleteBtn = communityDiv.querySelector('.delete-btn');
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteCommunity(community); // Delete using the original value
      });
      
      container.appendChild(communityDiv);
    });
  }

  // Tier management
  function selectTier(tier) {
    if (tier === 'premium') {
      // Premium tier is coming soon
      alert(t('premium_coming_soon'));
      return;
    } else {
      settings.premiumTier = false;
      settings.openaiApiKey = '';
      updateTierDisplay();
      saveSettings();
      notifyContentScript();
    }
  }

  // Settings tab tier management
  function selectTierSettings(tier) {
    if (tier === 'premium') {
      // Premium tier is coming soon
      alert(t('premium_coming_soon'));
      return;
    } else {
      settings.premiumTier = false;
      settings.openaiApiKey = '';
      updateTierDisplaySettings();
      saveSettings();
      notifyContentScript();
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
      notifyContentScript();
    }
  }

  async function saveApiKeySettingsFunction() {
    const apiKey = document.getElementById('api-key-settings').value.trim();
    
    if (apiKey) {
      settings.openaiApiKey = apiKey;
      settings.premiumTier = true;
      await saveSettings();
      updateTierDisplaySettings();
      updateTierDisplay(); // Also update legacy display
      document.getElementById('api-setup-settings').style.display = 'none';
      notifyContentScript();
    }
  }

  function updateTierDisplay() {
    const freeOption = document.getElementById('free-tier');
    const premiumOption = document.getElementById('premium-tier');
    const freeStatus = document.getElementById('free-status');
    const premiumStatus = document.getElementById('premium-status');
    
    if (freeOption && premiumOption && freeStatus && premiumStatus) {
      // Always use free tier for now
      freeOption.classList.add('active');
      premiumOption.classList.remove('active');
      premiumOption.classList.add('disabled');
      freeStatus.textContent = t('tier_active');
      premiumStatus.textContent = t('tier_coming_soon');
    }
    
    // Force free tier settings
    settings.premiumTier = false;
    settings.openaiApiKey = '';
    
    // Update free tier UI restrictions
    updateFreeTierUI();
  }

  function updateTierDisplaySettings() {
    const freeOption = document.getElementById('free-tier-settings');
    const premiumOption = document.getElementById('premium-tier-settings');
    const freeStatus = document.getElementById('free-status-settings');
    const premiumStatus = document.getElementById('premium-status-settings');
    
    if (freeOption && premiumOption && freeStatus && premiumStatus) {
      // Always use free tier for now
      freeOption.classList.add('active');
      premiumOption.classList.remove('active');
      premiumOption.classList.add('disabled');
      freeStatus.textContent = t('tier_active');
      premiumStatus.textContent = t('tier_coming_soon');
    }
    
    // Force free tier settings
    settings.premiumTier = false;
    settings.openaiApiKey = '';
  }

  // Update UI elements
  function updateUI() {
    // Update master toggle
    const masterToggle = document.getElementById('master-toggle');
    const statusIndicator = document.getElementById('status-indicator');
    
    if (masterToggle) {
      masterToggle.classList.toggle('active', settings.filteringEnabled);
    }
    if (statusIndicator) {
      statusIndicator.classList.toggle('active', settings.filteringEnabled);
    }
    
    // Update status
    updateStatusText();
    
    // Update filter toggles
    const textFilteringElement = document.getElementById('text-filtering');
    if (textFilteringElement) {
      textFilteringElement.checked = settings.textFiltering !== false;
    }
    
    const ocrFilteringElement = document.getElementById('ocr-filtering');
    if (ocrFilteringElement) {
      ocrFilteringElement.checked = settings.ocrEnabled !== false;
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
    }
    
    // Update visibility settings
    const hideFilteredCompletelyElement = document.getElementById('hide-filtered-completely');
    if (hideFilteredCompletelyElement) {
      hideFilteredCompletelyElement.checked = settings.hideFilteredCompletely || false;
    }

    // Update ad blocking setting
    const blockAdvertisementsElement = document.getElementById('block-advertisements');
    if (blockAdvertisementsElement) {
      blockAdvertisementsElement.checked = settings.blockAdvertisements !== false;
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
    updateTierDisplaySettings(); // Also update settings tab tier display
    updateFreeTierUI();
    
    // Update user analysis UI
    updateUserAnalysisUI();
    
    // Update theme and language icons in settings tab
    updateThemeIconSettings();
    updateLanguageIconSettings();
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
    if (videoTitle) {
      videoTitle.style.color = 'rgba(255, 255, 255, 0.3)';
    }
    if (videoDesc) {
      videoDesc.style.color = 'rgba(255, 255, 255, 0.3)';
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

  function exportData() {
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
        // Visibility settings
        hideFilteredCompletely: settings.hideFilteredCompletely,
        // Ad blocking
        blockAdvertisements: settings.blockAdvertisements
      },
      stats: {
        filteredCount: settings.filteredCount,
        todayCount: settings.todayCount,
        ocrDetections: settings.ocrDetections,
        avgConfidence: settings.avgConfidence
      },
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `twitter-filter-data-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    // Show success feedback
    const btn = document.getElementById('export-data');
    const originalText = btn.textContent;
    btn.textContent = '✓ Exported!';
    btn.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
    setTimeout(() => {
      btn.textContent = originalText;
      btn.style.background = '';
    }, 2000);
  }

  function importData() {
    // Dosya seçici input elementi oluştur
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
        if (!data.keywords || !data.settings) {
          throw new Error('Geçersiz veri formatı');
        }
        
        // Import işlemi
        if (confirm('⚠️ Bu işlem mevcut ayarlarınızı değiştirecek. Devam etmek istiyor musunuz?')) {
          // Keywords ve communities ekle (mevcut olanlarla birleştir)
          if (data.keywords && Array.isArray(data.keywords)) {
            const existingKeywords = settings.filterKeywords || [];
            data.keywords.forEach(keyword => {
              if (!existingKeywords.includes(keyword)) {
                existingKeywords.push(keyword);
              }
            });
            settings.filterKeywords = existingKeywords;
          }
          
          if (data.communities && Array.isArray(data.communities)) {
            const existingCommunities = settings.blockedCommunities || [];
            data.communities.forEach(community => {
              if (!existingCommunities.includes(community)) {
                existingCommunities.push(community);
              }
            });
            settings.blockedCommunities = existingCommunities;
          }
          
          if (data.userAnalysisKeywords && Array.isArray(data.userAnalysisKeywords)) {
            const existingUserKeywords = settings.userAnalysisKeywords || [];
            data.userAnalysisKeywords.forEach(keyword => {
              if (!existingUserKeywords.includes(keyword)) {
                existingUserKeywords.push(keyword);
              }
            });
            settings.userAnalysisKeywords = existingUserKeywords;
          }
          
          // Ayarları güncelle
          if (data.settings) {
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
            settings.minTweetsForAnalysis = data.settings.minTweetsForAnalysis || 3;
            
            // Visibility settings
            settings.hideFilteredCompletely = data.settings.hideFilteredCompletely || false;
            
            // Ad blocking
            settings.blockAdvertisements = data.settings.blockAdvertisements !== false;
          }
          
          await saveSettings();
          await loadSettings();
          renderKeywords();
          renderCommunities();
          renderUserKeywords();
          updateUI();
          await notifyContentScript();
          
          // Başarı mesajı
          const btn = document.getElementById('import-data');
          const originalText = btn.textContent;
          btn.textContent = '✓ İçe Aktarıldı!';
          btn.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
          setTimeout(() => {
            btn.textContent = originalText;
            btn.style.background = '';
          }, 2000);
        }
      } catch (error) {
        alert('❌ Veri içe aktarılırken hata oluştu: ' + error.message);
        console.error('[Popup] Import error:', error);
      }
    };
    
    input.click();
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
      await notifyContentScript();
    }
  }

  async function deleteUserKeyword(keyword) {
    settings.userAnalysisKeywords = settings.userAnalysisKeywords.filter(k => k !== keyword);
    await saveSettings();
    renderUserKeywords();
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
        <div class="keyword-text">${escapeHtml(keyword)}</div>
        <button class="delete-btn" title="Remove keyword">✕</button>
      `;
      
      // Add event listener to delete button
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

  // Initialize the popup
  init();
});