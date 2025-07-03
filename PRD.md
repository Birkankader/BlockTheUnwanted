
# Ürün Gereksinimleri Dokümanı (PRD): Block The Unwanted

**Sürüm:** 2.0
**Tarih:** 3 Temmuz 2025

## 1. Genel Bakış ve Amaç

"Block The Unwanted", kullanıcıların Twitter/X deneyimlerini kişiselleştirmelerine ve istenmeyen içeriklerden arındırmalarına olanak tanıyan gelişmiş bir tarayıcı eklentisidir. Eklenti, basit anahtar kelime engellemenin ötesine geçerek, görsellerdeki metinleri (OCR), videoları ve kullanıcı davranışlarını analiz eden çok katmanlı bir filtreleme sistemi sunar. Amacı, kullanıcılara daha güvenli, temiz ve odaklanmış bir sosyal medya ortamı sağlamaktır.

## 2. Hedef Kitle

*   **Standart Kullanıcılar:** Belirli konu, kişi veya trendlerden rahatsız olan ve bunları akışlarından temizlemek isteyen genel Twitter/X kullanıcıları.
*   **Marka Güvenliği Odaklı Profesyoneller:** Marka itibarına zarar verebilecek içeriklerle etkileşimi en aza indirmek isteyen sosyal medya yöneticileri.
*   **Topluluk Yöneticileri:** Belirli topluluklarla ilişkili istenmeyen veya yanıltıcı içerikleri filtrelemek isteyenler.
*   **Hassas İçeriklerden Kaçınanlar:** Tetikleyici veya rahatsız edici olabilecek görsel ve metinsel içeriklerden kaçınmak isteyen kullanıcılar.

## 3. Temel Özellikler ve İşlevsellik

### 3.1. Çok Katmanlı İçerik Filtreleme

Eklenti, tweet'leri engellemek için birden fazla kriteri aynı anda değerlendiren sofistike bir sistem kullanır.

*   **Metin Analizi:**
    *   Kullanıcı tarafından tanımlanan anahtar kelimeleri tweet metinlerinde, kullanıcı adlarında ve profil açıklamalarında arar.
    *   Büyük/küçük harf duyarlı veya duyarsız arama seçeneği sunar.
*   **Topluluk Engelleme:**
    *   Kullanıcıların belirli Twitter/X topluluklarından gelen veya bu toplulukları referans alan tüm tweet'leri engellemesine olanak tanır.
    *   Topluluklar, isimleri veya URL'leri aracılığıyla eklenebilir.
*   **Reklam Engelleme:**
    *   "Sponsorlu", "Reklam" gibi etiketler taşıyan tanıtımlı tweet'leri otomatik olarak algılar ve gizler.
*   **Görsel Analizi (OCR):**
    *   **Yerel Motor (Tesseract.js):** Eklenti, görsellerin içindeki metinleri kullanıcının bilgisayarında, harici bir sunucuya göndermeden analiz eder. Bu, gizliliği korur ve temel OCR ihtiyaçları için yeterlidir.
    *   **Gelişmiş Motor (OpenAI GPT-4o - *Gelecek Sürüm*):** Daha yüksek doğruluk ve karmaşık görseller için OpenAI API'si üzerinden analiz yeteneği planlanmaktadır.
*   **Video ve Ses Analizi (*Gelecek Sürüm*):**
    *   Videolardaki konuşmaları metne dönüştürerek (speech-to-text) anahtar kelime analizi yapma yeteneği planlanmaktadır.

### 3.2. Kullanıcı Davranış Analizi (Otomatik Engelleme)

Bu proaktif koruma sistemi, belirli anahtar kelimeleri sürekli ve rahatsız edici bir şekilde kullanan "spam" veya "trol" hesapları otomatik olarak tespit eder ve engeller.

*   **Özelleştirilebilir Anahtar Kelimeler:** Kullanıcılar, davranış analizi için ayrı bir anahtar kelime listesi tanımlayabilir (örn: "saat", "çekiliş", "kripto").
*   **Puanlama Sistemi:**
    *   Bir kullanıcı, analiz listesindeki bir anahtar kelimeyi içeren bir tweet attığında puanı artar.
    *   Belirlenen bir "Aşırı Kullanım Eşiği"ne (örn: 3 puan) ulaşan kullanıcı otomatik olarak engellenir.
*   **Otomatik Profil Analizi:**
    *   Kullanıcı, ana akışında analiz listesindeki bir kelimeyi içeren bir tweet gördüğünde, eklenti o kullanıcının profilini arka planda otomatik olarak tarar.
    *   Kullanıcının son tweet'leri arasındaki anahtar kelime kullanım oranı, belirlenen "Profil Tarama Oranı"nı (örn: tweet'lerin %30'u) aşarsa, kullanıcı otomatik olarak engellenir.
