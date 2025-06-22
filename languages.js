// Twitter Filter Pro - Dil Çevirileri
const LANGUAGES = {
  'tr': {
    // Header
    'app_title': 'Filter Pro',
    'status_text': 'İçerik Engelleyici',
    'status_active': 'Aktif',
    'status_inactive': 'Pasif',
    'toggle_all_filtering': 'Tüm filtrelemeyi aç/kapat',
    
    // Navigation
    'nav_keywords': 'Anahtar Kelimeler',
    'nav_filters': 'Filtreler',
    'nav_stats': 'İstatistikler',
    
    // Keywords Tab
    'section_keywords': 'Anahtar Kelimeler',
    'section_communities': 'Topluluklar',
    'add_button': 'Ekle',
    'keyword_placeholder': 'Engellenecek anahtar kelimeyi girin...',
    'community_placeholder': 'Topluluk adı veya bağlantısı...',
    'cancel_button': 'İptal',
    'save_button': 'Kaydet',
    'no_keywords_added': 'Henüz anahtar kelime eklenmemiş',
    'no_keywords_subtitle': 'İçerik filtrelemeye başlamak için anahtar kelimeler ekleyin',
    'no_communities_added': 'Henüz topluluk engellenmemiş',
    'no_communities_subtitle': 'İçeriklerini engellemek için topluluklar ekleyin',
    
    // Filters Tab
    'section_filter_types': 'Filtre Türleri',
    'text_analysis': 'Metin Analizi',
    'text_analysis_desc': 'Tweet metnini anahtar kelimeler için tarayın',
    'community_blocking': 'Topluluk Engelleme',
    'community_blocking_desc': 'Belirli toplulukları engelleyin',
    'image_ocr': 'Görüntü OCR',
    'image_ocr_desc': 'Görüntülerden metni yerel olarak çıkarın',
    'video_analysis': 'Video Analizi',
    'video_analysis_desc': 'Konuşmadan metne dönüştürme işlemi',
    'video_analysis_desc_coming_soon': 'Konuşmadan metne dönüştürme işlemi (Yakında)',
    
    'section_tier_settings': 'Seviye Ayarları',
    'free_tier': 'Ücretsiz',
    'premium_tier': 'Pro',
    'local_processing': 'Yerel İşleme',
    'ai_powered': 'Yapay Zeka Destekli',
    'free_features': 'Metin + Temel OCR',
    'premium_features': 'Yakında - Gelişmiş OCR + Video',
    'tier_active': 'Aktif',
    'tier_coming_soon': 'Yakında',
    'activate_pro': 'Pro\'yu Etkinleştir',
    'enter_api_key': 'OpenAI API Anahtarını girin',
    
    'section_detection_sensitivity': 'Algılama Hassasiyeti',
    'sensitivity_description': 'Görüntü ve videolarda anahtar kelimeler algılanırken filtrelemenin ne kadar katı olacağını kontrol eder.',
    'sensitivity_lower': 'Düşük değerler = Daha hassas (daha fazla içerik yakalayabilir ancak yanlış pozitiflerle)',
    'sensitivity_higher': 'Yüksek değerler = Daha kesin (yalnızca net eşleşmeleri yakalar)',
    'more_sensitive': 'Daha Hassas',
    'more_precise': 'Daha Kesin',
    
    // Stats Tab
    'section_statistics': 'İstatistikler',
    'total_blocked': 'Toplam Engellenen',
    'blocked_today': 'Bugün Engellenen',
    'ocr_detections': 'OCR Algılamaları',
    'avg_confidence': 'Ortalama Güven',
    
    'section_performance': 'Performans',
    'processing_speed': 'İşleme Hızı',
    'memory_usage': 'Bellek Kullanımı',
    'accuracy': 'Doğruluk',
    'performance_fast': 'Hızlı',
    'performance_low': 'Düşük',
    'performance_high': 'Yüksek',
    
    'section_actions': 'İşlemler',
    'clear_statistics': 'İstatistikleri Temizle',
    'export_data': 'Verileri Dışa Aktar',
    'import_data': 'Verileri İçe Aktar',
    'reset_all_settings': 'Tüm Ayarları Sıfırla',
    'extension_website': '📖 Uzantı Sayfası',
    'statistics_cleared': 'Temizlendi!',
    'website_opened': 'Açıldı!',
    'website_error': 'Hata!',
    
    // Content Script Messages
    'blocked_by_keyword': 'Anahtar kelime nedeniyle engellendi',
    'blocked_by_community': 'Topluluk nedeniyle engellendi',
    'blocked_by_ocr': 'Görüntü içeriği nedeniyle engellendi',
    'blocked_by_video': 'Video içeriği nedeniyle engellendi',
    'show_content': 'İçeriği Göster',
    'hide_content': 'İçeriği Gizle',
    'detected_keywords': 'Algılanan anahtar kelimeler',
    'confidence_score': 'Güven skoru',
    'blocked_keyword_detected': 'Anahtar kelime algılandı',
    'blocked_community_content': 'Topluluk içeriği engellendi',
    'text_contains_blocked_keywords': 'Metin engellenmiş anahtar kelimeler içeriyor',
    'image_ocr_detected_blocked': 'Görüntü OCR engellenmiş içerik algıladı',
    'video_analysis_detected_blocked': 'Video analizi engellenmiş içerik algıladı',
    'community_prefix': 'Topluluk:',
    'following_community_prefix': 'Takip Edilen Topluluk:',
    'member_following_prefix': 'Üye takip ediyor',
    'member_following_filtered': 'Üye filtrelenmiş içeriği takip ediyor',
    'community_id_prefix': 'Topluluk ID:',
    'confidence_suffix': '% güven',
    
    // Alerts and Messages
    'premium_coming_soon': '🚀 Yapay Zeka destekli özellikler yakında geliyor! Şu anda yalnızca yerel işleme ile Ücretsiz seviye mevcuttur.',
    'confirm_reset': 'Tüm ayarları sıfırlamak istediğinizden emin misiniz? Bu işlem geri alınamaz.',
    'reset_complete': 'Tüm ayarlar sıfırlandı',
    'export_complete': 'Veriler dışa aktarıldı',
    'import_complete': 'Veriler içe aktarıldı',
    'import_error': 'İçe aktarma hatası',
    'invalid_file': 'Geçersiz dosya formatı',
    
    // Theme and Language
    'theme_toggle': 'Temayı değiştir',
    'language_toggle': 'Dil değiştir',
    'theme_dark': 'Koyu Tema',
    'theme_light': 'Açık Tema',
    'theme_auto': 'Otomatik Tema',
    'language_turkish': 'Türkçe',
    'language_english': 'English'
  },
  
  'en': {
    // Header
    'app_title': 'Filter Pro',
    'status_text': 'Content Blocker',
    'status_active': 'Active',
    'status_inactive': 'Inactive',
    'toggle_all_filtering': 'Toggle all filtering',
    
    // Navigation
    'nav_keywords': 'Keywords',
    'nav_filters': 'Filters',
    'nav_stats': 'Stats',
    
    // Keywords Tab
    'section_keywords': 'Keywords',
    'section_communities': 'Communities',
    'add_button': 'Add',
    'keyword_placeholder': 'Enter keyword to block...',
    'community_placeholder': 'Community name or link...',
    'cancel_button': 'Cancel',
    'save_button': 'Save',
    'no_keywords_added': 'No keywords added yet',
    'no_keywords_subtitle': 'Add keywords to start filtering content',
    'no_communities_added': 'No communities blocked yet',
    'no_communities_subtitle': 'Add communities to block their content',
    
    // Filters Tab
    'section_filter_types': 'Filter Types',
    'text_analysis': 'Text Analysis',
    'text_analysis_desc': 'Scan tweet text for keywords',
    'community_blocking': 'Community Blocking',
    'community_blocking_desc': 'Block specific communities',
    'image_ocr': 'Image OCR',
    'image_ocr_desc': 'Extract text from images locally',
    'video_analysis': 'Video Analysis',
    'video_analysis_desc': 'Speech-to-text processing',
    'video_analysis_desc_coming_soon': 'Speech-to-text processing (Coming Soon)',
    
    'section_tier_settings': 'Tier Settings',
    'free_tier': 'Free',
    'premium_tier': 'Pro',
    'local_processing': 'Local Processing',
    'ai_powered': 'AI-Powered',
    'free_features': 'Text + Basic OCR',
    'premium_features': 'Coming Soon - Advanced OCR + Video',
    'tier_active': 'Active',
    'tier_coming_soon': 'Coming Soon',
    'activate_pro': 'Activate Pro',
    'enter_api_key': 'Enter OpenAI API Key',
    
    'section_detection_sensitivity': 'Detection Sensitivity',
    'sensitivity_description': 'Controls how strict the filtering is when detecting keywords in images and videos.',
    'sensitivity_lower': 'Lower values = More sensitive (may catch more content but with false positives)',
    'sensitivity_higher': 'Higher values = More precise (only catches clear matches)',
    'more_sensitive': 'More Sensitive',
    'more_precise': 'More Precise',
    
    // Stats Tab
    'section_statistics': 'Statistics',
    'total_blocked': 'Total Blocked',
    'blocked_today': 'Blocked Today',
    'ocr_detections': 'OCR Detections',
    'avg_confidence': 'Avg Confidence',
    
    'section_performance': 'Performance',
    'processing_speed': 'Processing Speed',
    'memory_usage': 'Memory Usage',
    'accuracy': 'Accuracy',
    'performance_fast': 'Fast',
    'performance_low': 'Low',
    'performance_high': 'High',
    
    'section_actions': 'Actions',
    'clear_statistics': 'Clear Statistics',
    'export_data': 'Export Data',
    'import_data': 'Import Data',
    'reset_all_settings': 'Reset All Settings',
    'extension_website': '📖 Extension Website',
    'statistics_cleared': 'Cleared!',
    'website_opened': 'Opened!',
    'website_error': 'Error!',
    
    // Content Script Messages
    'blocked_by_keyword': 'Blocked by keyword',
    'blocked_by_community': 'Blocked by community',
    'blocked_by_ocr': 'Blocked by image content',
    'blocked_by_video': 'Blocked by video content',
    'show_content': 'Show Content',
    'hide_content': 'Hide Content',
    'detected_keywords': 'Detected keywords',
    'confidence_score': 'Confidence score',
    'blocked_keyword_detected': 'Blocked keyword detected',
    'blocked_community_content': 'Blocked community content',
    'text_contains_blocked_keywords': 'Text contains blocked keywords',
    'image_ocr_detected_blocked': 'Image OCR detected blocked content',
    'video_analysis_detected_blocked': 'Video analysis detected blocked content',
    'community_prefix': 'Community:',
    'following_community_prefix': 'Following Community:',
    'member_following_prefix': 'Member following',
    'member_following_filtered': 'Member following filtered content',
    'community_id_prefix': 'Community ID:',
    'confidence_suffix': '% confidence',
    
    // Alerts and Messages
    'premium_coming_soon': '🚀 AI-Powered features are coming soon! Currently only Free tier is available with local processing.',
    'confirm_reset': 'Are you sure you want to reset all settings? This action cannot be undone.',
    'reset_complete': 'All settings have been reset',
    'export_complete': 'Data exported successfully',
    'import_complete': 'Data imported successfully',
    'import_error': 'Import error',
    'invalid_file': 'Invalid file format',
    
    // Theme and Language
    'theme_toggle': 'Toggle theme',
    'language_toggle': 'Change language',
    'theme_dark': 'Dark Theme',
    'theme_light': 'Light Theme',
    'theme_auto': 'Auto Theme',
    'language_turkish': 'Türkçe',
    'language_english': 'English'
  }
};

