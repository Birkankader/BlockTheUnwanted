# Local Models Directory

This directory contains the WebAssembly models for local content analysis.

## Required Files for Production:

### Face-API.js Models
Download from: https://github.com/justadudewhohacks/face-api.js/tree/master/weights

- `tiny_face_detector_model-weights_manifest.json`
- `tiny_face_detector_model-shard1.bin`
- `face_recognition_model-weights_manifest.json`
- `face_recognition_model-shard1.bin`
- `face_landmark_68_model-weights_manifest.json`
- `face_landmark_68_model-shard1.bin`

### Tesseract.js Models
Models are automatically downloaded by Tesseract.js worker when needed.

## Installation Instructions:

1. Download the face-api.js model files from the official repository
2. Place them in this directory
3. Update the model paths in `local-analyzer.js` if needed
4. The extension will automatically load these models for offline processing

## File Sizes:
- Total face-api.js models: ~2-3MB
- These are loaded once and cached by the browser