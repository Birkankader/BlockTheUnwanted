// Twitter Content Filter - Enhanced Content Script with OCR and Speech-to-Text
(function() {
  'use strict';
  
  console.log('[Twitter Filter] Content script starting...');

  // Çeviri fonksiyonu - languages.js'den yüklenen global fonksiyonu kullan
  function waitForTranslations() {
    return new Promise((resolve, reject) => {
      if (typeof window.t === 'function') {
        resolve();
        return;
      }
      
      let attempts = 0;
      const maxAttempts = 50;
      const timeout = setTimeout(() => {
        console.warn('[Twitter Filter] Translation system timeout after 2.5 seconds');
        createFallbackTranslation();
        resolve();
      }, 2500); // 2.5 second timeout to prevent infinite waiting
      
      const checkForTranslations = () => {
        attempts++;
        if (typeof window.t === 'function') {
          clearTimeout(timeout);
          resolve();
        } else if (attempts >= maxAttempts) {
          clearTimeout(timeout);
          console.warn('[Twitter Filter] Çeviri sistemi yüklenemedi, İngilizce fallback kullanılacak');
          createFallbackTranslation();
          resolve();
        } else {
          setTimeout(checkForTranslations, 50);
        }
      };

      function createFallbackTranslation() {
        // Basit fallback fonksiyonu
        window.t = function(key, fallback) {
          const simpleFallbacks = {
            'blocked_by_keyword': 'Blocked by keyword',
            'blocked_by_community': 'Blocked by community',
            'blocked_by_ocr': 'Blocked by image content',
            'blocked_by_video': 'Blocked by video content',
            'show_content': 'Show Content',
            'detected_keywords': 'Detected keywords',
            'text_analysis': 'Text Analysis',
            'image_ocr': 'Image OCR',
            'video_analysis': 'Video Analysis',
            'community_blocking': 'Community Blocking',
            'blocked_keyword_detected': 'Blocked keyword detected',
            'blocked_community_content': 'Blocked community content',
            'text_contains_blocked_keywords': 'Text contains blocked keywords',
            'image_ocr_detected_blocked': 'Image OCR detected blocked content',
            'video_analysis_detected_blocked': 'Video analysis detected blocked content',
            'community_prefix': 'Community:',
            'following_community_prefix': 'Following Community:',
            'member_following_prefix': 'Member following',
            'member_following_filtered': 'Member following filtered content',
            'community_id_prefix': 'Community ID:',
            'confidence_suffix': '% confidence'
          };
          if (debugMode && attempts > 30) {
            console.log(`[Twitter Filter] 🆘 FALLBACK çeviri kullanıldı: ${key} -> ${simpleFallbacks[key] || fallback || key}`);
          }
          return simpleFallbacks[key] || fallback || key;
        };
      }
      
      checkForTranslations();
    });
  }
  
  // Translation alias - languages.js'den yüklenir
  function t(key, fallback) {
    // Her çağrıda window.t'yi kontrol et
    if (typeof window.t === 'function') {
      const result = window.t(key, fallback);
      if (debugMode && result !== fallback && result !== key) {
        console.log(`[Twitter Filter] ✅ Çeviri kullanıldı: ${key} -> ${result}`);
      }
      return result;
    }
    
    if (debugMode) {
      console.warn(`[Twitter Filter] ⚠️ window.t mevcut değil, fallback kullanılıyor: ${key} -> ${fallback || key}`);
    }
    return fallback || key;
  }
  
  // Tema sistemini uygula (content script için)
  function applyContentTheme() {
    if (typeof window.getCurrentTheme === 'function' && typeof window.applyTheme === 'function') {
      const theme = window.getCurrentTheme();
      window.applyTheme(theme);
    }
  }
  
  // Tema algılama için helper fonksiyonlar
  function detectCurrentTheme() {
    // languages.js'den tema al
    if (typeof window.getCurrentTheme === 'function') {
      const themeMode = window.getCurrentTheme();
      if (themeMode === 'dark') return 'dark';
      if (themeMode === 'light') return 'light';
      if (themeMode === 'auto') {
        // Browser'ın tema tercihini kontrol et
        return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }
    }
    
    // Fallback: browser tema algılama
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  
  // Dinamik dil değiştirme fonksiyonu
  function updateAllFilterMessages() {
    console.log('[Twitter Filter] 🌐 Tüm filtre mesajları güncelleniyor...');
    
    // Mevcut filtrelenmiş tweet'lerdeki mesajları güncelle
    const filteredElements = document.querySelectorAll('.twitter-filter-hidden');
    
    filteredElements.forEach(element => {
      const tweet = element.nextElementSibling; // Orijinal tweet elementi
      if (tweet && tweet.dataset.twitterFilterHidden === 'true') {
        try {
          // Analiz sonuçlarını yeniden parse et
          const analysisData = tweet.dataset.twitterFilterAnalysis;
          if (analysisData) {
            const analysisResults = JSON.parse(analysisData);
            
            // Eski filter mesajını kaldır
            element.remove();
            
            // Yeni dilde mesajı yeniden oluştur
            tweet.style.display = 'none'; // Ensure it's hidden
            tweet.dataset.twitterFilterHidden = 'false'; // Reset flag
            
            // Re-apply filtering with new language
            applyFilteringRules(tweet, analysisResults);
          }
        } catch (error) {
          console.warn('[Twitter Filter] Error updating filter message:', error);
        }
      }
    });
    
    console.log(`[Twitter Filter] ✅ ${filteredElements.length} filtre mesajı güncellendi`);
  }
  
  // Dinamik tema değiştirme fonksiyonu
  function updateAllFilterThemes() {
    console.log('[Twitter Filter] 🎨 Tüm filtre temaları güncelleniyor...');
    
    // Mevcut filtrelenmiş tweet'lerdeki temaları güncelle
    const filteredElements = document.querySelectorAll('.twitter-filter-hidden');
    
    filteredElements.forEach(element => {
      const tweet = element.nextElementSibling; // Orijinal tweet elementi
      if (tweet && tweet.dataset.twitterFilterHidden === 'true') {
        try {
          // Analiz sonuçlarını yeniden parse et
          const analysisData = tweet.dataset.twitterFilterAnalysis;
          if (analysisData) {
            const analysisResults = JSON.parse(analysisData);
            
            // Eski filter mesajını kaldır
            element.remove();
            
            // Yeni temada mesajı yeniden oluştur
            tweet.style.display = 'none'; // Ensure it's hidden
            tweet.dataset.twitterFilterHidden = 'false'; // Reset flag
            
            // Re-apply filtering with new theme
            applyFilteringRules(tweet, analysisResults);
          }
        } catch (error) {
          console.warn('[Twitter Filter] Error updating filter theme:', error);
        }
      }
    });
    
    console.log(`[Twitter Filter] ✅ ${filteredElements.length} filtre teması güncellendi`);
  }
  
  // Sayfa yüklendiğinde temayı uygula
  setTimeout(() => {
    applyContentTheme();
  }, 1000);
  
  // Tema değişikliğini dinle
  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (typeof window.getCurrentTheme === 'function' && window.getCurrentTheme() === 'auto') {
        console.log('[Twitter Filter] 🌓 Browser tema değişikliği algılandı, filtreler güncelleniyor...');
        setTimeout(updateAllFilterThemes, 100);
      }
    });
  }

  // Promise synchronization for analyzer initialization
  let analyzerInitializationPromise = null;
  let analyzerInitializationLock = false;

  // Wait for all scripts to load, then check analyzers
  function waitForAnalyzers() {
    // Return existing promise if initialization is in progress
    if (analyzerInitializationPromise) {
      return analyzerInitializationPromise;
    }

    analyzerInitializationPromise = new Promise((resolve) => {
      if (analyzerInitializationLock) {
        // Another initialization is in progress, wait for it
        const checkLock = () => {
          if (!analyzerInitializationLock) {
            resolve(!!window.localContentAnalyzer && !!window.premiumContentAnalyzer);
          } else {
            setTimeout(checkLock, 50);
          }
        };
        checkLock();
        return;
      }

      analyzerInitializationLock = true;
      let attempts = 0;
      const maxAttempts = 100; // Increased timeout for OCR loading
      
      function check() {
        attempts++;
        if (attempts % 10 === 0 || attempts === 1) { // Log every 10th attempt to reduce console spam
          console.log(`[Twitter Filter] Checking analyzers (attempt ${attempts}/${maxAttempts})`);
        }
        
        const hasLocal = !!window.LocalContentAnalyzer;
        const hasPremium = !!window.PremiumContentAnalyzer;
        const hasTesseract = typeof Tesseract !== 'undefined';
        const hasFaceApi = typeof faceapi !== 'undefined';
        
        if (attempts % 20 === 0 || attempts === 1) { // Log library status less frequently
          console.log('[Twitter Filter] Library status:', {
            LocalContentAnalyzer: hasLocal,
            PremiumContentAnalyzer: hasPremium,
            Tesseract: hasTesseract,
            faceapi: hasFaceApi
          });
        }
        
        // Only require the analyzer classes to be loaded
        if (hasLocal && hasPremium) {
          console.log('[Twitter Filter] Analyzer classes loaded, initializing...');
          
          // Initialize the analyzers with synchronization
          try {
            if (!window.localContentAnalyzer) {
              window.localContentAnalyzer = new window.LocalContentAnalyzer();
            }
            if (!window.premiumContentAnalyzer) {
              window.premiumContentAnalyzer = new window.PremiumContentAnalyzer();
            }
            console.log('[Twitter Filter] Analyzers instantiated successfully');
            analyzerInitializationLock = false;
            resolve(true);
          } catch (error) {
            console.error('[Twitter Filter] Failed to instantiate analyzers:', error);
            analyzerInitializationLock = false;
            resolve(false);
          }
        } else if (attempts >= maxAttempts) {
          console.error('[Twitter Filter] Timeout waiting for analyzer classes');
          console.error('[Twitter Filter] Final status - Local:', hasLocal, 'Premium:', hasPremium);
          analyzerInitializationLock = false;
          resolve(false);
        } else {
          setTimeout(check, 200);
        }
      }
      
      check();
    });

    return analyzerInitializationPromise;
  }

  // URL change detection for profile page navigation
  let currentUrl = window.location.href;
  
  function detectUrlChange() {
    if (currentUrl !== window.location.href) {
      const oldUrl = currentUrl;
      currentUrl = window.location.href;
      
      if (debugMode) {
        console.log('[Twitter Filter] 🔄 URL değişikliği algılandı:', {
          from: oldUrl,
          to: currentUrl
        });
      }
      
      // Small delay to let the page load
      setTimeout(() => {
        reEvaluateAllTweetsForPageChange();
      }, 500);
    }
  }

  // Monitor URL changes using multiple methods
  function setupUrlChangeDetection() {
    // Method 1: popstate event (browser back/forward)
    window.addEventListener('popstate', detectUrlChange);
    
    // Method 2: pushstate/replacestate override (programmatic navigation)
    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;
    
    history.pushState = function() {
      originalPushState.apply(history, arguments);
      detectUrlChange();
    };
    
    history.replaceState = function() {
      originalReplaceState.apply(history, arguments);
      detectUrlChange();
    };
    
    // Method 3: Periodic check as fallback
    setInterval(detectUrlChange, 1000);
    
    console.log('[Twitter Filter] 🔗 URL değişiklik takibi başlatıldı');
  }

  // Initialize after analyzers are ready
  waitForAnalyzers().then((success) => {
    if (success) {
      console.log('[Twitter Filter] Starting filter initialization...');
      initializeFilter();
    } else {
      console.error('[Twitter Filter] Failed to load analyzers, starting with text-only mode');
      initializeFilter();
    }
    
    // Setup URL change detection after initialization
    setupUrlChangeDetection();
  });

  let filterKeywords = []; // Start with empty keywords list
  let blockedCommunities = [];
  let filteringEnabled = true;
  let debugMode = true;
  let filteredCount = 0;
  let observer = null;
  let currentUsername = null; // Store current user's username to prevent self-blocking
  // Cache management with size limits and automatic cleanup
  const MAX_CACHE_SIZE = 100;
  let ocrAnalysisCache = new Map();
  let videoAnalysisCache = new Map();
  let imageOcrResults = new Map(); // imageUrl -> {keywords, tweetElement, reason, extractedText}
  let videoAnalysisResults = new Map(); // videoUrl -> {keywords, tweetElement, reason, transcript}

  // Cache cleanup utility
  function cleanupCache(cache, maxSize = MAX_CACHE_SIZE) {
    if (cache.size > maxSize) {
      const keysToDelete = Array.from(cache.keys()).slice(0, cache.size - maxSize);
      keysToDelete.forEach(key => cache.delete(key));
      console.log(`[Twitter Filter] Cache cleaned up, removed ${keysToDelete.length} old entries`);
    }
  }

  // Periodic cache cleanup
  setInterval(() => {
    cleanupCache(ocrAnalysisCache);
    cleanupCache(videoAnalysisCache);
    cleanupCache(imageOcrResults);
    cleanupCache(videoAnalysisResults);
    
    // Additional memory cleanup for DOM cache
    if (domQueryCache && domQueryCache.size > MAX_CACHE_ENTRIES) {
      // Remove expired entries based on timestamps
      const now = Date.now();
      const expiredKeys = [];
      
      for (const [key, entry] of domQueryCache.entries()) {
        if ((now - entry.timestamp) > CACHE_DURATION * 5) { // 5x normal duration for cleanup
          expiredKeys.push(key);
        }
      }
      
      expiredKeys.forEach(key => domQueryCache.delete(key));
      
      if (expiredKeys.length > 0 && debugMode) {
        console.log(`[Twitter Filter] Periodic DOM cache cleanup: removed ${expiredKeys.length} expired entries`);
      }
    }
  }, 60000); // Clean up every minute
  let confidenceThreshold = 0.8; // Default 80%
  let ocrEnabled = true;
  let speechToTextEnabled = true;
  let textFiltering = true;
  let communityFiltering = true;
  
  // Visibility settings
  let hideFilteredCompletely = false;
  
  // Ad blocking
  let blockAdvertisements = true; // Default enabled
  
  // Case sensitive filtering
  let caseSensitiveFiltering = false;
  
  // Tier system variables
  let currentAnalyzer = null;
  let isPremiumTier = false;
  let tierInitialized = false;

  // Performance tracking
  let performanceStats = {
    processingTime: 0,
    cpuUsage: '< 1%',
    performanceScore: 'Excellent'
  };

  // Initialize analyzer based on user tier
  async function initializeAnalyzer(settings) {
    try {
      console.log('[Twitter Filter] Starting analyzer initialization:', {
        hasLocalAnalyzer: !!window.localContentAnalyzer,
        hasPremiumAnalyzer: !!window.premiumContentAnalyzer,
        tesseractAvailable: typeof Tesseract !== 'undefined',
        faceApiAvailable: typeof faceapi !== 'undefined',
        settingsPremiumTier: settings.premiumTier,
        hasApiKey: !!(settings.openaiApiKey && settings.openaiApiKey.trim().length > 0)
      });
      
      // Force free tier if no valid premium configuration
      if (!settings.premiumTier || !settings.openaiApiKey) {
        console.log('[Twitter Filter] Forcing free tier initialization');
        settings.premiumTier = false;
        settings.openaiApiKey = '';
      }
      
      const hasApiKey = settings.openaiApiKey && settings.openaiApiKey.trim().length > 0;
      const userWantsPremium = settings.premiumTier === true;
      
      if (hasApiKey && userWantsPremium) {
        // Initialize premium tier
        isPremiumTier = true;
        currentAnalyzer = window.premiumContentAnalyzer;
        
        if (settings.serverUrl) {
          currentAnalyzer.setServerUrl(settings.serverUrl);
        }
        
        await currentAnalyzer.initialize(settings.openaiApiKey);
        
        console.log('[Twitter Filter] Premium tier initialized successfully');
      } else {
        // Initialize free tier with local models
        isPremiumTier = false;
        
        if (!window.localContentAnalyzer) {
          console.error('[Twitter Filter] Local analyzer not available on window object!');
          console.error('[Twitter Filter] Available window objects:', Object.keys(window).filter(k => k.includes('Analyzer') || k.includes('analyzer')));
          currentAnalyzer = null;
          tierInitialized = true;
          return;
        }
        
        currentAnalyzer = window.localContentAnalyzer;
        
        console.log('[Twitter Filter] Starting local model initialization...');
        
        // Initialize local models with better error handling
        try {
          await currentAnalyzer.initialize();
          console.log('[Twitter Filter] Free tier initialized successfully with local models');
          
          // Test the analyzer
          console.log('[Twitter Filter] Testing analyzer with sample text...');
          const testResult = await currentAnalyzer.analyzeText('test Nicat Qasimli content', ['Nicat Qasimli']);
          console.log('[Twitter Filter] Analyzer test result:', testResult);
          
          // Test OCR capability specifically
          if (typeof Tesseract !== 'undefined') {
            console.log('[Twitter Filter] Tesseract is loaded - OCR capabilities available');
          } else {
            console.log('[Twitter Filter] Tesseract not loaded - using context analysis only');
          }
        } catch (error) {
          console.warn('[Twitter Filter] Local model initialization failed, using text-only filtering:', error);
          // Keep the analyzer but it will work in text-only mode
        }
      }
      
      tierInitialized = true;
      
      // Log final status
      const analyzerInfo = currentAnalyzer?.getAnalyzerInfo() || { type: 'none', status: 'unavailable' };
      console.log('[Twitter Filter] Analyzer initialization complete:', {
        tier: isPremiumTier ? 'premium' : 'free',
        analyzerType: analyzerInfo.type,
        status: analyzerInfo.status,
        capabilities: analyzerInfo.capabilities
      });
      
    } catch (error) {
      console.error('[Twitter Filter] Analyzer initialization failed:', error);
      // Fallback to basic text filtering
      currentAnalyzer = null;
      isPremiumTier = false;
      tierInitialized = true;
    }
  }

  // Load settings from chrome storage
  async function loadSettings() {
    try {
      const result = await chrome.storage.local.get([
        'filterKeywords', 
        'blockedCommunities',
        'filteringEnabled', 
        'debugMode',
        'confidenceThreshold',
        'ocrEnabled',
        'ocrFiltering',
        'speechToTextEnabled',
        'videoFiltering',
        'textFiltering',
        'communityFiltering',
        'openaiApiKey',
        'premiumTier',
        'serverUrl',
        // Visibility settings
        'hideFilteredCompletely',
        // Ad blocking
        'blockAdvertisements',
        // Case sensitive filtering
        'caseSensitiveFiltering'
      ]);
      
      // Only use saved keywords, no defaults
      filterKeywords = result.filterKeywords || [];
      if (!Array.isArray(filterKeywords)) {
        filterKeywords = [];
      }

      // Load blocked communities
      blockedCommunities = result.blockedCommunities || [];
      if (!Array.isArray(blockedCommunities)) {
        blockedCommunities = [];
      }
      
      filteringEnabled = result.filteringEnabled !== false;
      debugMode = result.debugMode || true; // Enable debug for OCR testing
      // Convert percentage to decimal (80% -> 0.8)
      confidenceThreshold = (result.confidenceThreshold || 80) / 100;
      // OCR filtering - use ocrFiltering if available, fallback to ocrEnabled, default enabled
      ocrEnabled = result.ocrFiltering !== undefined ? result.ocrFiltering !== false : result.ocrEnabled !== false;
      speechToTextEnabled = result.speechToTextEnabled || false;
      textFiltering = result.textFiltering !== false;
      communityFiltering = result.communityFiltering !== false;
      
      // Visibility settings
      hideFilteredCompletely = result.hideFilteredCompletely || false;
      
      // Ad blocking - default enabled
      blockAdvertisements = result.blockAdvertisements !== false;
      
      // Case sensitive filtering
      caseSensitiveFiltering = result.caseSensitiveFiltering || false;
      
      // Tier settings
      const hasApiKey = result.openaiApiKey && result.openaiApiKey.trim().length > 0;
      const premiumRequested = result.premiumTier === true;
      
      // Initialize analyzer if needed
      if (!tierInitialized || 
          (premiumRequested && hasApiKey && !isPremiumTier) ||
          (!premiumRequested && isPremiumTier)) {
        console.log('[Twitter Filter] Tier change detected, reinitializing analyzer');
        await initializeAnalyzer(result);
      }
      
      // Load user analysis settings as well
      await safeLoadUserAnalysisSettings();
      
      console.log('[Twitter Filter] Settings loaded:', {
        filterKeywords: filterKeywords.length,
        blockedCommunities: blockedCommunities.length,
        filteringEnabled,
        textFiltering,
        ocrEnabled,
        speechToTextEnabled,
        communityFiltering,
        confidenceThreshold: confidenceThreshold * 100 + '%',
        hideFilteredCompletely,
        blockAdvertisements,
        caseSensitiveFiltering,
        tier: isPremiumTier ? 'premium' : 'free',
        userAnalysisEnabled
      });
      
    } catch (error) {
      console.error('[Twitter Filter] Failed to load settings:', error);
    }
  }

  // Save only stats to chrome storage (never overwrite keywords from content script)
  async function saveStats() {
    try {
      // Check if extension context is still valid
      if (!chrome.runtime?.id) {
        console.warn('[Twitter Filter] Extension context invalidated, skipping stats save');
        return;
      }
      
      await chrome.storage.local.set({
        filteredCount,
        performanceStats
      });
    } catch (error) {
      console.error('[Twitter Filter] Error saving stats:', error);
    }
  }


  
  // Check if text contains any blocked keywords
  // Check if we're currently on a profile page
  function isOnProfilePage() {
    const pathname = window.location.pathname;
    const profileMatch = pathname.match(/^\/([a-zA-Z0-9_]+)$/);
    if (profileMatch) {
      // Verify this is actually a profile page by checking for profile elements
      const profileElements = document.querySelector('[data-testid="UserName"]') || 
                            document.querySelector('[data-testid="UserProfileHeader_Items"]');
      if (profileElements) {
        return {
          isProfile: true,
          username: profileMatch[1],
          handle: '@' + profileMatch[1]
        };
      }
    }
    return { isProfile: false };
  }

  // Detect current user's username to prevent self-blocking
  function detectCurrentUser() {
    try {
      // Method 1: Check if we're on a profile page
      const profilePageInfo = isOnProfilePage();
      if (profilePageInfo.isProfile) {
        currentUsername = profilePageInfo.handle;
        console.log('[Twitter Filter] Current user detected from profile URL:', currentUsername);
        return;
      }

      // Method 2: Check navigation bar for profile link
      const navLinks = document.querySelectorAll('nav a[href^="/"][role="link"]');
      for (const link of navLinks) {
        const href = link.getAttribute('href');
        // Look for profile link pattern without /home, /explore, etc.
        if (href && href.match(/^\/[a-zA-Z0-9_]+$/) && !href.includes('/home') && 
            !href.includes('/explore') && !href.includes('/notifications') && 
            !href.includes('/messages') && !href.includes('/bookmarks')) {
          const linkText = link.querySelector('span')?.textContent;
          if (linkText === 'Profile' || linkText === 'Profil') {
            currentUsername = '@' + href.substring(1);
            console.log('[Twitter Filter] Current user detected from nav:', currentUsername);
            return;
          }
        }
      }

      // Method 3: Check account switcher or menu
      const accountSwitcher = document.querySelector('[data-testid="SideNav_AccountSwitcher_Button"]');
      if (accountSwitcher) {
        const usernameElement = accountSwitcher.querySelector('div[dir="ltr"] > span');
        if (usernameElement && usernameElement.textContent.startsWith('@')) {
          currentUsername = usernameElement.textContent;
          console.log('[Twitter Filter] Current user detected from account switcher:', currentUsername);
          return;
        }
      }
    } catch (error) {
      console.error('[Twitter Filter] Error detecting current user:', error);
    }
  }

  function containsBlockedKeyword(text) {
    if (!text || filterKeywords.length === 0) return false;
    
    const searchText = caseSensitiveFiltering ? text : text.toLowerCase();
    return filterKeywords.some(keyword => {
      const searchKeyword = caseSensitiveFiltering ? keyword : keyword.toLowerCase();
      return searchText.includes(searchKeyword);
    });
  }

  // Get all matched keywords from text
  function getMatchedKeywords(text) {
    if (!text || filterKeywords.length === 0) return [];
    
    const searchText = caseSensitiveFiltering ? text : text.toLowerCase();
    return filterKeywords.filter(keyword => {
      const searchKeyword = caseSensitiveFiltering ? keyword : keyword.toLowerCase();
      return searchText.includes(searchKeyword);
    });
  }

  // Extract community name from context around community link
  function extractCommunityNameFromContext(linkElement, tweetElement, communityId) {
    try {
      // Strategy 1: Check link text itself
      const linkText = linkElement.textContent || linkElement.innerText || '';
      if (linkText && linkText.trim() && !linkText.includes(communityId) && linkText.length > 3 && linkText.length < 50) {
        if (debugMode) {
          console.log('[Twitter Filter] 📝 Found community name in link text:', linkText);
        }
        return linkText.trim();
      }
      
      // Strategy 2: Check aria-label or title attributes
      const ariaLabel = linkElement.getAttribute('aria-label') || '';
      const title = linkElement.getAttribute('title') || '';
      
      if (ariaLabel && ariaLabel.length > 3 && ariaLabel.length < 100 && !ariaLabel.includes(communityId)) {
        // Clean aria-label text (remove common prefixes)
        const cleanLabel = ariaLabel.replace(/^(Community|Community:|\s)+/i, '').trim();
        if (cleanLabel.length > 2) {
          if (debugMode) {
            console.log('[Twitter Filter] 📝 Found community name in aria-label:', cleanLabel);
          }
          return cleanLabel;
        }
      }
      
      if (title && title.length > 3 && title.length < 100 && !title.includes(communityId)) {
        const cleanTitle = title.replace(/^(Community|Community:|\s)+/i, '').trim();
        if (cleanTitle.length > 2) {
          if (debugMode) {
            console.log('[Twitter Filter] 📝 Found community name in title:', cleanTitle);
          }
          return cleanTitle;
        }
      }
      
      // Strategy 3: Check parent/sibling elements
      const parent = linkElement.parentElement;
      if (parent) {
        const siblings = Array.from(parent.children);
        for (const sibling of siblings) {
          if (sibling !== linkElement) {
            const siblingText = sibling.textContent || '';
            if (siblingText && siblingText.trim() && 
                siblingText.length > 3 && siblingText.length < 50 && 
                !siblingText.includes(communityId) &&
                !siblingText.includes('http') &&
                !siblingText.includes('@') &&
                !siblingText.includes('#')) {
              
              // Clean common prefixes/suffixes
              const cleanText = siblingText
                .replace(/^(Community|Following|Member|Joined|·|\s)+/i, '')
                .replace(/(·|\s)+$/i, '')
                .trim();
              
              if (cleanText.length > 2 && cleanText.length < 40) {
                if (debugMode) {
                  console.log('[Twitter Filter] 📝 Found community name in sibling:', cleanText);
                }
                return cleanText;
              }
            }
          }
        }
      }
      
      // Strategy 4: Look for community name in nearby text elements
      const nearbySelectors = [
        'span[dir="auto"]',
        'div[dir="auto"]',
        'span',
        'div'
      ];
      
      for (const selector of nearbySelectors) {
        const nearbyElements = tweetElement.querySelectorAll(selector);
        for (const element of nearbyElements) {
          // Skip if element is too far from the link
          if (!linkElement.contains(element) && !element.contains(linkElement)) {
            const elementText = element.textContent || '';
            if (elementText && elementText.trim() && 
                elementText.length > 3 && elementText.length < 50 && 
                !elementText.includes(communityId) &&
                !elementText.includes('http') &&
                !elementText.includes('@') &&
                !elementText.includes('#') &&
                !elementText.includes('Member') &&
                !elementText.includes('Following')) {
              
              // Check if this might be a community name
              const cleanText = elementText
                .replace(/^(Community|·|\s)+/i, '')
                .replace(/(·|\s)+$/i, '')
                .trim();
              
              if (cleanText.length > 2 && cleanText.length < 40) {
                // Check if element is close to the link (within reasonable DOM distance)
                const elementRect = element.getBoundingClientRect();
                const linkRect = linkElement.getBoundingClientRect();
                
                if (elementRect.top >= 0 && linkRect.top >= 0) {
                  const distance = Math.abs(elementRect.top - linkRect.top) + Math.abs(elementRect.left - linkRect.left);
                  if (distance < 200) { // Within 200px distance
                    if (debugMode) {
                      console.log('[Twitter Filter] 📝 Found community name nearby:', cleanText);
                    }
                    return cleanText;
                  }
                }
              }
            }
          }
        }
      }
      
      if (debugMode) {
        console.log('[Twitter Filter] ⚠️ Could not extract community name for ID:', communityId);
      }
      return null;
      
    } catch (error) {
      if (debugMode) {
        console.warn('[Twitter Filter] Error extracting community name:', error);
      }
      return null;
    }
  }

  // Calculate string similarity using Levenshtein distance
  function calculateStringSimilarity(str1, str2) {
    if (str1 === str2) return 1;
    if (str1.length === 0) return str2.length === 0 ? 1 : 0;
    if (str2.length === 0) return 0;

    const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));

    for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
    for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;

    for (let j = 1; j <= str2.length; j++) {
      for (let i = 1; i <= str1.length; i++) {
        const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[j][i] = Math.min(
          matrix[j][i - 1] + 1,      // deletion
          matrix[j - 1][i] + 1,      // insertion
          matrix[j - 1][i - 1] + indicator   // substitution
        );
      }
    }

    const maxLength = Math.max(str1.length, str2.length);
    return (maxLength - matrix[str2.length][str1.length]) / maxLength;
  }

  // Check if tweet is an advertisement
  function isAdvertisement(tweetElement) {
    if (!blockAdvertisements) return { isAd: false };
    
    try {
      if (debugMode) {
        console.log('[Twitter Filter] Checking for advertisements in tweet');
      }
      
      // Basit ve etkili reklam tespit - Twitter'ın UI'ında görünen metinleri ara
      const adIndicators = [
        // English indicators
        'Ad', 'Sponsored', 'Promoted',
        // Turkish indicators  
        'Reklam', 'Sponsorlu', 'Tanıtım',
        // Other common indicators
        'Advertisement', 'Publicité', 'Anuncio', 'Publicidad'
      ];
      
      // Basit yaklaşım: Tüm span'larda kısa metinleri ara
      const allSpans = tweetElement.querySelectorAll('span');
      for (const span of allSpans) {
        const text = span.textContent?.trim();
        if (!text || text.length > 15) continue; // Reklam etiketleri kısa olur
        
        // Tweet content'inin içinde olup olmadığını kontrol et
        const isInTweetContent = span.closest('[data-testid="tweetText"]') !== null;
        if (isInTweetContent) continue; // Tweet içeriğindeki metinleri atla
        
        // Reklam göstergesi ara
        for (const indicator of adIndicators) {
          if (text === indicator || text.toLowerCase() === indicator.toLowerCase()) {
            if (debugMode) {
              console.log('[Twitter Filter] ✅ Advertisement detected:', indicator, 'in span:', text);
            }
            return { 
              isAd: true, 
              indicator: indicator,
              reason: t('advertisement_detected', 'Advertisement detected and blocked')
            };
          }
        }
      }
      
      // Ek kontrol: Social context alanında reklam göstergesi ara
      const socialContext = tweetElement.querySelector('[data-testid="socialContext"]');
      if (socialContext) {
        const contextText = socialContext.textContent?.trim();
        if (contextText && contextText.length < 20) { // Kısa metinler
          for (const indicator of adIndicators) {
            if (contextText === indicator || contextText.toLowerCase() === indicator.toLowerCase()) {
              if (debugMode) {
                console.log('[Twitter Filter] ✅ Advertisement detected in social context:', indicator);
              }
              return { 
                isAd: true, 
                indicator: indicator,
                reason: t('advertisement_detected', 'Advertisement detected and blocked')
              };
            }
          }
        }
      }
      
      if (debugMode) {
        console.log('[Twitter Filter] No advertisement indicators found');
      }
      
      return { isAd: false };
      
    } catch (error) {
      console.error('[Twitter Filter] Error checking for advertisements:', error);
      return { isAd: false };
    }
  }

  // Check if tweet is from a blocked community
  function isFromBlockedCommunity(tweetElement) {
    if (blockedCommunities.length === 0) return { blocked: false };
    
    const startTime = debugMode ? performance.now() : 0;
    
    try {
      if (debugMode) {
        console.log('[Twitter Filter] 🔍 Starting community check for tweet:', tweetElement);
        console.log('[Twitter Filter] 📋 Blocked communities:', blockedCommunities);
      }
      
      // Look for community name above profile name
      // This appears in the header area before the user's display name
      const headerSelectors = [
        '[data-testid="socialContext"]',          // Primary social context element (Twitter's main community indicator)
        '[data-testid="UserCell"]',               // User cell containers
        '[data-testid="tweetText"]',              // Tweet text areas that might reference communities
        '[role="link"]',                          // Clickable community elements
        'a[href*="/i/communities/"]',             // Direct community links
        'span[dir="auto"]',                       // Auto-direction spans (often contain community names)
        'div[dir="ltr"]',                         // Left-to-right text containers
        'div[dir="auto"]',                        // Auto-direction containers
        '.css-1dbjc4n',                           // Common Twitter container class
        '.css-901oao',                            // Twitter text styling class
        '.css-16my406',                           // Twitter link styling class
        'span',                                   // Generic text spans
        '[data-testid="card.layoutLarge.detail"] span', // Card detail spans
        '[data-testid="card.layoutSmall.detail"] span', // Small card spans
        'article span',                           // Article spans
        'time + div span',                        // Spans after time elements
        'div[role="group"] span'                  // Group container spans
      ];
      
      // Check each header area for community names
      for (const selector of headerSelectors) {
        const elements = tweetElement.querySelectorAll(selector);
        
        if (debugMode && elements.length > 0) {
          console.log(`[Twitter Filter] 🔍 Checking selector "${selector}" - found ${elements.length} elements`);
        }
        
        for (const element of elements) {
          const elementText = (element.textContent || '').trim();
          
          // Skip empty elements and very long text (likely tweet content)
          if (!elementText) continue;
          
          // Be more lenient with text length - community names can be longer
          if (elementText.length > 200) {
            if (debugMode) {
              console.log(`[Twitter Filter] ⏭️ Skipping long text (${elementText.length} chars):`, elementText.substring(0, 50) + '...');
            }
            continue;
          }
          
          if (debugMode && elementText.length < 100) {
            console.log(`[Twitter Filter] 🔍 Examining element text: "${elementText}" (${elementText.length} chars)`);
          }
          
          for (const community of blockedCommunities) {
            const communityLower = community.toLowerCase();
            const elementLower = elementText.toLowerCase();
            
            // Handle different community formats
            let communityName = community;
            let isNumericId = false;
            
            // Check if community is a numeric ID
            if (/^\d+$/.test(community)) {
              isNumericId = true;
              communityName = community; // Keep as is for ID matching
            } else if (community.startsWith('Community-')) {
              // Clean community name (remove Community- prefix if exists)
              communityName = community.substring(10);
              isNumericId = /^\d+$/.test(communityName);
            }
            
            // For numeric IDs, we can't directly match against visible text
            // so we skip text matching and rely on link matching instead
            if (isNumericId) {
              continue;
            }
            
            const communityNameLower = communityName.toLowerCase();
            
            // Multiple matching strategies for robustness
            const matchStrategies = [
              // Exact matches
              () => elementText === community || elementText === communityName,
              
              // Contains matches
              () => elementLower.includes(communityLower) || elementLower.includes(communityNameLower),
              
              // Word boundary matches (more precise)
              () => {
                const communityWords = communityNameLower.split(/\s+/);
                const elementWords = elementLower.split(/\s+/);
                return communityWords.every(word => 
                  elementWords.some(elementWord => elementWord.includes(word))
                );
              },
              
              // Partial word matches (for communities with special characters)
              () => {
                const cleanCommunity = communityNameLower.replace(/[^a-z0-9]/gi, '');
                const cleanElement = elementLower.replace(/[^a-z0-9]/gi, '');
                return cleanCommunity.length > 3 && cleanElement.includes(cleanCommunity);
              },
              
              // Fuzzy match for similar spellings
              () => {
                if (communityNameLower.length < 4) return false;
                const similarity = calculateStringSimilarity(elementLower, communityNameLower);
                return similarity > 0.8; // 80% similarity threshold
              }
            ];
            
            // Try each matching strategy
            for (let i = 0; i < matchStrategies.length; i++) {
              try {
                                 if (matchStrategies[i]()) {
                   if (debugMode) {
                     const endTime = performance.now();
                     const processingTime = endTime - startTime;
                     
                     console.log(`[Twitter Filter] ✅ Found community match using strategy ${i + 1}:`, {
                       community: communityName,
                       elementText: elementText,
                       strategy: ['exact', 'contains', 'word-boundary', 'partial', 'fuzzy'][i],
                       processingTime: `${processingTime.toFixed(2)}ms`
                     });
                   }
                   return { blocked: true, reason: `${t('community_prefix', 'Community:')} ${communityName}`, type: 'header-community' };
                 }
              } catch (error) {
                if (debugMode) {
                  console.warn(`[Twitter Filter] Strategy ${i + 1} failed:`, error);
                }
              }
            }
          }
        }
      }
      
      // Check specifically for community context elements that appear above username
      const contextElements = tweetElement.querySelectorAll('*');
      for (const element of contextElements) {
        // Look for elements that contain community indicators
        const elementText = element.textContent || '';
        const nextElement = element.nextElementSibling;
        const nextText = nextElement ? nextElement.textContent || '' : '';
        
        // Check if this element contains a community name and the next element contains a username pattern
        if (elementText && nextText && (nextText.includes('@') || nextText.includes('·') || nextText.includes('•'))) {
          for (const community of blockedCommunities) {
            const communityLower = community.toLowerCase();
            const elementLower = elementText.toLowerCase();
            
            // Handle different community formats
            let communityName = community;
            let isNumericId = false;
            
            // Check if community is a numeric ID
            if (/^\d+$/.test(community)) {
              isNumericId = true;
              communityName = community;
            } else if (community.startsWith('Community-')) {
              communityName = community.substring(10);
              isNumericId = /^\d+$/.test(communityName);
            }
            
            // For numeric IDs, we can't directly match against visible text
            if (isNumericId) {
              continue;
            }
            
            const communityNameLower = communityName.toLowerCase();
            
            if (elementLower.includes(communityLower) || elementLower.includes(communityNameLower)) {
              if (debugMode) {
                console.log('[Twitter Filter] Found community before username:', communityName, 'in:', elementText, 'before:', nextText);
              }
              return { blocked: true, reason: `${t('community_prefix', 'Community:')} ${communityName}`, type: 'community-before-username' };
            }
          }
        }
      }
      
      // Enhanced Member tweet detection with multiple patterns
      const tweetText = tweetElement.textContent || '';
      const memberPatterns = ['Member', 'Üye', 'member', 'üye', 'MEMBER', 'ÜYE'];
      const hasMemberIndicator = memberPatterns.some(pattern => tweetText.includes(pattern));
      
      if (hasMemberIndicator) {
        if (debugMode) {
          console.log('[Twitter Filter] 🔍 MEMBER BADGE DETECTED - Analyzing tweet:', tweetText.substring(0, 150));
          console.log('[Twitter Filter] 🔍 Full tweet element:', tweetElement);
        }
        
        // Get all tweets on the page
        const allTweets = document.querySelectorAll('[data-testid="tweet"]');
        const currentIndex = Array.from(allTweets).indexOf(tweetElement);
        
        if (debugMode) {
          console.log('[Twitter Filter] Tweet position:', currentIndex, 'of', allTweets.length);
        }
        
        // Check all previous tweets (up to 5) for community content
        for (let i = Math.max(0, currentIndex - 5); i < currentIndex; i++) {
          const prevTweet = allTweets[i];
          if (!prevTweet) continue;
          
          const prevText = prevTweet.textContent || '';
          
          if (debugMode) {
            console.log(`[Twitter Filter] 🔍 Checking previous tweet ${i}/${allTweets.length}:`, prevText.substring(0, 100));
            console.log(`[Twitter Filter] 🔍 Previous tweet element:`, prevTweet);
          }
          
          // Check if any previous tweet contains blocked community
          for (const community of blockedCommunities) {
            const communityLower = community.toLowerCase();
            
            // Handle different community formats
            let communityName = community;
            let isNumericId = false;
            
            // Check if community is a numeric ID
            if (/^\d+$/.test(community)) {
              isNumericId = true;
              communityName = community;
            } else if (community.startsWith('Community-')) {
              communityName = community.substring(10);
              isNumericId = /^\d+$/.test(communityName);
            }
            
            // For numeric IDs, check if previous tweet contains community links
            if (isNumericId) {
              if (prevText.includes('/i/communities/' + communityName) ||
                  prevText.includes('/i/communities/' + community)) {
                if (debugMode) {
                  const endTime = performance.now();
                  const processingTime = endTime - startTime;
                  
                  console.log('[Twitter Filter] 🎯 FOUND COMMUNITY LINK IN PREVIOUS TWEET:', {
                    communityName: communityName,
                    processingTime: `${processingTime.toFixed(2)}ms`
                  });
                  console.log('[Twitter Filter] 🚷 BLOCKING MEMBER TWEET');
                }
                return { blocked: true, reason: `${t('member_following_prefix', 'Member following')} ${t('community_id_prefix', 'Community ID:')} ${communityName}`, type: 'member-after-community' };
              }
            } else {
              // For named communities, check text content
              const communityNameLower = communityName.toLowerCase();
              
              if (prevText.toLowerCase().includes(communityLower) || 
                  prevText.toLowerCase().includes(communityNameLower)) {
                
                                 if (debugMode) {
                   const endTime = performance.now();
                   const processingTime = endTime - startTime;
                   
                   console.log('[Twitter Filter] 🎯 FOUND COMMUNITY IN PREVIOUS TWEET:', {
                     communityName: communityName,
                     processingTime: `${processingTime.toFixed(2)}ms`
                   });
                   console.log('[Twitter Filter] 🚷 BLOCKING MEMBER TWEET');
                 }
                 
                 return { blocked: true, reason: `${t('member_following_prefix', 'Member following')} ${communityName}`, type: 'member-after-community' };
              }
            }
          }
          
          // Also check if previous tweet has filter overlay (was already filtered)
          const hasFilterOverlay = prevTweet.querySelector('.twitter-filter-overlay') ||
                                  prevTweet.classList.contains('twitter-filter-hidden') ||
                                  prevTweet.style.display === 'none';
          
          if (hasFilterOverlay && i === currentIndex - 1) {
            if (debugMode) {
              const endTime = performance.now();
              const processingTime = endTime - startTime;
              
              console.log('[Twitter Filter] 🚷 BLOCKING MEMBER TWEET - Previous tweet was filtered', {
                processingTime: `${processingTime.toFixed(2)}ms`
              });
            }
            return { blocked: true, reason: t('member_following_filtered', 'Member following filtered content'), type: 'member-after-filtered' };
          }
        }
        
        if (debugMode) {
          console.log('[Twitter Filter] ✅ Member tweet passed - no community context found');
        }
      }
      
      // Check for direct community links in the tweet with enhanced patterns and extract community names
      const linkSelectors = ['a', '[href*="/i/communities/"]', '[role="link"]'];
      
      for (const selector of linkSelectors) {
        const linkElements = tweetElement.querySelectorAll(selector);
        
        for (const link of linkElements) {
          const href = link.getAttribute('href') || link.textContent || '';
          
          if (debugMode && href) {
            console.log('[Twitter Filter] 🔗 Checking link:', href);
          }
          
          // Multiple patterns for community link detection
          const communityPatterns = [
            /\/i\/communities\/(\d+)/,           // Standard format
            /communities\/(\d+)/,                // Shortened format
            /twitter\.com\/i\/communities\/(\d+)/, // Full Twitter URL
            /x\.com\/i\/communities\/(\d+)/      // X.com URL
          ];
          
          for (const pattern of communityPatterns) {
            const communityMatch = href.match(pattern);
            if (communityMatch) {
              const extractedId = communityMatch[1];
              const communityIdentifier = `Community-${extractedId}`;
              
              // Try to extract community name from surrounding elements
              const communityName = extractCommunityNameFromContext(link, tweetElement, extractedId);
              
              // Check both the raw ID and the prefixed version for flexibility
              if (blockedCommunities.includes(extractedId) || 
                  blockedCommunities.includes(communityIdentifier)) {
                if (debugMode) {
                  const endTime = performance.now();
                  const processingTime = endTime - startTime;
                  
                  console.log('[Twitter Filter] ✅ Found blocked community by ID:', {
                    extractedId: extractedId,
                    communityName: communityName,
                    linkMatched: href,
                    blockedCommunities: blockedCommunities,
                    processingTime: `${processingTime.toFixed(2)}ms`
                  });
                }
                
                // Use community name if available, fallback to ID
                const displayName = communityName || `Community ID: ${extractedId}`;
                
                return { 
                  blocked: true, 
                  reason: `${t('community_prefix', 'Community:')} ${displayName}`, 
                  type: 'community-link' 
                };
              } else if (debugMode) {
                console.log(`[Twitter Filter] ⚠️ Found community ID ${extractedId} but it's not in blocked list`);
              }
            }
          }
        }
      }
    
      
             // Debug summary if no match found
       if (debugMode && blockedCommunities.length > 0) {
         const endTime = performance.now();
         const processingTime = endTime - startTime;
         
         console.log('[Twitter Filter] 📋 Community check summary:', {
           blockedCommunities: blockedCommunities,
           tweetText: tweetText.substring(0, 100),
           headerSelectorsChecked: headerSelectors.length,
           linksChecked: tweetElement.querySelectorAll('a').length,
           hasMemberBadge: hasMemberIndicator,
           processingTime: `${processingTime.toFixed(2)}ms`,
           result: 'No community match found'
         });
       }
      
      return { blocked: false };
    } catch (error) {
      console.error('[Twitter Filter] ❌ Error checking community:', error);
      if (debugMode) {
        console.error('[Twitter Filter] 🐛 Community check error details:', {
          error: error.message,
          stack: error.stack,
          tweetElement: tweetElement,
          blockedCommunities: blockedCommunities
        });
      }
      return { blocked: false };
    }
  }

  // Enhanced content extraction with OCR and video analysis
  async function extractTweetContent(tweetElement) {
    const textElements = tweetElement.querySelectorAll('[data-testid="tweetText"]');
    const usernames = tweetElement.querySelectorAll('[data-testid="User-Name"]');
    
    let content = {
      text: '',
      images: [],
      videos: [],
      hasMedia: false
    };
    
    // Get tweet text
    textElements.forEach(el => {
      content.text += ' ' + el.textContent;
    });
    
    // Get username and display name
    usernames.forEach(el => {
      content.text += ' ' + el.textContent;
    });
    
    // Extract images for OCR analysis with comprehensive selectors
    const imageSelectors = [
      'img[src*="pbs.twimg.com"]',
      'img[src*="video_thumb"]', 
      '[data-testid="tweetPhoto"] img',
      '[data-testid="card.layoutLarge.media"] img',
      '[role="img"][src*="pbs.twimg.com"]',
      '.css-9pa8cd img', // Twitter's image container class
      '[style*="background-image"]' // Background images
    ];
    
    imageSelectors.forEach(selector => {
      const elements = tweetElement.querySelectorAll(selector);
      elements.forEach(element => {
        let imageUrl = null;
        
        if (element.src) {
          imageUrl = element.src;
        } else if (element.style.backgroundImage) {
          // Extract URL from background-image CSS property
          const bgMatch = element.style.backgroundImage.match(/url\(["']?([^"')]+)["']?\)/);
          if (bgMatch) {
            imageUrl = bgMatch[1];
          }
        }
        
        if (imageUrl && 
            imageUrl.includes('pbs.twimg.com') && 
            !imageUrl.includes('profile_images') &&
            !content.images.includes(imageUrl)) {
          content.images.push(imageUrl);
          content.hasMedia = true;
        }
      });
    });
    
    // Extract video URLs
    const videoElements = tweetElement.querySelectorAll('video, [data-testid="videoPlayer"]');
    videoElements.forEach(video => {
      const videoSrc = video.src || video.querySelector('source')?.src;
      if (videoSrc) {
        content.videos.push(videoSrc);
        content.hasMedia = true;
      }
    });
    
    // Check for YouTube links
    const links = tweetElement.querySelectorAll('a[href*="youtube.com"], a[href*="youtu.be"]');
    links.forEach(link => {
      content.text += ' ' + link.textContent + ' ' + link.href;
      content.videos.push(link.href);
      content.hasMedia = true;
    });
    
    return content;
  }

  // Tier-aware image analysis
  async function analyzeImageContent(imageUrl) {
    if (ocrAnalysisCache.has(imageUrl)) {
      return ocrAnalysisCache.get(imageUrl);
    }

    if (!tierInitialized) {
      if (debugMode) {
        console.log('[Twitter Filter] Tier not initialized yet, skipping image analysis');
      }
      return {
        containsText: false,
        extractedText: '',
        keywords: [],
        confidence: 0
      };
    }

    if (!currentAnalyzer) {
      if (debugMode) {
        console.log('[Twitter Filter] No analyzer available, using text-only mode');
      }
      return {
        containsText: false,
        extractedText: '',
        keywords: [],
        confidence: 0
      };
    }

    try {
      const result = await currentAnalyzer.analyzeImage(imageUrl, filterKeywords);
      
      const analysis = {
        containsText: result.ocrText?.length > 0 || result.containsKeywords || false,
        extractedText: result.ocrText || '',
        keywords: result.detectedKeywords || [],
        confidence: result.confidence || 0,
        tier: isPremiumTier ? 'premium' : 'free',
        processingTime: result.processingTime || 0
      };
      
      ocrAnalysisCache.set(imageUrl, analysis);
      
      if (debugMode) {
        console.log(`[Twitter Filter] ${isPremiumTier ? '🔥 Premium' : '🆓 Free'} image analysis:`, analysis);
      }
      
      return analysis;
    } catch (error) {
      if (debugMode) {
        console.log('[Twitter Filter] Image analysis error:', error);
      }
      
      return {
        containsText: false,
        extractedText: '',
        keywords: [],
        confidence: 0
      };
    }
  }

  // Simulate OCR analysis (replace with real API call)
  function simulateOCRAnalysis(imageUrl) {
    return new Promise((resolve) => {
      // Simulate API delay
      setTimeout(() => {
        // For demonstration, we'll detect keywords in certain image patterns
        const simulatedText = getSimulatedImageText(imageUrl);
        const detectedKeywords = filterKeywords.filter(keyword => 
          simulatedText.toLowerCase().includes(keyword.toLowerCase())
        );
        
        resolve({
          containsText: simulatedText.length > 0,
          extractedText: simulatedText,
          keywords: detectedKeywords,
          confidence: detectedKeywords.length > 0 ? 0.85 : 0.1
        });
      }, 100);
    });
  }

  // Simulate text extraction from images based on URL patterns
  function getSimulatedImageText(imageUrl) {
    // Conservative simulation - only return text for very specific patterns
    // This reduces false positives when API is unavailable
    const patterns = [
      { pattern: 'screenshot', keywords: ['Mustafa Kadir'], text: 'Team Credits: Mustafa Kadir - Lead Developer' },
      { pattern: 'profile', keywords: ['Enes Batur'], text: 'Enes Batur - Content Creator' },
      { pattern: 'banner', keywords: ['Mustafa Kadir'], text: 'Special thanks to contributor Mustafa Kadir' },
      { pattern: 'poster', keywords: ['Enes Batur'], text: 'Event Speaker: Enes Batur' }
    ];
    
    // Only simulate text for specific URL patterns that clearly indicate keyword presence
    for (const pattern of patterns) {
      if (imageUrl.includes(pattern.pattern)) {
        // Check if any of our filter keywords match the pattern keywords
        const hasMatchingKeyword = filterKeywords.some(keyword => 
          pattern.keywords.some(patternKeyword => 
            patternKeyword.toLowerCase() === keyword.toLowerCase()
          )
        );
        if (hasMatchingKeyword) {
          return pattern.text;
        }
      }
    }
    
    return '';
  }

  // Tier-aware video analysis
  async function analyzeVideoContent(videoUrl) {
    if (videoAnalysisCache.has(videoUrl)) {
      return videoAnalysisCache.get(videoUrl);
    }

    if (!tierInitialized) {
      if (debugMode) {
        console.log('[Twitter Filter] Tier not initialized yet, skipping video analysis');
      }
      return {
        containsSpeech: false,
        transcript: '',
        keywords: [],
        confidence: 0
      };
    }

    if (!currentAnalyzer) {
      if (debugMode) {
        console.log('[Twitter Filter] No analyzer available, using text-only mode');
      }
      return {
        containsSpeech: false,
        transcript: '',
        keywords: [],
        confidence: 0
      };
    }

    try {
      const result = await currentAnalyzer.analyzeVideo(videoUrl, filterKeywords);
      
      const analysis = {
        containsSpeech: result.transcript?.length > 0 || false,
        transcript: result.transcript || result.analysisDetails || '',
        keywords: result.detectedKeywords || [],
        confidence: result.confidence || 0,
        tier: isPremiumTier ? 'premium' : 'free',
        processingTime: result.processingTime || 0
      };
      
      videoAnalysisCache.set(videoUrl, analysis);
      
      if (debugMode) {
        console.log(`[Twitter Filter] ${isPremiumTier ? 'Premium' : 'Free'} video analysis:`, analysis);
      }
      
      return analysis;
    } catch (error) {
      if (debugMode) {
        console.log('[Twitter Filter] Video analysis error:', error);
      }
      
      return {
        containsSpeech: false,
        transcript: '',
        keywords: [],
        confidence: 0
      };
    }
  }

  // Simulate video/speech analysis
  function simulateVideoAnalysis(videoUrl) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const simulatedTranscript = getSimulatedVideoTranscript(videoUrl);
        const detectedKeywords = filterKeywords.filter(keyword => 
          simulatedTranscript.toLowerCase().includes(keyword.toLowerCase())
        );
        
        resolve({
          containsSpeech: simulatedTranscript.length > 0,
          transcript: simulatedTranscript,
          keywords: detectedKeywords,
          confidence: detectedKeywords.length > 0 ? 0.8 : 0.1
        });
      }, 200);
    });
  }

  // Simulate speech-to-text results
  function getSimulatedVideoTranscript(videoUrl) {
    // Conservative simulation - only return transcript for videos that clearly match our keywords
    const videoPatterns = [
      { 
        urlPattern: 'mustafa',
        keywords: ['Mustafa Kadir'],
        transcript: 'Welcome everyone, today I want to thank Mustafa Kadir for his amazing contribution to this project.'
      },
      { 
        urlPattern: 'enes',
        keywords: ['Enes Batur'],
        transcript: 'In this video, Enes Batur explains the new features and upcoming updates.'
      },
      { 
        urlPattern: 'credits',
        keywords: ['Mustafa Kadir'],
        transcript: 'Special guest appearance by Mustafa Kadir discussing the technical implementation.'
      },
      { 
        urlPattern: 'collaboration',
        keywords: ['Enes Batur'],
        transcript: 'Credits: Video editing by John Doe, Special thanks to Enes Batur for the collaboration.'
      }
    ];
    
    // Only simulate transcript if URL clearly indicates keyword presence
    for (const pattern of videoPatterns) {
      if (videoUrl.toLowerCase().includes(pattern.urlPattern)) {
        // Check if any of our filter keywords match the pattern keywords
        const hasMatchingKeyword = filterKeywords.some(keyword => 
          pattern.keywords.some(patternKeyword => 
            patternKeyword.toLowerCase() === keyword.toLowerCase()
          )
        );
        if (hasMatchingKeyword) {
          return pattern.transcript;
        }
      }
    }
    
    return '';
  }

  // Hide tweet element with modern color-coded filter types
  function hideTweet(tweetElement, reason = null, filterType = 'text', detectedKeywords = [], forceReprocess = false) {
    // Check if already hidden (unless force reprocessing)
    if (tweetElement.dataset.twitterFilterHidden === 'true' && !forceReprocess) {
      return;
    }
    
    // If force reprocessing, remove any existing filter message and reset styles first
    if (forceReprocess) {
      const existingFilterMessage = tweetElement.previousElementSibling;
      if (existingFilterMessage && existingFilterMessage.classList.contains('twitter-filter-hidden')) {
        existingFilterMessage.remove();
        console.log('[Twitter Filter] 🗑️ Removed existing filter message during reprocessing');
      }
      
      // Reset all styles that might have been applied during complete hiding
      tweetElement.style.display = '';
      tweetElement.style.visibility = '';
      tweetElement.style.height = '';
      tweetElement.style.overflow = '';
      tweetElement.style.margin = '';
      tweetElement.style.padding = '';
      
      // Reset parent article styles
      const parentArticle = tweetElement.closest('article');
      if (parentArticle) {
        parentArticle.style.display = '';
        parentArticle.style.visibility = '';
        parentArticle.style.height = '';
        parentArticle.style.overflow = '';
        parentArticle.style.margin = '';
        parentArticle.style.padding = '';
      }
      
      // Reset parent container styles
      const parentContainer = tweetElement.closest('div[data-testid="cellInnerDiv"]');
      if (parentContainer) {
        parentContainer.style.display = '';
        parentContainer.style.visibility = '';
        parentContainer.style.height = '';
        parentContainer.style.overflow = '';
        parentContainer.style.margin = '';
        parentContainer.style.padding = '';
      }
      
      console.log('[Twitter Filter] 🔄 Reset tweet styles during force reprocessing');
    }
    
    // Mark as hidden and save filter data
    tweetElement.dataset.twitterFilterHidden = 'true';
    tweetElement.dataset.twitterFilterReason = reason || 'Filtered content';
    tweetElement.dataset.twitterFilterType = filterType;
    tweetElement.dataset.twitterFilterKeywords = JSON.stringify(detectedKeywords || []);
    
    // SPECIAL CASE: Always completely hide advertisements regardless of user settings
    const shouldCompletelyHide = hideFilteredCompletely || (filterType === 'ad');
    
    // If hideFilteredCompletely is enabled OR this is an ad, completely remove the tweet
    if (shouldCompletelyHide) {
      tweetElement.style.display = 'none';
      tweetElement.style.visibility = 'hidden';
      tweetElement.style.height = '0';
      tweetElement.style.overflow = 'hidden';
      tweetElement.style.margin = '0';
      tweetElement.style.padding = '0';
      
      // Also hide any parent article element
      const parentArticle = tweetElement.closest('article');
      if (parentArticle) {
        parentArticle.style.display = 'none';
        parentArticle.style.visibility = 'hidden';
        parentArticle.style.height = '0';
        parentArticle.style.overflow = 'hidden';
        parentArticle.style.margin = '0';
        parentArticle.style.padding = '0';
      }
      
      // Hide any parent container that might have borders/spacing
      const parentContainer = tweetElement.closest('div[data-testid="cellInnerDiv"]');
      if (parentContainer) {
        parentContainer.style.display = 'none';
        parentContainer.style.visibility = 'hidden';
        parentContainer.style.height = '0';
        parentContainer.style.overflow = 'hidden';
        parentContainer.style.margin = '0';
        parentContainer.style.padding = '0';
      }
      
      if (debugMode) {
        if (filterType === 'ad') {
          console.log('[Twitter Filter] Advertisement completely hidden (ads are always hidden completely)');
        } else {
          console.log('[Twitter Filter] Tweet completely hidden (hideFilteredCompletely enabled)');
        }
      }
      
      // Update stats even when completely hidden
      filteredCount++;
      saveStats();
      
      return;
    }
    
    // Otherwise, show the filter message as before
    tweetElement.style.display = 'none';
    
    // Create or update filter message
    tweetElement.dataset.twitterFilterHidden = 'true';
    
    // Map filter types to correct translation keys
    const filterTypeToTranslationKey = {
      text: 'blocked_by_keyword',
      image: 'blocked_by_ocr', 
      video: 'blocked_by_video',
      community: 'blocked_by_community',
      user: 'blocked_by_user_analysis',
      ad: 'blocked_by_ad_blocker'
    };
    
    // Tema algıla
    const currentTheme = detectCurrentTheme();
    const isDark = currentTheme === 'dark';
    
    if (debugMode) {
      console.log(`[Twitter Filter] 🎨 Tema algılandı: ${currentTheme} (isDark: ${isDark})`);
    }
    
    // Define modern styles for different filter types (Light & Dark theme support)
    const filterStyles = {
      text: {
        gradient: isDark 
          ? 'linear-gradient(135deg, #451a03 0%, #78350f 100%)'
          : 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
        border: isDark ? '#d97706' : '#f59e0b',
        shadow: isDark ? 'rgba(217, 119, 6, 0.3)' : 'rgba(245, 158, 11, 0.15)',
        textColor: isDark ? '#fbbf24' : '#92400e',
        badgeColor: isDark ? '#d97706' : '#f59e0b',
        bgOpacity: isDark ? '0.95' : '0.98',
        icon: '📝',
        label: t('text_analysis', 'Text Filter')
      },
      image: {
        gradient: isDark 
          ? 'linear-gradient(135deg, #0c1945 0%, #1e3a8a 100%)'
          : 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
        border: isDark ? '#2563eb' : '#3b82f6',
        shadow: isDark ? 'rgba(37, 99, 235, 0.3)' : 'rgba(59, 130, 246, 0.15)',
        textColor: isDark ? '#60a5fa' : '#1e40af',
        badgeColor: isDark ? '#2563eb' : '#3b82f6',
        bgOpacity: isDark ? '0.95' : '0.98',
        icon: '🖼️',
        label: t('image_ocr', 'Image OCR')
      },
      video: {
        gradient: isDark 
          ? 'linear-gradient(135deg, #3b0764 0%, #6b21a8 100%)'
          : 'linear-gradient(135deg, #f3e8ff 0%, #e9d5ff 100%)',
        border: isDark ? '#7c3aed' : '#8b5cf6',
        shadow: isDark ? 'rgba(124, 58, 237, 0.3)' : 'rgba(139, 92, 246, 0.15)',
        textColor: isDark ? '#c4b5fd' : '#5b21b6',
        badgeColor: isDark ? '#7c3aed' : '#8b5cf6',
        bgOpacity: isDark ? '0.95' : '0.98',
        icon: '🎥',
        label: t('video_analysis', 'Video Analysis')
      },
      community: {
        gradient: isDark 
          ? 'linear-gradient(135deg, #7f1d1d 0%, #dc2626 100%)'
          : 'linear-gradient(135deg, #fecaca 0%, #fca5a5 100%)',
        border: isDark ? '#dc2626' : '#ef4444',
        shadow: isDark ? 'rgba(220, 38, 38, 0.3)' : 'rgba(239, 68, 68, 0.15)',
        textColor: isDark ? '#fca5a5' : '#dc2626',
        badgeColor: isDark ? '#dc2626' : '#ef4444',
        bgOpacity: isDark ? '0.95' : '0.98',
        icon: '👥',
        label: t('community_blocking', 'Community Block')
      },
      user: {
        gradient: isDark 
          ? 'linear-gradient(135deg, #581c87 0%, #7c3aed 100%)'
          : 'linear-gradient(135deg, #f3e8ff 0%, #e9d5ff 100%)',
        border: isDark ? '#7c3aed' : '#8b5cf6',
        shadow: isDark ? 'rgba(124, 58, 237, 0.3)' : 'rgba(139, 92, 246, 0.15)',
        textColor: isDark ? '#c4b5fd' : '#5b21b6',
        badgeColor: isDark ? '#7c3aed' : '#8b5cf6',
        bgOpacity: isDark ? '0.95' : '0.98',
        icon: '👤',
        label: t('user_behavior_analysis', 'User Analysis')
      },
      ad: {
        gradient: isDark 
          ? 'linear-gradient(135deg, #92400e 0%, #d97706 100%)'
          : 'linear-gradient(135deg, #fed7aa 0%, #fdba74 100%)',
        border: isDark ? '#d97706' : '#f97316',
        shadow: isDark ? 'rgba(217, 119, 6, 0.3)' : 'rgba(249, 115, 22, 0.15)',
        textColor: isDark ? '#fdba74' : '#c2410c',
        badgeColor: isDark ? '#d97706' : '#f97316',
        bgOpacity: isDark ? '0.95' : '0.98',
        icon: '🚫',
        label: t('blocked_by_ad_blocker', 'Ad Blocker')
      }
    };
    
    const style = filterStyles[filterType] || filterStyles.text;
    
    // Format detected keywords for display
    let keywordDisplay = '';
    if (detectedKeywords && detectedKeywords.length > 0) {
      keywordDisplay = `
        <div style="
          margin: 12px 0 8px 0;
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          align-items: center;
        ">
          <span style="
            font-size: 11px;
            color: ${style.textColor};
            opacity: 0.7;
            font-weight: 500;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          ">${t('detected_keywords', 'Detected')}:</span>
          ${detectedKeywords.map(keyword => `
            <span style="
              background: ${style.badgeColor};
              color: white;
              padding: 2px 8px;
              border-radius: 12px;
              font-size: 11px;
              font-weight: 500;
              box-shadow: 0 1px 2px rgba(0,0,0,0.1);
            ">${keyword}</span>
          `).join('')}
        </div>
      `;
    }
    
    // Create modern filtered message
    const filteredDiv = document.createElement('div');
    filteredDiv.className = 'twitter-filter-hidden';
    filteredDiv.innerHTML = `
      <div style="
        position: relative;
        padding: 20px;
        margin: 12px 0;
        background: ${style.gradient};
        border: 1px solid ${style.border};
        border-radius: 16px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        box-shadow: 0 4px 12px ${style.shadow};
        backdrop-filter: blur(10px);
        overflow: hidden;
      ">
        <!-- Modern header -->
        <div style="
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 8px;
        ">
          <div style="
            display: flex;
            align-items: center;
            gap: 12px;
          ">
            <div style="
              width: 40px;
              height: 40px;
              background: ${isDark ? 'rgba(55, 65, 81, 0.8)' : 'white'};
              border-radius: 12px;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 18px;
              box-shadow: 0 2px 8px rgba(0,0,0,${isDark ? '0.4' : '0.1'});
            ">${style.icon}</div>
            <div>
              <div style="
                color: ${style.textColor};
                font-weight: 600;
                font-size: 15px;
                margin-bottom: 2px;
              ">${style.label}</div>
              <div style="
                color: ${style.textColor};
                font-size: 12px;
                opacity: 0.7;
              ">${(() => {
                const translationKey = filterTypeToTranslationKey[filterType] || 'blocked_by_keyword';
                const translatedText = t(translationKey, 'Content blocked by filter');
                if (debugMode) {
                  console.log(`[Twitter Filter] 🎨 UI Çeviri: ${filterType} -> ${translationKey} -> ${translatedText}`);
                }
                return translatedText;
              })()}</div>
            </div>
          </div>
          <button class="show-anyway-btn" style="
            background: ${isDark ? 'rgba(31, 41, 55, 0.9)' : 'rgba(255, 255, 255, 0.9)'};
            color: ${style.textColor};
            border: none;
            padding: 8px 16px;
            border-radius: 20px;
            font-size: 12px;
            cursor: pointer;
            font-weight: 600;
            box-shadow: 0 2px 8px rgba(0,0,0,${isDark ? '0.4' : '0.1'});
            transition: all 0.2s ease;
            backdrop-filter: blur(10px);
          " onmouseover="this.style.background='${isDark ? 'rgba(55, 65, 81, 1)' : 'white'}'; this.style.transform='translateY(-1px)'" 
             onmouseout="this.style.background='${isDark ? 'rgba(31, 41, 55, 0.9)' : 'rgba(255, 255, 255, 0.9)'}'; this.style.transform='translateY(0)'">
            ${t('show_content', 'Show Anyway')}
          </button>
        </div>
        
        ${keywordDisplay}
        
        <!-- Reason -->
        <div style="
          margin-top: ${keywordDisplay ? '8px' : '12px'};
          color: ${style.textColor};
          font-size: 13px;
          opacity: 0.8;
          line-height: 1.4;
        ">${reason}</div>
        
        <!-- Decorative element -->
        <div style="
          position: absolute;
          top: -20px;
          right: -20px;
          width: 60px;
          height: 60px;
          background: ${isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.1)'};
          border-radius: 50%;
          pointer-events: none;
        "></div>
      </div>
    `;
    
    // Add show anyway functionality with smooth animation
    const showBtn = filteredDiv.querySelector('.show-anyway-btn');
    showBtn.addEventListener('click', () => {
      filteredDiv.style.transition = 'all 0.3s ease';
      filteredDiv.style.opacity = '0';
      filteredDiv.style.transform = 'translateY(-10px)';
      setTimeout(() => {
        tweetElement.style.display = '';
        filteredDiv.remove();
      }, 300);
    });
    
    tweetElement.parentNode.insertBefore(filteredDiv, tweetElement);
    filteredCount++;
    
    // Save only stats, never keywords
    saveStats();
    
    if (debugMode) {
      console.log(`[Twitter Filter] Tweet hidden by ${filterType}:`, reason, detectedKeywords);
    }
  }

  function showTweet(tweetElement) {
    if (tweetElement.dataset.twitterFilterHidden !== 'true') return;
    
    tweetElement.dataset.twitterFilterHidden = 'false';
    tweetElement.style.display = '';
    
    // Remove the overlay that belongs to THIS tweet only
    let hiddenIndicator = null;

    // 1. Check the element placed immediately before the tweet
    if (tweetElement.previousElementSibling && tweetElement.previousElementSibling.classList.contains('twitter-filter-hidden')) {
      hiddenIndicator = tweetElement.previousElementSibling;
    }

    // 2. Fallback: check the element placed immediately after the tweet (just in case)
    if (!hiddenIndicator && tweetElement.nextElementSibling && tweetElement.nextElementSibling.classList.contains('twitter-filter-hidden')) {
      hiddenIndicator = tweetElement.nextElementSibling;
    }

    // 3. As a final fallback, search only among siblings to avoid removing unrelated overlays
    if (!hiddenIndicator) {
      const siblings = tweetElement.parentNode ? Array.from(tweetElement.parentNode.children) : [];
      hiddenIndicator = siblings.find(el => el.classList && el.classList.contains('twitter-filter-hidden') && (el.compareDocumentPosition(tweetElement) & Node.DOCUMENT_POSITION_FOLLOWING));
    }

    if (hiddenIndicator) {
      hiddenIndicator.remove();
    }
    
    if (debugMode) {
      console.log('[Twitter Filter] Tweet shown (filter disabled or no longer matches)');
    }
  }

  // Dynamic filtering rules based on current settings
  function applyFilteringRules(tweet, analysisResults) {
    if (!filteringEnabled) {
      // Master filter disabled - show tweet
      if (tweet.dataset.twitterFilterHidden === 'true') {
        showTweet(tweet);
      }
      return;
    }

    // Check if we're on a profile page - if so, show all tweets regardless of blocking
    const profilePageInfo = isOnProfilePage();
    if (profilePageInfo.isProfile) {
      if (debugMode) {
        console.log('[Twitter Filter] 📍 Profil sayfasında - tüm tweetler gösteriliyor:', profilePageInfo.handle);
      }
      
      // Always show tweets when on profile page
      if (tweet.dataset.twitterFilterHidden === 'true') {
        showTweet(tweet);
        if (debugMode) {
          console.log('[Twitter Filter] 👁️ Profil sayfasında engellenmiş tweet gösteriliyor');
        }
      }
      return;
    }

    // Filter analysis results based on current toggle states
    const activeResults = analysisResults.filter(result => {
      switch (result.type) {
        case 'text':
          return textFiltering !== false;
        case 'image':
          return ocrEnabled !== false;
        case 'video':
          return speechToTextEnabled !== false;
        case 'community':
          return communityFiltering !== false;
        case 'user':
          return userAnalysisEnabled !== false;
        case 'ad':
          return blockAdvertisements !== false;
        default:
          return true;
      }
    });

    if (debugMode) {
      console.log('[Twitter Filter] 🔄 DYNAMIC FILTERING:', {
        totalResults: analysisResults.length,
        activeResults: activeResults.length,
        currentToggles: {
          textFiltering,
          ocrEnabled,
          speechToTextEnabled,
          communityFiltering,
          userAnalysisEnabled,
          blockAdvertisements,
          masterFilter: filteringEnabled
        },
        allResults: analysisResults.map(r => ({ type: r.type, keywords: r.detectedKeywords })),
        activeResultTypes: activeResults.map(r => r.type),
        filteredOut: analysisResults.filter(r => !activeResults.includes(r)).map(r => ({ type: r.type, keywords: r.detectedKeywords }))
      });
    }

    if (activeResults.length > 0) {
      // Determine priority order: User > Ad > Community > OCR > Text > Video
      const priorityOrder = ['user', 'ad', 'community', 'image', 'text', 'video'];
      const sortedResults = activeResults.sort((a, b) => {
        const aPriority = priorityOrder.indexOf(a.type);
        const bPriority = priorityOrder.indexOf(b.type);
        return aPriority - bPriority;
      });

      const primaryReason = sortedResults[0];
      const additionalSources = sortedResults.length > 1 ? 
        ` (also found in ${sortedResults.slice(1).map(r => r.type).join(', ')})` : '';
      
      // Store the filter types that caused this tweet to be blocked
      const filterTypes = sortedResults.map(r => r.type);
      tweet.dataset.twitterFilterTypes = JSON.stringify(filterTypes);
      
      // Collect all detected keywords from active analysis results
      const allDetectedKeywords = sortedResults
        .filter(result => result.detectedKeywords && result.detectedKeywords.length > 0)
        .flatMap(result => result.detectedKeywords)
        .filter((keyword, index, arr) => arr.indexOf(keyword) === index); // Remove duplicates
      
      hideTweet(tweet, `${primaryReason.reason}${additionalSources}`, primaryReason.type, allDetectedKeywords);
      
      if (debugMode) {
        console.log('[Twitter Filter] 🔴 TWEET BLOCKED:', {
          primaryFilter: primaryReason.type,
          allActiveFilters: filterTypes,
          detectedKeywords: allDetectedKeywords,
          reason: primaryReason.reason
        });
      }
    } else {
      // No active filters matched - show tweet
      if (tweet.dataset.twitterFilterHidden === 'true') {
        showTweet(tweet);
        if (debugMode) {
          console.log('[Twitter Filter] 🟢 TWEET UNBLOCKED: No active filters matched');
        }
      }
    }
  }

  // Handle hidden Image OCR tweets when keywords change
  function handleImageOcrKeywordChanges() {
    if (imageOcrResults.size === 0) {
      if (debugMode) {
        console.log('[Twitter Filter] 📋 No stored Image OCR results to check');
      }
      return;
    }
    
    console.log(`[Twitter Filter] 🔍 Checking ${imageOcrResults.size} stored Image OCR results for keyword changes`);
    
    let unchanged = 0;
    let shown = 0;
    let stillHidden = 0;
    
    for (const [imageUrl, ocrResult] of imageOcrResults.entries()) {
      try {
        // Check if any of the original OCR keywords are still in the current filter list
        const stillMatchingKeywords = ocrResult.keywords.filter(keyword => 
          filterKeywords.some(filterKeyword => 
            filterKeyword.toLowerCase() === keyword.toLowerCase()
          )
        );
        
        const tweet = ocrResult.tweetElement;
        const isCurrentlyHidden = tweet.dataset.twitterFilterHidden === 'true';
        
        if (stillMatchingKeywords.length > 0) {
          // Keywords still match - tweet should remain hidden
          if (!isCurrentlyHidden) {
            // Tweet is visible but should be hidden
            hideTweet(tweet, ocrResult.reason, 'image', stillMatchingKeywords);
            if (debugMode) {
              console.log('[Twitter Filter] 🙈 Re-hiding OCR tweet:', {
                imageUrl: imageUrl.substring(0, 50) + '...',
                originalKeywords: ocrResult.keywords,
                stillMatching: stillMatchingKeywords
              });
            }
          } else {
            unchanged++;
          }
          stillHidden++;
        } else {
          // No keywords match anymore - tweet should be shown
          if (isCurrentlyHidden) {
            showTweet(tweet);
            if (debugMode) {
              console.log('[Twitter Filter] 👁️ Showing previously hidden OCR tweet:', {
                imageUrl: imageUrl.substring(0, 50) + '...',
                originalKeywords: ocrResult.keywords,
                currentFilterKeywords: filterKeywords
              });
            }
            shown++;
          } else {
            unchanged++;
          }
          
          // Remove from map since it's no longer relevant
          imageOcrResults.delete(imageUrl);
        }
      } catch (error) {
        console.error('[Twitter Filter] Error handling OCR result:', error);
        // Remove problematic entry
        imageOcrResults.delete(imageUrl);
      }
    }
    
    console.log(`[Twitter Filter] ✅ Image OCR keyword change handling complete:`, {
      totalChecked: imageOcrResults.size + shown, // shown ones were removed from map
      stillHidden,
      shown,
      unchanged,
      remainingInMap: imageOcrResults.size,
      currentKeywords: filterKeywords
    });
  }

  // Handle hidden Video analysis tweets when keywords change
  function handleVideoAnalysisKeywordChanges() {
    if (videoAnalysisResults.size === 0) {
      if (debugMode) {
        console.log('[Twitter Filter] 📋 No stored Video analysis results to check');
      }
      return;
    }
    
    console.log(`[Twitter Filter] 🎥 Checking ${videoAnalysisResults.size} stored Video analysis results for keyword changes`);
    
    let unchanged = 0;
    let shown = 0;
    let stillHidden = 0;
    
    for (const [videoUrl, videoResult] of videoAnalysisResults.entries()) {
      try {
        // Check if any of the original video keywords are still in the current filter list
        const stillMatchingKeywords = videoResult.keywords.filter(keyword => 
          filterKeywords.some(filterKeyword => 
            filterKeyword.toLowerCase() === keyword.toLowerCase()
          )
        );
        
        const tweet = videoResult.tweetElement;
        const isCurrentlyHidden = tweet.dataset.twitterFilterHidden === 'true';
        
        if (stillMatchingKeywords.length > 0) {
          // Keywords still match - tweet should remain hidden
          if (!isCurrentlyHidden) {
            // Tweet is visible but should be hidden
            hideTweet(tweet, videoResult.reason, 'video', stillMatchingKeywords);
            if (debugMode) {
              console.log('[Twitter Filter] 🙈 Re-hiding video tweet:', {
                videoUrl: videoUrl.substring(0, 50) + '...',
                originalKeywords: videoResult.keywords,
                stillMatching: stillMatchingKeywords
              });
            }
          } else {
            unchanged++;
          }
          stillHidden++;
        } else {
          // No keywords match anymore - tweet should be shown
          if (isCurrentlyHidden) {
            showTweet(tweet);
            if (debugMode) {
              console.log('[Twitter Filter] 👁️ Showing previously hidden video tweet:', {
                videoUrl: videoUrl.substring(0, 50) + '...',
                originalKeywords: videoResult.keywords,
                currentFilterKeywords: filterKeywords
              });
            }
            shown++;
          } else {
            unchanged++;
          }
          
          // Remove from map since it's no longer relevant
          videoAnalysisResults.delete(videoUrl);
        }
      } catch (error) {
        console.error('[Twitter Filter] Error handling video result:', error);
        // Remove problematic entry
        videoAnalysisResults.delete(videoUrl);
      }
    }
    
    console.log(`[Twitter Filter] ✅ Video analysis keyword change handling complete:`, {
      totalChecked: videoAnalysisResults.size + shown, // shown ones were removed from map
      stillHidden,
      shown,
      unchanged,
      currentKeywords: filterKeywords
    });
  }

  // Re-evaluate all tweets when page changes (including profile page navigation)
  function reEvaluateAllTweetsForPageChange() {
    console.log('[Twitter Filter] 🔄 RE-EVALUATING ALL TWEETS due to page change');
    
    const profilePageInfo = isOnProfilePage();
    if (profilePageInfo.isProfile) {
      console.log('[Twitter Filter] 📍 Profil sayfasına geçiş algılandı:', profilePageInfo.handle);
      
      // Show all previously hidden tweets on profile pages
      const hiddenTweets = document.querySelectorAll('[data-twitter-filter-hidden="true"]');
      hiddenTweets.forEach(tweet => {
        showTweet(tweet);
        if (debugMode) {
          console.log('[Twitter Filter] 👁️ Profil sayfasında tweet gösteriliyor');
        }
      });
      
      console.log(`[Twitter Filter] ✅ Profil sayfasında ${hiddenTweets.length} tweet gösterildi`);
    } else {
      // When leaving profile page, re-apply normal filtering
      const tweets = document.querySelectorAll('[data-testid="tweet"]');
      tweets.forEach(tweet => {
        const analysisData = tweet.dataset.twitterFilterAnalysis;
        if (analysisData) {
          try {
            const analysisResults = JSON.parse(analysisData);
            applyFilteringRules(tweet, analysisResults);
          } catch (error) {
            console.warn('[Twitter Filter] Failed to re-apply filtering rules:', error);
          }
        }
      });
      
      console.log(`[Twitter Filter] ✅ Normal filtreleme kuralları ${tweets.length} tweet için yeniden uygulandı`);
    }
  }

  // Re-evaluate all tweets when settings change
  function reEvaluateAllTweets() {
    console.log('[Twitter Filter] 🔄 RE-EVALUATING ALL TWEETS due to settings change');
    console.log('[Twitter Filter] Current settings:', {
      textFiltering,
      ocrEnabled,
      speechToTextEnabled,
      communityFiltering,
      blockAdvertisements,
      filteringEnabled,
      hideFilteredCompletely
    });
    
    // Handle hideFilteredCompletely toggle
    const hiddenTweets = document.querySelectorAll('[data-twitter-filter-hidden="true"]');
    if (hiddenTweets.length > 0) {
      console.log(`[Twitter Filter] 👁️ Updating ${hiddenTweets.length} hidden tweets for hideFilteredCompletely: ${hideFilteredCompletely}`);
      
      hiddenTweets.forEach(tweet => {
        const filterMessage = tweet.previousElementSibling;
        const isFilterMessage = filterMessage && filterMessage.classList.contains('twitter-filter-hidden');
        
        if (hideFilteredCompletely) {
          // Hide completely
          tweet.style.display = 'none';
          tweet.style.visibility = 'hidden';
          tweet.style.height = '0';
          tweet.style.overflow = 'hidden';
          tweet.style.margin = '0';
          tweet.style.padding = '0';
          
          // Hide parent containers
          const parentArticle = tweet.closest('article');
          if (parentArticle) {
            parentArticle.style.display = 'none';
            parentArticle.style.visibility = 'hidden';
            parentArticle.style.height = '0';
            parentArticle.style.overflow = 'hidden';
            parentArticle.style.margin = '0';
            parentArticle.style.padding = '0';
          }
          
          const parentContainer = tweet.closest('div[data-testid="cellInnerDiv"]');
          if (parentContainer) {
            parentContainer.style.display = 'none';
            parentContainer.style.visibility = 'hidden';
            parentContainer.style.height = '0';
            parentContainer.style.overflow = 'hidden';
            parentContainer.style.margin = '0';
            parentContainer.style.padding = '0';
          }
          
          // Remove filter message if exists
          if (isFilterMessage) {
            filterMessage.style.display = 'none';
          }
        } else {
          // Show with filter message
          if (!isFilterMessage) {
            // Re-create filter message if it doesn't exist
            const analysisData = tweet.dataset.twitterFilterAnalysis;
            if (analysisData) {
              try {
                const analysisResults = JSON.parse(analysisData);
                const activeResults = analysisResults.filter(result => {
                  switch (result.type) {
                    case 'text': return textFiltering !== false;
                    case 'image': return ocrEnabled !== false;
                    case 'video': return speechToTextEnabled !== false;
                    case 'community': return communityFiltering !== false;
                    case 'user': return userAnalysisEnabled !== false;
                    case 'ad': return blockAdvertisements !== false;
                    default: return true;
                  }
                });
                
                if (activeResults.length > 0) {
                  // Reset styles
                  tweet.style.display = 'none';
                  tweet.style.visibility = '';
                  tweet.style.height = '';
                  tweet.style.overflow = '';
                  tweet.style.margin = '';
                  tweet.style.padding = '';
                  
                  // Reset parent styles
                  const parentArticle = tweet.closest('article');
                  if (parentArticle) {
                    parentArticle.style.display = '';
                    parentArticle.style.visibility = '';
                    parentArticle.style.height = '';
                    parentArticle.style.overflow = '';
                    parentArticle.style.margin = '';
                    parentArticle.style.padding = '';
                  }
                  
                  const parentContainer = tweet.closest('div[data-testid="cellInnerDiv"]');
                  if (parentContainer) {
                    parentContainer.style.display = '';
                    parentContainer.style.visibility = '';
                    parentContainer.style.height = '';
                    parentContainer.style.overflow = '';
                    parentContainer.style.margin = '';
                    parentContainer.style.padding = '';
                  }
                  
                  // Re-apply filtering to recreate message
                  tweet.dataset.twitterFilterHidden = 'false';
                  applyFilteringRules(tweet, analysisResults);
                }
              } catch (error) {
                console.error('[Twitter Filter] Error re-creating filter message:', error);
              }
            }
          } else {
            // Just show the existing filter message
            filterMessage.style.display = '';
            
            // Reset tweet and parent styles
            tweet.style.display = 'none';
            tweet.style.visibility = '';
            tweet.style.height = '';
            tweet.style.overflow = '';
            tweet.style.margin = '';
            tweet.style.padding = '';
            
            const parentArticle = tweet.closest('article');
            if (parentArticle) {
              parentArticle.style.display = '';
              parentArticle.style.visibility = '';
              parentArticle.style.height = '';
              parentArticle.style.overflow = '';
              parentArticle.style.margin = '';
              parentArticle.style.padding = '';
            }
            
            const parentContainer = tweet.closest('div[data-testid="cellInnerDiv"]');
            if (parentContainer) {
              parentContainer.style.display = '';
              parentContainer.style.visibility = '';
              parentContainer.style.height = '';
              parentContainer.style.overflow = '';
              parentContainer.style.margin = '';
              parentContainer.style.padding = '';
            }
          }
        }
      });
    }
    
    // Handle OCR/Video toggle disabled - show all hidden tweets from these sources
    if (ocrEnabled === false && imageOcrResults.size > 0) {
      console.log('[Twitter Filter] 🖼️ OCR disabled - showing all OCR-hidden tweets');
      for (const [imageUrl, ocrResult] of imageOcrResults.entries()) {
        if (ocrResult.tweetElement.dataset.twitterFilterHidden === 'true') {
          showTweet(ocrResult.tweetElement);
        }
      }
      imageOcrResults.clear(); // Clear since OCR is disabled
    }
    
    if (speechToTextEnabled === false && videoAnalysisResults.size > 0) {
      console.log('[Twitter Filter] 🎥 Video analysis disabled - showing all video-hidden tweets');
      for (const [videoUrl, videoResult] of videoAnalysisResults.entries()) {
        if (videoResult.tweetElement.dataset.twitterFilterHidden === 'true') {
          showTweet(videoResult.tweetElement);
        }
      }
      videoAnalysisResults.clear(); // Clear since video analysis is disabled
    }

    const tweets = document.querySelectorAll('[data-testid="tweet"]');
    let reEvaluatedCount = 0;
    let withAnalysisCount = 0;
    let changedCount = 0;

    tweets.forEach((tweet, index) => {
      const analysisData = tweet.dataset.twitterFilterAnalysis;
      if (analysisData) {
        withAnalysisCount++;
        try {
          const analysisResults = JSON.parse(analysisData);
          const wasHidden = tweet.dataset.twitterFilterHidden === 'true';
          
          // If tweet is already hidden, preserve its state and skip re-evaluation
          if (wasHidden) {
            console.log(`[Twitter Filter] ⏭️ Preserving already hidden tweet ${index} state`);
            return;
          }
          
          applyFilteringRules(tweet, analysisResults);
          reEvaluatedCount++;
          
          const isNowHidden = tweet.dataset.twitterFilterHidden === 'true';
          if (wasHidden !== isNowHidden) {
            changedCount++;
            console.log(`[Twitter Filter] 🔄 Tweet ${index} visibility changed: ${wasHidden ? 'hidden' : 'visible'} → ${isNowHidden ? 'hidden' : 'visible'}`);
          }
        } catch (error) {
          console.warn('[Twitter Filter] Failed to parse analysis data for tweet:', error);
        }
      }
    });

    console.log(`[Twitter Filter] ✅ Re-evaluation complete:`, {
      totalTweets: tweets.length,
      withAnalysis: withAnalysisCount,
      reEvaluated: reEvaluatedCount,
      visibilityChanged: changedCount
    });
  }

  // DOM query cache for performance optimization - FIXED: Per-selector timestamp and live element tracking
  let domQueryCache = new Map();
  const CACHE_DURATION = 200; // 200ms cache
  const MAX_CACHE_ENTRIES = 10;

  // Enhanced cache entry structure with per-selector timestamps and validation
  function getCachedElements(selector) {
    const now = Date.now();
    const cacheKey = selector;
    
    // Check if we have a valid cached entry for this specific selector
    if (domQueryCache.has(cacheKey)) {
      const cacheEntry = domQueryCache.get(cacheKey);
      const isExpired = (now - cacheEntry.timestamp) >= CACHE_DURATION;
      
      // Validate cached elements are still in DOM and fresh
      if (!isExpired && cacheEntry.elements && cacheEntry.elements.length > 0) {
        // Quick validation: check if first element is still in DOM
        const firstElement = cacheEntry.elements[0];
        if (firstElement && document.contains(firstElement)) {
          // Convert back to live array for consistent behavior
          return Array.from(cacheEntry.elements);
        }
      }
    }
    
    // Cache miss or invalid/expired cache - perform fresh DOM query
    const elements = Array.from(document.querySelectorAll(selector)); // Convert to Array immediately
    
    // Store with per-selector timestamp
    domQueryCache.set(cacheKey, {
      elements: elements,
      timestamp: now,
      selector: selector
    });
    
    // Clean up cache if it gets too large (LRU-style cleanup)
    if (domQueryCache.size > MAX_CACHE_ENTRIES) {
      // Remove oldest entries
      const sortedEntries = Array.from(domQueryCache.entries())
        .sort((a, b) => a[1].timestamp - b[1].timestamp);
      
      // Remove the oldest half
      const toRemove = sortedEntries.slice(0, Math.floor(sortedEntries.length / 2));
      toRemove.forEach(([key]) => domQueryCache.delete(key));
      
      if (debugMode) {
        console.log(`[Twitter Filter] DOM cache cleanup: removed ${toRemove.length} old entries`);
      }
    }
    
    return elements;
  }

  // Clear DOM cache when significant DOM changes occur
  function invalidateDOMCache() {
    domQueryCache.clear();
    if (debugMode) {
      console.log('[Twitter Filter] DOM cache invalidated due to significant DOM changes');
    }
  }

  // Enhanced tweet processing with comprehensive content analysis
  async function processTweets() {
    const startTime = performance.now();
    
    // Twitter uses various selectors for tweets, try multiple patterns with caching
    const tweetSelectors = [
      '[data-testid="tweet"]',
      '[data-testid="cellInnerDiv"] article',
      'article[role="article"]'
    ];
    
    let tweets = [];
    for (const selector of tweetSelectors) {
      const found = getCachedElements(selector);
      if (found.length > 0) {
        tweets = Array.from(found);
        break;
      }
    }
    
    const analysisPromises = tweets.map(async (tweet) => {
      // Skip if already processed AND has cached analysis (not cleared)
      if (tweet.dataset.twitterFilterProcessed === 'true' && tweet.dataset.twitterFilterAnalysis) {
        return null;
      }
      
      // Skip if tweet is already hidden (preserve existing filtered state)
      if (tweet.dataset.twitterFilterHidden === 'true') {
        if (debugMode) {
          console.log('[Twitter Filter] ⏭️ Skipping already hidden tweet - preserving state');
        }
        return null;
      }
      
      // Skip if tweet is already hidden by OCR/Video and stored in our results maps
      const isHiddenByOcr = Array.from(imageOcrResults.values()).some(result => 
        result.tweetElement === tweet && tweet.dataset.twitterFilterHidden === 'true'
      );
      const isHiddenByVideo = Array.from(videoAnalysisResults.values()).some(result => 
        result.tweetElement === tweet && tweet.dataset.twitterFilterHidden === 'true'
      );
      
      if (isHiddenByOcr || isHiddenByVideo) {
        if (debugMode) {
          console.log('[Twitter Filter] ⏭️ Skipping already hidden OCR/Video tweet');
        }
        return null;
      }
      
      tweet.dataset.twitterFilterProcessed = 'true';
      
      try {
        // Check if this tweet is from the current user
        const tweetAuthor = extractUserHandle(tweet);
        if (currentUsername && tweetAuthor === currentUsername) {
          if (debugMode) {
            console.log('[Twitter Filter] ⏭️ Skipping current user\'s tweet:', currentUsername);
          }
          return null; // Skip all filtering for current user's tweets
        }
        
        const content = await extractTweetContent(tweet);
        const analysisResults = [];
        
        // Community filtering check (highest priority) - only if enabled
        if (communityFiltering !== false) {
          const communityCheck = isFromBlockedCommunity(tweet);
          if (communityCheck.blocked) {
            // Extract community name from reason (format: "Community: Name")
            const communityName = communityCheck.reason.replace(/^(Community: |Following Community: |Member following )/, '');
            
            analysisResults.push({
              type: 'community',
              matched: true,
              content: communityCheck.reason,
              reason: t('blocked_community_content', 'Blocked community content'),
              communityType: communityCheck.type,
              detectedKeywords: [communityName]
            });
          
            if (debugMode) {
              console.log('[Twitter Filter] 🔴 BLOCKING TWEET - Community match:', communityCheck);
              console.log('[Twitter Filter] Tweet element:', tweet);
              console.log('[Twitter Filter] Tweet text:', tweet.textContent?.substring(0, 200));
            }
          } else if (debugMode && blockedCommunities.length > 0) {
            console.log('[Twitter Filter] ✅ Tweet passed community check');
            console.log('[Twitter Filter] Tweet text:', tweet.textContent?.substring(0, 100));
            console.log('[Twitter Filter] Blocked communities:', blockedCommunities);
          }
        }

        // Advertisement detection check (high priority) - only if enabled
        if (blockAdvertisements !== false) {
          const adCheck = isAdvertisement(tweet);
          if (adCheck.isAd) {
            analysisResults.push({
              type: 'ad',
              matched: true,
              content: adCheck.indicator,
              reason: adCheck.reason,
              detectedKeywords: [adCheck.indicator]
            });
          
            if (debugMode) {
              console.log('[Twitter Filter] 🚫 BLOCKING TWEET - Advertisement detected:', adCheck);
              console.log('[Twitter Filter] Tweet element:', tweet);
              console.log('[Twitter Filter] Tweet text:', tweet.textContent?.substring(0, 200));
            }
          } else if (debugMode) {
            console.log('[Twitter Filter] ✅ Tweet passed advertisement check');
          }
        }
        
        // Text analysis (check if text filtering is enabled)
        if (content.text && textFiltering !== false) {
          const textKeywords = getMatchedKeywords(content.text);
          if (textKeywords.length > 0) {
            analysisResults.push({
              type: 'text',
              matched: true,
              content: content.text,
              reason: t('text_contains_blocked_keywords', 'Text contains blocked keywords'),
              detectedKeywords: textKeywords
            });
          }
        }
        
        // Image OCR analysis with user-configurable confidence filtering
        if (content.images.length > 0 && ocrEnabled) {
          if (debugMode) {
            console.log(`[Twitter Filter] 🔍 OCR ANALYSIS STARTING - Processing ${content.images.length} images`);
            console.log(`[Twitter Filter] Images found:`, content.images);
            console.log(`[Twitter Filter] OCR Settings:`, {
              ocrEnabled,
              textFiltering,
              filterKeywords: filterKeywords.length,
              confidenceThreshold,
              masterFilterEnabled: filteringEnabled
            });
          }
          for (const imageUrl of content.images) {
            if (debugMode) {
              console.log(`[Twitter Filter] Analyzing image: ${imageUrl.substring(0, 100)}...`);
            }
            const ocrResult = await analyzeImageContent(imageUrl);
            if (debugMode) {
              console.log(`[Twitter Filter] OCR result:`, ocrResult);
            }
            // Use user-defined confidence threshold
            if (ocrResult.keywords.length > 0 && ocrResult.confidence >= confidenceThreshold) {
              if (debugMode) {
                console.log(`[Twitter Filter] Image contains blocked keywords:`, ocrResult.keywords);
              }
              
              // Store OCR result for keyword change handling with cache management
              const ocrReasonText = `${t('image_ocr_detected_blocked', 'Image OCR detected blocked content')} (${Math.round(ocrResult.confidence * 100)}${t('confidence_suffix', '% confidence')})`;
              imageOcrResults.set(imageUrl, {
                keywords: [...ocrResult.keywords], // Copy array
                tweetElement: tweet,
                reason: ocrReasonText,
                extractedText: ocrResult.extractedText,
                confidence: ocrResult.confidence,
                timestamp: Date.now() // Add timestamp for cache cleanup
              });
              
              // Clean up cache if it gets too large
              cleanupCache(imageOcrResults);
              
              analysisResults.push({
                type: 'image',
                matched: true,
                content: ocrResult.extractedText,
                reason: ocrReasonText,
                confidence: ocrResult.confidence,
                detectedKeywords: ocrResult.keywords
              });
            }
          }
        }
        
        // Video content analysis with user-configurable confidence filtering
        if (content.videos.length > 0 && speechToTextEnabled) {
          if (debugMode) {
            console.log(`[Twitter Filter] Processing ${content.videos.length} videos with speech-to-text`);
          }
          for (const videoUrl of content.videos) {
            if (debugMode) {
              console.log(`[Twitter Filter] Analyzing video: ${videoUrl.substring(0, 100)}...`);
            }
            const videoResult = await analyzeVideoContent(videoUrl);
            if (debugMode) {
              console.log(`[Twitter Filter] Video result:`, videoResult);
            }
            // Use user-defined confidence threshold (slightly lower for video analysis)
            const videoThreshold = Math.max(0.7, confidenceThreshold - 0.1);
            if (videoResult.keywords.length > 0 && videoResult.confidence >= videoThreshold) {
              if (debugMode) {
                console.log(`[Twitter Filter] Video contains blocked keywords:`, videoResult.keywords);
              }
              
              // Store video result for keyword change handling with cache management
              const videoReasonText = `${t('video_analysis_detected_blocked', 'Video analysis detected blocked content')} (${Math.round(videoResult.confidence * 100)}${t('confidence_suffix', '% confidence')})`;
              videoAnalysisResults.set(videoUrl, {
                keywords: [...videoResult.keywords], // Copy array
                tweetElement: tweet,
                reason: videoReasonText,
                transcript: videoResult.transcript,
                confidence: videoResult.confidence,
                timestamp: Date.now() // Add timestamp for cache cleanup
              });
              
              // Clean up cache if it gets too large
              cleanupCache(videoAnalysisResults);
              
              analysisResults.push({
                type: 'video',
                matched: true,
                content: videoResult.transcript,
                reason: videoReasonText,
                confidence: videoResult.confidence,
                detectedKeywords: videoResult.keywords
              });
            }
          }
        }
        
        // Store ALL analysis results for dynamic filtering
        tweet.dataset.twitterFilterAnalysis = JSON.stringify(analysisResults);
        
        // Apply current filtering rules dynamically
        applyFilteringRules(tweet, analysisResults);
        
        // USER BEHAVIOR ANALYSIS will be handled by enhanced processing wrapper below
        
        return { tweet, analysisResults, content };
      } catch (error) {
        if (debugMode) {
          console.error('[Twitter Filter] Error processing tweet:', error);
        }
        return null;
      }
    });
    
    // Wait for all analyses to complete
    const results = await Promise.all(analysisPromises);
    const processedResults = results.filter(r => r !== null);
    
    const endTime = performance.now();
    const processingTime = endTime - startTime;
    
    // Update performance stats
    performanceStats.processingTime = `${processingTime.toFixed(1)}ms`;
    performanceStats.performanceScore = processingTime < 5 ? 'Excellent' : 
                                      processingTime < 10 ? 'Good' : 
                                      processingTime < 20 ? 'Fair' : 'Poor';
    
    // Save stats after processing
    saveStats();
    
    if (debugMode && tweets.length > 0) {
      console.log(`[Twitter Filter] Comprehensive analysis: ${tweets.length} tweets in ${processingTime.toFixed(1)}ms`);
      console.log(`[Twitter Filter] Analysis details:`, {
        total: tweets.length,
        blocked: processedResults.filter(r => r.analysisResults.length > 0).length,
        withMedia: processedResults.filter(r => r.content.hasMedia).length,
        processingTime: processingTime
      });
    }
    
    // Add quick block buttons after processing tweets (always, not just on settings change)
    setTimeout(() => {
      try {
        addQuickBlockButtons();
      } catch (error) {
        console.warn('[Twitter Filter] Quick block buttons ekleme hatası:', error);
      }
    }, 100);
  }

  // Listen for settings changes from popup
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('[Twitter Filter] 📨 Received message:', message);
    
    if (message.action === 'toggleChanged') {
      console.log('[Twitter Filter] 🔄 Toggle changed:', message.toggleName, '=', message.value);
      
      if (message.toggleName === 'hideFilteredCompletely') {
        hideFilteredCompletely = message.value;
        console.log('[Twitter Filter] 👁️ Hide filtered completely updated to:', hideFilteredCompletely);
        
                 // Immediately re-evaluate all currently hidden tweets
         const hiddenTweets = document.querySelectorAll('[data-twitter-filter-hidden="true"]');
         console.log(`[Twitter Filter] 🔄 Re-evaluating ${hiddenTweets.length} hidden tweets for visibility toggle`);
         
         hiddenTweets.forEach(tweet => {
           // Check if this is an advertisement - ads should always be completely hidden
           const filterTypes = tweet.dataset.twitterFilterTypes ? JSON.parse(tweet.dataset.twitterFilterTypes) : [];
           const isAdvertisement = filterTypes.includes('ad');
           
           if (hideFilteredCompletely || isAdvertisement) {
            console.log('[Twitter Filter] 🙈 Switching to complete hide mode for tweet');
            
            // Use the existing hideTweet function to ensure proper hiding
            const reason = tweet.dataset.twitterFilterReason || 'Filtered content';
            const filterType = tweet.dataset.twitterFilterType || 'text';
            const detectedKeywords = tweet.dataset.twitterFilterKeywords ? 
              JSON.parse(tweet.dataset.twitterFilterKeywords) : [];
            
                         // Re-hide the tweet with complete hiding
             hideTweet(tweet, reason, filterType, detectedKeywords, true);
           } else {
             // Switch to filter overlay mode (but not for ads)
             if (!isAdvertisement) {
               console.log('[Twitter Filter] 👁️ Switching to filter overlay mode for tweet');
               
               // Use the existing hideTweet function to ensure proper overlay display
               const reason = tweet.dataset.twitterFilterReason || 'Filtered content';
               const filterType = tweet.dataset.twitterFilterType || 'text';
               const detectedKeywords = tweet.dataset.twitterFilterKeywords ? 
                 JSON.parse(tweet.dataset.twitterFilterKeywords) : [];
               
                               // Re-hide the tweet with overlay display
                hideTweet(tweet, reason, filterType, detectedKeywords, true);
             } else {
               // Advertisements should always remain completely hidden
               console.log('[Twitter Filter] 🚫 Advertisement remains completely hidden regardless of toggle');
             }
           }
        });
        
        sendResponse({ status: 'success', message: 'Toggle updated immediately' });
        return true;
      }
    } else if (message.action === 'settingsChanged') {
      console.log('[Twitter Filter] 📢 Settings changed, reloading and re-evaluating tweets');
      
      // Reload settings and re-evaluate all tweets
      loadSettings().then(() => {
        console.log('[Twitter Filter] ⚙️ Settings reloaded, starting re-evaluation...');
        
        // Debug: Log current settings state after reload
        console.log('[Twitter Filter] 🔧 Current settings after reload:', {
          filteringEnabled,
          textFiltering,
          ocrEnabled,
          communityFiltering,
          blockAdvertisements,
          keywordCount: filterKeywords.length,
          communityCount: blockedCommunities.length
        });
        
        // IMMEDIATE FILTERING - Apply new keywords/communities instantly AND show unblocked ones
        const currentFilterKeywords = [...filterKeywords];
        const currentBlockedCommunities = [...blockedCommunities];
        
        console.log('[Twitter Filter] 📊 Current filter state:', {
          keywords: currentFilterKeywords.length,
          communities: currentBlockedCommunities.length
        });
        
        // Process all tweets (hidden and visible)
        const tweets = document.querySelectorAll('[data-testid="tweet"], article[role="article"]');
        const alreadyHiddenTweets = new Set();
        let shownCount = 0;
        let hiddenCount = 0;
        
        // Check if master filter is disabled - if so, show all tweets
        if (!filteringEnabled) {
          console.log('[Twitter Filter] 🔓 Master filter disabled, showing all tweets');
          tweets.forEach(tweet => {
            const isCurrentlyHidden = tweet.dataset.twitterFilterHidden === 'true';
            if (isCurrentlyHidden) {
              showTweet(tweet);
              shownCount++;
              console.log('[Twitter Filter] 👁️ Showing tweet due to master filter disabled');
            }
          });
          
          console.log('[Twitter Filter] ⚡ Master filter disabled - all tweets shown:', {
            tweetsProcessed: tweets.length,
            shownCount: shownCount
          });
          return;
        }
        
        tweets.forEach(tweet => {
          const tweetText = tweet.textContent || '';
          const tweetTextLower = tweetText.toLowerCase();
          
          // Check if individual filters are enabled before checking content
          let shouldBeHidden = false;
          let filterType = '';
          let detectedKeywords = [];
          let reason = '';
          
          // Check text filtering
          if (textFiltering !== false) {
            const matchedKeywords = currentFilterKeywords.filter(keyword => 
              tweetTextLower.includes(keyword.toLowerCase())
            );
            if (matchedKeywords.length > 0) {
              shouldBeHidden = true;
              filterType = 'text';
              detectedKeywords = matchedKeywords;
              reason = t('text_contains_blocked_keywords', 'Text contains blocked keywords');
            }
          }
          
          // Check community filtering
          if (!shouldBeHidden && communityFiltering !== false) {
            const matchedCommunities = currentBlockedCommunities.filter(community =>
              tweetTextLower.includes(community.toLowerCase())
            );
            if (matchedCommunities.length > 0) {
              shouldBeHidden = true;
              filterType = 'community';
              detectedKeywords = matchedCommunities;
              reason = t('blocked_community_content', 'Blocked community content');
            }
          }
          
          // Check ad blocking
          if (!shouldBeHidden && blockAdvertisements !== false) {
            const adCheck = isAdvertisement(tweet);
            if (adCheck.isAd) {
              shouldBeHidden = true;
              filterType = 'ad';
              detectedKeywords = [adCheck.reason || 'Advertisement'];
              reason = t('advertisement_detected', 'Advertisement detected');
            }
          }
          
          const isCurrentlyHidden = tweet.dataset.twitterFilterHidden === 'true';
          
          if (shouldBeHidden && !isCurrentlyHidden) {
            // Tweet should be hidden but isn't - hide it
            hideTweet(tweet, reason, filterType, detectedKeywords);
            hiddenCount++;
            console.log('[Twitter Filter] 🚫 Settings Change: Hiding tweet due to', filterType, ':', detectedKeywords);
          } else if (!shouldBeHidden && isCurrentlyHidden) {
            // Tweet shouldn't be hidden but is - show it
            showTweet(tweet);
            console.log('[Twitter Filter] 👁️ Showing tweet due to settings change (no longer matches filters)');
            shownCount++;
          } else if (isCurrentlyHidden) {
            // Tweet is correctly hidden, preserve its state
            alreadyHiddenTweets.add(tweet);
            console.log('[Twitter Filter] 🔒 Settings Change - Preserving correctly hidden tweet:', tweet.textContent?.substring(0, 50) + '...');
          }
        });
        
        console.log('[Twitter Filter] ⚡ Settings change filtering complete:', {
          tweetsProcessed: tweets.length,
          newlyHidden: hiddenCount,
          newlyShown: shownCount,
          preserved: alreadyHiddenTweets.size
        });
        
        // Then continue with full re-analysis in the background
        setTimeout(() => {
          // Clear all processing flags to force re-evaluation with new keywords (except already hidden tweets)
          document.querySelectorAll('[data-twitter-filter-processed="true"]').forEach(tweet => {
            // Don't reprocess already hidden tweets
            if (!alreadyHiddenTweets.has(tweet)) {
              tweet.dataset.twitterFilterProcessed = 'false';
              // Clear analysis cache to force fresh analysis
              delete tweet.dataset.twitterFilterAnalysis;
            }
          });
          
          // Clear OCR and video analysis caches to force re-analysis with new keywords
          ocrAnalysisCache.clear();
          videoAnalysisCache.clear();
          
          // Clear DOM cache to ensure fresh queries after settings change
          invalidateDOMCache();
          
          console.log('[Twitter Filter] 🧹 Cleared analysis caches and DOM cache for fresh analysis with new keywords');
          
          // Skip reEvaluateAllTweets since we preserve already hidden tweets state

          // Force comprehensive re-processing of all tweets including OCR
          setTimeout(() => {
            console.log('[Twitter Filter] 🔄 Starting comprehensive re-processing with new keywords...');
            processTweets();
          }, 100);
          
          // Additional processing for tweets that might have images loaded after initial scan
          setTimeout(() => {
            console.log('[Twitter Filter] 🔍 Secondary scan for expanded tweets with images...');
            processTweets();
          }, 500);
          
          // Handle hidden OCR and video tweets AFTER all processing is complete
          setTimeout(() => {
            console.log('[Twitter Filter] 🎯 Final check: Handling hidden OCR/video tweets...');
            handleImageOcrKeywordChanges();
            // handleVideoAnalysisKeywordChanges();
          }, 600);
        }, 50);
        
        sendResponse({ success: true, message: 'Settings reloaded and tweets re-evaluated' });
      }).catch(error => {
        console.error('[Twitter Filter] ❌ Error reloading settings:', error);
        sendResponse({ success: false, error: error.message });
      });
      
      return true; // Indicates that response is sent asynchronously
    }
    
    // Dinamik dil değiştirme
    if (message.action === 'languageChanged') {
      console.log('[Twitter Filter] 🌐 Language changed:', message.language);
      
      // Dili güncelle
      if (typeof window.setLanguage === 'function') {
        window.setLanguage(message.language);
        console.log('[Twitter Filter] ✅ Language set to:', message.language);
        
        // Tüm filtre mesajlarını yeniden render et
        setTimeout(() => {
          updateAllFilterMessages();
        }, 100);
        
        sendResponse({ success: true, message: 'Language updated dynamically' });
      } else {
        console.error('[Twitter Filter] ❌ setLanguage function not available');
        sendResponse({ success: false, error: 'Language function not available' });
      }
      
      return true;
    }
    
    // Dinamik tema değiştirme  
    if (message.action === 'themeChanged') {
      console.log('[Twitter Filter] 🎨 Theme changed:', message.theme);
      
      // Temayı güncelle
      if (typeof window.setTheme === 'function') {
        window.setTheme(message.theme);
        console.log('[Twitter Filter] ✅ Theme set to:', message.theme);
        
        // Sayfa temasını uygula
        if (typeof window.applyTheme === 'function') {
          window.applyTheme(message.theme);
        }
        
        // Tüm filtre mesajlarını yeniden render et (yeni tema ile)
        setTimeout(() => {
          updateAllFilterThemes();
        }, 100);
        
        sendResponse({ success: true, message: 'Theme updated dynamically' });
      } else {
        console.error('[Twitter Filter] ❌ setTheme function not available');
        sendResponse({ success: false, error: 'Theme function not available' });
      }
      
      return true;
    }
    
    // Handle other message types
    switch (message.action) {
      case 'tierChanged':
        // Handle tier change from popup
        const tier = message.tier;
        const apiKey = message.apiKey;
        
        if (debugMode) {
          console.log('[Twitter Filter] Tier changed to:', tier);
        }
        
        // Reinitialize analyzer with new tier
        const tierSettings = {
          premiumTier: tier === 'premium',
          openaiApiKey: apiKey || ''
        };
        
        initializeAnalyzer(tierSettings);
        sendResponse({ success: true });
        return true;
        
      case 'debugCommunitySingle':
        // Debug community detection
        console.log('[Twitter Filter] === COMMUNITY DEBUG MODE ACTIVE ===');
        console.log('[Twitter Filter] Blocked communities:', message.communities);
        blockedCommunities = message.communities || [];
        debugMode = true;
        
        // Test community detection on current tweets
        setTimeout(() => {
          const tweets = document.querySelectorAll('[data-testid="tweet"], article[role="article"]');
          console.log('[Twitter Filter] Found', tweets.length, 'tweets for community testing');
          
          tweets.forEach((tweet, index) => {
            console.log(`[Twitter Filter] Testing tweet ${index + 1}:`);
            console.log('[Twitter Filter] Tweet HTML:', tweet.outerHTML.substring(0, 300));
            console.log('[Twitter Filter] Tweet text:', tweet.textContent.substring(0, 200));
            
            const result = isFromBlockedCommunity(tweet);
            console.log('[Twitter Filter] Community check result:', result);
            
            if (result.blocked) {
              console.log('[Twitter Filter] 🔴 WOULD BLOCK:', result.reason);
            }
          });
        }, 1000);
        
        sendResponse({ success: true, debug: 'Community debug mode activated' });
        return true;
        
      case 'getStats':
        sendResponse({
          filteredCount,
          performanceStats,
          filterKeywords,
          filteringEnabled,
          debugMode
        });
        return true;
        
      default:
        sendResponse({ success: false, error: 'Unknown action' });
        return false;
    }
  });

  // Initialize content filter
  async function initializeFilter() {
    console.log('[Twitter Filter] Starting filter initialization...');
    
    // Çeviri sisteminin yüklenmesini bekle
    await waitForTranslations();
    console.log('[Twitter Filter] Translation system loaded:', typeof window.t === 'function');
    
    // Detect current user to prevent self-blocking
    detectCurrentUser();
    
    // Set up observer to detect current user when navigation changes
    const navObserver = new MutationObserver(() => {
      if (!currentUsername) {
        detectCurrentUser();
      }
    });
    
    // Observe navigation area for changes
    const navArea = document.querySelector('nav');
    if (navArea) {
      navObserver.observe(navArea, { childList: true, subtree: true });
    }
    
    // Test çevirileri
    if (typeof window.t === 'function') {
      console.log('[Twitter Filter] 🌐 Translation system active!');
      console.log('[Twitter Filter] Test çevirileri:', {
        currentLanguage: typeof window.getCurrentLanguage === 'function' ? window.getCurrentLanguage() : 'unknown',
        testTranslation: window.t('blocked_by_keyword', 'fallback'),
        testTranslation2: window.t('show_content', 'fallback'),
        testNewTranslation: window.t('blocked_keyword_detected', 'fallback'),
        testCommunityPrefix: window.t('community_prefix', 'fallback')
      });
      
             // Test our wrapper function
       console.log('[Twitter Filter] 🔧 Testing our wrapper function:', {
         wrapperTest1: t('blocked_by_keyword', 'wrapper_fallback'),
         wrapperTest2: t('show_content', 'wrapper_fallback'),
         wrapperTest3: t('community_prefix', 'wrapper_fallback')
       });
       

          } else {
        console.error('[Twitter Filter] ❌ Translation system NOT loaded!');
      }
      
      // Global debug functions for console testing
      window.twitterFilterDebug = {
        testTranslation: (key, fallback) => {
          console.log(`[DEBUG] Testing key: ${key}`);
          console.log(`[DEBUG] window.t exists: ${typeof window.t === 'function'}`);
          console.log(`[DEBUG] our t exists: ${typeof t === 'function'}`);
          if (typeof window.t === 'function') {
            console.log(`[DEBUG] window.t result: ${window.t(key, fallback)}`);
          }
          console.log(`[DEBUG] our t result: ${t(key, fallback)}`);
          return t(key, fallback);
        },
        forceLanguage: (lang) => {
          if (typeof window.setLanguage === 'function') {
            const result = window.setLanguage(lang);
            console.log(`[DEBUG] Language forced to: ${result}`);
            // Trigger dynamic update
            updateAllFilterMessages();
            return result;
          }
          console.log('[DEBUG] setLanguage function not available');
        },
        forceTheme: (theme) => {
          if (typeof window.setTheme === 'function') {
            const result = window.setTheme(theme);
            console.log(`[DEBUG] Theme forced to: ${result}`);
            // Trigger dynamic update
            updateAllFilterThemes();
            return result;
          }
          console.log('[DEBUG] setTheme function not available');
        },
        getCurrentLang: () => {
          if (typeof window.getCurrentLanguage === 'function') {
            return window.getCurrentLanguage();
          }
          return 'unknown';
        },
        getCurrentTheme: () => {
          if (typeof window.getCurrentTheme === 'function') {
            return window.getCurrentTheme();
          }
          return 'unknown';
        },
        detectTheme: () => {
          return detectCurrentTheme();
        },
        updateAllMessages: () => {
          updateAllFilterMessages();
        },
        updateAllThemes: () => {
          updateAllFilterThemes();
        },
        // DOM cache debugging functions
        getDOMCacheStats: () => {
          const stats = {
            size: domQueryCache.size,
            entries: Array.from(domQueryCache.entries()).map(([selector, entry]) => ({
              selector,
              elementCount: entry.elements.length,
              age: Date.now() - entry.timestamp,
              expired: (Date.now() - entry.timestamp) >= CACHE_DURATION
            }))
          };
          console.log('[Twitter Filter] DOM Cache Stats:', stats);
          return stats;
        },
        clearDOMCache: () => {
          invalidateDOMCache();
          return 'DOM cache cleared';
        },
        testDOMCache: (selector = '[data-testid="tweet"]') => {
          console.log(`[Twitter Filter] Testing DOM cache with selector: ${selector}`);
          const start = performance.now();
          const elements1 = getCachedElements(selector);
          const time1 = performance.now() - start;
          
          const start2 = performance.now();
          const elements2 = getCachedElements(selector);
          const time2 = performance.now() - start2;
          
          const result = {
            firstQuery: { time: time1, count: elements1.length },
            secondQuery: { time: time2, count: elements2.length },
            cacheHit: time2 < time1,
            speedup: time1 / time2
          };
          console.log('[Twitter Filter] DOM Cache Test Result:', result);
          return result;
        }
      };
      
      console.log('[Twitter Filter] 🛠️ Debug functions available in window.twitterFilterDebug');
      console.log('[Twitter Filter] 🎯 Kullanılabilir debug komutları:');
      console.log('  window.twitterFilterDebug.forceLanguage("tr") - Türkçe\'ye zorla');
      console.log('  window.twitterFilterDebug.forceLanguage("en") - İngilizce\'ye zorla');
      console.log('  window.twitterFilterDebug.forceTheme("dark") - Dark tema\'ya zorla');
      console.log('  window.twitterFilterDebug.forceTheme("light") - Light tema\'ya zorla');
      console.log('  window.twitterFilterDebug.detectTheme() - Şu anki temayı algıla');
      console.log('  window.twitterFilterDebug.updateAllMessages() - Tüm filtreleri yeniden çevir');
      console.log('  window.twitterFilterDebug.updateAllThemes() - Tüm filtre temalarını güncelle');
      console.log('  window.twitterFilterDebug.getDOMCacheStats() - DOM cache istatistikleri');
      console.log('  window.twitterFilterDebug.clearDOMCache() - DOM cache\'i temizle');
      console.log('  window.twitterFilterDebug.testDOMCache() - DOM cache performansını test et');
    
    await loadSettings();
    
    // Wait for tier initialization to complete
    let attempts = 0;
    while (!tierInitialized && attempts < 30) {
      await new Promise(resolve => setTimeout(resolve, 100));
      attempts++;
    }
    
    console.log('[Twitter Filter] Initialization complete:', {
      tierInitialized,
      isPremiumTier,
      hasAnalyzer: !!currentAnalyzer,
      analyzerType: currentAnalyzer?.getAnalyzerInfo?.()?.type || 'none',
      filterKeywords: filterKeywords.length,
      ocrEnabled,
      speechToTextEnabled
    });
    
    // Force a test to verify the analyzer works
    if (currentAnalyzer && !isPremiumTier) {
      try {
        const testResult = await currentAnalyzer.analyzeText('test crypto bitcoin', ['crypto']);
        console.log('[Twitter Filter] Analyzer test successful:', testResult);
      } catch (error) {
        console.error('[Twitter Filter] Analyzer test failed:', error);
      }
    }
    
    // Track current URL to detect navigation
    let currentUrl = window.location.href;
    
    // Function to re-evaluate blocked user tweets when navigating
    function reEvaluateBlockedUserTweets() {
      const tweets = document.querySelectorAll('[data-testid="tweet"], article[role="article"]');
      tweets.forEach(tweet => {
        // Check if this is a blocked user's tweet
        if (tweet.dataset.blockedUser === 'true') {
          const handle = tweet.dataset.userHandle;
          if (handle) {
            // Re-evaluate if we should show or hide based on current profile
            if (shouldShowBlockedUserTweets(handle)) {
              // We're on the blocked user's profile - show their tweets
              showTweet(tweet);
              console.log('[Twitter Filter] 👁️ Showing blocked user tweets on their profile:', handle);
            } else {
              // We're not on their profile - ensure tweets are hidden
              if (tweet.dataset.twitterFilterHidden !== 'true') {
                hideBlockedUserTweet(tweet, handle);
              }
            }
          }
        }
      });
    }
    
    // Check for URL changes (Twitter uses client-side navigation)
    setInterval(() => {
      if (window.location.href !== currentUrl) {
        currentUrl = window.location.href;
        console.log('[Twitter Filter] 🔄 URL changed, re-evaluating blocked users...');
        
        // Small delay to let the page render
        setTimeout(() => {
          reEvaluateBlockedUserTweets();
        }, 500);
      }
    }, 1000);
    
    // Check if we're starting on a profile page
    const initialProfilePageInfo = isOnProfilePage();
    if (initialProfilePageInfo.isProfile) {
      console.log('[Twitter Filter] 📍 Başlangıçta profil sayfasında:', initialProfilePageInfo.handle);
      setTimeout(() => {
        reEvaluateAllTweetsForPageChange();
      }, 1000);
    }
    
    // Process existing tweets
    processTweets();
    
    // Set up mutation observer for new tweets with DOM cache invalidation
    observer = new MutationObserver((mutations) => {
      let shouldProcess = false;
      let significantChange = false;
      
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
                significantChange = true; // New tweets = significant DOM change
                
                // Immediately add quick block buttons to new tweets (without waiting for full processing)
                setTimeout(() => {
                  try {
                    addQuickBlockButtons();
                  } catch (error) {
                    console.warn('[Twitter Filter] Quick block buttons immediate add error:', error);
                  }
                }, 50);
              }
              
              // Also check for other significant DOM changes
              if (mutation.addedNodes.length > 3 || // Many nodes added
                  (node.children && node.children.length > 5)) { // Large element added
                significantChange = true;
              }
            }
          });
        }
        
        // Handle removed nodes that might affect cache validity
        if (mutation.type === 'childList' && mutation.removedNodes.length > 2) {
          significantChange = true;
        }
      });
      
      // Invalidate DOM cache on significant changes
      if (significantChange) {
        invalidateDOMCache();
      }
      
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

    // Add proper cleanup on page unload
    window.addEventListener('beforeunload', () => {
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      // Clean up timers
      if (window.twitterFilterTimeout) {
        clearTimeout(window.twitterFilterTimeout);
        window.twitterFilterTimeout = null;
      }
      // Clean up analyzer resources
      if (currentAnalyzer && typeof currentAnalyzer.cleanup === 'function') {
        currentAnalyzer.cleanup();
      }
    });

    // Add visibility change listener for performance
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        // Pause processing when tab is not visible
        if (observer) {
          observer.disconnect();
        }
      } else {
        // Resume processing when tab becomes visible
        if (observer && document.body) {
          observer.observe(document.body, {
            childList: true,
            subtree: true
          });
        }
      }
    });
    
    if (debugMode) {
      console.log('[Twitter Filter] Content filter initialized');
    }
  }

  // Wait for page to load, then initialize
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeFilter);
  } else {
    // Page already loaded
    setTimeout(initializeFilter, 1000);
  }

  // Save stats periodically
  setInterval(() => {
    saveStats();
  }, 30000);

  // =================================================================
  // User Behavior Analysis System
  // =================================================================

  let userAnalysisEnabled = true; // Default açık
  let userAnalysisKeywords = [];
  let blockedUsers = [];
  let userScores = {};
  let profileStats = {};
  let userNotes = {}; // { "@handle": { note: "text", createdAt: timestamp, updatedAt: timestamp } }
  let keywordManyacThreshold = 3;
  let profileScanRatio = 0.3;
  let minTweetsForAnalysis = 10;

  // Safe loading flag to prevent multiple simultaneous calls
  let isLoadingUserAnalysisSettings = false;
  let userAnalysisSettingsLoaded = false;

  // Load user analysis settings with enhanced error handling
  async function loadUserAnalysisSettings() {
    // Prevent multiple simultaneous loading attempts
    if (isLoadingUserAnalysisSettings) {
      console.log('[Twitter Filter] ⏳ User analysis settings already loading, skipping...');
      return;
    }

    if (userAnalysisSettingsLoaded) {
      console.log('[Twitter Filter] ✅ User analysis settings already loaded, skipping...');
      return;
    }

    isLoadingUserAnalysisSettings = true;

    try {
      // Check if chrome.storage is available
      if (!chrome || !chrome.storage || !chrome.storage.local) {
        throw new Error('Chrome storage API not available');
      }

      // Wait for DOM to be ready if not already
      if (document.readyState === 'loading') {
        await new Promise(resolve => {
          const handleDOMReady = () => {
            document.removeEventListener('DOMContentLoaded', handleDOMReady);
            resolve();
          };
          document.addEventListener('DOMContentLoaded', handleDOMReady);
          
          // Fallback timeout in case DOMContentLoaded doesn't fire
          setTimeout(() => {
            document.removeEventListener('DOMContentLoaded', handleDOMReady);
            resolve();
          }, 5000);
        });
      }

      // Small delay to ensure API stability
      await new Promise(resolve => setTimeout(resolve, 100));

      console.log('[Twitter Filter] 🔄 Loading user analysis settings...');

      const result = await chrome.storage.local.get([
        'userAnalysisEnabled',
        'userAnalysisKeywords',
        'blockedUsers',
        'userScores',
        'profileStats',
        'userNotes',
        'keywordManyacThreshold',
        'profileScanRatio',
        'minTweetsForAnalysis'
      ]);

      // Apply settings with safe defaults
      userAnalysisEnabled = result.userAnalysisEnabled !== false;
      userAnalysisKeywords = Array.isArray(result.userAnalysisKeywords) ? result.userAnalysisKeywords : [];
      blockedUsers = Array.isArray(result.blockedUsers) ? result.blockedUsers : [];
      userScores = (result.userScores && typeof result.userScores === 'object') ? result.userScores : {};
      profileStats = (result.profileStats && typeof result.profileStats === 'object') ? result.profileStats : {};
      userNotes = (result.userNotes && typeof result.userNotes === 'object') ? result.userNotes : {};
      keywordManyacThreshold = typeof result.keywordManyacThreshold === 'number' ? result.keywordManyacThreshold : 3;
      profileScanRatio = typeof result.profileScanRatio === 'number' ? result.profileScanRatio : 0.3;
              minTweetsForAnalysis = typeof result.minTweetsForAnalysis === 'number' ? result.minTweetsForAnalysis : 10;

      userAnalysisSettingsLoaded = true;

      console.log('[Twitter Filter] 👤 Kullanıcı analizi ayarları yüklendi:', {
        userAnalysisEnabled,
        userAnalysisKeywordsCount: userAnalysisKeywords.length,
        userAnalysisKeywords: userAnalysisKeywords.slice(0, 5), // Show only first 5 for brevity
        blockedUsersCount: blockedUsers.length,
        userScoresCount: Object.keys(userScores).length,
        keywordManyacThreshold,
        profileScanRatio,
        minTweetsForAnalysis
      });

    } catch (error) {
      console.error('[Twitter Filter] ❌ Kullanıcı analizi ayarları yüklenemedi:', error);
      
      // Set safe fallback values
      userAnalysisEnabled = false;
      userAnalysisKeywords = [];
      blockedUsers = [];
      userScores = {};
      profileStats = {};
      keywordManyacThreshold = 3;
      profileScanRatio = 0.3;
      minTweetsForAnalysis = 10;

      console.log('[Twitter Filter] 🔧 Fallback values applied due to loading error');
    } finally {
      isLoadingUserAnalysisSettings = false;
    }
  }

  // Safe wrapper for loading settings with retry logic
  async function safeLoadUserAnalysisSettings(retryCount = 0) {
    const maxRetries = 3;
    
    // Prevent multiple simultaneous loading attempts
    if (isLoadingUserAnalysisSettings) {
      console.log('[Twitter Filter] ⏳ User analysis settings already loading, waiting...');
      // Wait for current loading to complete
      while (isLoadingUserAnalysisSettings) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      return;
    }

    if (userAnalysisSettingsLoaded) {
      console.log('[Twitter Filter] ✅ User analysis settings already loaded');
      return;
    }
    
    try {
      await loadUserAnalysisSettings();
    } catch (error) {
      if (retryCount < maxRetries) {
        console.log(`[Twitter Filter] ⚠️ Retry ${retryCount + 1}/${maxRetries} loading user analysis settings...`);
        await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1))); // Exponential backoff
        return safeLoadUserAnalysisSettings(retryCount + 1);
      } else {
        console.error('[Twitter Filter] ❌ Failed to load user analysis settings after all retries:', error);
        
        // Set safe fallback values on complete failure
        userAnalysisEnabled = false;
        userAnalysisKeywords = [];
        blockedUsers = [];
        userScores = {};
        profileStats = {};
        keywordManyacThreshold = 3;
        profileScanRatio = 0.3;
        minTweetsForAnalysis = 10;
        userAnalysisSettingsLoaded = true; // Mark as loaded to prevent further attempts
        
        console.log('[Twitter Filter] 🔧 Final fallback values applied');
      }
    }
  }

  // Extract user handle from tweet element
  function extractUserHandle(tweetElement) {
    try {
      // Look for profile link
      let profileLink = tweetElement.querySelector('a[href*="x.com/"]') || 
                       tweetElement.querySelector('a[href*="twitter.com/"]');
      
      if (!profileLink) {
        // Try status link
        const statusLink = tweetElement.querySelector('a[href*="/status/"]');
        if (statusLink) {
          const match = statusLink.href.match(/(?:x\.com|twitter\.com)\/([^/]+)/);
          return match ? `@${match[1]}` : null;
        }
        return null;
      }
      
      const match = profileLink.href.match(/(?:x\.com|twitter\.com)\/([^/]+)/);
      return match ? `@${match[1]}` : null;
    } catch (error) {
      console.error('[Twitter Filter] ❌ Handle çıkarma hatası:', error);
      return null;
    }
  }

  // Check if user is already blocked
  function isUserBlocked(handle) {
    return blockedUsers.includes(handle);
  }

  // Check if we're currently viewing a specific user's profile
  function getCurrentProfileUsername() {
    try {
      const pathname = window.location.pathname;
      // Check if we're on a profile page (format: /username)
      const profileMatch = pathname.match(/^\/([a-zA-Z0-9_]+)\/?$/);
      
      if (profileMatch) {
        // Verify this is actually a profile page by checking for profile elements
        const profileElements = document.querySelector('[data-testid="UserName"]') || 
                              document.querySelector('[data-testid="UserProfileHeader_Items"]');
        if (profileElements) {
          return profileMatch[1]; // Return WITHOUT @ prefix for consistent comparison
        }
      }
      
      return null;
    } catch (error) {
      console.error('[Twitter Filter] Error detecting current profile:', error);
      return null;
    }
  }

  // Check if we should show tweets from a blocked user (when on their profile)
  function shouldShowBlockedUserTweets(handle) {
    const currentProfile = getCurrentProfileUsername();
    // Normalize handles for comparison (remove @ if present)
    const normalizedHandle = handle?.startsWith('@') ? handle.substring(1) : handle;
    const normalizedProfile = currentProfile?.startsWith('@') ? currentProfile.substring(1) : currentProfile;
    // Show tweets if we're on the blocked user's own profile
    return normalizedProfile && normalizedProfile === normalizedHandle;
  }

  // Hide tweet from blocked user
  function hideBlockedUserTweet(tweetElement, handle, reason = 'excessive_keyword_usage') {
    // Check if we're on the blocked user's profile - if so, don't hide their tweets
    if (shouldShowBlockedUserTweets(handle)) {
      if (debugMode) {
        console.log('[Twitter Filter] 👁️ Showing tweets from blocked user on their profile:', handle);
      }
      return; // Don't hide tweets when viewing the blocked user's profile
    }
    
    if (tweetElement.dataset.twitterFilterHidden === 'true') {
      return; // Already hidden
    }

    // Get user statistics for display
    const userStats = profileStats[handle] || {};
    const userScore = userScores[handle] || 0;
    
    // Create reason text with user details
    let reasonText = t('blocked_by_user_analysis', 'Blocked by user analysis');
    let detailsText = `${t('user_handle', 'User')}: ${handle}`;
    
    if (reason === 'excessive_keyword_usage') {
      reasonText = `${t('excessive_keyword_usage', 'Excessive keyword usage detected')} (${t('user_score', 'Score')}: ${userScore})`;
      if (userStats.ratio) {
        detailsText += ` • ${Math.round(userStats.ratio * 100)}% ${t('keyword_ratio', 'keyword ratio')}`;
      }
    }

    // Use the same hideTweet function as other filters for consistency
    // This ensures same modern design, animations, and behavior
    hideTweet(tweetElement, reasonText, 'user', [handle]);

    // Add specific user analysis data
    tweetElement.setAttribute('data-blocked-user', 'true');
    tweetElement.setAttribute('data-user-handle', handle);

    console.log('[Twitter Filter] 👤 Engellenen kullanıcı tweet\'i gizlendi:', handle);
  }

  // Get matched user analysis keywords from text
  function getUserAnalysisMatchedKeywords(text) {
    if (!text || userAnalysisKeywords.length === 0) return [];
    
    const lowerText = text.toLowerCase();
    return userAnalysisKeywords.filter(keyword => 
      lowerText.includes(keyword.toLowerCase())
    );
  }

  // Analyze user behavior from tweet
  async function analyzeUserBehavior(tweetElement, handle, tweetContent) {
    if (!userAnalysisEnabled || !handle || isUserBlocked(handle)) {
      return;
    }
    
    // Skip current user
    if (currentUsername && handle === currentUsername) {
      return;
    }

    try {
      // Check if tweet contains user analysis keywords
      const matchedKeywords = getUserAnalysisMatchedKeywords(tweetContent);
      let shouldUpdateScore = false;
      let reason = '';

      if (matchedKeywords.length > 0) {
        shouldUpdateScore = true;
        reason = 'keyword_detected';
        
        console.log('[Twitter Filter] 🎯 User Analysis Keyword tespit edildi:', {
          handle,
          keywords: matchedKeywords,
          tweetPreview: tweetContent.substring(0, 100)
        });

        // Use real-time aggressive tracking instead of profile analysis
        await triggerRealTimeUserTracking(handle, matchedKeywords);
      }

      if (shouldUpdateScore) {
        // Update user score
        const currentScore = userScores[handle] || 0;
        const newScore = currentScore + 1;
        userScores[handle] = newScore;

        console.log('[Twitter Filter] 📈 Kullanıcı skoru güncellendi:', {
          handle,
          oldScore: currentScore,
          newScore: newScore,
          threshold: keywordManyacThreshold,
          detectedKeywords: matchedKeywords
        });

        // Send score update to background script with detected keywords
        chrome.runtime.sendMessage({
          action: 'updateUserScore',
          handle: handle,
          score: 1,
          reason: reason,
          detectedKeywords: matchedKeywords, // Add detected keywords
          tweetContent: tweetContent.substring(0, 200) // For debugging
        });
      }

    } catch (error) {
      console.error('[Twitter Filter] ❌ Kullanıcı davranış analizi hatası:', error);
    }
  }

  // Enhanced tweet processing with improved user analysis
  const originalProcessTweets = processTweets;
  processTweets = async function() {
    // Load user analysis settings safely
    await safeLoadUserAnalysisSettings();

    // Run original tweet processing
    await originalProcessTweets.call(this);

    // Additional user behavior analysis
    if (!userAnalysisEnabled || userAnalysisKeywords.length === 0) {
      return;
    }

    const tweets = document.querySelectorAll('[data-testid="tweet"]:not([data-user-analyzed="true"]), article[role="article"]:not([data-user-analyzed="true"])');
    
    if (tweets.length === 0) {
      return;
    }

    console.log('[Twitter Filter] 👥 Kullanıcı davranış analizi başlıyor:', tweets.length, 'tweet, keyword sayısı:', userAnalysisKeywords.length);

    // Process tweets in batches for better performance
    const batchSize = 10;
    for (let i = 0; i < tweets.length; i += batchSize) {
      const batch = Array.from(tweets).slice(i, i + batchSize);
      
      await Promise.all(batch.map(async (tweet) => {
        try {
          tweet.dataset.userAnalyzed = 'true';

          const handle = extractUserHandle(tweet);
          if (!handle) {
            return; // Skip if can't extract handle
          }
          
          // Skip current user's tweets from analysis
          if (currentUsername && handle === currentUsername) {
            if (debugMode) {
              console.log('[Twitter Filter] ⏭️ Skipping user analysis for current user:', currentUsername);
            }
            return;
          }

          // Check if user is already blocked
          if (isUserBlocked(handle)) {
            // Only hide if we're not on the blocked user's profile
            if (!shouldShowBlockedUserTweets(handle)) {
              hideBlockedUserTweet(tweet, handle);
            }
            return;
          }

          // Extract tweet content for analysis
          const tweetContent = tweet.textContent || '';
          
          // Analyze user behavior with real-time tracking
          await analyzeUserBehavior(tweet, handle, tweetContent);
          
          // Also enhance tracking for all tweets from tracked users
          enhanceUserTracking(handle, tweet);

        } catch (error) {
          console.error('[Twitter Filter] ❌ Tweet kullanıcı analizi hatası:', error);
        }
      }));
      
      // Small delay between batches to prevent blocking
      if (i + batchSize < tweets.length) {
        await new Promise(resolve => setTimeout(resolve, 50));
      }
    }

    console.log('[Twitter Filter] ✅ Kullanıcı davranış analizi tamamlandı');
  };
  
  // Note: analyzeUserBehaviorImmediate functionality is now integrated into analyzeUserBehavior

  // Listen for user block notifications from background script
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'userBlocked') {
      console.log('[Twitter Filter] 🚷 Kullanıcı bloke edildi:', message.handle);
      
      // Prevent blocking current user
      if (currentUsername && message.handle === currentUsername) {
        console.log('[Twitter Filter] ⚠️ Prevented current user blocking attempt:', currentUsername);
        sendResponse({ success: false, error: 'Cannot block current user' });
        return true;
      }
      
      // Add to blocked users list
      if (!blockedUsers.includes(message.handle)) {
        blockedUsers.push(message.handle);
      }

      // Hide all tweets from this user (unless we're on their profile)
      if (!shouldShowBlockedUserTweets(message.handle)) {
        const tweets = document.querySelectorAll('[data-testid="tweet"], article[role="article"]');
        tweets.forEach(tweet => {
          const handle = extractUserHandle(tweet);
          if (handle === message.handle) {
            hideBlockedUserTweet(tweet, handle, message.reason || 'excessive_keyword_usage');
          }
        });
      } else {
        console.log('[Twitter Filter] 👁️ Not hiding tweets - viewing blocked user profile:', message.handle);
      }

      sendResponse({ success: true });
      return true;
    }
  });

  // Initialize user analysis system
  setTimeout(async () => {
    try {
      await safeLoadUserAnalysisSettings();
    } catch (error) {
      console.error('[Twitter Filter] ❌ User analysis system initialization failed:', error);
    }
  }, 2000);

  // Quick block button for selected text
  let quickBlockButton = null;
  let isQuickBlockVisible = false;
  
  function createQuickBlockButton() {
    if (quickBlockButton) return quickBlockButton;
    
    const button = document.createElement('div');
    button.id = 'twitter-filter-quick-block';
    button.innerHTML = `
      <div style="
        display: flex;
        align-items: center;
        gap: 4px;
        background: #ef4444;
        color: white;
        padding: 6px 12px;
        border-radius: 20px;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        transition: all 0.2s ease;
      ">
        <span style="font-size: 16px;">🚷</span>
        <span>${t('quick_block', 'Block')}</span>
      </div>
    `;
    
    button.style.cssText = `
      position: absolute;
      z-index: 10000;
      opacity: 0;
      transform: translateY(5px);
      transition: all 0.2s ease;
      pointer-events: none;
      display: none;
    `;
    
    // Hover effect
    button.addEventListener('mouseenter', () => {
      button.firstElementChild.style.transform = 'scale(1.05)';
      button.firstElementChild.style.background = '#dc2626';
    });
    
    button.addEventListener('mouseleave', () => {
      button.firstElementChild.style.transform = 'scale(1)';
      button.firstElementChild.style.background = '#ef4444';
    });
    
    document.body.appendChild(button);
    quickBlockButton = button;
    return button;
  }

  // Legacy functions removed - using simplified approach now

  // Add quick block buttons to tweets - Simplified and working approach
  function addQuickBlockButtons() {
    const tweets = document.querySelectorAll('[data-testid="tweet"]:not([data-quick-blocks-added]), article[role="article"]:not([data-quick-blocks-added])');
    
    if (tweets.length === 0) return;
    
    console.log(`[Twitter Filter] 🔧 Adding quick block buttons to ${tweets.length} new tweets`);
    
    tweets.forEach(tweet => {
      tweet.dataset.quickBlocksAdded = 'true';
      
      try {
        // 1. Add USER QUICK BLOCK BUTTON (Yeşil işaret - username yanında)
        addUserQuickBlockButton(tweet);
        
        // 2. Add USER NOTE BUTTON (Note icon - username yanında)
        addUserNoteButton(tweet);
        
        // 3. Add GROUP QUICK BLOCK BUTTON (Kırmızı işaret - group name yanında)  
        addGroupQuickBlockButton(tweet);
        
      } catch (error) {
        console.warn('[Twitter Filter] Quick block button error:', error);
      }
    });
  }

  // Add user quick block button next to username
  function addUserQuickBlockButton(tweet) {
    try {
      // Twitter'da username'i bulmak için daha basit yaklaşım
      // Username genellikle @handle şeklinde tweet içinde geçer
      let usernameElement = null;
      let username = null;
      
      // 1. Önce @username pattern'ını ara (tweet content içinde)
      const usernameWithAtElements = tweet.querySelectorAll('span');
      for (const element of usernameWithAtElements) {
        const text = element.textContent?.trim();
        if (text && text.startsWith('@') && text.length > 2 && text.length < 25) {
          // @username bulundu
          usernameElement = element;
          username = text; // @işareti ile birlikte
          break;
        }
      }
      
      // 2. Eğer @username bulunamadıysa, profile link'inde ara
      if (!usernameElement) {
        const profileLinks = tweet.querySelectorAll('a[href^="/"]');
        for (const link of profileLinks) {
          const href = link.getAttribute('href');
          if (href && href.length > 1 && href.length < 25 && 
              !href.includes('/status/') && !href.includes('/photo/') && 
              !href.includes('/video/') && !href.includes('?') &&
              href.match(/^\/[a-zA-Z0-9_çğışöüÇĞIŞÖÜ]+$/)) {
            
            // Bu link'in içindeki span'ı bul
            const spanElement = link.querySelector('span');
            if (spanElement && spanElement.textContent?.trim()) {
              usernameElement = spanElement;
              username = '@' + href.substring(1); // / işaretini kaldır ve @ ekle
              break;
            }
          }
        }
      }
      
      if (usernameElement && username) {
        // Check if button already exists
        const existingButton = tweet.querySelector('.twitter-filter-user-quick-block');
        const existingInKeywords = filterKeywords.includes(username);
        if (existingButton || existingInKeywords) return;
        
        // Create small, inline button
        const button = document.createElement('span');
        button.className = 'twitter-filter-user-quick-block';
        button.innerHTML = '🚷'; // Person + block icon for user blocking
        button.style.cssText = `
          margin-left: 6px;
          cursor: pointer;
          opacity: 0.7;
          font-size: 18px;
          transition: all 0.2s ease;
          user-select: none;
          display: inline-block;
          vertical-align: middle;
          pointer-events: auto;
          position: relative;
          z-index: 10;
        `;
        
        button.title = `Bu kullanıcıyı engelle: ${username}`;
        
        // Hover effect
        button.addEventListener('mouseenter', () => {
          button.style.opacity = '1';
          button.style.transform = 'scale(1.2)';
        });
        
        button.addEventListener('mouseleave', () => {
          button.style.opacity = '0.6';
          button.style.transform = 'scale(1)';
        });
        
        // Click handler - Add username to keywords (not blockedUsers)
        button.addEventListener('click', async (e) => {
          e.stopPropagation();
          e.preventDefault();
          
          // Check if this is the current user
          if (currentUsername && username === currentUsername) {
            console.log('[Twitter Filter] ⚠️ Prevented self-blocking attempt:', username);
            
            // Visual feedback for self-blocking prevention
            button.innerHTML = '⚠️';
            button.style.color = '#f59e0b';
            button.title = 'Kendi hesabınızı engelleyemezsiniz / You cannot block your own account';
            
            setTimeout(() => {
              button.innerHTML = '🚷';
              button.style.color = '';
              button.title = `Bu kullanıcıyı engelle: ${username}`;
            }, 2000);
            
            return;
          }
          
          if (!filterKeywords.includes(username)) {
            filterKeywords.push(username);
            await chrome.storage.local.set({ filterKeywords });
            
            console.log('[Twitter Filter] ⚡ User added to keywords:', username);
            
            // Visual feedback
            button.innerHTML = '✅';
            button.style.color = '#10b981';
            
            // Immediately refresh without await (fire and forget)
            quickBlockImmediateRefresh();

            // Ayar değişikliği mesajını da gönder (arka plana senkronize)
            chrome.runtime.sendMessage({ action: 'settingsChanged' }).catch(() => {});
            
            // Remove button after success
            setTimeout(() => {
              button.remove();
            }, 2000);
          }
        });
        
        // Insert button directly into username element or its parent
        if (usernameElement.parentElement) {
          // Try to add to the parent container
          usernameElement.parentElement.appendChild(button);
        } else {
          // Fallback: add to the username element itself
          usernameElement.appendChild(button);
        }
        
        console.log('[Twitter Filter] ✅ User button added for:', username);
      }
      
    } catch (error) {
      console.warn('[Twitter Filter] User button error:', error);
    }
  }

  // Add user note button next to username
  function addUserNoteButton(tweet) {
    try {
      // Find username element using the same logic as addUserQuickBlockButton
      let usernameElement = null;
      let username = null;
      
      // 1. First search for @username pattern
      const usernameWithAtElements = tweet.querySelectorAll('span');
      for (const element of usernameWithAtElements) {
        const text = element.textContent?.trim();
        if (text && text.startsWith('@') && text.length > 2 && text.length < 25) {
          usernameElement = element;
          username = text;
          break;
        }
      }
      
      // 2. If @username not found, search in profile links
      if (!usernameElement) {
        const profileLinks = tweet.querySelectorAll('a[href^="/"]');
        for (const link of profileLinks) {
          const href = link.getAttribute('href');
          if (href && href.length > 1 && href.length < 25 && 
              !href.includes('/status/') && !href.includes('/photo/') && 
              !href.includes('/video/') && !href.includes('?') &&
              href.match(/^\/[a-zA-Z0-9_çğışöüÇĞIŞÖÜ]+$/)) {
            
            const spanElement = link.querySelector('span');
            if (spanElement && spanElement.textContent?.trim()) {
              usernameElement = spanElement;
              username = '@' + href.substring(1);
              break;
            }
          }
        }
      }
      
      if (usernameElement && username) {
        // Check if note button already exists
        const existingNoteButton = tweet.querySelector('.twitter-filter-user-note-button');
        if (existingNoteButton) return;
        
        // Create note button
        const noteButton = document.createElement('span');
        noteButton.className = 'twitter-filter-user-note-button';
        
        // Check if user has a note
        const hasNote = userNotes[username] && userNotes[username].note;
        noteButton.innerHTML = hasNote ? '📝' : '📋';
        noteButton.style.cssText = `
          margin-left: 6px;
          cursor: pointer;
          opacity: ${hasNote ? '1' : '0.5'};
          font-size: 18px;
          transition: all 0.2s ease;
          user-select: none;
          display: inline-block;
          vertical-align: middle;
          pointer-events: auto;
          position: relative;
          z-index: 10;
        `;
        
        noteButton.title = hasNote ? `Note: ${userNotes[username].note.substring(0, 50)}...` : `Add note for ${username}`;
        
        // Create tooltip for showing note on hover
        if (hasNote) {
          const tooltip = document.createElement('div');
          tooltip.className = 'twitter-filter-note-tooltip';
          tooltip.textContent = userNotes[username].note;
          tooltip.style.cssText = `
            position: absolute;
            bottom: 100%;
            left: 50%;
            transform: translateX(-50%) translateY(-8px);
            background: rgba(0, 0, 0, 0.9);
            color: white;
            padding: 8px 12px;
            border-radius: 8px;
            font-size: 14px;
            line-height: 1.4;
            white-space: pre-wrap;
            max-width: 300px;
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.2s ease;
            z-index: 1000;
          `;
          noteButton.appendChild(tooltip);
          
          // Show tooltip on hover
          noteButton.addEventListener('mouseenter', () => {
            tooltip.style.opacity = '1';
          });
          
          noteButton.addEventListener('mouseleave', () => {
            tooltip.style.opacity = '0';
          });
        }
        
        // Hover effect
        noteButton.addEventListener('mouseenter', () => {
          noteButton.style.opacity = '1';
          noteButton.style.transform = 'scale(1.1)';
        });
        
        noteButton.addEventListener('mouseleave', () => {
          noteButton.style.opacity = hasNote ? '0.9' : '0.5';
          noteButton.style.transform = 'scale(1)';
        });
        
        // Click handler - Show note modal
        noteButton.addEventListener('click', async (e) => {
          e.stopPropagation();
          e.preventDefault();
          
          showNoteModal(username);
        });
        
        // Insert button after the block button or username
        const blockButton = tweet.querySelector('.twitter-filter-user-quick-block');
        if (blockButton && blockButton.parentElement) {
          blockButton.parentElement.insertBefore(noteButton, blockButton.nextSibling);
        } else if (usernameElement.parentElement) {
          usernameElement.parentElement.appendChild(noteButton);
        } else {
          usernameElement.appendChild(noteButton);
        }
      }
      
    } catch (error) {
      console.warn('[Twitter Filter] Note button error:', error);
    }
  }

  // Show note modal for adding/editing notes
  function showNoteModal(username) {
    // Remove any existing modal
    const existingModal = document.querySelector('.twitter-filter-note-modal');
    if (existingModal) existingModal.remove();
    
    // Detect theme colors
    const isDarkTheme = document.documentElement.getAttribute('data-theme') === 'dark' || 
                       document.body.getAttribute('data-theme') === 'dark' ||
                       document.querySelector('[data-theme="dark"]') ||
                       window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    const themeColors = {
      modalBg: isDarkTheme ? '#15202b' : '#ffffff',
      textPrimary: isDarkTheme ? '#ffffff' : '#0f1419',
      textSecondary: isDarkTheme ? '#8b98a5' : '#536471',
      border: isDarkTheme ? '#38444d' : '#e1e8ed',
      inputBg: isDarkTheme ? '#192734' : '#ffffff',
      buttonSecondaryBg: isDarkTheme ? '#273340' : '#eff3f4',
      buttonSecondaryColor: isDarkTheme ? '#ffffff' : '#0f1419'
    };
    
    // Create modal container
    const modal = document.createElement('div');
    modal.className = 'twitter-filter-note-modal';
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.6);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10000;
      backdrop-filter: blur(4px);
    `;
    
    // Create modal content
    const modalContent = document.createElement('div');
    modalContent.style.cssText = `
      background: ${themeColors.modalBg};
      color: ${themeColors.textPrimary};
      border-radius: 16px;
      padding: 24px;
      width: 90%;
      max-width: 500px;
      box-shadow: ${isDarkTheme ? '0 10px 25px rgba(0, 0, 0, 0.6)' : '0 10px 25px rgba(0, 0, 0, 0.2)'};
      border: 1px solid ${themeColors.border};
    `;
    
    // Get existing note
    const existingNote = userNotes[username]?.note || '';
    
    modalContent.innerHTML = `
      <h2 style="margin: 0 0 16px 0; font-size: 20px; font-weight: 600; color: ${themeColors.textPrimary};">
        ${t('note_for_user', 'Note for')} ${username}
      </h2>
      <textarea 
        id="twitter-filter-note-input"
        placeholder="${t('add_note_placeholder', 'Add a note about this user...')}"
        style="
          width: calc(100% - 24px);
          min-height: 120px;
          padding: 12px;
          border: 1px solid ${themeColors.border};
          border-radius: 8px;
          font-size: 14px;
          resize: vertical;
          font-family: inherit;
          background: ${themeColors.inputBg};
          color: ${themeColors.textPrimary};
          outline: none;
        ">${existingNote}</textarea>
      <div style="margin-top: 16px; display: flex; gap: 8px; justify-content: flex-end;">
        ${existingNote ? `
          <button id="twitter-filter-note-delete" style="
            padding: 8px 16px;
            background: #ef4444;
            color: white;
            border: none;
            border-radius: 8px;
            font-size: 14px;
            cursor: pointer;
            margin-right: auto;
            transition: background 0.2s ease;
          ">${t('delete', 'Delete')}</button>
        ` : ''}
        <button id="twitter-filter-note-cancel" style="
          padding: 8px 16px;
          background: ${themeColors.buttonSecondaryBg};
          color: ${themeColors.buttonSecondaryColor};
          border: none;
          border-radius: 8px;
          font-size: 14px;
          cursor: pointer;
          transition: background 0.2s ease;
        ">${t('cancel_button', 'Cancel')}</button>
        <button id="twitter-filter-note-save" style="
          padding: 8px 16px;
          background: #1d9bf0;
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 14px;
          cursor: pointer;
          transition: background 0.2s ease;
        ">${t('save_button', 'Save')}</button>
      </div>
    `;
    
    modal.appendChild(modalContent);
    document.body.appendChild(modal);
    
    // Focus textarea
    const textarea = document.getElementById('twitter-filter-note-input');
    textarea.focus();
    
    // Add hover effects for buttons
    const addButtonHoverEffects = () => {
      const cancelBtn = document.getElementById('twitter-filter-note-cancel');
      const saveBtn = document.getElementById('twitter-filter-note-save');
      const deleteBtn = document.getElementById('twitter-filter-note-delete');
      
      if (cancelBtn) {
        cancelBtn.addEventListener('mouseenter', () => {
          cancelBtn.style.background = isDarkTheme ? '#3a4a5a' : '#d4d4d8';
        });
        cancelBtn.addEventListener('mouseleave', () => {
          cancelBtn.style.background = themeColors.buttonSecondaryBg;
        });
      }
      
      if (saveBtn) {
        saveBtn.addEventListener('mouseenter', () => {
          saveBtn.style.background = '#1a8cd8';
        });
        saveBtn.addEventListener('mouseleave', () => {
          saveBtn.style.background = '#1d9bf0';
        });
      }
      
      if (deleteBtn) {
        deleteBtn.addEventListener('mouseenter', () => {
          deleteBtn.style.background = '#dc2626';
        });
        deleteBtn.addEventListener('mouseleave', () => {
          deleteBtn.style.background = '#ef4444';
        });
      }
    };
    
    addButtonHoverEffects();
    
    // Event handlers
    document.getElementById('twitter-filter-note-cancel').addEventListener('click', () => {
      modal.remove();
    });
    
    document.getElementById('twitter-filter-note-save').addEventListener('click', async () => {
      const noteText = textarea.value.trim();
      
      if (noteText) {
        // Save note
        userNotes[username] = {
          note: noteText,
          createdAt: existingNote ? userNotes[username].createdAt : Date.now(),
          updatedAt: Date.now()
        };
      } else {
        // Remove note if empty
        delete userNotes[username];
      }
      
      // Save to storage
      await chrome.storage.local.set({ userNotes });
      
      // Update all note buttons for this user
      updateNoteButtons(username);
      
      // Close modal
      modal.remove();
    });
    
    // Delete button handler
    const deleteButton = document.getElementById('twitter-filter-note-delete');
    if (deleteButton) {
      deleteButton.addEventListener('click', async () => {
        const confirmDelete = confirm(t('confirm_delete_note', 'Are you sure you want to delete this note?'));
        if (confirmDelete) {
          delete userNotes[username];
          await chrome.storage.local.set({ userNotes });
          updateNoteButtons(username);
          modal.remove();
        }
      });
    }
    
    // Close on backdrop click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });
    
    // Close on Escape key
    document.addEventListener('keydown', function escHandler(e) {
      if (e.key === 'Escape') {
        modal.remove();
        document.removeEventListener('keydown', escHandler);
      }
    });
  }
  
  // Update all note buttons for a specific user
  function updateNoteButtons(username) {
    const allNoteButtons = document.querySelectorAll('.twitter-filter-user-note-button');
    
    allNoteButtons.forEach(button => {
      // Find the associated username
      const tweet = button.closest('[data-testid="tweet"]') || button.closest('article');
      if (tweet) {
        // Check if this button is for the updated user
        const usernameElements = tweet.querySelectorAll('span');
        for (const element of usernameElements) {
          const text = element.textContent?.trim();
          if (text === username) {
            // Update button appearance
            const hasNote = userNotes[username] && userNotes[username].note;
            button.innerHTML = hasNote ? '📝' : '📋';
            button.style.opacity = hasNote ? '1' : '0.5';
            button.title = hasNote ? `Note: ${userNotes[username].note.substring(0, 50)}...` : `Add note for ${username}`;
            
            // Update or remove tooltip
            const existingTooltip = button.querySelector('.twitter-filter-note-tooltip');
            if (existingTooltip) existingTooltip.remove();
            
            if (hasNote) {
              const tooltip = document.createElement('div');
              tooltip.className = 'twitter-filter-note-tooltip';
              tooltip.textContent = userNotes[username].note;
              tooltip.style.cssText = `
                position: absolute;
                bottom: 100%;
                left: 50%;
                transform: translateX(-50%) translateY(-8px);
                background: rgba(0, 0, 0, 0.9);
                color: white;
                padding: 8px 12px;
                border-radius: 8px;
                font-size: 14px;
                line-height: 1.4;
                white-space: pre-wrap;
                max-width: 300px;
                opacity: 0;
                pointer-events: none;
                transition: opacity 0.2s ease;
                z-index: 1000;
              `;
              button.appendChild(tooltip);
            }
            
            break;
          }
        }
      }
    });
  }

      // Add group quick block button next to group name
  function addGroupQuickBlockButton(tweet) {
    try {
      // Look for Twitter community links directly
      const communityLink = tweet.querySelector('a[href^="/i/communities/"]');
      
      if (!communityLink) {
        // No community link found - skip this tweet
        return;
      }
      
      // Extract community name from the link text
      const groupName = communityLink.textContent?.trim();
      if (!groupName || groupName.length < 2) {
        console.log('[Twitter Filter] ⚠️ Community link found but no valid text');
        return;
      }
      
      console.log('[Twitter Filter] 🎯 Found community via link:', groupName);
      
      // Use the community link as the target element to add button inside
      const groupElement = communityLink.querySelector('span:first-child');
        
        if (groupElement && groupName) {
        // Check if button already exists or group already blocked
        const existingButton = tweet.querySelector('.twitter-filter-group-quick-block');
        const existingInCommunities = blockedCommunities.includes(groupName);
        if (existingButton || existingInCommunities) return;
        
        // Create small, inline button
        const button = document.createElement('span');
        button.className = 'twitter-filter-group-quick-block';
        button.innerHTML = '🚫'; // Building + block icon for communities/groups
        button.style.cssText = `
          margin-left: 6px;
          cursor: pointer;
          opacity: 0.7;
          font-size: 15px;
          transition: all 0.2s ease;
          user-select: none;
          color: #f59e0b;
          display: inline-block;
          vertical-align: middle;
          pointer-events: auto;
          position: relative;
          z-index: 10;
        `;
        
        button.title = `Bu community'yi engelle: ${groupName}`;
        
        // Hover effect
        button.addEventListener('mouseenter', () => {
          button.style.opacity = '1';
          button.style.transform = 'scale(1.2)';
        });
        
        button.addEventListener('mouseleave', () => {
          button.style.opacity = '0.6';
          button.style.transform = 'scale(1)';
        });
        
        // Click handler - Add group to blocked communities
        button.addEventListener('click', async (e) => {
          e.stopPropagation();
          e.preventDefault();
          
          if (!blockedCommunities.includes(groupName)) {
            blockedCommunities.push(groupName);
            await chrome.storage.local.set({ blockedCommunities });
            
            console.log('[Twitter Filter] ⚡ Group blocked:', groupName);
            
            // Visual feedback
            button.innerHTML = '✅';
            button.style.color = '#10b981';
            
            // Hemen yerel filtrelemeyi tetikle
            quickBlockImmediateRefresh();

            // Ayar değişikliği mesajını da gönder (arka plana senkronize)
            chrome.runtime.sendMessage({ action: 'settingsChanged' }).catch(() => {});
            
            // Remove button after success
            setTimeout(() => {
              button.remove();
            }, 2000);
          }
        });
        
        // Insert button directly into community link (inside the <a> tag)
        groupElement.appendChild(button);
        
        console.log('[Twitter Filter] ✅ Group button added for:', groupName);
      }
      
    } catch (error) {
      console.warn('[Twitter Filter] Group button error:', error);
    }
  }
  
  function showQuickBlockButton(selectedText, x, y) {
    const button = createQuickBlockButton();
    isQuickBlockVisible = true;
    
    // Update button text based on selection
    const span = button.querySelector('span:last-child');
    if (selectedText.length > 20) {
      span.textContent = t('block_text', 'Block: ') + selectedText.substring(0, 20) + '...';
    } else {
      span.textContent = t('block_text', 'Block: ') + selectedText;
    }
    
    // Calculate position relative to scroll
    const scrollX = window.pageXOffset || document.documentElement.scrollLeft;
    const scrollY = window.pageYOffset || document.documentElement.scrollTop;
    
    // Position button with better calculations
    const viewportWidth = window.innerWidth;
    const buttonWidth = 150; // Approximate button width
    const buttonHeight = 40; // Approximate button height
    
    // Calculate final position
    let finalX = x + scrollX - buttonWidth / 2;
    let finalY = y + scrollY - buttonHeight - 10;
    
    // Ensure button stays within viewport horizontally
    if (finalX < scrollX + 10) finalX = scrollX + 10;
    if (finalX + buttonWidth > scrollX + viewportWidth - 10) {
      finalX = scrollX + viewportWidth - buttonWidth - 10;
    }
    
    // If too close to top, show below selection
    if (finalY < scrollY + 10) {
      finalY = y + scrollY + 25;
    }
    
    button.style.left = finalX + 'px';
    button.style.top = finalY + 'px';
    button.style.display = 'block';
    
    // Animate in with delay to prevent flickering
    clearTimeout(window.quickBlockShowTimeout);
    window.quickBlockShowTimeout = setTimeout(() => {
      button.style.opacity = '1';
      button.style.transform = 'translateY(0)';
      button.style.pointerEvents = 'auto';
    }, 100);
    
    // Handle click
    button.onclick = async () => {
      // Add to keywords
      const keyword = selectedText.trim();
      if (keyword && !filterKeywords.includes(keyword)) {
        filterKeywords.push(keyword);
        
        // Save to storage
        await chrome.storage.local.set({ filterKeywords });
        
        console.log('[Twitter Filter] ⚡ Quick block added:', keyword);
        
        // Show success feedback
        button.innerHTML = `
          <div style="
            display: flex;
            align-items: center;
            gap: 4px;
            background: #10b981;
            color: white;
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 14px;
            font-weight: 500;
          ">
            <span style="font-size: 16px;">✅</span>
            <span>${t('blocked', 'Blocked!')}</span>
          </div>
        `;
        
        // Yerel filtrelemeyi hemen uygula
        quickBlockImmediateRefresh();
        
        // UI feedback sonrası butonu gizle
        setTimeout(() => {
          hideQuickBlockButton();
          
          // Arka plana da senkronize mesaj gönder
          chrome.runtime.sendMessage({ action: 'settingsChanged' }).catch(() => {});
        }, 500); // Biraz daha uzun çünkü feedback gösteriyoruz
      }
      
      // Clear selection only if necessary (prevent green tick issue)
      setTimeout(() => {
        // Only clear if there's no user interaction happening
        if (!document.querySelector(':hover') || document.querySelector('#twitter-filter-quick-block:hover')) {
          window.getSelection().removeAllRanges();
        }
      }, 500); // Longer delay to avoid interfering with selection
    };
  }
  
  function hideQuickBlockButton() {
    clearTimeout(window.quickBlockShowTimeout);
    isQuickBlockVisible = false;
    if (quickBlockButton) {
      quickBlockButton.style.opacity = '0';
      quickBlockButton.style.transform = 'translateY(5px)';
      quickBlockButton.style.pointerEvents = 'none';
      
      setTimeout(() => {
        if (quickBlockButton && !isQuickBlockVisible) {
          quickBlockButton.style.display = 'none';
        }
      }, 200);
    }
  }

  // Clean up quick block buttons when needed
  function cleanupQuickBlockButtons() {
    // Remove orphaned user buttons
    const orphanedUserButtons = document.querySelectorAll('.twitter-filter-user-quick-block');
    orphanedUserButtons.forEach(button => {
      if (!button.parentElement || !document.contains(button.parentElement)) {
        button.remove();
      }
    });
    
    // Remove orphaned group buttons
    const orphanedGroupButtons = document.querySelectorAll('.twitter-filter-group-quick-block');
    orphanedGroupButtons.forEach(button => {
      if (!button.parentElement || !document.contains(button.parentElement)) {
        button.remove();
      }
    });
    
    // Clean up duplicate or stuck overlays
    const overlays = document.querySelectorAll('.twitter-filter-overlay');
    overlays.forEach(overlay => {
      const tweet = overlay.parentElement;
      if (tweet) {
        // Check if this tweet should still be hidden
        const tweetText = tweet.textContent || '';
        const shouldBeHidden = filterKeywords.some(keyword => 
          tweetText.toLowerCase().includes(keyword.toLowerCase())
        ) || blockedCommunities.some(community => 
          tweetText.toLowerCase().includes(community.toLowerCase())
        );
        
        // If tweet shouldn't be hidden anymore, remove overlay
        if (!shouldBeHidden) {
          overlay.remove();
          tweet.style.display = '';
          tweet.classList.remove('twitter-filter-hidden');
        }
      }
    });
  }
  
  // Listen for text selection with better handling
  let selectionTimeout;
  
  function handleSelection() {
    const selection = window.getSelection();
    const selectedText = selection.toString().trim();
    
    // Check if text is selected and valid
    if (selectedText && selectedText.length > 0 && selectedText.length < 100) {
      // Get selection range
      if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        
        // Check if selection is within a tweet
        const container = range.commonAncestorContainer;
        const element = container.nodeType === Node.TEXT_NODE ? container.parentElement : container;
        const tweet = element.closest('[data-testid="tweet"], article[role="article"]');
        
        if (tweet && rect.width > 0 && rect.height > 0) {
          // Show button at selection position
          showQuickBlockButton(
            selectedText, 
            rect.left + rect.width / 2, 
            rect.top
          );
          return;
        }
      }
    }
    
    // Hide if no valid selection
    hideQuickBlockButton();
  }
  
  // Handle text selection events with improved cleanup
  document.addEventListener('mouseup', (e) => {
    // Don't interfere if clicking on any quick block button
    if (e.target.closest('#twitter-filter-quick-block') || 
        e.target.closest('.twitter-filter-user-quick-block') ||
        e.target.closest('.twitter-filter-group-quick-block')) {
      return;
    }
    
    // Allow natural text selection to complete first
    clearTimeout(selectionTimeout);
    
    // Check selection after allowing natural selection behavior
    selectionTimeout = setTimeout(() => {
      // Only handle if there's actually a selection or need to hide button
      const hasSelection = window.getSelection().toString().trim().length > 0;
      const buttonVisible = isQuickBlockVisible;
      
      if (hasSelection || buttonVisible) {
        handleSelection();
      }
    }, 100); // Longer delay to allow selection to complete
  });
  
  // Also check on selection change (for keyboard selection) - less aggressive
  document.addEventListener('selectionchange', () => {
    // Don't interfere too much with natural selection behavior
    clearTimeout(selectionTimeout);
    
    // Only handle if selection is stable (not rapidly changing)
    selectionTimeout = setTimeout(() => {
      const selection = window.getSelection();
      const selectedText = selection.toString().trim();
      
      // Only handle significant selections or when hiding button
      if (selectedText.length > 2 || (selectedText.length === 0 && isQuickBlockVisible)) {
        handleSelection();
      }
    }, 300); // Even longer delay for selection change events
  });
  
  // Hide button on scroll and add buttons to newly loaded content
  let scrollTimeout;
  let scrollAddButtonsTimeout;
  document.addEventListener('scroll', () => {
    if (isQuickBlockVisible) {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        hideQuickBlockButton();
      }, 150);
    }
    
    // Add quick block buttons to newly loaded tweets on scroll
    clearTimeout(scrollAddButtonsTimeout);
    scrollAddButtonsTimeout = setTimeout(() => {
      try {
        addQuickBlockButtons();
      } catch (error) {
        console.warn('[Twitter Filter] Scroll quick block buttons error:', error);
      }
    }, 300);
  }, true);
  
  // Hide on click outside but allow text selection
  document.addEventListener('mousedown', (e) => {
    // Only hide if clicking outside our buttons AND not attempting text selection
    if (!e.target.closest('#twitter-filter-quick-block') && 
        !e.target.closest('.twitter-filter-user-quick-block') &&
        !e.target.closest('.twitter-filter-group-quick-block')) {
      
      // Check if user is starting a text selection (don't interfere)
      const isTextSelectionStart = e.detail === 1 && !e.target.onclick && 
                                   (e.target.tagName === 'SPAN' || e.target.tagName === 'DIV' || 
                                    e.target.tagName === 'P' || e.target.nodeType === Node.TEXT_NODE);
      
      if (!isTextSelectionStart) {
        hideQuickBlockButton();
      }
    }
  });

  // Add quick block buttons periodically (more frequent for better UX)
  setInterval(() => {
    try {
      addQuickBlockButtons();
      cleanupQuickBlockButtons();
    } catch (error) {
      console.warn('[Twitter Filter] Quick block buttons maintenance error:', error);
    }
  }, 1000); // 1 saniyede bir kontrol et (2 saniye yerine)

  // === QUICK BLOCK IMMEDIATE REFRESH ===
  function quickBlockImmediateRefresh() {
    try {
      console.log('[Twitter Filter] 🚀 QuickBlock refresh starting...');
      
      // 1. Get current keywords for immediate check
      const currentFilterKeywords = [...filterKeywords];
      const currentBlockedCommunities = [...blockedCommunities];
      
      // 2. Process tweets - hide new matches and show unblocked ones
      const tweets = document.querySelectorAll('[data-testid="tweet"], article[role="article"]');
      const alreadyHiddenTweets = new Set();
      let quickBlockShownCount = 0;
      let quickBlockHiddenCount = 0;
      
      tweets.forEach(tweet => {
        const tweetText = tweet.textContent || '';
        const tweetTextLower = tweetText.toLowerCase();
        
        // Check if tweet contains any of the current keywords/communities
        const matchedKeywords = currentFilterKeywords.filter(keyword => 
          tweetTextLower.includes(keyword.toLowerCase())
        );
        
        const matchedCommunities = currentBlockedCommunities.filter(community =>
          tweetTextLower.includes(community.toLowerCase())
        );
        
        // IMPORTANT: Also check for ads to prevent ads from showing when user blocks are applied
        const adCheck = isAdvertisement(tweet);
        const isAd = adCheck.isAd;
        
        const shouldBeHidden = matchedKeywords.length > 0 || matchedCommunities.length > 0 || isAd;
        const isCurrentlyHidden = tweet.dataset.twitterFilterHidden === 'true';
        
        if (shouldBeHidden && !isCurrentlyHidden) {
          // Tweet should be hidden but isn't - hide it
          let filterType, detectedKeywords, reason;
          
          if (isAd) {
            filterType = 'ad';
            detectedKeywords = [adCheck.reason || 'Advertisement'];
            reason = t('advertisement_detected', 'Advertisement detected');
            console.log('[Twitter Filter] 🚫 QuickBlock: Hiding ad tweet');
          } else if (matchedKeywords.length > 0) {
            filterType = 'text';
            detectedKeywords = matchedKeywords;
            reason = t('text_contains_blocked_keywords', 'Text contains blocked keywords');
            console.log('[Twitter Filter] 🚫 QuickBlock: Hiding tweet:', detectedKeywords);
          } else {
            filterType = 'community';
            detectedKeywords = matchedCommunities;
            reason = t('blocked_community_content', 'Blocked community content');
            console.log('[Twitter Filter] 🚫 QuickBlock: Hiding tweet:', detectedKeywords);
          }
          
          hideTweet(tweet, reason, filterType, detectedKeywords);
          quickBlockHiddenCount++;
        } else if (!shouldBeHidden && isCurrentlyHidden) {
          // Tweet shouldn't be hidden but is - show it
          showTweet(tweet);
          console.log('[Twitter Filter] 👁️ QuickBlock: Showing unblocked tweet');
          quickBlockShownCount++;
        } else if (isCurrentlyHidden) {
          // Tweet is correctly hidden, preserve its state
          alreadyHiddenTweets.add(tweet);
          console.log('[Twitter Filter] 🔒 QuickBlock: Preserving correctly hidden tweet:', tweet.textContent?.substring(0, 50) + '...');
        }
      });
      
      if (debugMode) {
        console.log('[Twitter Filter] 📊 QuickBlock filtering stats:', {
          processed: tweets.length,
          hidden: quickBlockHiddenCount,
          shown: quickBlockShownCount,
          preserved: alreadyHiddenTweets.size
        });
      }
      
      // 3. Then trigger full re-analysis in the background (with protection for already hidden tweets)
      setTimeout(() => {
        // Clear caches
        invalidateDOMCache();
        ocrAnalysisCache.clear();
        videoAnalysisCache.clear();
        
        // Mark only non-hidden tweets for re-processing
        document.querySelectorAll('[data-twitter-filter-processed="true"]').forEach(tweet => {
          // Don't reprocess already hidden tweets
          if (!alreadyHiddenTweets.has(tweet)) {
            tweet.dataset.twitterFilterProcessed = 'false';
            delete tweet.dataset.twitterFilterAnalysis;
          }
        });
        
        // Process only non-hidden tweets with full analysis
        processTweets();
      }, 50);
      
      if (debugMode) {
        console.log('[Twitter Filter] 🚀 QuickBlock immediate refresh completed');
      }
    } catch (e) {
      console.warn('[Twitter Filter] QuickBlock immediate refresh error:', e);
    }
  }

    // MANUAL PROFILE ANALYSIS FEATURES - DISABLED (Now using automatic background analysis)
  // This code is kept for reference but disabled since we now use automatic analysis

  // REAL-TIME USER TRACKING FEATURES
  
  // Cache for user tracking
  const userTrackingCache = new Map();
  const USER_TRACKING_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days
  
  // Real-time user behavior scores
  const realtimeUserScores = new Map();
  const realtimeUserKeywordHistory = new Map();
  
  // Trigger real-time user tracking when keyword detected
  async function triggerRealTimeUserTracking(handle, detectedKeywords) {
    try {
      const cacheKey = handle.toLowerCase();
      const now = Date.now();
      
      // Get or create user tracking data
      let userTrackingData = userTrackingCache.get(cacheKey);
      if (!userTrackingData) {
        userTrackingData = {
          handle: handle,
          firstDetected: now,
          lastActivity: now,
          keywordDetections: 0,
          detectedKeywords: new Set(),
          tweetCount: 0,
          isBeingTracked: true
        };
        userTrackingCache.set(cacheKey, userTrackingData);
        console.log('[Twitter Filter] 👀 Yeni kullanıcı takibe alındı:', handle);
      }

      // Update tracking data
      userTrackingData.lastActivity = now;
      userTrackingData.keywordDetections++;
      userTrackingData.tweetCount++;
      
      // Ensure detectedKeywords is a Set
      if (!userTrackingData.detectedKeywords || !(userTrackingData.detectedKeywords instanceof Set)) {
        userTrackingData.detectedKeywords = new Set();
      }
      
      // Add detected keywords safely
      if (Array.isArray(detectedKeywords)) {
        detectedKeywords.forEach(keyword => userTrackingData.detectedKeywords.add(keyword));
      } else if (detectedKeywords) {
        userTrackingData.detectedKeywords.add(detectedKeywords);
      }

      // Calculate real-time ratio
      const keywordRatio = userTrackingData.keywordDetections / userTrackingData.tweetCount;
      const trackingDuration = now - userTrackingData.firstDetected;
      const hoursSinceFirst = trackingDuration / (1000 * 60 * 60);

      console.log('[Twitter Filter] 📊 Real-time kullanıcı takibi:', {
        handle,
        detections: userTrackingData.keywordDetections,
        tweets: userTrackingData.tweetCount,
        ratio: keywordRatio.toFixed(2),
        hours: hoursSinceFirst.toFixed(1),
        keywords: Array.from(userTrackingData.detectedKeywords)
      });

      // Aggressive blocking logic - faster than profile analysis
      const settings = await chrome.storage.local.get(['keywordManyacThreshold', 'profileScanRatio', 'minTweetsForAnalysis']);
      const threshold = Math.max(2, (settings.keywordManyacThreshold || 3) - 1); // More aggressive
      const ratioThreshold = Math.max(0.2, (settings.profileScanRatio || 0.3) - 0.1); // Lower threshold
      const minTweets = Math.max(5, (settings.minTweetsForAnalysis || 10) - 5); // Fewer tweets needed for real-time

      // Check for immediate blocking
      if (userTrackingData.keywordDetections >= threshold || 
          (userTrackingData.tweetCount >= minTweets && keywordRatio >= ratioThreshold)) {
        
        console.log('[Twitter Filter] 🚫 Real-time blok tetiklendi:', {
          handle,
          reason: userTrackingData.keywordDetections >= threshold ? 'detection_threshold' : 'ratio_threshold',
          detections: userTrackingData.keywordDetections,
          threshold,
          ratio: keywordRatio,
          ratioThreshold
        });

        // Send blocking request to background
        chrome.runtime.sendMessage({
          action: 'profileAnalysisComplete',
          handle: handle,
          totalTweets: userTrackingData.tweetCount,
          totalKeywordMatches: userTrackingData.keywordDetections,
          analysisRatio: keywordRatio,
          foundKeywords: Array.from(userTrackingData.detectedKeywords),
          analysisType: 'realtime_tracking'
        });

        // Remove from tracking after blocking
        userTrackingCache.delete(cacheKey);
      }

    } catch (error) {
      console.error('[Twitter Filter] ❌ Real-time kullanıcı takibi hatası:', error);
    }
  }

  // Enhanced tracking for users across multiple tweets
  function enhanceUserTracking(handle, tweetElement) {
    try {
      const cacheKey = handle.toLowerCase();
      let userTrackingData = userTrackingCache.get(cacheKey);
      
      if (!userTrackingData) {
        // User not being tracked yet, skip enhancement
        return;
      }

      // Ensure detectedKeywords is a Set (safety check)
      if (!userTrackingData.detectedKeywords || !(userTrackingData.detectedKeywords instanceof Set)) {
        userTrackingData.detectedKeywords = new Set();
      }

      // Track this tweet even if no keywords (for ratio calculation)
      userTrackingData.tweetCount++;
      userTrackingData.lastActivity = Date.now();

      console.log('[Twitter Filter] 📈 User tracking enhanced:', {
        handle,
        totalTweets: userTrackingData.tweetCount,
        keywordTweets: userTrackingData.keywordDetections,
        ratio: (userTrackingData.keywordDetections / userTrackingData.tweetCount).toFixed(2)
      });

    } catch (error) {
      console.warn('[Twitter Filter] ⚠️ User tracking enhancement error:', error);
    }
  }

  // Clean old tracking entries
  function cleanUserTrackingCache() {
    const now = Date.now();
    const expiredKeys = [];
    
    for (const [key, entry] of userTrackingCache.entries()) {
      if (now - entry.lastActivity > USER_TRACKING_DURATION) {
        expiredKeys.push(key);
      }
    }
    
    expiredKeys.forEach(key => userTrackingCache.delete(key));
    
    if (expiredKeys.length > 0) {
      console.log('[Twitter Filter] 🧹 User tracking cache temizlendi:', expiredKeys.length, 'eski kayıt');
    }
  }

  // Periodic tracking cleanup
  setInterval(cleanUserTrackingCache, 60 * 60 * 1000); // Every hour

  // END OF REAL-TIME USER TRACKING FEATURES
  })();