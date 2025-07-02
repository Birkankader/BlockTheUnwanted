// OCR Web Worker for Firefox
// Handles Tesseract.js OCR processing without offscreen API

console.log('[OCR Worker] Initializing OCR web worker...');

// Import Tesseract library first
try {
  importScripts('engine/tesseract/tesseract.min.js');
  console.log('[OCR Worker] Tesseract library loaded successfully');
} catch (error) {
  console.error('[OCR Worker] Failed to load Tesseract library:', error);
}

// Initialize Tesseract worker
let tesseractWorker = null;
let isInitialized = false;

async function initializeTesseract() {
  if (isInitialized && tesseractWorker) return;
  
  try {
    console.log('[OCR Worker] Creating Tesseract worker...');
    
    // Check if Tesseract is available
    if (typeof Tesseract === 'undefined') {
      throw new Error('Tesseract library not loaded');
    }
    
    tesseractWorker = await Tesseract.createWorker({
      workerPath: 'engine/tesseract/worker.min.js',
      langPath: 'tessdata',
      corePath: 'engine/tesseract/tesseract-core-simd-lstm.wasm.js',
      cacheMethod: 'none',
      gzip: false,
      logger: m => {
        if (m.status === 'recognizing text') {
          console.log('[OCR Worker Tesseract] Progress:', Math.round(m.progress * 100) + '%');
        } else if (m.status === 'loading tesseract core') {
          console.log('[OCR Worker Tesseract] Loading core...');
        } else if (m.status === 'initialized tesseract') {
          console.log('[OCR Worker Tesseract] Initialized');
        } else if (m.status === 'loading language traineddata') {
          console.log('[OCR Worker Tesseract] Loading language data...');
        } else {
          console.log('[OCR Worker Tesseract]', m.status);
        }
      },
      errorHandler: err => {
        console.error('[OCR Worker] Tesseract error:', err);
        throw err;
      }
    });
    
    console.log('[OCR Worker] Loading English language...');
    await tesseractWorker.loadLanguage('eng');
    await tesseractWorker.initialize('eng');
    
    // Set recognition parameters for better accuracy
    await tesseractWorker.setParameters({
      tessedit_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz .,!?-\'":;()[]{}@#$%&*+=/\\<>|_~`',
      preserve_interword_spaces: '1',
    });
    
    isInitialized = true;
    console.log('[OCR Worker] Tesseract initialized successfully');
  } catch (error) {
    console.error('[OCR Worker] Failed to initialize Tesseract:', error);
    isInitialized = false;
    tesseractWorker = null;
    throw error;
  }
}

