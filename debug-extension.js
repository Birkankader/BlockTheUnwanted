// Debug script to test extension components
console.log('=== Extension Debug Script Loading ===');

// Check if analyzers are available
setTimeout(() => {
  console.log('=== Analyzer Availability Check ===');
  console.log('Local Analyzer:', !!window.localContentAnalyzer);
  console.log('Premium Analyzer:', !!window.premiumContentAnalyzer);
  console.log('Tesseract:', typeof Tesseract !== 'undefined');
  console.log('Face API:', typeof faceapi !== 'undefined');
  
  if (window.localContentAnalyzer) {
    console.log('Local Analyzer Info:', window.localContentAnalyzer.getAnalyzerInfo());
    
    // Test initialization
    window.localContentAnalyzer.initialize()
      .then(() => {
        console.log('✅ Local analyzer initialized successfully');
        console.log('Final capabilities:', window.localContentAnalyzer.getAnalyzerInfo());
      })
      .catch(error => {
        console.error('❌ Local analyzer initialization failed:', error);
      });
  }
}, 1000);

// Test basic functionality
setTimeout(() => {
  if (window.localContentAnalyzer && window.localContentAnalyzer.initialized) {
    console.log('=== Testing Text Analysis ===');
    window.localContentAnalyzer.analyzeText('test crypto bitcoin', ['crypto', 'bitcoin'])
      .then(result => {
        console.log('Text analysis result:', result);
      })
      .catch(error => {
        console.error('Text analysis failed:', error);
      });
  }
}, 3000);