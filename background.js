// Block The Unwanted - Background Service Worker

// Note: Tesseract.js is no longer imported here. It runs in the offscreen document.

// User Analysis Queue
const USER_ANALYSIS_QUEUE = new Set();
let isAnalyzingUsers = false;

// Enhanced initialization with keyword protection
chrome.runtime.onInstalled.addListener(async function(details) {
  console.log('Block The Unwanted installed/updated:', details.reason);
  
  if (details.reason === 'install') {
    // First installation
    chrome.storage.local.set({
      filterKeywords: [],
      filteringEnabled: true,
      debugMode: false,
      filteredCount: 0,
      ocrEnabled: true,
      speechToTextEnabled: true,
      confidenceThreshold: 80, // Default 80% confidence threshold
      // User behavior analysis settings
      userAnalysisEnabled: true,
      userAnalysisKeywords: [], // Separate keywords for user analysis
      keywordManyacThreshold: 3, // Keyword score threshold for auto-block
      profileScanRatio: 0.3, // 30% of tweets containing keywords = maniac
      minTweetsForAnalysis: 10, // Minimum tweets to analyze before blocking
      userScores: {}, // { "@handle": score }
      blockedUsers: [], // ["@handle1", "@handle2"]
      profileStats: {}, // { "@handle": { keyword_count, total_tweets, ratio } }
      userNotes: {}, // { "@handle": { note: "text", createdAt: timestamp, updatedAt: timestamp } }
      performanceStats: {
        processingTime: '0ms',
        cpuUsage: '< 1%',
        performanceScore: 'Excellent'
      },
      lastVersion: chrome.runtime.getManifest().version
    });
    
    // Initial keyword backup
    await backupKeywords();
    console.log('[Background] ✅ Initial installation completed with keyword backup');
  } else if (details.reason === 'update') {
    // Extension update - restore keywords if needed
    console.log('[Background] 🔄 Extension updated, restoring keywords...');
    await restoreKeywordsIfNeeded();
    await backupKeywords(); // Backup after update
  }
  
  // Clean expired cache data
  await cleanExpiredCacheData();
});


// =================================================================
// Offscreen Document OCR Service
// =================================================================

const OFFSCREEN_DOCUMENT_PATH = 'offscreen.html';
let creating; // A global promise to act as a mutex for creation

async function setupOffscreenDocument() {
  // Return early if a document is already active.
  if (await chrome.offscreen.hasDocument()) {
    return;
  }

  // If creation is already in progress, wait for it to complete.
  if (creating) {
    await creating;
    return;
  }

  // Create the document, storing the promise in the global `creating` variable.
  try {
    creating = chrome.offscreen.createDocument({
      url: OFFSCREEN_DOCUMENT_PATH,
      reasons: ['DOM_PARSER'],
      justification: 'Perform OCR using Tesseract.js.',
    });
    await creating;
  } catch (error) {
    console.error(`Error creating offscreen document: ${error.message}`);
    throw error;
  } finally {
    // Once creation is complete, clear the promise.
    creating = null;
  }
}

async function performOcrViaOffscreen(imageUrl) {
    console.log('[Background] performOcrViaOffscreen', imageUrl);
    await setupOffscreenDocument();
  
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        console.log('[Background] OCR operation timed out');
        chrome.runtime.onMessage.removeListener(messageHandler);
        reject(new Error('OCR operation timed out after 30 seconds.'));
      }, 30000);

      const requestId = `ocr_${Date.now()}_${Math.random()}`;
      console.log('[Background] Created OCR request with ID:', requestId);

      // Create a unique message handler for this request
      const messageHandler = (message, sender, sendResponse) => {
        console.log('[Background] Received message:', message);
        if (message.action === 'ocrResponse' && message.requestId === requestId) {
          console.log('[Background] OCR response received for request:', requestId, message);
          chrome.runtime.onMessage.removeListener(messageHandler);
          clearTimeout(timeout);
          
          if (message.error) {
            console.log('[Background] OCR error:', message.error);
            reject(new Error(message.error));
          } else {
            console.log('[Background] OCR success:', message.result);
            resolve(message.result);
          }
        }
      };

      // Add listener for the response
      chrome.runtime.onMessage.addListener(messageHandler);

      // Send message to offscreen document
      console.log('[Background] Sending OCR request to offscreen document');
      chrome.runtime.sendMessage({
        target: 'offscreen',
        action: 'recognize',
        imageUrl: imageUrl,
        requestId: requestId
      }).catch(error => {
        console.error('[Background] Failed to send message to offscreen:', error);
        chrome.runtime.onMessage.removeListener(messageHandler);
        clearTimeout(timeout);
        reject(new Error(error.message || 'Failed to send message to offscreen document'));
      });
    });
}

