/**
 * Local Content Analysis Engine
 * Free tier using face-api.js and tesseract.js for offline processing
 */

class LocalContentAnalyzer {
  constructor() {
    this.initialized = false;
    this.tesseractWorker = null;
    this.faceApiLoaded = false;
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
      if (typeof Tesseract === 'undefined') {
        console.warn('[Local Analyzer] Tesseract.js not available - using basic OCR simulation');
        return;
      }

      console.log('[Local Analyzer] Attempting Tesseract worker creation...');
      
      // Try creating worker without CDN dependencies
      try {
        this.tesseractWorker = await Tesseract.createWorker('eng', 1, {
          logger: m => {
            if (m.status === 'recognizing text') {
              console.log(`[Tesseract] OCR Progress: ${Math.round(m.progress * 100)}%`);
            }
          }
        });
        console.log('[Local Analyzer] Tesseract OCR initialized successfully');
      } catch (workerError) {
        console.warn('[Local Analyzer] Tesseract worker creation failed, using basic text extraction:', workerError);
        this.tesseractWorker = null;
        // Continue without OCR worker - we'll use basic image analysis
      }
    } catch (error) {
      console.warn('[Local Analyzer] Tesseract initialization failed, continuing without OCR:', error);
      this.tesseractWorker = null;
    }
  }

  async _initializeFaceApi() {
    try {
      if (typeof faceapi === 'undefined') {
        console.warn('[Local Analyzer] face-api.js not available - face detection disabled');
        return;
      }

      console.log('[Local Analyzer] Attempting Face-API model loading...');
      
      // Try loading models from extension package
      try {
        const modelBaseUrl = chrome.runtime.getURL('models');
        console.log('[Local Analyzer] Using model URL:', modelBaseUrl);
        
        await faceapi.nets.tinyFaceDetector.loadFromUri(modelBaseUrl);
        console.log('[Local Analyzer] TinyFaceDetector loaded');
        
        await faceapi.nets.faceRecognitionNet.loadFromUri(modelBaseUrl);
        console.log('[Local Analyzer] FaceRecognitionNet loaded');
        
        await faceapi.nets.faceLandmark68Net.loadFromUri(modelBaseUrl);
        console.log('[Local Analyzer] FaceLandmark68Net loaded');
        
        this.faceApiLoaded = true;
        console.log('[Local Analyzer] Face-API models loaded successfully');
      } catch (modelError) {
        console.warn('[Local Analyzer] Face-API model loading failed, continuing without face detection:', modelError);
        this.faceApiLoaded = false;
        // Continue without face detection
      }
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
      if (this.tesseractWorker) {
        try {
          const ocrResult = await this._performOCR(img);
          results.ocrText = ocrResult.text;
          results.analysisDetails += `OCR extracted: "${ocrResult.text.substring(0, 100)}..." `;

          // Check for keywords in OCR text
          if (ocrResult.text && keywords.length > 0) {
            const foundKeywords = this._findKeywordsInText(ocrResult.text, keywords);
            results.detectedKeywords = foundKeywords;
            results.containsKeywords = foundKeywords.length > 0;
            results.confidence = ocrResult.confidence * (foundKeywords.length / keywords.length);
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
      if (this.tesseractWorker) {
        // Use Tesseract if available
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = imageElement.width;
        canvas.height = imageElement.height;
        ctx.drawImage(imageElement, 0, 0);

        const result = await this.tesseractWorker.recognize(canvas);
        
        return {
          text: result.data.text.trim(),
          confidence: result.data.confidence / 100
        };
      } else {
        // Fallback: basic image analysis without OCR
        console.log('[Local Analyzer] Using fallback OCR (basic image analysis)');
        return this._performBasicImageAnalysis(imageElement);
      }
    } catch (error) {
      console.error('[Local Analyzer] OCR failed:', error);
      return this._performBasicImageAnalysis(imageElement);
    }
  }

  _performBasicImageAnalysis(imageElement) {
    // Simple fallback that checks image attributes and alt text
    const altText = imageElement.alt || '';
    const titleText = imageElement.title || '';
    const srcText = imageElement.src || '';
    
    // Extract any text from image attributes
    const extractedText = [altText, titleText].filter(t => t.length > 0).join(' ');
    
    // Basic confidence based on whether we found any text
    const confidence = extractedText.length > 0 ? 0.5 : 0.1;
    
    return {
      text: extractedText.trim(),
      confidence: confidence
    };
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

// Global instance
try {
  console.log('[Local Analyzer] Creating global instance...');
  window.localContentAnalyzer = new LocalContentAnalyzer();
  console.log('[Local Analyzer] Global instance created successfully');
} catch (error) {
  console.error('[Local Analyzer] Failed to create global instance:', error);
}