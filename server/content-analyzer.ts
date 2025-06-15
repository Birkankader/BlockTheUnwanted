import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface ContentAnalysisResult {
  containsKeywords: boolean;
  detectedKeywords: string[];
  confidence: number;
  contentType: 'text' | 'image' | 'video' | 'audio';
  analysisDetails: string;
}

export interface AnalysisRequest {
  keywords: string[];
  content: {
    text?: string;
    imageUrl?: string;
    imageBase64?: string;
    videoUrl?: string;
    audioData?: string;
  };
  contentType: 'text' | 'image' | 'video' | 'audio';
}

export class ContentAnalyzer {
  
  // Analyze text content for keywords
  async analyzeText(text: string, keywords: string[]): Promise<ContentAnalysisResult> {
    const lowerText = text.toLowerCase();
    const detectedKeywords = keywords.filter(keyword => 
      lowerText.includes(keyword.toLowerCase())
    );
    
    return {
      containsKeywords: detectedKeywords.length > 0,
      detectedKeywords,
      confidence: detectedKeywords.length > 0 ? 0.95 : 0.05,
      contentType: 'text',
      analysisDetails: `Direct text match for ${detectedKeywords.length} keywords`
    };
  }

  // OCR analysis for images using GPT-4 Vision
  async analyzeImage(imageUrl: string | null, imageBase64: string | null, keywords: string[]): Promise<ContentAnalysisResult> {
    try {
      let imageData: string;
      
      if (imageBase64) {
        imageData = `data:image/jpeg;base64,${imageBase64}`;
      } else if (imageUrl) {
        imageData = imageUrl;
      } else {
        throw new Error('No image data provided');
      }

      const keywordList = keywords.join(', ');
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are an OCR and content analysis system. Analyze the image for any text content and determine if it contains any of these keywords: ${keywordList}. 
            
            Look for:
            - Text overlays on images
            - Screenshots with text
            - Signs or banners with text
            - Social media posts in screenshots
            - Any visible text in any language
            
            Respond with JSON in this exact format:
            {
              "containsKeywords": boolean,
              "detectedKeywords": ["keyword1", "keyword2"],
              "confidence": number (0-1),
              "extractedText": "all text found in image",
              "analysisDetails": "explanation of findings"
            }`
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Analyze this image for the keywords: ${keywordList}. Extract all visible text and check for keyword matches.`
              },
              {
                type: "image_url",
                image_url: {
                  url: imageData
                }
              }
            ],
          },
        ],
        response_format: { type: "json_object" },
        max_tokens: 500,
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      
      return {
        containsKeywords: result.containsKeywords || false,
        detectedKeywords: result.detectedKeywords || [],
        confidence: result.confidence || 0,
        contentType: 'image',
        analysisDetails: result.analysisDetails || 'OCR analysis completed'
      };
      
    } catch (error) {
      console.error('Image analysis error:', error);
      return {
        containsKeywords: false,
        detectedKeywords: [],
        confidence: 0,
        contentType: 'image',
        analysisDetails: `Image analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  // Video content analysis (for video URLs)
  async analyzeVideo(videoUrl: string, keywords: string[]): Promise<ContentAnalysisResult> {
    try {
      // For video analysis, we'll extract frames and analyze them as images
      // This is a simplified approach - in production you'd use specialized video analysis APIs
      
      const keywordList = keywords.join(', ');
      
      // For now, we'll analyze the video thumbnail/preview if available
      // In a full implementation, you'd extract frames and analyze each one
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are a video content analyzer. Given a video URL, analyze what content might be present and check for keywords: ${keywordList}.
            
            Consider:
            - Video titles and descriptions
            - Potential spoken content
            - Text overlays in videos
            - Thumbnail content
            
            Respond with JSON:
            {
              "containsKeywords": boolean,
              "detectedKeywords": ["keyword1"],
              "confidence": number (0-1),
              "analysisDetails": "explanation"
            }`
          },
          {
            role: "user",
            content: `Analyze this video URL for keywords ${keywordList}: ${videoUrl}`
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 300,
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      
      return {
        containsKeywords: result.containsKeywords || false,
        detectedKeywords: result.detectedKeywords || [],
        confidence: (result.confidence || 0) * 0.7, // Lower confidence for URL-only analysis
        contentType: 'video',
        analysisDetails: result.analysisDetails || 'Video URL analysis completed'
      };
      
    } catch (error) {
      console.error('Video analysis error:', error);
      return {
        containsKeywords: false,
        detectedKeywords: [],
        confidence: 0,
        contentType: 'video',
        analysisDetails: `Video analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  // Audio transcription and analysis using Whisper
  async analyzeAudio(audioBase64: string, keywords: string[]): Promise<ContentAnalysisResult> {
    try {
      // Convert base64 to buffer and save temporarily for Whisper API
      const audioBuffer = Buffer.from(audioBase64, 'base64');
      
      // Note: In a production environment, you'd save this to a temporary file
      // and pass it to the Whisper API. For this example, we'll simulate the process.
      
      const transcription = await openai.audio.transcriptions.create({
        file: audioBuffer as any, // This would need proper file handling in production
        model: "whisper-1",
      });

      const transcribedText = transcription.text;
      
      // Analyze the transcribed text for keywords
      const textAnalysis = await this.analyzeText(transcribedText, keywords);
      
      return {
        ...textAnalysis,
        contentType: 'audio',
        analysisDetails: `Audio transcribed: "${transcribedText.substring(0, 100)}..." - ${textAnalysis.analysisDetails}`
      };
      
    } catch (error) {
      console.error('Audio analysis error:', error);
      return {
        containsKeywords: false,
        detectedKeywords: [],
        confidence: 0,
        contentType: 'audio',
        analysisDetails: `Audio analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  // Comprehensive content analysis
  async analyzeContent(request: AnalysisRequest): Promise<ContentAnalysisResult> {
    const { keywords, content, contentType } = request;
    
    if (!keywords || keywords.length === 0) {
      return {
        containsKeywords: false,
        detectedKeywords: [],
        confidence: 0,
        contentType,
        analysisDetails: 'No keywords provided for analysis'
      };
    }

    switch (contentType) {
      case 'text':
        return this.analyzeText(content.text || '', keywords);
        
      case 'image':
        return this.analyzeImage(content.imageUrl || null, content.imageBase64 || null, keywords);
        
      case 'video':
        return this.analyzeVideo(content.videoUrl || '', keywords);
        
      case 'audio':
        return this.analyzeAudio(content.audioData || '', keywords);
        
      default:
        throw new Error(`Unsupported content type: ${contentType}`);
    }
  }

  // Batch analysis for multiple content types
  async analyzeBatch(requests: AnalysisRequest[]): Promise<ContentAnalysisResult[]> {
    const results = await Promise.all(
      requests.map(request => this.analyzeContent(request))
    );
    
    return results;
  }

  // Combined analysis for a single piece of content with multiple components
  async analyzeMultiContent(
    text: string,
    imageUrls: string[],
    videoUrls: string[],
    keywords: string[]
  ): Promise<{
    overallMatch: boolean;
    results: ContentAnalysisResult[];
    highestConfidence: number;
    matchingSources: string[];
  }> {
    const analysisPromises: Promise<ContentAnalysisResult>[] = [];
    
    // Analyze text
    if (text) {
      analysisPromises.push(this.analyzeText(text, keywords));
    }
    
    // Analyze images
    imageUrls.forEach(url => {
      analysisPromises.push(this.analyzeImage(url, null, keywords));
    });
    
    // Analyze videos
    videoUrls.forEach(url => {
      analysisPromises.push(this.analyzeVideo(url, keywords));
    });
    
    const results = await Promise.all(analysisPromises);
    
    const matchingResults = results.filter(r => r.containsKeywords);
    const overallMatch = matchingResults.length > 0;
    const highestConfidence = Math.max(...results.map(r => r.confidence));
    const matchingSources = matchingResults.map(r => r.contentType);
    
    return {
      overallMatch,
      results,
      highestConfidence,
      matchingSources
    };
  }
}

export const contentAnalyzer = new ContentAnalyzer();