/* global Tesseract */

// Wrap everything in a try-catch to ensure any error is reported.
try {
  const args = new URLSearchParams(location.search);
  const id = args.get('id');

  const postError = (message) => {
    parent.postMessage({
      command: 'error',
      id,
      message: message
    }, '*');
  };

  addEventListener('message', e => {
    const request = e.data;

    if (!request || !request.src) {
      postError('Invalid request received by the OCR engine.');
      return;
    }

    Tesseract.createWorker(request.lang, 1, {
      'workerBlobURL': false,
      'workerPath': 'worker-overwrites.js',
      'corePath': 'tesseract/tesseract-core-simd-lstm.wasm.js',
      'cacheMethod': 'none',
      'langPath': 'https://tessdata.projectnaptha.com/' + request.accuracy,
      logger(report) {
        parent.postMessage({
          command: 'report',
          id,
          report
        }, '*');
      },
      errorHandler(e) {
        console.warn('Tesseract errorHandler:', e);
        postError(e.message || e.toString());
      }
    }).then(async worker => {
      try {
        const params = {};
        if (request.lang.endsWith('_vert')) {
          params['tessedit_pageseg_mode'] = Tesseract.PSM.SINGLE_BLOCK_VERT_TEXT;
        }
        if (['chi_sim', 'chi_tra', 'jpn', 'jpn_vert', 'kor', 'tha'].includes(request.lang)) {
          params['preserve_interword_spaces'] = '1';
        }
        await worker.setParameters(params);

        const result = (await worker.recognize(request.src, {}, {
          hocr: true
        })).data;

        if (['chi_sim', 'chi_tra', 'jpn', 'jpn_vert', 'kor', 'tha'].includes(request.lang)) {
          if (result.hocr) {
            result.hocr = result.hocr.replace(/>\\s+</g, '><');
          }
        }

        parent.postMessage({
          command: 'result',
          id,
          result
        }, '*');
      } catch (e) {
        console.warn('Tesseract recognition block error:', e);
        postError(e.message || e.toString());
      } finally {
        worker.terminate();
      }
    }).catch(err => {
      // Catch errors from createWorker promise itself
      console.warn('Tesseract createWorker promise error:', err);
      postError(err.message || err.toString());
    });
  });

} catch (globalError) {
  // This will catch any synchronous error during script initialization.
  console.error('A global error occurred in engine/index.js:', globalError);
  // We can't use postError here if 'id' is not initialized, so we send a generic message.
  parent.postMessage({
    command: 'error',
    id: new URLSearchParams(location.search).get('id'),
    message: globalError.message || 'A global error occurred in the OCR engine.'
  }, '*');
} 