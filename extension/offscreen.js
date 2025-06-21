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
} 