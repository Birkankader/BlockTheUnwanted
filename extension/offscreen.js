// extension/offscreen.js

console.log('[Offscreen] Script file loading...');

const methods = {};

addEventListener('message', (e) => {
  if (e.data) {
    const { command, id, report, result, message } = e.data;

    if (methods[id]) {
      if (command === 'report') {
        methods[id].report(report);
      } else if (command === 'result') {
        methods[id].resolve(result);
      } else if (command === 'error') {
        methods[id].reject(Error(message));
      }

      if (command === 'result' || command === 'error') {
        if (methods[id].frame) {
            methods[id].frame.remove();
        }
        delete methods[id];
      }
    }
  }
});

function execute({ signal, lang, src, accuracy = '4.1.0' }, report) {
  return new Promise((resolve, reject) => {
    const frame = document.createElement('iframe');
    const id = 'worker-' + Math.random();

    const cleanup = () => {
      if (methods[id] && methods[id].frame) {
        methods[id].frame.remove();
      }
      delete methods[id];
    };

    frame.onerror = () => {
      cleanup();
      reject(new Error('OCR engine iframe failed to load.'));
    };

    methods[id] = { 
      report, 
      resolve: (result) => {
        cleanup();
        resolve(result);
      },
      reject: (error) => {
        cleanup();
        reject(error);
      },
      frame 
    };
    
    frame.src = chrome.runtime.getURL('engine/index.html?id=' + id);
    frame.style.display = 'none';
    frame.onload = () => frame.contentWindow.postMessage({
      lang,
      src,
      accuracy,
    }, '*');
    document.documentElement.append(frame);

    signal.addEventListener('abort', () => frame.remove());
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
      sendResponse({ data: result || null });
    } catch (error) {
      console.error('[Offscreen] Tesseract recognition failed:', error);
      sendResponse({ error: error.message || 'Unknown offscreen error' });
    } finally {
      // Stop the heartbeat
      if (heartbeatInterval) {
        clearInterval(heartbeatInterval);
        console.log('[Offscreen] Heartbeat stopped.');
      }
    }
    // Keep the message channel open for the asynchronous response
    return true;
  }
} 