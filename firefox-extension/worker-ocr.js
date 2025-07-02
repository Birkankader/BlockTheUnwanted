// OCR Web Worker for Firefox
// Handles Tesseract.js OCR processing without offscreen API

importScripts(
  'https://cdn.jsdelivr.net/npm/tesseract.js@4/dist/tesseract.min.js'
);

console.log('[OCR Worker] Initializing OCR web worker...');

// Initialize Tesseract worker
let tesseractWorker = null;
let isInitialized = false;

async function initializeTesseract() {
  if (isInitialized) return;
  
  try {
    console.log('[OCR Worker] Creating Tesseract worker...');
    tesseractWorker = await Tesseract.createWorker({
      logger: m => console.log('[OCR Worker Tesseract]', m),
      errorHandler: err => console.error('[OCR Worker] Tesseract error:', err)
    });
    
    await tesseractWorker.loadLanguage('eng');
    await tesseractWorker.initialize('eng');
    
    isInitialized = true;
    console.log('[OCR Worker] Tesseract initialized successfully');
  } catch (error) {
    console.error('[OCR Worker] Failed to initialize Tesseract:', error);
    throw error;
  }
}

// Handle messages from the main thread
self.addEventListener('message', async (event) => {
  const { action, imageUrl, requestId } = event.data;
  
  console.log('[OCR Worker] Received message:', action, requestId);
  
  if (action === 'recognize') {
    try {
      // Initialize Tesseract if not already done
      await initializeTesseract();
      
      console.log('[OCR Worker] Starting OCR for image:', imageUrl);
      
      // Perform OCR
      const result = await tesseractWorker.recognize(imageUrl);
      
      console.log('[OCR Worker] OCR completed, text length:', result.data.text.length);
      
      // Send result back
      self.postMessage({
        action: 'ocrResponse',
        requestId: requestId,
        result: {
          data: {
            text: result.data.text,
            confidence: result.data.confidence,
            words: result.data.words
          }
        }
      });
      
    } catch (error) {
      console.error('[OCR Worker] OCR failed:', error);
      self.postMessage({
        action: 'ocrResponse',
        requestId: requestId,
        error: error.message || 'OCR processing failed'
      });
    }
  }
  
  if (action === 'analyzeProfile') {
    // Profile analysis functionality
    const { handle } = event.data;
    
    try {
      console.log('[OCR Worker] Starting profile analysis for:', handle);
      
      // Simulate profile analysis (in real implementation, would fetch and analyze profile)
      const analysisResult = await analyzeUserProfile(handle);
      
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
    if (tesseractWorker) {
      await tesseractWorker.terminate();
    }
    self.close();
  }
});

// Profile analysis function (simplified for worker context)
async function analyzeUserProfile(handle) {
  console.log('[OCR Worker] Analyzing profile:', handle);
  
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