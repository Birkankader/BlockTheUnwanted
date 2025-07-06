# Profile Photo Filter - Mini Extension

Bu extension, Twitter/X'te profil fotoğraflarının içeriğine göre kullanıcıları filtrelemek için tasarlanmış basit bir uygulamadır.

## Özellikler

- **Tamamen Lokalde Çalışır**: Herhangi bir API anahtarı gerektirmez
- **Kelime Bazlı Filtreleme**: "futbol", "siyaset" gibi kelimeler ekleyerek filtreleme yapabilirsiniz
- **Çoklu Analiz Yöntemi**: 
  - Kullanıcı adı ve görünen isim analizi
  - Tweet içeriği analizi
  - Profil resmi URL analizi
  - Görsel renk analizi (temel)
- **Gerçek Zamanlı Filtreleme**: Yeni tweetler yüklendiğinde otomatik analiz
- **İstatistikler**: Engellenen profil sayısı takibi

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
- **Fallback**: Basic analysis CORS durumunda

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

## Destek

Bu basit bir örnek implementation'dır. Daha gelişmiş özellikler için ana "Block The Unwanted" extension'ını kullanabilirsiniz