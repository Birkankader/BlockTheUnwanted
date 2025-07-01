// Block The Unwanted - Background Service Worker

// Note: Tesseract.js is no longer imported here. It runs in the offscreen document.

// User Analysis Queue
const USER_ANALYSIS_QUEUE = new Set();
let isAnalyzingUsers = false;

chrome.runtime.onInstalled.addListener(() => {
  console.log('Block The Unwanted installed');
  
  // Initialize default settings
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
    minTweetsForAnalysis: 3, // Minimum tweets to analyze before blocking
    userScores: {}, // { "@handle": score }
    blockedUsers: [], // ["@handle1", "@handle2"]
    profileStats: {}, // { "@handle": { keyword_count, total_tweets, ratio } }
    performanceStats: {
      processingTime: '0ms',
      cpuUsage: '< 1%',
      performanceScore: 'Excellent'
    }
  });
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
      let isResolved = false;
      
      const cleanup = () => {
        if (!isResolved) {
          isResolved = true;
          chrome.runtime.onMessage.removeListener(messageHandler);
          clearTimeout(timeout);
        }
      };

      const timeout = setTimeout(() => {
        console.log('[Background] OCR operation timed out');
        cleanup();
        reject(new Error('OCR operation timed out after 30 seconds.'));
      }, 30000);

      const requestId = `ocr_${Date.now()}_${Math.random()}`;
      console.log('[Background] Created OCR request with ID:', requestId);

      // Create a unique message handler for this request
      const messageHandler = (message, sender, sendResponse) => {
        console.log('[Background] Received message:', message);
        if (message.action === 'ocrResponse' && message.requestId === requestId) {
          console.log('[Background] OCR response received for request:', requestId, message);
          cleanup();
          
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

      // Send message to offscreen document with proper error handling
      console.log('[Background] Sending OCR request to offscreen document');
      try {
        chrome.runtime.sendMessage({
          target: 'offscreen',
          action: 'recognize',
          imageUrl: imageUrl,
          requestId: requestId
        }).catch(error => {
          console.error('[Background] Failed to send message to offscreen:', error);
          cleanup();
          reject(new Error(error.message || 'Failed to send message to offscreen document'));
        });
      } catch (error) {
        // Handle synchronous errors that might occur during sendMessage
        console.error('[Background] Synchronous error in sendMessage:', error);
        cleanup();
        reject(new Error(error.message || 'Failed to send message to offscreen document'));
      }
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
    try {
      return JSON.parse(data.choices[0].message.content);
    } catch (parseError) {
      console.error('Failed to parse OpenAI image analysis response as JSON:', parseError);
      return { extractedText: '', detectedKeywords: [], confidence: 0 };
    }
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
    try {
      return JSON.parse(data.choices[0].message.content);
    } catch (parseError) {
      console.error('Failed to parse OpenAI video analysis response as JSON:', parseError);
      return { transcript: '', detectedKeywords: [], confidence: 0 };
    }
  } catch (error) {
    console.error('OpenAI video analysis failed:', error);
    return { transcript: '', detectedKeywords: [], confidence: 0 };
  }
}

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'updateStats') {
    console.log('updateStats', message.filteredCount, message.performanceStats);
    chrome.storage.local.set({
      filteredCount: message.filteredCount,
      performanceStats: message.performanceStats
    });
  }
  
  // User behavior analysis
  if (message.action === 'queueUserForAnalysis') {
    console.log('[Background] 👤 Kullanıcı analiz kuyruğuna eklendi:', message.handle);
    if (!USER_ANALYSIS_QUEUE.has(message.handle)) {
      USER_ANALYSIS_QUEUE.add(message.handle);
      processUserAnalysisQueue();
    }
    return;
  }
  
  if (message.action === 'updateUserScore') {
    updateUserScore(message.handle, message.score, message.reason, message.detectedKeywords, message.tweetContent);
    return;
  }
  
  if (message.action === 'analyzeImage') {
    console.log('analyzeImage', message.imageUrl);
    chrome.storage.local.get(['openaiApiKey'], async (result) => {
      if (!result.openaiApiKey) {
        sendResponse({ success: false, error: 'OpenAI API key not configured' });
        return;
      }
      
      try {
        const analysis = await analyzeImageWithOpenAI(
          message.imageUrl, 
          message.keywords, 
          result.openaiApiKey
        );
        sendResponse({ success: true, analysis });
      } catch (error) {
        sendResponse({ success: false, error: error.message });
      }
    });
    return true;
  }
  
  if (message.action === 'analyzeVideo') {
    chrome.storage.local.get(['openaiApiKey'], async (result) => {
      if (!result.openaiApiKey) {
        sendResponse({ success: false, error: 'OpenAI API key not configured' });
        return;
      }
      
      try {
        const analysis = await analyzeVideoWithOpenAI(
          message.videoUrl, 
          message.keywords, 
          result.openaiApiKey
        );
        sendResponse({ success: true, analysis });
      } catch (error) {
        sendResponse({ success: false, error: error.message });
      }
    });
    return true;
  }
  
  if (message.action === 'localOcrRequest') {
    (async () => {
       console.log('localOcrRequest', message.imageUrl);
      try {
        const result = await performOcrViaOffscreen(message.imageUrl);
        console.log('[Background] OCR result received:', result);
        
        // Extract the text from the OCR result and check for keywords
        if (result && result.data && result.data.text) {
          const extractedText = result.data.text.trim();
          console.log('[Background] Extracted text:', extractedText);
          
          // Check if extracted text contains any filtered keywords
          const keywords = message.keywords || [];
          const detectedKeywords = keywords.filter(keyword => 
            extractedText.toLowerCase().includes(keyword.toLowerCase())
          );
          
          sendResponse({
            success: true,
            extractedText: extractedText,
            detectedKeywords: detectedKeywords,
            confidence: result.data.confidence || 0.8,
            shouldBlock: detectedKeywords.length > 0
          });
        } else {
          sendResponse({ success: false, error: 'No text extracted from image' });
        }
      } catch (e) {
        console.error("[Background] Error performing OCR via offscreen document:", e);
        sendResponse({ error: e ? e.message : 'Unknown error' });
      }
    })();
    return true; // Indicates that the response is sent asynchronously
  }

  if (message.action === 'fetchImageAsDataURL') {
    (async () => {
      console.log('fetchImageAsDataURL', message.imageUrl);
      try {
        const response = await fetch(message.imageUrl, { credentials: 'omit' });
        if (!response.ok) {
          throw new Error(`Failed to fetch image: ${response.statusText}`);
        }
        const blob = await response.blob();
        const reader = new FileReader();
        reader.onloadend = () => {
          sendResponse({ dataUrl: reader.result });
        };
        reader.onerror = () => {
          sendResponse({ error: 'Failed to read blob as data URL' });
        };
        reader.readAsDataURL(blob);
      } catch (e) {
        console.error("Error fetching image as data URL:", e);
        sendResponse({ error: e ? e.message : 'Unknown error' });
      }
    })();
    return true; // Indicates that the response is sent asynchronously
  }
});

// =================================================================
// User Behavior Analysis System
// =================================================================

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

// Update user score
async function updateUserScore(handle, deltaScore, reason, detectedKeywords = [], tweetContent = '') {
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
        first_detected: new Date().toISOString()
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
    profileStats[handle].total_tweets++;
    profileStats[handle].total_keyword_tweets++;
    profileStats[handle].ratio = profileStats[handle].total_keyword_tweets / profileStats[handle].total_tweets;
    profileStats[handle].last_detected = new Date().toISOString();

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