// =================================================================
// OpenAI API integration
async function analyzeImageWithOpenAI(imageUrl, keywords, apiKey) {
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: `You are an OCR text detection system. Analyze the image and extract all visible text. Then check if any of these keywords appear in the text: ${keywords.join(', ')}. Respond with JSON: {"extractedText": "text found", "detectedKeywords": ["keyword1"], "confidence": 0.9}`
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Extract all text from this image and check for the specified keywords."
              },
              {
                type: "image_url",
                image_url: {
                  url: imageUrl
                }
              }
            ]
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 500
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    return JSON.parse(data.choices[0].message.content);
  } catch (error) {
    console.error('OpenAI OCR analysis failed:', error);
    return { extractedText: '', detectedKeywords: [], confidence: 0 };
  }
}

async function analyzeVideoWithOpenAI(videoUrl, keywords, apiKey) {
  // For video analysis, we'd need to extract audio first
  // This is a simplified implementation
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are analyzing video content. Based on the video URL and metadata, determine if it likely contains any of these keywords: ${keywords.join(', ')}. Respond with JSON: {"transcript": "estimated content", "detectedKeywords": ["keyword1"], "confidence": 0.8}`
          },
          {
            role: "user",
            content: `Analyze this video URL for the specified keywords: ${videoUrl}`
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 300
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    return JSON.parse(data.choices[0].message.content);
  } catch (error) {
    console.error('OpenAI video analysis failed:', error);
    return { transcript: '', detectedKeywords: [], confidence: 0 };
  }
}


// Listen for messages from content scripts
const ACTION_HANDLERS = {
  /** Stats coming in from content script */
  updateStats ({ filteredCount, performanceStats }) {
    console.log('[Background] updateStats', filteredCount, performanceStats);
    return chrome.storage.local.set({ filteredCount, performanceStats });
  },

  /** Queue user for deferred analysis */
  queueUserForAnalysis ({ handle }) {
    console.log('[Background] 👤 Kullanıcı analiz kuyruğuna eklendi:', handle);
    if (!USER_ANALYSIS_QUEUE.has(handle)) {
      USER_ANALYSIS_QUEUE.add(handle);
      processUserAnalysisQueue();
    }
  },

  /** Individual tweet or profile score update */
  updateUserScore ({ handle, score, reason, detectedKeywords, tweetContent, isProfileAnalysis }) {
    updateUserScore(handle, score, reason, detectedKeywords, tweetContent, isProfileAnalysis);
  },

  /** Profile‑wide analysis finished */
  async profileAnalysisComplete ({ handle, totalTweets, totalKeywordMatches, analysisRatio }) {
    console.log('[Background] 📊 Profil analizi tamamlandı:', handle);
    await processProfileAnalysisResults(handle, totalTweets, totalKeywordMatches, analysisRatio);
  },

  /** Manual keyword backup via popup */
  async backupKeywords (_msg, _sender, sendResponse) {
    console.log('[Background] 💾 Manual keyword backup triggered');
    await backupKeywords();
    sendResponse({ success: true });
  },

  /** Manual expired‑cache cleanup */
  async cleanExpiredCache (_msg, _sender, sendResponse) {
    console.log('[Background] 🧹 Manual cache cleanup triggered');
    await cleanExpiredCacheData();
    sendResponse({ success: true });
  },

  /** OCR over an arbitrary image */
  async analyzeImage ({ imageUrl, keywords }, _sender, sendResponse) {
    try {
      const result = await performOCR(imageUrl, keywords);
      sendResponse(result);
    } catch (error) {
      sendResponse({ success: false, error: error.message });
    }
  },

  /** Transcription/analysis of user‑supplied video */
  async analyzeVideo ({ videoUrl, keywords }, _sender, sendResponse) {
    const { openaiApiKey } = await chrome.storage.local.get(['openaiApiKey']);
    if (!openaiApiKey) {
      sendResponse({ success: false, error: 'OpenAI API key not configured' });
      return;
    }
    try {
      const analysis = await analyzeVideoWithOpenAI(videoUrl, keywords, openaiApiKey);
      sendResponse({ success: true, analysis });
    } catch (error) {
      sendResponse({ success: false, error: error.message });
    }
  },

  /** OCR via offscreen document (local) */
  async localOcrRequest ({ imageUrl, keywords = [] }, _sender, sendResponse) {
    try {
      console.log('[Background] localOcrRequest', imageUrl);
      const result = await performOcrViaOffscreen(imageUrl);
      const extractedText = result?.data?.text?.trim() ?? '';
      const detectedKeywords = keywords.filter(k =>
        extractedText.toLowerCase().includes(k.toLowerCase())
      );
      sendResponse({
        success: true,
        extractedText,
        detectedKeywords,
        confidence: result?.data?.confidence ?? 0.8,
        shouldBlock: detectedKeywords.length > 0
      });
    } catch (error) {
      console.error('[Background] Error performing OCR via offscreen document:', error);
      sendResponse({ error: error.message });
    }
  },

  /** Fetch remote image & return as data URL */
  async fetchImageAsDataURL ({ imageUrl }, _sender, sendResponse) {
    try {
      console.log('[Background] fetchImageAsDataURL', imageUrl);
      const response = await fetch(imageUrl, { credentials: 'omit' });
      if (!response.ok) throw new Error(`Failed to fetch image: ${response.statusText}`);
      const blob = await response.blob();
      const reader = new FileReader();
      reader.onloadend = () => sendResponse({ dataUrl: reader.result });
      reader.onerror = () => sendResponse({ error: 'Failed to read blob as data URL' });
      reader.readAsDataURL(blob);
    } catch (error) {
      console.error('[Background] Error fetching image as data URL:', error);
      sendResponse({ error: error.message });
    }
  }
};

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  try {
    const { action } = message || {};
    console.log('[Background] Received message:', action, message);

    const handler = ACTION_HANDLERS[action];
    if (!handler) {
      console.warn('[Background] ⚠️ Unknown action received:', action);
      return; // No async response required
    }

    const maybePromise = handler(message, sender, sendResponse);
    // Keep port open if async work is pending
    return maybePromise instanceof Promise;
  } catch (err) {
    console.error('[Background] 💥 onMessage dispatcher failure', err);
  }
});

// =================================================================
// User Behavior Analysis System
// =================================================================

// 10-day cache expiry system for user analysis data
const CACHE_EXPIRY_DAYS = 10;
const CACHE_EXPIRY_MS = CACHE_EXPIRY_DAYS * 24 * 60 * 60 * 1000; // 10 days in milliseconds

// Backup keywords to prevent loss during updates
async function backupKeywords() {
  try {
    const result = await chrome.storage.local.get(['userAnalysisKeywords', 'filterKeywords']);
    const backup = {
      userAnalysisKeywords: result.userAnalysisKeywords || [],
      filterKeywords: result.filterKeywords || [],
      version: chrome.runtime.getManifest().version,
      backupDate: new Date().toISOString()
    };
    
    // Store backup in both local and sync storage for redundancy
    await chrome.storage.local.set({ keywordBackup: backup });
    
    try {
      await chrome.storage.sync.set({ keywordBackup: backup });
      console.log('[Background] ✅ Keywords backed up to sync storage');
    } catch (syncError) {
      console.warn('[Background] ⚠️ Sync storage backup failed, using local only:', syncError);
    }
    
    console.log('[Background] 💾 Keywords backed up:', backup);
  } catch (error) {
    console.error('[Background] ❌ Keyword backup failed:', error);
  }
}

// Restore keywords after version update
async function restoreKeywordsIfNeeded() {
  try {
    const currentVersion = chrome.runtime.getManifest().version;
    const result = await chrome.storage.local.get(['keywordBackup', 'userAnalysisKeywords', 'filterKeywords', 'lastVersion']);
    
    // Check if this is a version update
    if (result.lastVersion !== currentVersion && result.keywordBackup) {
      console.log('[Background] 🔄 Version update detected, restoring keywords');
      
      const backup = result.keywordBackup;
      const currentUserKeywords = result.userAnalysisKeywords || [];
      const currentFilterKeywords = result.filterKeywords || [];
      
      // Merge backed up keywords with current ones (avoid duplicates)
      const mergedUserKeywords = [...new Set([...currentUserKeywords, ...(backup.userAnalysisKeywords || [])])];
      const mergedFilterKeywords = [...new Set([...currentFilterKeywords, ...(backup.filterKeywords || [])])];
      
      await chrome.storage.local.set({
        userAnalysisKeywords: mergedUserKeywords,
        filterKeywords: mergedFilterKeywords,
        lastVersion: currentVersion
      });
      
      console.log('[Background] ✅ Keywords restored after version update:', {
        userKeywords: mergedUserKeywords.length,
        filterKeywords: mergedFilterKeywords.length
      });
    } else {
      // First time or same version, update lastVersion
      await chrome.storage.local.set({ lastVersion: currentVersion });
    }
  } catch (error) {
    console.error('[Background] ❌ Keyword restoration failed:', error);
  }
}

// Clean expired cache data (older than 10 days)
async function cleanExpiredCacheData() {
  try {
    const result = await chrome.storage.local.get(['userScores', 'profileStats']);
    let userScores = result.userScores || {};
    let profileStats = result.profileStats || {};
    let cleaned = false;
    
    const now = Date.now();
    
    // Clean user scores older than 10 days
    Object.keys(userScores).forEach(handle => {
      const stats = profileStats[handle];
      if (stats && stats.last_detected) {
        const lastDetected = new Date(stats.last_detected).getTime();
        if (now - lastDetected > CACHE_EXPIRY_MS) {
          delete userScores[handle];
          delete profileStats[handle];
          cleaned = true;
          console.log('[Background] 🧹 Expired user data cleaned:', handle);
        }
      } else if (stats && stats.first_detected) {
        // Fallback to first_detected if last_detected is missing
        const firstDetected = new Date(stats.first_detected).getTime();
        if (now - firstDetected > CACHE_EXPIRY_MS) {
          delete userScores[handle];
          delete profileStats[handle];
          cleaned = true;
          console.log('[Background] 🧹 Expired user data cleaned (by first_detected):', handle);
        }
      }
    });
    
    if (cleaned) {
      await chrome.storage.local.set({ userScores, profileStats });
      console.log('[Background] ✅ Cache cleanup completed');
    }
  } catch (error) {
    console.error('[Background] ❌ Cache cleanup failed:', error);
  }
}

// Process user analysis queue
async function processUserAnalysisQueue() {
  if (isAnalyzingUsers || USER_ANALYSIS_QUEUE.size === 0) {
    return;
  }
  
  isAnalyzingUsers = true;
  console.log(`[Background] 🔄 Kullanıcı analiz kuyruğu işleniyor, ${USER_ANALYSIS_QUEUE.size} kullanıcı var`);

  const handle = USER_ANALYSIS_QUEUE.values().next().value;
  USER_ANALYSIS_QUEUE.delete(handle);
  console.log(`[Background] 👤 Analiz ediliyor: ${handle}`);

  try {
    // Check if user analysis is enabled
    const { userAnalysisEnabled } = await chrome.storage.local.get(['userAnalysisEnabled']);
    if (!userAnalysisEnabled) {
      console.log('[Background] ⚠️ Kullanıcı analizi devre dışı, atlanıyor:', handle);
      return;
    }

    // Setup offscreen document for profile analysis
    await setupOffscreenDocument();

    // Analyze user profile
    const analysisResult = await analyzeUserProfile(handle);
    console.log(`[Background] 📊 Profil analiz sonucu:`, analysisResult);

    if (analysisResult && analysisResult.shouldBlock) {
      console.log(`[Background] 🚫 Kullanıcı aşırı anahtar kelime kullanımı tespit edildi: ${handle}`);
      await blockUser(handle, analysisResult);
    }

  } catch (error) {
    console.error(`[Background] ❌ Kullanıcı analizi hatası (${handle}):`, error);
  } finally {
    isAnalyzingUsers = false;
    
    // Process next user in queue
    if (USER_ANALYSIS_QUEUE.size > 0) {
      setTimeout(() => processUserAnalysisQueue(), 1000); // 1 second delay
    }
  }
}

// Analyze user profile through offscreen document
async function analyzeUserProfile(handle) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      console.log('[Background] ⏱️ Profil analizi zaman aşımı:', handle);
      reject(new Error('Profile analysis timed out'));
    }, 30000);

    const requestId = `profile_${Date.now()}_${Math.random()}`;
    console.log('[Background] 🔍 Profil analizi başlatıldı:', requestId, handle);

    // Create message handler for this request
    const messageHandler = (message, sender, sendResponse) => {
      if (message.action === 'profileAnalysisResult' && message.requestId === requestId) {
        console.log('[Background] 📊 Profil analizi sonucu alındı:', requestId, message.result);
        chrome.runtime.onMessage.removeListener(messageHandler);
        clearTimeout(timeout);
        
        if (message.error) {
          reject(new Error(message.error));
        } else {
          resolve(message.result);
        }
      }
    };

    // Add listener for response
    chrome.runtime.onMessage.addListener(messageHandler);

    // Send message to offscreen document
    chrome.runtime.sendMessage({
      target: 'offscreen',
      action: 'analyzeProfile',
      handle: handle,
      requestId: requestId
    }).catch(error => {
      console.error('[Background] ❌ Offscreen mesaj gönderilemedi:', error);
      chrome.runtime.onMessage.removeListener(messageHandler);
      clearTimeout(timeout);
      reject(new Error('Failed to send message to offscreen document'));
    });
  });
}

// Enhanced user score update with cache management
async function updateUserScore(handle, deltaScore, reason, detectedKeywords = [], tweetContent = '', isProfileAnalysis = false) {
  try {
    const result = await chrome.storage.local.get([
      'userScores', 
      'profileStats', 
      'keywordManyacThreshold',
      'userAnalysisKeywords'
    ]);
    
    let userScores = result.userScores || {};
    let profileStats = result.profileStats || {};
    const threshold = result.keywordManyacThreshold || 3;
    const currentKeywords = result.userAnalysisKeywords || [];

    console.log(`[Background] 📊 User score update request:`, {
      handle,
      detectedKeywords,
      currentKeywords,
      tweetPreview: tweetContent.substring(0, 100)
    });

    // Validate detected keywords against current user analysis keywords
    const validKeywords = detectedKeywords.filter(keyword => 
      currentKeywords.some(currentKeyword => 
        currentKeyword.toLowerCase() === keyword.toLowerCase()
      )
    );

    if (validKeywords.length === 0) {
      console.log(`[Background] ⚠️ Detected keywords not in current analysis list, skipping score update:`, {
        handle,
        detectedKeywords,
        currentKeywords
      });
      return;
    }

    console.log(`[Background] ✅ Valid keywords found:`, validKeywords);

    // Initialize user data if not exists
    if (!userScores[handle]) {
      userScores[handle] = {};
    }
    if (!profileStats[handle]) {
      profileStats[handle] = { 
        keyword_counts: {},  // keyword-specific counts
        total_tweets: 0, 
        total_keyword_tweets: 0,
        ratio: 0,
        first_detected: new Date().toISOString(),
        last_detected: new Date().toISOString() // Add last_detected for cache expiry
      };
    }

    // Update keyword-specific scores
    let totalNewScore = 0;
    validKeywords.forEach(keyword => {
      const normalizedKeyword = keyword.toLowerCase();
      
      // Initialize keyword score if not exists
      if (!userScores[handle][normalizedKeyword]) {
        userScores[handle][normalizedKeyword] = 0;
      }
      if (!profileStats[handle].keyword_counts[normalizedKeyword]) {
        profileStats[handle].keyword_counts[normalizedKeyword] = 0;
      }

      // Update scores
      userScores[handle][normalizedKeyword] += deltaScore;
      profileStats[handle].keyword_counts[normalizedKeyword] += deltaScore;
      totalNewScore += userScores[handle][normalizedKeyword];
    });

    // Update general stats
    if (isProfileAnalysis) {
      // For profile analysis, we get bulk data with specific counts
      profileStats[handle].total_tweets += 1; // Each call represents analyzed tweets
      profileStats[handle].total_keyword_tweets += 1; // This tweet contained keywords
      profileStats[handle].is_profile_analyzed = true;
    } else {
      // For real-time analysis, increment normally
      profileStats[handle].total_tweets++;
      profileStats[handle].total_keyword_tweets++;
    }
    profileStats[handle].ratio = profileStats[handle].total_keyword_tweets / profileStats[handle].total_tweets;
    profileStats[handle].last_detected = new Date().toISOString(); // Update for cache expiry

    console.log(`[Background] 📈 Keyword-specific scores updated:`, {
      handle,
      keywordScores: userScores[handle],
      stats: profileStats[handle],
      threshold
    });

    // Check if any keyword score exceeds threshold
    const shouldBlock = Object.values(userScores[handle]).some(score => score >= threshold);

    if (shouldBlock) {
      const maxScore = Math.max(...Object.values(userScores[handle]));
      const triggeredKeywords = Object.keys(userScores[handle]).filter(
        keyword => userScores[handle][keyword] >= threshold
      );

      console.log(`[Background] 🚫 Threshold exceeded for user ${handle}:`, {
        maxScore,
        threshold,
        triggeredKeywords,
        allScores: userScores[handle]
      });

      await blockUser(handle, {
        reason: 'excessive_keyword_usage',
        triggered_keywords: triggeredKeywords,
        keyword_scores: userScores[handle],
        max_score: maxScore,
        threshold,
        total_tweets: profileStats[handle].total_tweets,
        keyword_tweet_count: profileStats[handle].total_keyword_tweets,
        ratio: profileStats[handle].ratio
      });
    }

    // Save to storage
    await chrome.storage.local.set({ 
      userScores: userScores, 
      profileStats: profileStats 
    });

  } catch (error) {
    console.error('[Background] ❌ Kullanıcı skoru güncelleme hatası:', error);
  }
}

// Block user
async function blockUser(handle, analysisData) {
  try {
    const result = await chrome.storage.local.get(['blockedUsers', 'profileStats']);
    let blockedUsers = result.blockedUsers || [];
    let profileStats = result.profileStats || {};

    // Add to blocked list if not already blocked
    if (!blockedUsers.includes(handle)) {
      blockedUsers.push(handle);
      console.log(`[Background] 🚫 Kullanıcı bloke edildi: ${handle}`);

      // Update profile stats with analysis data
      profileStats[handle] = {
        ...profileStats[handle],
        blocked: true,
        blocked_at: new Date().toISOString(),
        block_reason: analysisData.reason || 'excessive_keyword_usage',
        ...analysisData
      };

      // Save to storage
      await chrome.storage.local.set({ 
        blockedUsers: blockedUsers,
        profileStats: profileStats
      });

      // Notify all Twitter/X tabs about the new block
      const tabs = await chrome.tabs.query({ 
        url: ["*://x.com/*", "*://twitter.com/*"] 
      });
      
      console.log(`[Background] 📢 ${tabs.length} tab'a blok mesajı gönderiliyor`);
      
      for (const tab of tabs) {
        try {
          await chrome.tabs.sendMessage(tab.id, { 
            action: 'userBlocked', 
            handle: handle,
            reason: analysisData.reason || 'excessive_keyword_usage'
          });
        } catch (error) {
          console.log(`[Background] ⚠️ Tab ${tab.id} mesaj gönderilemedi:`, error.message);
        }
      }
    }

  } catch (error) {
    console.error('[Background] ❌ Kullanıcı bloke etme hatası:', error);
  }
}

