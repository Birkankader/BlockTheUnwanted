// extension/offscreen.js

console.log('[Offscreen] Script file loading...');

const methods = {};

addEventListener('message', (e) => {
  console.log('[Offscreen] Received message from iframe:', e.data);
  if (e.data) {
    const { command, id, report, result, message } = e.data;

    if (methods[id]) {
      if (command === 'report') {
        console.log('[Offscreen] Progress report for', id, ':', report);
        methods[id].report(report);
      } else if (command === 'result') {
        console.log('[Offscreen] Result received for', id, ':', result);
        console.log('[Offscreen] Result details - type:', typeof result, 'keys:', result ? Object.keys(result) : 'null');
        if (result && result.text) {
          console.log('[Offscreen] Result text preview:', result.text.substring(0, 100));
        }
        methods[id].resolve(result);
      } else if (command === 'error') {
        console.log('[Offscreen] Error received for', id, ':', message);
        methods[id].reject(Error(message));
      }

      if (command === 'result' || command === 'error') {
        if (methods[id] && methods[id].frame) {
            console.log('[Offscreen] Removing iframe for', id);
            methods[id].frame.remove();
        }
        delete methods[id];
      }
    }
  }
});

function execute({ signal, lang, src, accuracy = '4.1.0' }, report) {
  console.log('[Offscreen] Execute function called with:', { lang, src: src ? 'IMAGE_DATA_PROVIDED' : 'NO_IMAGE_DATA', accuracy });
  return new Promise((resolve, reject) => {
    const frame = document.createElement('iframe');
    const id = 'worker-' + Math.random();
    console.log('[Offscreen] Created iframe with ID:', id);

    const cleanup = () => {
      console.log('[Offscreen] Cleanup called for', id);
      if (methods[id] && methods[id].frame && methods[id].frame.parentNode) {
        methods[id].frame.remove();
      }
      delete methods[id];
    };

    frame.onerror = () => {
      console.error('[Offscreen] Iframe error for', id);
      cleanup();
      reject(new Error('OCR engine iframe failed to load.'));
    };

    methods[id] = { 
      report, 
      resolve: (result) => {
        console.log('[Offscreen] Resolving with result for', id, ':', result);
        cleanup();
        resolve(result);
      },
      reject: (error) => {
        console.log('[Offscreen] Rejecting with error for', id, ':', error);
        cleanup();
        reject(error);
      },
      frame: frame 
    };
    
    const frameUrl = chrome.runtime.getURL('engine/index.html?id=' + id);
    console.log('[Offscreen] Setting iframe src to:', frameUrl);
    frame.src = frameUrl;
    frame.style.display = 'none';
    frame.onload = () => {
      console.log('[Offscreen] Iframe loaded, posting message to engine...');
      frame.contentWindow.postMessage({
      lang,
      src,
      accuracy,
    }, '*');
    };
    document.documentElement.append(frame);
    console.log('[Offscreen] Iframe appended to document');

    signal.addEventListener('abort', () => {
      console.log('[Offscreen] Signal aborted for', id);
      frame.remove();
    });
  });
}


// Handler for messages from the service worker
chrome.runtime.onMessage.addListener(handleMessages);

async function handleMessages(message, sender, sendResponse) {
  console.log('[Offscreen] handleMessages function invoked with action:', message?.action);
  if (message.target !== 'offscreen') {
    return;
  }

  if (message.action === 'recognize') {
    let heartbeatInterval;
    const requestId = message.requestId;
    
    try {
      // Start a heartbeat to keep the offscreen document alive
      let i = 0;
      heartbeatInterval = setInterval(() => {
        console.log(`[Offscreen] Heartbeat ${++i}...`);
      }, 5000);

      console.log('[Offscreen] Received recognize request', message);
      const controller = new AbortController();
      const report = (r) => {
        console.log('[Offscreen] OCR Progress:', r);
      };
      const result = await execute({
        lang: 'eng', // TODO: allow language selection
        src: message.imageUrl,
        signal: controller.signal,
      }, report);

      console.log('[Offscreen] OCR engine returned:', result);
      console.log('[Offscreen] Result type:', typeof result);
      console.log('[Offscreen] Result keys:', result ? Object.keys(result) : 'null');
      console.log('[Offscreen] Result text:', result?.text);
      
      const responseData = { data: result || null };
      console.log('[Offscreen] Sending response to background:', responseData);
      
      // Send response back to background script
      chrome.runtime.sendMessage({
        action: 'ocrResponse',
        requestId: requestId,
        result: responseData
      }).catch(error => {
        console.error('[Offscreen] Failed to send response to background:', error);
      });
      
    } catch (error) {
      console.error('[Offscreen] Tesseract recognition failed:', error);
      
      // Send error response back to background script
      chrome.runtime.sendMessage({
        action: 'ocrResponse',
        requestId: requestId,
        error: error.message || 'Unknown offscreen error'
      }).catch(sendError => {
        console.error('[Offscreen] Failed to send error response to background:', sendError);
      });
    } finally {
      // Stop the heartbeat
      if (heartbeatInterval) {
        clearInterval(heartbeatInterval);
        console.log('[Offscreen] Heartbeat stopped.');
      }
    }
    
    // Don't return true since we're not using sendResponse
    return false;
  }
  
  // Profile analysis
  if (message.action === 'analyzeProfile') {
    const requestId = message.requestId;
    const handle = message.handle;
    
    console.log('[Offscreen] 🔍 Profil analizi başlatıldı:', handle);
    
    try {
      const analysisResult = await analyzeUserProfile(handle);
      console.log('[Offscreen] 📊 Profil analizi tamamlandı:', analysisResult);
      
      // Send response back to background script
      chrome.runtime.sendMessage({
        action: 'profileAnalysisResult',
        requestId: requestId,
        result: analysisResult
      }).catch(error => {
        console.error('[Offscreen] Failed to send profile analysis response:', error);
      });
      
    } catch (error) {
      console.error('[Offscreen] Profile analysis failed:', error);
      
      // Send error response back to background script
      chrome.runtime.sendMessage({
        action: 'profileAnalysisResult',
        requestId: requestId,
        error: error.message || 'Profile analysis failed'
      }).catch(sendError => {
        console.error('[Offscreen] Failed to send profile analysis error response:', sendError);
      });
    }
    
    return false;
  }
}