*   **Gerçek Zamanlı Takip:** Bir kullanıcı bir kez takibe alındığında, gelecekteki tweet'leri de sürekli analiz edilir.

### 3.3. Kullanıcı Arayüzü ve Yönetim Paneli

Eklenti, tüm özelliklerin kolayca yönetilebildiği modern ve kullanıcı dostu bir arayüze sahiptir.

*   **Navigasyon:** Anahtar Kelimeler, Filtreler, Ayarlar ve İstatistikler arasında kolay geçiş sağlayan sekmeli yapı.
*   **Anahtar Kelime ve Topluluk Yönetimi:**
    *   Kolayca kelime ve topluluk ekleme, silme ve arama.
    *   Toplu seçim ve silme işlemleri.
*   **Filtre Ayarları:**
    *   Metin, Topluluk, OCR ve Davranış Analizi gibi her bir filtre türü ayrı ayrı açılıp kapatılabilir.
    *   OCR analizinin hassasiyet eşiği ayarlanabilir.
*   **Görünüm ve Dil:**
    *   Açık, Koyu ve Otomatik (sistem varsayılanı) tema seçenekleri.
    *   Türkçe ve İngilizce dil desteği.
*   **İstatistikler:**
    *   Toplam engellenen içerik sayısı, OCR ile tespit edilenler, ortalama analiz güven skoru gibi verileri gösteren bir panel.
*   **Veri Yönetimi:**
    *   Tüm ayarları ve listeleri JSON formatında içe/dışa aktarma.
    *   Tüm ayarları tek tuşla sıfırlama.

### 3.4. Filtrelenmiş İçerik Gösterimi

*   **Varsayılan Görünüm:** Engellenen bir tweet'in yerine, engelleme nedenini (örn: "Anahtar kelime nedeniyle engellendi"), hangi filtre tarafından engellendiğini (Metin, OCR vb.) ve tespit edilen anahtar kelimeleri gösteren bilgilendirici bir kart yerleştirilir.
*   **İçeriği Göster:** Kullanıcılar, tek tıkla engellenen içeriği geçici olarak görüntüleyebilir.
*   **Tamamen Gizle Seçeneği:** Ayarlardan aktive edildiğinde, engellenen içerikler hiçbir kart göstermeden DOM'dan tamamen kaldırılır.

### 3.5. Teknik Altyapı ve Performans

*   **Manifest V3 Uyumluluğu:** En güncel Chrome eklenti standartlarına uygundur.
*   **Arka Plan İşlemleri (`Service Worker`):** Eklentinin ana mantığı, tarayıcıyı yavaşlatmadan arka planda çalışır.
*   **Ekran Dışı Belge (`Offscreen Document`):** Yoğun işlem gücü gerektiren OCR analizi, kullanıcı arayüzünü kilitlememek için izole bir ortamda gerçekleştirilir.
*   **Veri Depolama:** Tüm ayarlar ve listeler, `chrome.storage.local` API'si kullanılarak yerel olarak saklanır. Kritik ayarların yedekleri `chrome.storage.sync` ile de tutulur.
*   **Önbellek (Cache) Yönetimi:** Analiz sonuçları ve kullanıcı verileri, performansı artırmak için geçici olarak önbelleğe alınır ve 10 gün sonra otomatik olarak temizlenir.

## 4. Gelecek Sürümler İçin Planlananlar (Roadmap)

*   **Premium Tier (Pro Sürüm):**
    *   Daha yüksek doğruluklu OCR için **OpenAI GPT-4o** entegrasyonu.
    *   Videolardaki konuşmaları analiz etmek için **OpenAI Whisper** tabanlı speech-to-text özelliği.
*   **Diğer Tarayıcılar İçin Destek:** Firefox ve Edge gibi diğer popüler tarayıcılar için eklenti sürümleri.
*   **Gelişmiş Raporlama:** Engellenen kullanıcılar ve içerikler hakkında daha detaylı ve görsel raporlar.
*   **Paylaşılabilir Listeler:** Kullanıcıların kendi engelleme listelerini diğer kullanıcılarla paylaşabilmesi.

## 5. Teknik Olmayan Gereksinimler

*   **Gizlilik:** Yerel OCR motoru sayesinde, kullanıcıların görsel verileri harici sunuculara gönderilmez. OpenAI entegrasyonu (gelecek sürümde) isteğe bağlı olacaktır ve gizlilik politikası net bir şekilde belirtilecektir.
*   **Kullanım Kolaylığı:** Arayüz, teknik bilgisi olmayan kullanıcılar için bile anlaşılır ve kolay yönetilebilir olmalıdır.
*   **Performans:** Eklenti, Twitter/X'in kullanımını fark edilir şekilde yavaşlatmamalıdır.
