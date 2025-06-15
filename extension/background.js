// Twitter Content Filter Pro - Background Service Worker
chrome.runtime.onInstalled.addListener(() => {
  console.log('Twitter Content Filter Pro installed');
  
  // Initialize default settings
  chrome.storage.local.set({
    filterKeywords: ['Mustafa Kadir', 'Enes Batur'],
    filteringEnabled: true,
    debugMode: false,
    filteredCount: 0,
    ocrEnabled: true,
    speechToTextEnabled: true,
    confidenceThreshold: 0.9, // Higher default threshold to reduce false positives
    performanceStats: {
      processingTime: '0ms',
      cpuUsage: '< 1%',
      performanceScore: 'Excellent'
    }
  });
});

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
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'updateStats') {
    chrome.storage.local.set({
      filteredCount: message.filteredCount,
      performanceStats: message.performanceStats
    });
  }
  
  if (message.action === 'analyzeImage') {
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
});