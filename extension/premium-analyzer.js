/**
 * Premium Content Analysis Engine
 * Server-based OpenAI integration for advanced analysis
 */

class PremiumContentAnalyzer {
  constructor() {
    this.serverUrl = 'http://localhost:5000'; // Will be configurable
    this.apiKey = null;
    this.initialized = false;
  }

  async initialize(apiKey) {
    this.apiKey = apiKey;
    this.initialized = !!apiKey;
    
    if (this.initialized) {
      console.log('[Premium Analyzer] ✅ Premium tier initialized with API key');
    }
    
    return this.initialized;
  }

  async analyzeImage(imageUrl, keywords = []) {
    if (!this.initialized) {
      throw new Error('Premium analyzer not initialized');
    }

    try {
      const startTime = Date.now();
      
      // Convert image to base64 if needed
      const imageBase64 = await this._imageToBase64(imageUrl);
      
      const response = await fetch(`${this.serverUrl}/api/analyze-content`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          keywords,
          content: {
            imageBase64,
            imageUrl
          },
          contentType: 'image'
        })
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const result = await response.json();
      result.processingTime = Date.now() - startTime;
      result.tier = 'premium';
      
      return result;
    } catch (error) {
      console.error('[Premium Analyzer] Image analysis failed:', error);
      return {
        containsKeywords: false,
        detectedKeywords: [],
        confidence: 0,
        contentType: 'image',
        analysisDetails: `Premium analysis failed: ${error.message}`,
        processingTime: 0,
        tier: 'premium'
      };
    }
  }

  async analyzeVideo(videoUrl, keywords = []) {
    if (!this.initialized) {
      throw new Error('Premium analyzer not initialized');
    }

    try {
      const startTime = Date.now();
      
      const response = await fetch(`${this.serverUrl}/api/analyze-content`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          keywords,
          content: {
            videoUrl
          },
          contentType: 'video'
        })
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const result = await response.json();
      result.processingTime = Date.now() - startTime;
      result.tier = 'premium';
      
      return result;
    } catch (error) {
      console.error('[Premium Analyzer] Video analysis failed:', error);
      return {
        containsKeywords: false,
        detectedKeywords: [],
        confidence: 0,
        contentType: 'video',
        analysisDetails: `Premium video analysis failed: ${error.message}`,
        processingTime: 0,
        tier: 'premium'
      };
    }
  }

  async analyzeText(text, keywords = []) {
    // Text analysis can use local processing for both tiers
    const foundKeywords = keywords.filter(keyword => 
      text.toLowerCase().includes(keyword.toLowerCase())
    );
    
    return {
      containsKeywords: foundKeywords.length > 0,
      detectedKeywords: foundKeywords,
      confidence: foundKeywords.length > 0 ? 0.95 : 0,
      contentType: 'text',
      analysisDetails: `Premium text analysis: ${foundKeywords.length} keywords found`,
      processingTime: 1,
      tier: 'premium'
    };
  }

  async analyzeBatch(requests) {
    if (!this.initialized) {
      throw new Error('Premium analyzer not initialized');
    }

    try {
      const response = await fetch(`${this.serverUrl}/api/analyze-batch`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ requests })
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const results = await response.json();
      return results.map(result => ({ ...result, tier: 'premium' }));
    } catch (error) {
      console.error('[Premium Analyzer] Batch analysis failed:', error);
      throw error;
    }
  }

  async _imageToBase64(imageUrl) {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const base64 = reader.result.split(',')[1];
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      console.error('[Premium Analyzer] Image conversion failed:', error);
      throw error;
    }
  }

  async testConnection() {
    try {
      const response = await fetch(`${this.serverUrl}/api/health`);
      return response.ok;
    } catch (error) {
      return false;
    }
  }

  getAnalyzerInfo() {
    return {
      type: 'premium',
      tier: 'premium',
      capabilities: {
        textAnalysis: true,
        imageOCR: true,
        faceDetection: true,
        videoAnalysis: true,
        speechToText: true,
        batchProcessing: true
      },
      status: this.initialized ? 'ready' : 'not_initialized',
      serverUrl: this.serverUrl
    };
  }

  setServerUrl(url) {
    this.serverUrl = url;
  }
}

// Global instance
try {
  console.log('[Premium Analyzer] Creating global instance...');
  window.premiumContentAnalyzer = new PremiumContentAnalyzer();
  console.log('[Premium Analyzer] Global instance created successfully');
} catch (error) {
  console.error('[Premium Analyzer] Failed to create global instance:', error);
}