// Process profile analysis results
async function processProfileAnalysisResults(handle, totalTweets, totalKeywordMatches, analysisRatio) {
  try {
    console.log('[Background] 📊 Profil analiz sonuçları işleniyor:', {
      handle,
      totalTweets,
      totalKeywordMatches,
      analysisRatio
    });

    // Get current settings
    const result = await chrome.storage.local.get([
      'userScores', 
      'profileStats', 
      'keywordManyacThreshold',
      'profileScanRatio',
      'minTweetsForAnalysis'
    ]);

    let userScores = result.userScores || {};
    let profileStats = result.profileStats || {};
    const threshold = result.keywordManyacThreshold || 3;
    const scanRatio = result.profileScanRatio || 0.3; // 30% threshold
    const minTweets = result.minTweetsForAnalysis || 10;

    // Initialize user data if not exists
    if (!userScores[handle]) {
      userScores[handle] = {};
    }
    if (!profileStats[handle]) {
      profileStats[handle] = { 
        keyword_counts: {},
        total_tweets: 0,
        total_keyword_tweets: 0,
        ratio: 0,
        first_detected: new Date().toISOString(),
        last_detected: new Date().toISOString()
      };
    }

    // Update profile statistics with bulk data
    profileStats[handle].total_tweets = Math.max(profileStats[handle].total_tweets, totalTweets);
    profileStats[handle].total_keyword_tweets = Math.max(profileStats[handle].total_keyword_tweets, totalKeywordMatches);
    profileStats[handle].ratio = totalKeywordMatches / totalTweets;
    profileStats[handle].last_detected = new Date().toISOString();
    profileStats[handle].is_profile_analyzed = true;
    profileStats[handle].profile_analysis_date = new Date().toISOString();

    // Calculate if user should be blocked based on profile analysis
    const shouldBlock = totalTweets >= minTweets && analysisRatio >= scanRatio;

    console.log('[Background] 📈 Profil analiz değerlendirmesi:', {
      handle,
      totalTweets,
      totalKeywordMatches,
      analysisRatio,
      minTweets,
      scanRatio,
      shouldBlock
    });

    if (shouldBlock) {
      console.log('[Background] 🚫 Profil analizi sonucu kullanıcı bloke edilecek:', handle);

      // Create comprehensive analysis data
      const analysisData = {
        reason: 'profile_analysis_excessive_keywords',
        total_tweets: totalTweets,
        keyword_tweet_count: totalKeywordMatches,
        ratio: analysisRatio,
        threshold_ratio: scanRatio,
        min_tweets: minTweets,
        analysis_type: 'profile_scan',
        analysis_date: new Date().toISOString()
      };

      // Block the user
      await blockUser(handle, analysisData);
    } else {
      console.log('[Background] ✅ Profil analizi tamamlandı, blok gerekli değil:', {
        handle,
        reason: totalTweets < minTweets ? 'insufficient_tweets' : 'ratio_below_threshold'
      });
    }

    // Save updated statistics
    await chrome.storage.local.set({ 
      userScores: userScores, 
      profileStats: profileStats 
    });

  } catch (error) {
    console.error('[Background] ❌ Profil analiz sonuçları işleme hatası:', error);
  }
}