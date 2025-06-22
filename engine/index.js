/* global Tesseract */

// Wrap everything in a try-catch to ensure any error is reported.
try {
  console.log('[Engine] Script starting...');
  const args = new URLSearchParams(location.search);
  const id = args.get('id');
  console.log('[Engine] ID:', id);

  const postError = (message) => {
    console.error('[Engine] Posting error:', message);
    parent.postMessage({
      command: 'error',
      id,
      message: message
    }, '*');
  };

  console.log('[Engine] Adding message listener...');
  addEventListener('message', e => {
    console.log('[Engine] Received message:', e.data);
    const request = e.data;

    if (!request || !request.src) {
      postError('Invalid request received by the OCR engine.');
      return;
    }

    console.log('[Engine] Creating Tesseract worker with config:', {
      lang: request.lang,
      accuracy: request.accuracy,
      src: request.src ? 'IMAGE_DATA_PROVIDED' : 'NO_IMAGE_DATA'
    });

    Tesseract.createWorker(request.lang, 1, {
      'workerBlobURL': false,
      'workerPath': chrome.runtime.getURL('engine/tesseract/worker.min.js'),
      'corePath': chrome.runtime.getURL('engine/tesseract/tesseract-core-simd-lstm.wasm.js'),
      'cacheMethod': 'none',
      'langPath': chrome.runtime.getURL('tessdata/'),
      'gzip': false,
      logger(report) {
        console.log('[Engine] Tesseract progress:', report);
        parent.postMessage({
          command: 'report',
          id,
          report
        }, '*');
      },
      errorHandler(e) {
        console.warn('[Engine] Tesseract errorHandler:', e);
        postError(e.message || e.toString());
      }
    }).then(async worker => {
      console.log('[Engine] Worker created successfully');
      try {
        const params = {};
        if (request.lang.endsWith('_vert')) {
          params['tessedit_pageseg_mode'] = Tesseract.PSM.SINGLE_BLOCK_VERT_TEXT;
        }
        if (['chi_sim', 'chi_tra', 'jpn', 'jpn_vert', 'kor', 'tha'].includes(request.lang)) {
          params['preserve_interword_spaces'] = '1';
        }
        console.log('[Engine] Setting parameters:', params);
        await worker.setParameters(params);

        console.log('[Engine] Starting recognition...');
        const result = (await worker.recognize(request.src, {}, {
          hocr: true
        })).data;

        console.log('[Engine] Recognition completed. Result:', result);
        console.log('[Engine] Result type:', typeof result);
        console.log('[Engine] Result keys:', result ? Object.keys(result) : 'null');
        console.log('[Engine] Result text:', result?.text);
        console.log('[Engine] Result confidence:', result?.confidence);

        if (['chi_sim', 'chi_tra', 'jpn', 'jpn_vert', 'kor', 'tha'].includes(request.lang)) {
          if (result.hocr) {
            result.hocr = result.hocr.replace(/>\\s+</g, '><');
          }
        }

        console.log('[Engine] Posting result to parent...');
        parent.postMessage({
          command: 'result',
          id,
          result
        }, '*');
      } catch (e) {
        console.warn('[Engine] Tesseract recognition block error:', e);
        postError(e.message || e.toString());
      } finally {
        console.log('[Engine] Terminating worker...');
        worker.terminate();
      }
    }).catch(err => {
      // Catch errors from createWorker promise itself
      console.warn('[Engine] Tesseract createWorker promise error:', err);
      postError(err.message || err.toString());
    });
  });

  console.log('[Engine] Script initialization completed');

} catch (globalError) {
  // This will catch any synchronous error during script initialization.
  console.error('[Engine] A global error occurred in engine/index.js:', globalError);
  // We can't use postError here if 'id' is not initialized, so we send a generic message.
  parent.postMessage({
    command: 'error',
    id: new URLSearchParams(location.search).get('id'),
    message: globalError.message || 'A global error occurred in the OCR engine.'
  }, '*');
} 