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
    updateUI();
    updateStats();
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
    const currentTheme = getCurrentTheme();
    
    if (themeIcon) {
      switch (currentTheme) {
        case 'light':
          themeIcon.textContent = '☀️';
          break;
        case 'dark':
          themeIcon.textContent = '🌙';
          break;
        case 'auto':
        default:
          themeIcon.textContent = '🌓';
          break;
      }
    }
  }

  // Dil ikonunu güncelle
  function updateLanguageIcon() {
    const languageIcon = document.querySelector('.language-icon');
    const currentLang = getCurrentLanguage();
    
    if (languageIcon) {
      languageIcon.textContent = currentLang === 'tr' ? '🇹🇷' : '🇬🇧';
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
  }

  // Tema değiştirme işleyicisi
  async function handleThemeToggle() {
    const newTheme = toggleTheme();
    updateThemeIcon();
    
    // Buton title'ını güncelle
    const themeButton = document.getElementById('theme-toggle');
    if (themeButton) {
      themeButton.title = t('theme_toggle');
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
    
    // Sayfayı yeniden çevir
    translatePage();
    
    // Buton title'ını güncelle
    const languageButton = document.getElementById('language-toggle');
    if (languageButton) {
      languageButton.title = t('language_toggle');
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
        'avgConfidence'
      ]);
      
      settings = {
        filterKeywords: result.filterKeywords || [], // Start with empty keywords list
        blockedCommunities: result.blockedCommunities || [],
        filteringEnabled: result.filteringEnabled !== false,
        textFiltering: result.textFiltering !== false,
        ocrEnabled: result.ocrEnabled !== false,
        ocrFiltering: result.ocrFiltering || false,
        speechToTextEnabled: result.speechToTextEnabled || false,
        videoFiltering: result.videoFiltering || false,
        communityFiltering: result.communityFiltering !== false,
        confidenceThreshold: result.confidenceThreshold || 80,
        openaiApiKey: result.openaiApiKey || '',
        premiumTier: result.premiumTier || false,
        filteredCount: result.filteredCount || 0,
        todayCount: result.todayCount || 0,
        ocrDetections: result.ocrDetections || 0,
        avgConfidence: result.avgConfidence || 0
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

    document.getElementById('video-filtering').addEventListener('change', async (e) => {
      console.log('[Popup] Video filtering changed to:', e.target.checked);
      settings.speechToTextEnabled = e.target.checked;
      settings.videoFiltering = e.target.checked;
      await saveSettings();
      await notifyContentScript();
    });

    document.getElementById('community-filtering').addEventListener('change', async (e) => {
      console.log('[Popup] Community filtering changed to:', e.target.checked);
      settings.communityFiltering = e.target.checked;
      await saveSettings();
      await notifyContentScript();
    });

    // Tier selection
    document.getElementById('free-tier').addEventListener('click', () => selectTier('free'));
    document.getElementById('premium-tier').addEventListener('click', () => selectTier('premium'));
    document.getElementById('save-api-key').addEventListener('click', saveApiKey);

    // Confidence slider
    const slider = document.getElementById('confidence-slider');
    slider.addEventListener('input', async (e) => {
      console.log('[Popup] Confidence threshold changed to:', e.target.value + '%');
      settings.confidenceThreshold = parseInt(e.target.value);
      document.getElementById('confidence-value').textContent = e.target.value + '%';
      await saveSettings();
      await notifyContentScript();
    });

    // Action buttons
    document.getElementById('extension-website').addEventListener('click', openExtensionWebsite);
    document.getElementById('clear-stats').addEventListener('click', clearStats);
    document.getElementById('export-data').addEventListener('click', exportData);
    document.getElementById('import-data').addEventListener('click', importData);
    document.getElementById('reset-all').addEventListener('click', resetAllSettings);

    // Tema ve dil butonları
    document.getElementById('theme-toggle').addEventListener('click', handleThemeToggle);
    document.getElementById('language-toggle').addEventListener('click', handleLanguageToggle);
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
    statusIndicator.textContent = settings.filteringEnabled ? t('status_active') : t('status_inactive');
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

  async function saveCommunity() {
    const input = document.getElementById('new-community');
    const community = input.value.trim();
    
    if (community && !settings.blockedCommunities.includes(community)) {
      settings.blockedCommunities.push(community);
      await saveSettings();
      renderCommunities();
      hideAddCommunityForm();
      notifyContentScript();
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
      communityDiv.innerHTML = `
        <div class="community-text">${escapeHtml(community)}</div>
        <button class="delete-btn" title="Remove community">✕</button>
      `;
      
      // Add event listener to delete button
      const deleteBtn = communityDiv.querySelector('.delete-btn');
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteCommunity(community);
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
    // Update master toggle
    const masterToggle = document.getElementById('master-toggle');
    const statusIndicator = document.getElementById('status-indicator');
    
    masterToggle.classList.toggle('active', settings.filteringEnabled);
    statusIndicator.classList.toggle('active', settings.filteringEnabled);
    
    // Update status
    updateStatusText();
    
    // Update filter toggles
    document.getElementById('text-filtering').checked = settings.textFiltering !== false;
    document.getElementById('ocr-filtering').checked = settings.ocrEnabled !== false;
    document.getElementById('video-filtering').checked = settings.speechToTextEnabled || settings.videoFiltering || false;
    document.getElementById('community-filtering').checked = settings.communityFiltering !== false;
    
    // Update confidence slider
    document.getElementById('confidence-slider').value = settings.confidenceThreshold;
    document.getElementById('confidence-value').textContent = settings.confidenceThreshold + '%';
    
    // Update tier display and free tier restrictions
    updateTierDisplay();
    updateFreeTierUI();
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
    videoOption.classList.add('disabled');
    videoTitle.style.color = 'rgba(255, 255, 255, 0.3)';
    videoDesc.style.color = 'rgba(255, 255, 255, 0.3)';
    videoDesc.textContent = t('video_analysis_desc_coming_soon');
    videoToggle.disabled = true;
    videoToggle.checked = false;
    
    // Force video settings to false
    settings.speechToTextEnabled = false;
    settings.videoFiltering = false;
    
    // Update OCR description to show it's local
    ocrDesc.textContent = t('image_ocr_desc');
  }

  // Update statistics
  function updateStats() {
    document.getElementById('total-blocked').textContent = settings.filteredCount;
    document.getElementById('today-blocked').textContent = settings.todayCount;
    document.getElementById('ocr-detections').textContent = settings.ocrDetections;
    document.getElementById('avg-confidence').textContent = settings.avgConfidence + '%';
  }

  // Action functions
  function openExtensionWebsite() {
    console.log('[Popup] 📖 Opening extension website...');
    
    try {
      // Mevcut dil ve temayı al
      const currentLang = typeof getCurrentLanguage === 'function' ? getCurrentLanguage() : 'en';
      const currentTheme = typeof getCurrentTheme === 'function' ? getCurrentTheme() : 'light';
      
      // Extension içindeki website sayfasını dil ve tema parametreleriyle aç
      const websiteUrl = `https://extension.birkankader.dev?lang=${currentLang}&theme=${currentTheme}&from=extension`;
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
      settings: {
        textFiltering: settings.textFiltering,
        ocrFiltering: settings.ocrFiltering,
        videoFiltering: settings.videoFiltering,
        communityFiltering: settings.communityFiltering,
        confidenceThreshold: settings.confidenceThreshold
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
          
          // Ayarları güncelle
          if (data.settings) {
            settings.textFiltering = data.settings.textFiltering !== false;
            settings.ocrFiltering = data.settings.ocrFiltering !== false;
            settings.ocrEnabled = data.settings.ocrFiltering !== false;
            settings.videoFiltering = data.settings.videoFiltering !== false;
            settings.speechToTextEnabled = data.settings.videoFiltering !== false;
            settings.communityFiltering = data.settings.communityFiltering !== false;
            settings.confidenceThreshold = data.settings.confidenceThreshold || 80;
          }
          
          await saveSettings();
          await loadSettings();
          renderKeywords();
          renderCommunities();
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
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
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