// Handle messages from the main thread
self.addEventListener('message', async (event) => {
  const { action, imageUrl, keywords, requestId } = event.data;
  
  console.log('[OCR Worker] Received message:', action, requestId);
  
  if (action === 'test') {
    // Test message for debugging
    self.postMessage({
      action: 'test-response',
      requestId: requestId,
      message: 'Worker is responsive'
    });
    return;
  }
  
  if (action === 'recognize') {
    let retryCount = 0;
    const maxRetries = 2;
    
    while (retryCount <= maxRetries) {
      try {
        // Initialize Tesseract if not already done
        if (!isInitialized || !tesseractWorker) {
          await initializeTesseract();
        }
        
        console.log('[OCR Worker] Starting OCR for image (attempt', retryCount + 1, ')');
        console.log('[OCR Worker] Image URL length:', imageUrl?.length || 0);
        
        if (!imageUrl) {
          throw new Error('No image URL provided');
        }
        
        // Perform OCR with timeout
        const recognizePromise = tesseractWorker.recognize(imageUrl);
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('OCR timeout after 20 seconds')), 20000)
        );
        
        const result = await Promise.race([recognizePromise, timeoutPromise]);
        
        const extractedText = result.data.text || '';
        console.log('[OCR Worker] OCR completed successfully');
        console.log('[OCR Worker] Text length:', extractedText.length);
        console.log('[OCR Worker] Text preview:', extractedText.substring(0, 200));
        console.log('[OCR Worker] Confidence:', result.data.confidence);
        
        // Check for keywords if provided
        let detectedKeywords = [];
        if (keywords && keywords.length > 0 && extractedText) {
          const lowerText = extractedText.toLowerCase();
          detectedKeywords = keywords.filter(keyword => 
            lowerText.includes(keyword.toLowerCase())
          );
          console.log('[OCR Worker] Keywords detected:', detectedKeywords);
        }
        
        // Send result back
        self.postMessage({
          action: 'ocrResponse',
          requestId: requestId,
          result: {
            data: {
              text: extractedText,
              confidence: result.data.confidence || 0,
              words: result.data.words || [],
              detectedKeywords: detectedKeywords
            }
          }
        });
        
        break; // Success, exit retry loop
        
      } catch (error) {
        console.error('[OCR Worker] OCR failed (attempt', retryCount + 1, '):', error.message);
        
        if (retryCount >= maxRetries) {
          // Final failure, send error response
          self.postMessage({
            action: 'ocrResponse',
            requestId: requestId,
            error: error.message || 'OCR processing failed after retries'
          });
        } else {
          // Reset and retry
          console.log('[OCR Worker] Resetting Tesseract for retry...');
          isInitialized = false;
          if (tesseractWorker) {
            try {
              await tesseractWorker.terminate();
            } catch (e) {
              console.error('[OCR Worker] Error terminating worker:', e);
            }
            tesseractWorker = null;
          }
          retryCount++;
          await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second before retry
        }
      }
    }
  }
  
  if (action === 'analyzeProfile') {
    // Profile analysis functionality
    const { handle } = event.data;
    
    try {
      console.log('[OCR Worker] Starting profile analysis for:', handle);
      
      // Get current settings for profile analysis
      const settings = await getStorageData([
        'userAnalysisKeywords',
        'profileScanRatio',
        'minTweetsForAnalysis',
        'keywordManyacThreshold'
      ]);
      
      const analysisResult = await analyzeUserProfile(handle, settings);
      
      self.postMessage({
        action: 'profileAnalysisResult',
        requestId: requestId,
        result: analysisResult
      });
      
    } catch (error) {
      console.error('[OCR Worker] Profile analysis failed:', error);
      self.postMessage({
        action: 'profileAnalysisResult',
        requestId: requestId,
        error: error.message || 'Profile analysis failed'
      });
    }
  }
  
  if (action === 'terminate') {
    try {
      if (tesseractWorker) {
        await tesseractWorker.terminate();
        tesseractWorker = null;
      }
      isInitialized = false;
    } catch (error) {
      console.error('[OCR Worker] Error during termination:', error);
    }
    self.close();
  }
});

// Helper function to get storage data (workers can't directly access chrome.storage)
async function getStorageData(keys) {
  // This would need to be passed from the background script
  // For now, return default values
  return {
    userAnalysisKeywords: [],
    profileScanRatio: 0.3,
    minTweetsForAnalysis: 3,
    keywordManyacThreshold: 3
  };
}

// Profile analysis function
async function analyzeUserProfile(handle, settings) {
  console.log('[OCR Worker] Analyzing profile:', handle);
  
  const keywords = settings.userAnalysisKeywords || [];
  const requiredRatio = settings.profileScanRatio || 0.3;
  const minTweets = settings.minTweetsForAnalysis || 3;
  
  if (keywords.length === 0) {
    console.log('[OCR Worker] No keywords for analysis');
    return { 
      shouldBlock: false, 
      reason: 'no_keywords',
      handle: handle,
      keywordMatches: 0,
      totalTweets: 0,
      keywordRatio: 0,
      matchedTweets: [],
      analysisDate: new Date().toISOString()
    };
  }
  
  // In a real implementation, this would fetch and analyze the user's profile
  // For now, returning a mock result
  return {
    shouldBlock: false,
    reason: 'clean_user',
    handle: handle,
    keywordMatches: 0,
    totalTweets: 10,
    keywordRatio: 0,
    matchedTweets: [],
    analysisDate: new Date().toISOString()
  };
}

console.log('[OCR Worker] OCR web worker ready');

// Handle any initialization errors
self.addEventListener('error', (error) => {
  console.error('[OCR Worker] Global error:', error);
});

self.addEventListener('unhandledrejection', (event) => {
  console.error('[OCR Worker] Unhandled promise rejection:', event.reason);
});