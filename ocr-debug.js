// OCR Debug Script
// Bu scripti tarayıcı konsolunda çalıştırarak OCR'ı test edebilirsiniz

// OCR'ı test et
async function testOCR() {
  console.log('🧪 OCR Test başlatılıyor...');
  
  // İlk görüntüyü bul
  const firstImage = document.querySelector('[data-testid="tweet"] img');
  if (!firstImage) {
    console.error('❌ Tweet içinde görüntü bulunamadı');
    return;
  }
  
  console.log('📸 Test edilecek görüntü:', firstImage.src);
  
  // OCR analizi yap
  try {
    const response = await new Promise((resolve) => {
      chrome.runtime.sendMessage(
        { 
          action: 'localOcrRequest', 
          imageUrl: firstImage.src, 
          keywords: ['test', 'keyword'] 
        },
        (response) => {
          resolve(response);
        }
      );
    });
    
    console.log('✅ OCR Sonucu:', response);
    
    if (response.error) {
      console.error('❌ OCR Hatası:', response.error);
    } else {
      console.log('📝 Çıkarılan metin:', response.extractedText);
      console.log('🔑 Bulunan keyword\'ler:', response.detectedKeywords);
    }
  } catch (error) {
    console.error('❌ OCR testi başarısız:', error);
  }
}

// Keyword filtrelemeyi test et
function testKeywordFiltering() {
  console.log('🧪 Keyword filtreleme testi...');
  
  // Mevcut keyword'leri kontrol et
  chrome.storage.local.get(['filterKeywords'], (result) => {
    console.log('📋 Mevcut keyword\'ler:', result.filterKeywords);
    
    // Test keyword'ü ekle
    const testKeyword = 'TEST_' + Date.now();
    result.filterKeywords = result.filterKeywords || [];
    result.filterKeywords.push(testKeyword);
    
    console.log('➕ Test keyword ekleniyor:', testKeyword);
    
    chrome.storage.local.set({ filterKeywords: result.filterKeywords }, () => {
      console.log('✅ Keyword eklendi, 3 saniye sonra kaldırılacak...');
      
      // 3 saniye sonra kaldır
      setTimeout(() => {
        chrome.storage.local.get(['filterKeywords'], (result2) => {
          result2.filterKeywords = result2.filterKeywords.filter(k => k !== testKeyword);
          chrome.storage.local.set({ filterKeywords: result2.filterKeywords }, () => {
            console.log('🗑️ Test keyword kaldırıldı');
          });
        });
      }, 3000);
    });
  });
}

// Offscreen document durumunu kontrol et
async function checkOffscreenStatus() {
  console.log('🧪 Offscreen document durumu kontrol ediliyor...');
  
  try {
    const clients = await clients.matchAll();
    const offscreenClient = clients.find(c => c.url.includes('offscreen.html'));
    
    if (offscreenClient) {
      console.log('✅ Offscreen document aktif:', offscreenClient.url);
    } else {
      console.log('❌ Offscreen document bulunamadı');
    }
  } catch (error) {
    console.log('⚠️ Offscreen durumu kontrol edilemedi:', error);
  }
}

// Test fonksiyonlarını global yap
window.twitterOCRDebug = {
  testOCR,
  testKeywordFiltering,
  checkOffscreenStatus,
  runAllTests: async function() {
    console.log('🚀 Tüm testler başlatılıyor...\n');
    await testOCR();
    console.log('\n');
    testKeywordFiltering();
    console.log('\n');
    await checkOffscreenStatus();
    console.log('\n✅ Testler tamamlandı!');
  }
};

console.log('🛠️ OCR Debug Tools yüklendi!');
console.log('Kullanım:');
console.log('  window.twitterOCRDebug.testOCR() - OCR\'ı test et');
console.log('  window.twitterOCRDebug.testKeywordFiltering() - Keyword filtrelemeyi test et');
console.log('  window.twitterOCRDebug.checkOffscreenStatus() - Offscreen document durumunu kontrol et');
console.log('  window.twitterOCRDebug.runAllTests() - Tüm testleri çalıştır');