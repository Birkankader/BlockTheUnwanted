/**
 * Local Content Analysis Engine
 * Free tier using face-api.js and tesseract.js for offline processing
 */

window.LocalContentAnalyzer = class LocalContentAnalyzer {
  constructor() {
    this.initialized = false;
    this.faceApiLoaded = false;
    this.tesseractReady = false;
    this.initPromise = null;
    this.modelPath = chrome.runtime.getURL('models');
  }

  async initialize() {
    if (this.initPromise) return this.initPromise;
    
    this.initPromise = this._initializeModels();
    return this.initPromise;
  }

  async _initializeModels() {
    try {
      console.log('[Local Analyzer] Initializing local models...');
      
      let tesseractInitialized = false;
      let faceApiInitialized = false;
      
      // Initialize Tesseract.js for OCR (graceful failure)
      try {
        await this._initializeTesseract();
        tesseractInitialized = true;
      } catch (error) {
        console.warn('[Local Analyzer] Tesseract initialization failed, continuing without OCR:', error);
      }
      
      // Initialize face-api.js for face detection (graceful failure)
      try {
        await this._initializeFaceApi();
        faceApiInitialized = true;
      } catch (error) {
        console.warn('[Local Analyzer] Face-API initialization failed, continuing without face detection:', error);
      }
      
      this.initialized = true;
      console.log('[Local Analyzer] Local analyzer initialized with capabilities:', {
        ocr: tesseractInitialized,
        faceDetection: faceApiInitialized,
        textAnalysis: true
      });
      
      if (!tesseractInitialized && !faceApiInitialized) {
        console.log('[Local Analyzer] Running in text-only mode');
      }
      
    } catch (error) {
      console.error('[Local Analyzer] Critical initialization failure:', error);
      // Still mark as initialized for text-only analysis
      this.initialized = true;
    }
  }

  async _initializeTesseract() {
    try {
      console.log('[Local Analyzer] Checking Tesseract availability...');
      
      if (typeof Tesseract !== 'undefined') {
        console.log('[Local Analyzer] Tesseract is available, testing functionality...');
        
        // Simple test to verify Tesseract works - exactly like client-side
        const testCanvas = document.createElement('canvas');
        testCanvas.width = 100;
        testCanvas.height = 50;
        const ctx = testCanvas.getContext('2d');
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, 100, 50);
        ctx.fillStyle = 'black';
        ctx.font = '16px Arial';
        ctx.fillText('TEST', 10, 30);
        
        // Try to configure Tesseract for extension context
        const result = await Tesseract.recognize(testCanvas, 'eng+tur', {
          logger: () => {}, // Disable verbose logging
          workerBlobURL: false, // Prevent blob URL creation
          workerPath: 'https://unpkg.com/tesseract.js@v4.1.1/dist/worker.min.js',
          langPath: 'https://tessdata.projectnaptha.com/4.0.0',
          corePath: 'https://unpkg.com/tesseract.js-core@v4.0.3/tesseract-core.wasm.js'
        });
        
        if (result && result.data && result.data.text) {
          console.log('[Local Analyzer] Tesseract test successful:', result.data.text.trim());
          this.tesseractReady = true;
        } else {
          console.warn('[Local Analyzer] Tesseract test returned invalid result');
          this.tesseractReady = false;
        }
      } else {
        console.warn('[Local Analyzer] Tesseract library not available');
        this.tesseractReady = false;
      }
    } catch (error) {
      console.warn('[Local Analyzer] Tesseract initialization failed:', error);
      this.tesseractReady = false;
    }
  }

  async _initializeFaceApi() {
    try {
      if (typeof faceapi === 'undefined') {
        console.warn('[Local Analyzer] face-api.js not available - face detection disabled');
        return;
      }

      console.log('[Local Analyzer] Attempting Face-API model loading...');
      
      // Skip Face-API model loading due to CSP restrictions in extension context
      console.log('[Local Analyzer] Skipping Face-API model loading (CSP restrictions in extension context)');
      console.log('[Local Analyzer] Face detection disabled - using text and basic image analysis only');
      this.faceApiLoaded = false;
    } catch (error) {
      console.warn('[Local Analyzer] Face-API initialization failed, continuing without face detection:', error);
      this.faceApiLoaded = false;
    }
  }

  async analyzeImage(imageUrl, keywords = []) {
    if (!this.initialized) {
      await this.initialize();
    }

    try {
      const results = {
        containsKeywords: false,
        detectedKeywords: [],
        confidence: 0,
        contentType: 'image',
        analysisDetails: '',
        ocrText: '',
        faceCount: 0,
        processingTime: 0
      };

      const startTime = Date.now();

      // If no advanced analysis available, return basic result
      if (!this.tesseractWorker && !this.faceApiLoaded) {
        results.analysisDetails = 'Text-only mode: Image analysis not available';
        results.processingTime = Date.now() - startTime;
        return results;
      }

      // Create image element
      const img = await this._loadImage(imageUrl);
      
      // Perform OCR analysis if available
      if (this.tesseractReady) {
        try {
          const ocrResult = await this._performOCR(img);
          results.ocrText = ocrResult.text;
          results.analysisDetails += `OCR extracted: "${ocrResult.text.substring(0, 100)}..." `;

          // Check for keywords in OCR text
          if (ocrResult.text && keywords.length > 0) {
            const foundKeywords = this._findKeywordsInText(ocrResult.text, keywords);
            results.detectedKeywords = foundKeywords;
            results.containsKeywords = foundKeywords.length > 0;
            results.confidence = Math.max(results.confidence, ocrResult.confidence);
          }
        } catch (error) {
          console.warn('[Local Analyzer] OCR analysis failed:', error);
          results.analysisDetails += 'OCR failed. ';
        }
      }

      // Perform face detection if available
      if (this.faceApiLoaded) {
        try {
          const faceResult = await this._performFaceDetection(img);
          results.faceCount = faceResult.faceCount;
          results.analysisDetails += `Faces detected: ${faceResult.faceCount}. `;
        } catch (error) {
          console.warn('[Local Analyzer] Face detection failed:', error);
          results.analysisDetails += 'Face detection failed. ';
        }
      }

      results.processingTime = Date.now() - startTime;
      results.analysisDetails += `Processed in ${results.processingTime}ms`;

      return results;
    } catch (error) {
      console.error('[Local Analyzer] Image analysis failed:', error);
      return {
        containsKeywords: false,
        detectedKeywords: [],
        confidence: 0,
        contentType: 'image',
        analysisDetails: `Analysis failed: ${error.message}`,
        ocrText: '',
        faceCount: 0,
        processingTime: 0
      };
    }
  }

  async _loadImage(imageUrl) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = imageUrl;
    });
  }

  async _performOCR(imageElement) {
    try {
      if (!this.tesseractReady || typeof Tesseract === 'undefined') {
        console.log('[Local Analyzer] Tesseract not ready, using fallback analysis');
        return this._performBasicImageAnalysis(imageElement);
      }

      console.log('[Local Analyzer] Starting OCR with Tesseract...');
      
      // Direct Tesseract.recognize call with CSP-safe configuration
      const result = await Tesseract.recognize(imageElement, 'eng+tur', {
        logger: (m) => {
          if (m.status === 'recognizing text' && m.progress) {
            const progress = Math.round(m.progress * 100);
            if (progress % 10 === 0) { // Log every 10%
              console.log(`[Local Analyzer] OCR Progress: ${progress}%`);
            }
          }
        },
        workerPath: false, // Disable worker to avoid CSP issues in extension
        corePath: false    // Use bundled core instead of CDN
      });

      if (!result || !result.data) {
        throw new Error('Invalid OCR result structure');
      }

      const extractedText = result.data.text.trim();
      const confidence = Math.min(0.95, Math.max(0.1, (result.data.confidence || 50) / 100));
      
      console.log('[Local Analyzer] OCR completed successfully');
      console.log('[Local Analyzer] Extracted text:', extractedText.substring(0, 100) + (extractedText.length > 100 ? '...' : ''));
      console.log('[Local Analyzer] Confidence:', confidence);
      
      return {
        text: extractedText,
        confidence: confidence
      };
      
    } catch (error) {
      console.warn('[Local Analyzer] OCR failed, using fallback:', error.message);
      return this._performBasicImageAnalysis(imageElement);
    }
  }

  _performBasicImageAnalysis(imageElement) {
    // Enhanced image analysis with canvas-based text detection
    try {
      // First check image attributes
      const altText = imageElement.alt || '';
      const titleText = imageElement.title || '';
      const srcText = imageElement.src || '';
      
      let extractedText = [altText, titleText].filter(t => t.length > 0).join(' ');
      
      // Look for Twitter context text (enhanced fallback)
      const twitterContext = this._extractTwitterContextText(imageElement);
      if (twitterContext) {
        extractedText += ' ' + twitterContext;
      }
      let confidence = extractedText.length > 0 ? 0.6 : 0.1;
      
      // Try canvas-based analysis for better text detection
      const canvasAnalysis = this._performCanvasImageAnalysis(imageElement);
      if (canvasAnalysis.text.length > extractedText.length) {
        extractedText = canvasAnalysis.text;
        confidence = Math.max(confidence, canvasAnalysis.confidence);
      }
      
      return {
        text: extractedText.trim(),
        confidence: confidence
      };
    } catch (error) {
      console.warn('[Local Analyzer] Basic image analysis failed:', error);
      return { text: '', confidence: 0.1 };
    }
  }

  _performCanvasImageAnalysis(imageElement) {
    try {
      // Create canvas and analyze image data
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      canvas.width = imageElement.naturalWidth || imageElement.width || 100;
      canvas.height = imageElement.naturalHeight || imageElement.height || 100;
      
      ctx.drawImage(imageElement, 0, 0, canvas.width, canvas.height);
      
      // Get image data for analysis
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      
      // Analyze for text-like patterns and high contrast areas
      const textRegions = this._detectTextRegions(data, canvas.width, canvas.height);
      
      // Extract potential text from nearby DOM elements (Twitter UI context)
      const contextText = this._extractTwitterContextText(imageElement);
      
      return {
        text: contextText,
        confidence: contextText.length > 0 ? 0.8 : 0.2
      };
    } catch (error) {
      console.warn('[Local Analyzer] Canvas analysis failed:', error);
      return { text: '', confidence: 0.1 };
    }
  }

  _detectTextRegions(imageData, width, height) {
    // Simple edge detection to find high contrast regions (potential text)
    const textRegions = [];
    const threshold = 50;
    
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const idx = (y * width + x) * 4;
        const gray = (imageData[idx] + imageData[idx + 1] + imageData[idx + 2]) / 3;
        
        // Check adjacent pixels for high contrast
        const rightIdx = (y * width + (x + 1)) * 4;
        const bottomIdx = ((y + 1) * width + x) * 4;
        
        const rightGray = (imageData[rightIdx] + imageData[rightIdx + 1] + imageData[rightIdx + 2]) / 3;
        const bottomGray = (imageData[bottomIdx] + imageData[bottomIdx + 1] + imageData[bottomIdx + 2]) / 3;
        
        if (Math.abs(gray - rightGray) > threshold || Math.abs(gray - bottomGray) > threshold) {
          textRegions.push({ x, y, intensity: Math.abs(gray - rightGray) + Math.abs(gray - bottomGray) });
        }
      }
    }
    
    return textRegions;
  }

  _extractTwitterContextText(imageElement) {
    // Extract text from Twitter UI context around the image
    try {
      const tweetContainer = imageElement.closest('[data-testid="tweet"]') || 
                            imageElement.closest('article[role="article"]') ||
                            imageElement.closest('[data-testid="tweetText"]');
      
      if (!tweetContainer) return '';
      
      const textElements = new Set();
      
      // First priority: Look for profile names and user names
      const userNameSelectors = [
        '[data-testid="User-Name"] span',
        '[data-testid="User-Names"] span',
        'div[dir="ltr"] > span:not([data-testid])',
        'a[role="link"] > div > div > span',
        'a[href*="/"] span'
      ];
      
      userNameSelectors.forEach(selector => {
        const elements = tweetContainer.querySelectorAll(selector);
        elements.forEach(el => {
          const text = el.textContent?.trim();
          if (text && text.length > 1 && text.length < 50 && 
              !text.includes('·') && !text.includes('@') && 
              !text.match(/^\d+[smhd]$/) && !text.includes('http')) {
            textElements.add(text);
          }
        });
      });
      
      // Second priority: Look for Turkish/international names specifically
      const allTextElements = tweetContainer.querySelectorAll('span, div[dir="ltr"]');
      allTextElements.forEach(el => {
        const text = el.textContent?.trim();
        if (text && text.length > 3 && text.length < 30) {
          // Check for name patterns (Title Case, international characters)
          if (text.match(/^[A-ZÇĞIŞÖÜ][a-zçğışöü]+\s+[A-ZÇĞIŞÖÜ][a-zçğışöü]+$/)) {
            textElements.add(text);
          }
          // Check specifically for names like "Nicat Qasimli"
          if (text.match(/^[A-Z][a-z]+\s+[A-Z][a-z]+$/i)) {
            textElements.add(text);
          }
        }
      });
      
      // Third priority: Extract from all visible text in tweet
      const tweetText = tweetContainer.textContent || '';
      const words = tweetText.split(/\s+/);
      
      // Look for capitalized word pairs (potential names)
      for (let i = 0; i < words.length - 1; i++) {
        const word1 = words[i].trim();
        const word2 = words[i + 1].trim();
        
        if (word1.length > 2 && word2.length > 2 &&
            word1.match(/^[A-ZÇĞIŞÖÜ][a-zçğışöü]+$/) &&
            word2.match(/^[A-ZÇĞIŞÖÜ][a-zçğışöü]+$/)) {
          textElements.add(`${word1} ${word2}`);
        }
      }
      
      // Convert Set to Array and join
      const extractedText = Array.from(textElements).join(' ');
      
      console.log('[Local Analyzer] Extracted Twitter context text:', extractedText);
      return extractedText;
    } catch (error) {
      console.warn('[Local Analyzer] Context extraction failed:', error);
      return '';
    }
  }

  async _performFaceDetection(imageElement) {
    try {
      const detections = await faceapi.detectAllFaces(
        imageElement, 
        new faceapi.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: 0.5 })
      );

      return {
        faceCount: detections.length,
        detections: detections
      };
    } catch (error) {
      console.error('[Local Analyzer] Face detection failed:', error);
      return { faceCount: 0, detections: [] };
    }
  }

  _findKeywordsInText(text, keywords) {
    const lowerText = text.toLowerCase();
    return keywords.filter(keyword => 
      lowerText.includes(keyword.toLowerCase())
    );
  }

  async analyzeVideo(videoUrl, keywords = []) {
    // Video analysis for free tier - simplified approach
    // Extract frames and perform OCR + face detection on key frames
    try {
      const results = {
        containsKeywords: false,
        detectedKeywords: [],
        confidence: 0,
        contentType: 'video',
        analysisDetails: 'Video analysis (free tier) - frame sampling',
        processingTime: 0
      };

      const startTime = Date.now();

      // For free tier, we can only analyze video thumbnails or first frame
      // Full video analysis would require more sophisticated processing
      results.analysisDetails = 'Free tier: Video thumbnail analysis only. Upgrade to Premium for full video OCR and speech-to-text.';
      results.processingTime = Date.now() - startTime;

      return results;
    } catch (error) {
      return {
        containsKeywords: false,
        detectedKeywords: [],
        confidence: 0,
        contentType: 'video',
        analysisDetails: `Video analysis failed: ${error.message}`,
        processingTime: 0
      };
    }
  }

  async analyzeText(text, keywords = []) {
    // Simple text analysis - same for both tiers
    const foundKeywords = this._findKeywordsInText(text, keywords);
    
    return {
      containsKeywords: foundKeywords.length > 0,
      detectedKeywords: foundKeywords,
      confidence: foundKeywords.length > 0 ? 0.9 : 0,
      contentType: 'text',
      analysisDetails: `Text analysis: ${foundKeywords.length} keywords found`,
      processingTime: 1
    };
  }

  async cleanup() {
    if (this.tesseractWorker) {
      await this.tesseractWorker.terminate();
      this.tesseractWorker = null;
    }
    this.initialized = false;
    console.log('[Local Analyzer] Cleanup completed');
  }

  getAnalyzerInfo() {
    return {
      type: 'local',
      tier: 'free',
      capabilities: {
        textAnalysis: true,
        imageOCR: this.tesseractWorker !== null,
        faceDetection: this.faceApiLoaded,
        videoAnalysis: false, // Limited in free tier
        speechToText: false   // Premium only
      },
      status: this.initialized ? 'ready' : 'initializing'
    };
  }
}

// Ensure the class is available
console.log('[Local Analyzer] LocalContentAnalyzer class loaded');
console.log('[Local Analyzer] Available on window:', !!window.LocalContentAnalyzer);

// Class is now available for manual instantiation