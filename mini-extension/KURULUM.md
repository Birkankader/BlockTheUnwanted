# Profile Photo Filter - Kurulum Rehberi

## Hızlı Kurulum

1. **Chrome Browser'ı açın**
2. **Extensions sayfasına gidin**: `chrome://extensions/`
3. **Developer mode'u aktif edin** (sağ üst köşe)
4. **"Load unpacked" (Paketlenmemiş yükle) butonuna tıklayın**
5. **Bu `mini-extension` klasörünü seçin**
6. **Extension yüklendikten sonra Twitter/X'e gidin**

## Test Etme

### 1. Extension'ı Aktif Etme
- Chrome toolbar'ında "PF" ikonuna tıklayın
- "Filtrelemeyi Etkinleştir" butonunun aktif olduğunu kontrol edin

### 2. Test Kelimeleri Ekleme
İlk test için şu kelimeleri ekleyin:
- `futbol`
- `siyaset`
- `test` (kendi profilinizle test etmek için)

### 3. Filtrelemeyi Görme
- Twitter/X'e gidin
- Timeline'ınızda gezinin
- Eklediğiniz kelimelerle eşleşen profiller bulanık görünecek
- Profiller üzerinde "🚫 Profil Engellendi" mesajı görünecek

## Nasıl Çalışır

**🎯 Mevcut Mod: Sadece Profil Fotoğrafı Analizi**

Extension şu anda yalnızca profil fotoğrafının görsel analizi ile çalışmaktadır:

1. **AI Görsel Analiz**: TensorFlow.js + MobileNet ile akıllı sınıflandırma ✅ **AKTİF**
   - Futbol topu, forma, kask gibi spor objelerini tespit eder
   - Bayrak, mikrofon gibi siyasi sembolleri tanır
   - Araba, motor gibi araçları sınıflandırır
   - ~100ms hızında analiz

**⏸️ Kapatılmış Özellikler:**
- ~~Kullanıcı adı kontrolü~~ 
- ~~Görünen isim kontrolü~~ 
- ~~Tweet içeriği kontrolü~~
- ~~Profil resmi URL kontrolü~~

## Özellikler

- ✅ Tamamen lokal çalışır
- ✅ API key gerektirmez
- ✅ Gerçek zamanlı filtreleme
- ✅ Çoklu kelime desteği
- ✅ İstatistik takibi
- ✅ Türkçe arayüz
- 🎯 **Sadece profil fotoğrafı analizi** (performans için optimize edilmiş)

## Sorun Giderme

### Extension çalışmıyor
- Developer mode'un aktif olduğunu kontrol edin
- Extension'ın enabled olduğunu kontrol edin
- Chrome'u yeniden başlatın

### Filtreleme çalışmıyor
- Kelimeler doğru eklenmiş mi kontrol edin
- "Filtrelemeyi Etkinleştir" butonunun açık olduğunu kontrol edin
- Browser console'da (F12) error olup olmadığını kontrol edin

### Profiller engellenmedi
- Kelimeler küçük harfle eklenmelidir
- Twitter/X sayfasını yenileyin
- Birkaç saniye bekleyin (analiz zaman alır)

## Sınırlamalar

- Sadece Twitter/X'te çalışır
- Görsel analiz basit seviyededir
- Bazı profil resimleri CORS nedeniyle analiz edilemez
- Çok karmaşık analiz için ana extension'ı kullanın

## Daha Fazla Bilgi

Daha gelişmiş özellikler için ana "Block The Unwanted" extension'ına bakabilirsiniz.
Bu mini versiyon sadece örnek amaçlıdır.