// Tarayıcı dilini algıla ve uygun dili döndür
function detectBrowserLanguage() {
  const browserLang = navigator.language || navigator.userLanguage || 'en';
  const langCode = browserLang.toLowerCase().substring(0, 2);
  
  // Türkçe ise Türkçe, değilse İngilizce döndür
  return langCode === 'tr' ? 'tr' : 'en';
}

// Aktif dili al
function getCurrentLanguage() {
  return localStorage.getItem('twitter-filter-language') || detectBrowserLanguage();
}

// Dil ayarla
function setLanguage(langCode) {
  if (LANGUAGES[langCode]) {
    localStorage.setItem('twitter-filter-language', langCode);
    return langCode;
  }
  return getCurrentLanguage();
}

// Çeviri al
function t(key, fallback = null) {
  const currentLang = getCurrentLanguage();
  const translation = LANGUAGES[currentLang] && LANGUAGES[currentLang][key];
  
  if (translation) {
    return translation;
  }
  
  // Fallback olarak İngilizce dene
  if (currentLang !== 'en' && LANGUAGES.en && LANGUAGES.en[key]) {
    return LANGUAGES.en[key];
  }
  
  // Son fallback olarak key'i veya custom fallback'i döndür
  return fallback || key;
}

// Tema sistemi fonksiyonları
function detectBrowserTheme() {
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getCurrentTheme() {
  return localStorage.getItem('twitter-filter-theme') || 'auto';
}

function setTheme(theme) {
  if (['light', 'dark', 'auto'].includes(theme)) {
    localStorage.setItem('twitter-filter-theme', theme);
    applyTheme(theme);
    return theme;
  }
  return getCurrentTheme();
}

function applyTheme(theme) {
  const root = document.documentElement;
  const body = document.body;
  
  // Mevcut tema sınıflarını temizle
  root.removeAttribute('data-theme');
  body.classList.remove('theme-light', 'theme-dark', 'theme-auto');
  
  if (theme === 'auto') {
    // Tarayıcı temasını algıla
    const browserTheme = detectBrowserTheme();
    if (browserTheme === 'light') {
      root.setAttribute('data-theme', 'light');
      body.classList.add('theme-light');
    } else {
      body.classList.add('theme-dark');
    }
    body.classList.add('theme-auto');
  } else if (theme === 'light') {
    root.setAttribute('data-theme', 'light');
    body.classList.add('theme-light');
  } else {
    body.classList.add('theme-dark');
  }
}

function toggleTheme() {
  const currentTheme = getCurrentTheme();
  const themes = ['auto', 'light', 'dark'];
  const currentIndex = themes.indexOf(currentTheme);
  const nextTheme = themes[(currentIndex + 1) % themes.length];
  return setTheme(nextTheme);
}

function toggleLanguage() {
  const currentLang = getCurrentLanguage();
  const newLang = currentLang === 'tr' ? 'en' : 'tr';
  return setLanguage(newLang);
}

// Tema değişikliğini dinle
if (typeof window !== 'undefined' && window.matchMedia) {
  window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
    if (getCurrentTheme() === 'auto') {
      applyTheme('auto');
    }
  });
}

// Sayfa yüklendiğinde dil ve temayı ayarla
if (typeof window !== 'undefined') {
  window.LANGUAGES = LANGUAGES;
  window.detectBrowserLanguage = detectBrowserLanguage;
  window.getCurrentLanguage = getCurrentLanguage;
  window.setLanguage = setLanguage;
  window.t = t;
  
  // Tema fonksiyonları
  window.detectBrowserTheme = detectBrowserTheme;
  window.getCurrentTheme = getCurrentTheme;
  window.setTheme = setTheme;
  window.applyTheme = applyTheme;
  window.toggleTheme = toggleTheme;
  window.toggleLanguage = toggleLanguage;
  
  // Sayfa yüklendiğinde temayı uygula
  document.addEventListener('DOMContentLoaded', () => {
    const theme = getCurrentTheme();
    applyTheme(theme);
  });
} 