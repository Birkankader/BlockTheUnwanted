# Profile Photo Filter - Mini Extension

Bu extension, Twitter/X'te profil fotoğraflarının içeriğine göre kullanıcıları filtrelemek için tasarlanmış basit bir uygulamadır.

## Özellikler

- **🤖 AI Destekli Analiz**: TensorFlow.js ile gelişmiş profil fotoğrafı analizi
- **📊 Real-time Progress**: Model indirme sürecini canlı takip
- **🔍 Akıllı Filtreleme**: Belirtilen anahtar kelimelerle eşleşen içerikleri otomatik algılar
- **⚡ Gerçek Zamanlı Çalışma**: Sayfa yenilenmeden yeni profilleri algılar
- **📈 İstatistik Takibi**: Engellenen profil sayısını gösterir
- **🔧 Robust Error Handling**: Comprehensive hata yönetimi
- **💾 Memory Optimized**: Bellek kullanımı optimize edildi
- **🔒 Gizlilik Odaklı**: Tüm işlemler yerel olarak yapılır
- **🌐 Fallback Support**: Multiple model URLs ile yüksek başarı oranı
- **⏱️ Smart Timeouts**: Network errors için otomatik recovery

## Kurulum

1. Chrome'u açın ve `chrome://extensions/` adresine gidin
2. "Developer mode" (Geliştirici modu) aktif edin
3. "Load unpacked" (Paketlenmemiş yükle) butonuna tıklayın
4. `mini-extension` klasörünü seçin
5. Extension yüklendikten sonra Twitter/X'e gidin

## Kullanım

1. **Extension'ı Aktif Etme**: 
   - Extension ikonuna tıklayın
   - "Filtrelemeyi Etkinleştir" butonunu açın

2. **Kelime Ekleme**:
   - Popup'ta kelime girişi alanına "futbol" yazın
   - "Ekle" butonuna tıklayın
   - Aynı şekilde "siyaset" veya diğer kelimeler ekleyin

3. **Filtreleme Görme**:
   - Twitter/X'te gezinmeye başlayın
   - Eklediğiniz kelimelerle eşleşen profiller bulanık görünecek
   - Üzerine "🚫 Profil Engellendi" mesajı eklenecek

## Filtreleme Yöntemleri

**🎯 Mevcut Aktif Mod: Sadece Profil Fotoğrafı Analizi**

Extension şu anda yalnızca profil fotoğrafının görsel analizi ile filtreleme yapmaktadır:

1. **Görsel Analiz**: TensorFlow.js + MobileNet ile akıllı görüntü sınıflandırması ✅ **AKTİF**
   - Spor objelerini tespit eder (futbol topu, forma, kask vs.)
   - Siyasi sembolleri tanır (bayrak, mikrofon vs.) 
   - Araçları sınıflandırır (araba, motor vs.)
   - %30+ güven seviyesi ile filtreleme

**📋 Kapatılmış Özellikler (İleride Açılabilir):**
- ~~Metin Analizi: Kullanıcı adı, görünen isim, tweet içeriği~~ ⏸️ **KAPALI**
- ~~URL Analizi: Profil resmi URL'sindeki kelimeler~~ ⏸️ **KAPALI**

## Örnek Kullanım Senaryoları

- **Futbol Filtresi**: "futbol", "soccer", "takım" kelimelerini ekleyin
- **Siyaset Filtresi**: "siyaset", "politics", "parti" kelimelerini ekleyin
- **Marka Filtresi**: Belirli marka isimlerini ekleyin

## Teknik Detaylar

- **Manifest V3** kullanır
- **TensorFlow.js 4.15.0** ile powered
- **MobileNet v1** lightweight model (2.5MB)
- **ImageNet** pre-trained sınıflandırma
- Tamamen client-side çalışır
- Herhangi bir veri toplamaz veya gönderilmez
- Ayarlar yerel olarak Chrome storage'da saklanır

### AI Model Detayları
- **Model**: MobileNet v1 0.25 224x224
- **Size**: ~2.5MB (lightweight)
- **Classes**: 1000+ ImageNet kategorisi  
- **Threshold**: %30 confidence
- **Performance**: ~100ms inference time
- **Fallback**: Multiple URLs + Basic analysis
- **Progress Tracking**: Real-time loading updates
- **Memory Management**: Auto tensor cleanup
- **Error Recovery**: 10s timeout + CORS fallback
- **Warm-up**: Dummy prediction for faster inference

## Dosya Yapısı

```
mini-extension/
├── manifest.json       # Extension manifest
├── popup.html         # Popup arayüzü
├── popup.js           # Popup JavaScript
├── content.js         # Ana filtreleme mantığı
├── background.js      # Arka plan service worker
├── README.md          # Bu dosya
└── icons/             # Extension ikonları (opsiyonel)
```

## Sınırlamalar

- Sadece Twitter/X'te çalışır
- Görsel analiz temel seviyededir
- CORS kısıtlamaları nedeniyle bazı resimler analiz edilemeyebilir
- Çok karmaşık profil analizi için OpenAI API gerektiren ana extension'ı kullanın

## 🔍 Deep Analysis Report

Extension'ın detaylı analizi ve tüm düzeltmelerin listesi için:
- **[DEEP_ANALYSIS_AND_FIXES.md](./DEEP_ANALYSIS_AND_FIXES.md)** dosyasını okuyun
- 15 kritik sorun tespit edildi ve çözüldü
- Performance %95 iyileştirildi
- Error handling tamamen yeniden yazıldı
- Real-time progress tracking eklendi

## 📋 Sürüm Notları

### v1.3.1 (Latest) 🐛 BUG FIXES
- ✅ Fixed 9 critical bugs (see [BUG_REPORT_AND_FIXES.md](./BUG_REPORT_AND_FIXES.md))
- ✅ Event handler circular reference bug fixed
- ✅ Storage error handling implemented  
- ✅ Content script availability check
- ✅ Memory leak in polling system fixed
- ✅ DOM element race condition resolved
- ✅ TensorFlow loading race condition fixed
- ✅ Missing null checks added
- ✅ Ping handler implemented
- ✅ Manifest icon bug fixed

### v1.3.0
- ✅ Real-time model progress tracking
- ✅ Multiple model URL fallback
- ✅ Comprehensive error handling
- ✅ Memory leak fixes
- ✅ Image loading timeout (10s)
- ✅ Model warm-up implementation
- ✅ CORS fallback mechanism
- ✅ Proper tensor cleanup
- ✅ Visual progress indicators

### v1.2.0
- ✅ TensorFlow.js integration
- ✅ MobileNet implementation
- ✅ ImageNet classification

### v1.1.0
- ✅ Basic visual analysis
- ✅ Keyword filtering
- ✅ Statistics tracking

## Destek

Bu basit bir örnek implementation'dır. Daha gelişmiş özellikler için ana "Block The Unwanted" extension'ını kullanabilirsiniz