// =================================================================
// Profile Analysis Functions
// =================================================================

async function analyzeUserProfile(handle) {
  console.log('[Offscreen] 👤 Profil analizi başlıyor:', handle);
  
  try {
    // Get current settings
    const settings = await chrome.storage.local.get([
      'userAnalysisKeywords',
      'profileScanRatio',
      'minTweetsForAnalysis',
      'keywordManyacThreshold'
    ]);
    
    const keywords = settings.userAnalysisKeywords || [];
    const requiredRatio = settings.profileScanRatio || 0.3;
    const minTweets = settings.minTweetsForAnalysis || 10;
    
    if (keywords.length === 0) {
      console.log('[Offscreen] ⚠️ Filtreleme keywordu yok, profil analizi atlanıyor');
      return { shouldBlock: false, reason: 'no_keywords' };
    }
    
    console.log('[Offscreen] 🔍 Profil taranıyor:', handle, 'Keywords:', keywords);
    
    // Simulate profile fetching (in real implementation, this would scrape the profile)
    const profileData = await fetchUserProfileData(handle);
    
    if (!profileData || profileData.tweets.length < minTweets) {
      console.log('[Offscreen] ⚠️ Yeterli tweet yok analiz için:', profileData?.tweets?.length || 0);
      return { shouldBlock: false, reason: 'insufficient_data', tweetsFound: profileData?.tweets?.length || 0 };
    }
    
    // Analyze tweets for keywords
    let keywordMatches = 0;
    let totalTweets = profileData.tweets.length;
    const matchedTweets = [];
    
    for (const tweet of profileData.tweets) {
      const tweetText = tweet.text.toLowerCase();
      const matchedKeywords = keywords.filter(keyword => 
        tweetText.includes(keyword.toLowerCase())
      );
      
      if (matchedKeywords.length > 0) {
        keywordMatches++;
        matchedTweets.push({
          text: tweet.text.substring(0, 100) + '...',
          keywords: matchedKeywords,
          date: tweet.date
        });
      }
    }
    
    const keywordRatio = keywordMatches / totalTweets;
    const shouldBlock = keywordRatio >= requiredRatio && keywordMatches >= minTweets;
    
    console.log('[Offscreen] 📊 Analiz sonucu:', {
      handle,
      keywordMatches,
      totalTweets,
      keywordRatio: keywordRatio.toFixed(2),
      requiredRatio,
      shouldBlock
    });
    
    return {
      shouldBlock,
      reason: shouldBlock ? 'excessive_keyword_usage' : 'clean_user',
      handle,
      keywordMatches,
      totalTweets,
      keywordRatio,
      matchedTweets: shouldBlock ? matchedTweets : [],
      analysisDate: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('[Offscreen] ❌ Profil analizi hatası:', error);
    throw error;
  }
}

async function fetchUserProfileData(handle) {
  console.log('[Offscreen] 📡 Profil verisi çekiliyor:', handle);
  
  try {
    // In a real implementation, this would scrape the user's profile
    // For now, we'll simulate this with a mock response
    
    // Remove @ symbol if present
    const username = handle.replace('@', '');
    
    // Simulate profile URL fetch
    const profileUrl = `https://x.com/${username}`;
    console.log('[Offscreen] 🌐 Profil URL:', profileUrl);
    
    // For demonstration, create mock profile data
    // In real implementation, you would scrape the actual profile
    const mockTweets = await generateMockProfileData(handle);
    
    return {
      handle,
      profileUrl,
      tweets: mockTweets,
      fetchedAt: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('[Offscreen] ❌ Profil verisi çekme hatası:', error);
    throw error;
  }
}

async function generateMockProfileData(handle) {
  // This is a mock function to simulate profile data
  // In real implementation, you would scrape actual tweets
  
  const mockTweets = [];
  const sampleTexts = [
    "Bu harika bir gün! Yeni projeler üzerinde çalışıyorum.",
    "Kahve içmeyi seviyorum, özellikle sabahları.",
    "Teknoloji dünyası çok hızlı değişiyor.",
    "Spor yapmak için zamanım yok maalesef.",
    "Müzik dinlemeyi çok seviyorum, jazz favorim.",
    "Yemek yapmayı öğrenmeye çalışıyorum.",
    "Hava bugün çok güzel, dışarı çıkacağım.",
    "Kitap okumak için daha fazla vakit ayırmalıyım."
  ];
  
  // Generate 5-10 mock tweets
  const tweetCount = Math.floor(Math.random() * 6) + 5;
  
  for (let i = 0; i < tweetCount; i++) {
    const randomText = sampleTexts[Math.floor(Math.random() * sampleTexts.length)];
    mockTweets.push({
      text: randomText,
      date: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(), // Random date within last week
      id: `mock_${i}_${Date.now()}`
    });
  }
  
  console.log('[Offscreen] 🎭 Mock profil verisi oluşturuldu:', mockTweets.length, 'tweet');
  return mockTweets;
} 