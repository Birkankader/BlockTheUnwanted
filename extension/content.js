// Twitter Content Filter - Enhanced Content Script with OCR and Speech-to-Text
(function() {
  'use strict';
  
  console.log('[Twitter Filter] Content script starting...');

  // Wait for all scripts to load, then check analyzers
  function waitForAnalyzers() {
    return new Promise((resolve) => {
      let attempts = 0;
      const maxAttempts = 100; // Increased timeout for OCR loading
      
      function check() {
        attempts++;
        console.log(`[Twitter Filter] Checking analyzers (attempt ${attempts}/${maxAttempts})`);
        
        const hasLocal = !!window.LocalContentAnalyzer;
        const hasPremium = !!window.PremiumContentAnalyzer;
        const hasTesseract = typeof Tesseract !== 'undefined';
        const hasFaceApi = typeof faceapi !== 'undefined';
        
        console.log('[Twitter Filter] Library status:', {
          LocalContentAnalyzer: hasLocal,
          PremiumContentAnalyzer: hasPremium,
          Tesseract: hasTesseract,
          faceapi: hasFaceApi
        });
        
        // Only require the analyzer classes to be loaded
        if (hasLocal && hasPremium) {
          console.log('[Twitter Filter] Analyzer classes loaded, initializing...');
          
          // Initialize the analyzers
          try {
            window.localContentAnalyzer = new window.LocalContentAnalyzer();
            window.premiumContentAnalyzer = new window.PremiumContentAnalyzer();
            console.log('[Twitter Filter] Analyzers instantiated successfully');
            resolve(true);
          } catch (error) {
            console.error('[Twitter Filter] Failed to instantiate analyzers:', error);
            resolve(false);
          }
        } else if (attempts >= maxAttempts) {
          console.error('[Twitter Filter] Timeout waiting for analyzer classes');
          console.error('[Twitter Filter] Final status - Local:', hasLocal, 'Premium:', hasPremium);
          resolve(false);
        } else {
          setTimeout(check, 200);
        }
      }
      
      check();
    });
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
  });

  let filterKeywords = []; // Start with empty keywords list
  let blockedCommunities = [];
  let filteringEnabled = true;
  let debugMode = true;
  let filteredCount = 0;
  let observer = null;
  let ocrAnalysisCache = new Map();
  let videoAnalysisCache = new Map();
  let confidenceThreshold = 0.8; // Default 80%
  let ocrEnabled = true;
  let speechToTextEnabled = true;
  let textFiltering = true;
  let communityFiltering = true;
  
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
        'serverUrl'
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
      
      // Map settings properly - use both old and new setting names for compatibility
      textFiltering = result.textFiltering !== false;
      ocrEnabled = result.ocrEnabled !== false && result.ocrFiltering !== false;
      speechToTextEnabled = result.speechToTextEnabled !== false && result.videoFiltering !== false;
      communityFiltering = result.communityFiltering !== false;
      
      if (debugMode) {
        console.log('[Twitter Filter] Available analyzers check:', {
          localAnalyzer: !!window.localContentAnalyzer,
          premiumAnalyzer: !!window.premiumContentAnalyzer,
          tesseractLoaded: typeof Tesseract !== 'undefined',
          faceApiLoaded: typeof faceapi !== 'undefined'
        });
      }
      
      // Force free tier initialization if no premium settings
      const forcedSettings = {
        ...result,
        premiumTier: result.premiumTier || false,
        openaiApiKey: result.openaiApiKey || ''
      };
      
      // Initialize appropriate analyzer tier
      await initializeAnalyzer(forcedSettings);
      
      if (debugMode) {
        const analyzerInfo = currentAnalyzer?.getAnalyzerInfo() || { type: 'none', tier: 'text-only' };
        console.log('[Twitter Filter] Settings loaded:', { 
          filterKeywords, 
          blockedCommunities,
          filteringEnabled, 
          confidenceThreshold,
          ocrEnabled,
          speechToTextEnabled,
          tier: analyzerInfo.tier,
          analyzerStatus: analyzerInfo.status,
          analyzer: analyzerInfo.type
        });
      }
    } catch (error) {
      console.error('[Twitter Filter] Error loading settings:', error);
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
  function containsBlockedKeyword(text) {
    if (!text || filterKeywords.length === 0) return false;
    
    const lowerText = text.toLowerCase();
    return filterKeywords.some(keyword => 
      lowerText.includes(keyword.toLowerCase())
    );
  }

  // Check if tweet is from a blocked community
  function isFromBlockedCommunity(tweetElement) {
    if (blockedCommunities.length === 0) return { blocked: false };
    
    try {
      if (debugMode) {
        console.log('[Twitter Filter] Checking community for tweet:', tweetElement);
        console.log('[Twitter Filter] Blocked communities:', blockedCommunities);
      }
      
      // Look for community name above profile name (like "Oyuncuların Merkezi" in screenshot)
      // This appears in the header area before the user's display name
      const headerSelectors = [
        '[data-testid="socialContext"]',  // Primary social context element
        '.css-1dbjc4n',                   // Common Twitter container class
        'div[dir="ltr"]',                 // Left-to-right text containers
        'span',                           // Text spans that might contain community names
        '[role="link"]'                   // Clickable community elements
      ];
      
      // Check each header area for community names
      for (const selector of headerSelectors) {
        const elements = tweetElement.querySelectorAll(selector);
        for (const element of elements) {
          const elementText = (element.textContent || '').trim();
          
          // Skip empty elements and very long text (likely tweet content)
          if (!elementText || elementText.length > 100) continue;
          
          for (const community of blockedCommunities) {
            const communityLower = community.toLowerCase();
            const elementLower = elementText.toLowerCase();
            
            // Clean community name (remove Community- prefix if exists)
            const cleanCommunity = community.startsWith('Community-') ? 
              community.substring(10) : community;
            const cleanCommunityLower = cleanCommunity.toLowerCase();
            
            // Check for exact match or contains match
            if (elementText === community || 
                elementText === cleanCommunity ||
                elementLower.includes(communityLower) || 
                elementLower.includes(cleanCommunityLower)) {
              
              if (debugMode) {
                console.log('[Twitter Filter] Found community above profile name:', community, 'in element:', elementText);
              }
              return { blocked: true, reason: `Community: ${community}`, type: 'header-community' };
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
            const cleanCommunity = community.startsWith('Community-') ? 
              community.substring(10) : community;
            const cleanCommunityLower = cleanCommunity.toLowerCase();
            
            if (elementLower.includes(communityLower) || elementLower.includes(cleanCommunityLower)) {
              if (debugMode) {
                console.log('[Twitter Filter] Found community before username:', community, 'in:', elementText, 'before:', nextText);
              }
              return { blocked: true, reason: `Community: ${community}`, type: 'community-before-username' };
            }
          }
        }
      }
      
      // Simple check for tweets that appear after community posts
      // This handles reply threads and member posts following filtered community content
      const allTweets = document.querySelectorAll('[data-testid="tweet"]');
      const currentIndex = Array.from(allTweets).indexOf(tweetElement);
      
      if (currentIndex > 0) {
        // Check the immediately previous tweet for community content
        const prevTweet = allTweets[currentIndex - 1];
        if (prevTweet) {
          const prevText = prevTweet.textContent || '';
          
          // Check if previous tweet contains blocked community
          for (const community of blockedCommunities) {
            const communityLower = community.toLowerCase();
            const cleanCommunity = community.startsWith('Community-') ? 
              community.substring(10) : community;
            const cleanCommunityLower = cleanCommunity.toLowerCase();
            
            if (prevText.toLowerCase().includes(communityLower) || 
                prevText.toLowerCase().includes(cleanCommunityLower)) {
              
              // Check if current tweet has connection indicators
              const currentText = tweetElement.textContent || '';
              if (currentText.includes('Member') || 
                  currentText.includes('@') ||
                  currentText.length < 500) { // Likely a reply/short response
                
                if (debugMode) {
                  console.log('[Twitter Filter] Found tweet after community post:', community);
                  console.log('[Twitter Filter] Previous tweet:', prevText.substring(0, 100));
                  console.log('[Twitter Filter] Current tweet:', currentText.substring(0, 100));
                }
                return { blocked: true, reason: `Following Community: ${community}`, type: 'after-community' };
              }
            }
          }
        }
      }
      
      // Enhanced Member tweet detection with aggressive filtering
      const tweetText = tweetElement.textContent || '';
      if (tweetText.includes('Member')) {
        if (debugMode) {
          console.log('[Twitter Filter] 🔍 MEMBER BADGE DETECTED - Analyzing tweet:', tweetText.substring(0, 150));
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
            console.log(`[Twitter Filter] Checking previous tweet ${i}:`, prevText.substring(0, 100));
          }
          
          // Check if any previous tweet contains blocked community
          for (const community of blockedCommunities) {
            const communityLower = community.toLowerCase();
            const cleanCommunity = community.startsWith('Community-') ? 
              community.substring(10) : community;
            const cleanCommunityLower = cleanCommunity.toLowerCase();
            
            if (prevText.toLowerCase().includes(communityLower) || 
                prevText.toLowerCase().includes(cleanCommunityLower)) {
              
              if (debugMode) {
                console.log('[Twitter Filter] 🎯 FOUND COMMUNITY IN PREVIOUS TWEET:', community);
                console.log('[Twitter Filter] 🚫 BLOCKING MEMBER TWEET');
              }
              
              return { blocked: true, reason: `Member following ${community}`, type: 'member-after-community' };
            }
          }
          
          // Also check if previous tweet has filter overlay (was already filtered)
          const hasFilterOverlay = prevTweet.querySelector('.twitter-filter-overlay') ||
                                  prevTweet.classList.contains('twitter-filter-hidden') ||
                                  prevTweet.style.display === 'none';
          
          if (hasFilterOverlay && i === currentIndex - 1) {
            if (debugMode) {
              console.log('[Twitter Filter] 🚫 BLOCKING MEMBER TWEET - Previous tweet was filtered');
            }
            return { blocked: true, reason: 'Member following filtered content', type: 'member-after-filtered' };
          }
        }
        
        if (debugMode) {
          console.log('[Twitter Filter] ✅ Member tweet passed - no community context found');
        }
      }
      
      // Check for direct community links in the tweet
      const linkElements = tweetElement.querySelectorAll('a');
      for (const link of linkElements) {
        const href = link.getAttribute('href') || '';
        if (href.includes('/i/communities/')) {
          const communityId = href.match(/\/i\/communities\/(\d+)/);
          if (communityId) {
            const communityIdentifier = `Community-${communityId[1]}`;
            if (blockedCommunities.includes(communityIdentifier)) {
              if (debugMode) {
                console.log('[Twitter Filter] Found blocked community by ID:', communityIdentifier);
              }
              return { blocked: true, reason: `Community ID: ${communityId[1]}`, type: 'community-link' };
            }
          }
        }
      }
      
      // Final fallback: If this tweet has "Member" and there are blocked communities, 
      // check if it's likely a community member post
      const fullText = tweetElement.textContent || '';
      if (fullText.includes('Member') && blockedCommunities.length > 0) {
        // Simple heuristic: if it's a short tweet with Member badge, likely a community reply
        if (fullText.length < 300) {
          if (debugMode) {
            console.log('[Twitter Filter] 🔍 FALLBACK: Short Member tweet detected, blocking as precaution');
          }
          return { blocked: true, reason: 'Member post (precautionary block)', type: 'member-fallback' };
        }
      }
      
      return { blocked: false };
    } catch (error) {
      console.error('[Twitter Filter] Error checking community:', error);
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
    
    // Extract images for OCR analysis
    const images = tweetElement.querySelectorAll('img[src*="pbs.twimg.com"], img[src*="video_thumb"]');
    images.forEach(img => {
      if (img.src && !img.src.includes('profile_images')) {
        content.images.push(img.src);
        content.hasMedia = true;
      }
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
        containsText: result.ocrText?.length > 0 || false,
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

  // Hide tweet element with color-coded filter types
  function hideTweet(tweetElement, reason = 'Blocked keyword detected', filterType = 'text') {
    if (tweetElement.dataset.twitterFilterHidden === 'true') return;
    
    tweetElement.dataset.twitterFilterHidden = 'true';
    tweetElement.style.display = 'none';
    
    // Define colors and icons for different filter types
    const filterStyles = {
      text: {
        background: '#fef3c7', // Yellow
        border: '#fbbf24',
        borderLeft: '#f59e0b',
        iconColor: '#f59e0b',
        textColor: '#92400e',
        icon: '📝',
        label: 'Text Filter'
      },
      image: {
        background: '#dbeafe', // Blue
        border: '#60a5fa',
        borderLeft: '#3b82f6',
        iconColor: '#3b82f6',
        textColor: '#1e40af',
        icon: '🖼️',
        label: 'Image OCR'
      },
      video: {
        background: '#f3e8ff', // Purple
        border: '#a78bfa',
        borderLeft: '#8b5cf6',
        iconColor: '#8b5cf6',
        textColor: '#5b21b6',
        icon: '🎥',
        label: 'Video Analysis'
      },
      community: {
        background: '#fecaca', // Red
        border: '#f87171',
        borderLeft: '#ef4444',
        iconColor: '#ef4444',
        textColor: '#dc2626',
        icon: '👥',
        label: 'Community Block'
      }
    };
    
    const style = filterStyles[filterType] || filterStyles.text;
    
    // Create filtered message
    const filteredDiv = document.createElement('div');
    filteredDiv.className = 'twitter-filter-hidden';
    filteredDiv.innerHTML = `
      <div style="
        padding: 16px;
        margin: 8px 0;
        background: ${style.background};
        border: 1px solid ${style.border};
        border-left: 4px solid ${style.borderLeft};
        border-radius: 8px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      ">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 16px;">${style.icon}</span>
            <span style="color: ${style.textColor}; font-weight: 500; font-size: 14px;">${style.label}</span>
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
        <p style="margin: 8px 0 0 0; color: ${style.textColor}; font-size: 12px; opacity: 0.8;">${reason}</p>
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
    
    // Save only stats, never keywords
    saveStats();
    
    if (debugMode) {
      console.log(`[Twitter Filter] Tweet hidden by ${filterType}:`, reason);
    }
  }

  function showTweet(tweetElement) {
    if (tweetElement.dataset.twitterFilterHidden !== 'true') return;
    
    tweetElement.dataset.twitterFilterHidden = 'false';
    tweetElement.style.display = '';
    
    // Remove the hidden indicator
    const hiddenIndicator = tweetElement.parentNode?.querySelector('.twitter-filter-hidden');
    if (hiddenIndicator) {
      hiddenIndicator.remove();
    }
    
    if (debugMode) {
      console.log('[Twitter Filter] Tweet shown (filter disabled)');
    }
  }

  // Enhanced tweet processing with comprehensive content analysis
  async function processTweets() {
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
    
    const analysisPromises = tweets.map(async (tweet) => {
      if (tweet.dataset.twitterFilterProcessed === 'true') return null;
      
      tweet.dataset.twitterFilterProcessed = 'true';
      
      try {
        const content = await extractTweetContent(tweet);
        const analysisResults = [];
        
        // Community filtering check (highest priority) - only if enabled
        if (communityFiltering !== false) {
          const communityCheck = isFromBlockedCommunity(tweet);
          if (communityCheck.blocked) {
          analysisResults.push({
            type: 'community',
            matched: true,
            content: communityCheck.reason,
            reason: `Blocked ${communityCheck.reason}`,
            communityType: communityCheck.type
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
        
        // Text analysis (check if text filtering is enabled)
        if (content.text && textFiltering !== false) {
          const textMatch = containsBlockedKeyword(content.text);
          if (textMatch) {
            analysisResults.push({
              type: 'text',
              matched: true,
              content: content.text,
              reason: 'Direct text match'
            });
          }
        }
        
        // Image OCR analysis with user-configurable confidence filtering
        if (content.images.length > 0 && ocrEnabled) {
          if (debugMode) {
            console.log(`[Twitter Filter] 🔍 OCR ANALYSIS STARTING - Processing ${content.images.length} images`);
            console.log(`[Twitter Filter] OCR Settings:`, {
              ocrEnabled,
              textFiltering,
              filterKeywords: filterKeywords.length,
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
              analysisResults.push({
                type: 'image',
                matched: true,
                content: ocrResult.extractedText,
                reason: `OCR detected keywords: ${ocrResult.keywords.join(', ')} (${Math.round(ocrResult.confidence * 100)}% confidence)`,
                confidence: ocrResult.confidence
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
              analysisResults.push({
                type: 'video',
                matched: true,
                content: videoResult.transcript,
                reason: `Video analysis detected keywords: ${videoResult.keywords.join(', ')} (${Math.round(videoResult.confidence * 100)}% confidence)`,
                confidence: videoResult.confidence
              });
            }
          }
        }
        
        // Block tweet if any analysis found matches AND master filtering is enabled
        if (analysisResults.length > 0 && filteringEnabled) {
          const primaryReason = analysisResults[0];
          const additionalSources = analysisResults.length > 1 ? 
            ` (also found in ${analysisResults.slice(1).map(r => r.type).join(', ')})` : '';
          
          // Store the filter types that caused this tweet to be blocked
          const filterTypes = analysisResults.map(r => r.type);
          tweet.dataset.twitterFilterTypes = JSON.stringify(filterTypes);
          
          hideTweet(tweet, `${primaryReason.reason}${additionalSources}`, primaryReason.type);
          
          if (debugMode) {
            console.log('[Twitter Filter] 🔴 TWEET BLOCKED:', {
              tweet: tweet,
              analysisResults: analysisResults,
              content: content,
              filterTypes: filterTypes,
              masterFilterEnabled: filteringEnabled
            });
          }
        } else if (analysisResults.length > 0 && !filteringEnabled) {
          // Analysis found matches but master filtering is disabled
          if (debugMode) {
            console.log('[Twitter Filter] 🟡 ANALYSIS FOUND MATCHES BUT MASTER FILTER DISABLED:', {
              analysisResults: analysisResults.map(r => ({ type: r.type, reason: r.reason })),
              masterFilterEnabled: filteringEnabled
            });
          }
          // Ensure tweet is visible since master filtering is off
          if (tweet.dataset.twitterFilterHidden === 'true') {
            showTweet(tweet);
          }
        } else {
          // If no filters matched, ensure tweet is visible
          if (tweet.dataset.twitterFilterHidden === 'true') {
            showTweet(tweet);
          }
        }
        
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
  }

  // Initialize content filter
  async function initializeFilter() {
    console.log('[Twitter Filter] Starting filter initialization...');
    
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
    if (message.type === 'SETTINGS_UPDATED') {
      console.log('[Twitter Filter] Settings updated from popup:', message.settings);
      
      // Update local settings
      const newSettings = message.settings;
      filterKeywords = Array.isArray(newSettings.filterKeywords) ? newSettings.filterKeywords : [];
      blockedCommunities = Array.isArray(newSettings.blockedCommunities) ? newSettings.blockedCommunities : [];
      filteringEnabled = newSettings.filteringEnabled !== false;
      debugMode = newSettings.debugMode || false;
      confidenceThreshold = (newSettings.confidenceThreshold || 80) / 100; // Convert percentage to decimal
      
      // Map popup settings to content script variables
      textFiltering = newSettings.textFiltering !== false;
      ocrEnabled = newSettings.ocrEnabled || newSettings.ocrFiltering || false;
      speechToTextEnabled = newSettings.speechToTextEnabled || newSettings.videoFiltering || false;
      communityFiltering = newSettings.communityFiltering !== false;
      
      if (debugMode) {
        console.log('[Twitter Filter] Filter toggles updated:', {
          textFiltering,
          ocrEnabled,
          speechToTextEnabled,
          communityFiltering,
          filteringEnabled,
          masterFilterEnabled: filteringEnabled
        });
      }
      
      // Smart filtering update - only show tweets that should no longer be hidden
      document.querySelectorAll('[data-twitter-filter-hidden="true"]').forEach(tweet => {
        try {
          const filterTypes = JSON.parse(tweet.dataset.twitterFilterTypes || '[]');
          let shouldStillBeHidden = false;
          
          // Check if any of the filter types that caused this tweet to be hidden are still active
          if (filterTypes.includes('text') && textFiltering !== false) shouldStillBeHidden = true;
          if (filterTypes.includes('image') && ocrEnabled) shouldStillBeHidden = true;
          if (filterTypes.includes('video') && speechToTextEnabled) shouldStillBeHidden = true;
          if (filterTypes.includes('community') && communityFiltering !== false) shouldStillBeHidden = true;
          
          // If no active filters match the tweet's blocked reasons, show it
          if (!shouldStillBeHidden || !filteringEnabled) {
            showTweet(tweet);
          }
        } catch (error) {
          // If we can't parse the filter types, reset the tweet processing
          tweet.dataset.twitterFilterProcessed = 'false';
        }
      });
      
      // Clear processing flags for new content to be re-evaluated
      document.querySelectorAll('[data-twitter-filter-processed="true"]').forEach(tweet => {
        if (tweet.dataset.twitterFilterHidden !== 'true') {
          tweet.dataset.twitterFilterProcessed = 'false';
        }
      });
      
      // Re-process visible tweets with new settings
      processTweets();
      
      sendResponse({ success: true });
      return true;
    }
    
    switch (message.action) {
      case 'updateSettings':
        // Update all settings from popup
        const newSettings = message.settings;
        
        // Ensure filterKeywords is always an array
        filterKeywords = Array.isArray(newSettings.filterKeywords) ? newSettings.filterKeywords : [];
        blockedCommunities = Array.isArray(newSettings.blockedCommunities) ? newSettings.blockedCommunities : [];
        filteringEnabled = newSettings.filteringEnabled !== false;
        debugMode = newSettings.debugMode || false;
        confidenceThreshold = (newSettings.confidenceThreshold || 80) / 100; // Convert percentage to decimal
        ocrEnabled = newSettings.ocrEnabled !== false;
        speechToTextEnabled = newSettings.speechToTextEnabled !== false;
        
        console.log('[Twitter Filter] Settings updated from popup:', {
          filterKeywords,
          blockedCommunities,
          filteringEnabled,
          confidenceThreshold,
          ocrEnabled,
          speechToTextEnabled
        });
        
        // Smart filtering update - only show tweets that should no longer be hidden
        document.querySelectorAll('[data-twitter-filter-hidden="true"]').forEach(tweet => {
          try {
            const filterTypes = JSON.parse(tweet.dataset.twitterFilterTypes || '[]');
            let shouldStillBeHidden = false;
            
            // Map settings to current variables
            const currentTextFiltering = newSettings.textFiltering !== false;
            const currentOcrEnabled = newSettings.ocrEnabled !== false;
            const currentSpeechToTextEnabled = newSettings.speechToTextEnabled !== false;
            const currentCommunityFiltering = newSettings.communityFiltering !== false;
            
            // Check if any of the filter types that caused this tweet to be hidden are still active
            if (filterTypes.includes('text') && currentTextFiltering) shouldStillBeHidden = true;
            if (filterTypes.includes('image') && currentOcrEnabled) shouldStillBeHidden = true;
            if (filterTypes.includes('video') && currentSpeechToTextEnabled) shouldStillBeHidden = true;
            if (filterTypes.includes('community') && currentCommunityFiltering) shouldStillBeHidden = true;
            
            // If no active filters match the tweet's blocked reasons, show it
            if (!shouldStillBeHidden || !filteringEnabled) {
              showTweet(tweet);
            }
          } catch (error) {
            // If we can't parse the filter types, reset the tweet processing
            tweet.dataset.twitterFilterProcessed = 'false';
          }
        });
        
        // Clear processing flags for new content to be re-evaluated
        document.querySelectorAll('[data-twitter-filter-processed="true"]').forEach(tweet => {
          if (tweet.dataset.twitterFilterHidden !== 'true') {
            tweet.dataset.twitterFilterProcessed = 'false';
          }
        });
        
        // Process visible tweets with new settings
        processTweets();
        
        sendResponse({ success: true });
        break;
        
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
        break;
        
      case 'debugCommunities':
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
    saveStats();
  }, 30000);

})();