// Twitter Filter Pro - Dil Çevirileri
const LANGUAGES = {
  'tr': {
    // Header
    'app_title': 'Block The Unwanted',
    'status_text': 'İçerik Engelleyici',
    'status_active': 'Aktif',
    'status_inactive': 'Pasif',
    'toggle_all_filtering': 'Tüm filtrelemeyi aç/kapat',
    'donate': 'Bağış Yap',
    'support_development': 'Geliştirmeyi destekle',
    
    // Navigation
    'nav_keywords': 'Anahtar Kelimeler',
    'nav_filters': 'Filtreler',
    'nav_settings': 'Ayarlar',
    'nav_stats': 'İstatistikler',
    
    // Keywords Tab
    'section_keywords': 'Anahtar Kelimeler',
    'section_communities': 'Topluluklar',
    'add_button': 'Ekle',
    'keyword_placeholder': 'Engellenecek anahtar kelimeyi girin...',
    'community_placeholder': 'Topluluk adı veya linkini girin (örn: /i/communities/123456789)',
    'cancel_button': 'İptal',
    'save_button': 'Kaydet',
    'no_keywords_added': 'Henüz anahtar kelime eklenmemiş',
    'no_keywords_subtitle': 'Filtreleme için anahtar kelime ekleyin',
    'no_communities_added': 'Henüz topluluk engellenmemiş',
    'no_communities_subtitle': 'Engellemek için topluluk ekleyin',
    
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
    'section_data_management': 'Veri Yönetimi',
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
    
    // User Analysis
    'user_behavior_analysis': 'Kullanıcı Davranış Analizi',
    'user_behavior_analysis_desc': 'Aşırı anahtar kelime kullanımını otomatik tespit et',
    'section_user_analysis': 'Kullanıcı Analizi Ayarları',
    'user_analysis_keywords': 'Kullanıcı Analizi Anahtar Kelimeleri',
    'user_keyword_placeholder': 'Örnek: saat, saatlik, hızlı kazanç...',
    'no_user_keywords_added': 'Henüz kullanıcı analizi anahtar kelimesi eklenmemiş',
    'no_user_keywords_subtitle': 'Aşırı kullanım tespiti için kelime ekleyin',
    'profile_analysis': 'Profil Analizi',
    'profile_analysis_info': 'Bu anahtar kelimeler sadece ana akışta değil, kullanıcının profil sayfasında da taranır. Bir kullanıcının profiline girdiğinizde, o kullanıcının tüm tweetleri bu anahtar kelimeler için otomatik olarak analiz edilir.',
    'automatic_profile_analysis': 'Otomatik Profil Analizi',
    'automatic_profile_analysis_info': 'Ana akışta bu anahtar kelimeleri içeren bir tweet gördüğünüzde, extension otomatik olarak o kullanıcının profilini arka planda analiz eder. Profil sayfasına gitmenize gerek kalmaz!',
    'realtime_user_tracking': 'Gerçek Zamanlı Kullanıcı Takibi',
    'realtime_user_tracking_info': 'Ana akışta bu anahtar kelimeleri içeren bir tweet gördüğünüzde, o kullanıcı otomatik takibe alınır. Gelecekte attığı her tweet analiz edilir ve belirlenen eşikleri aştığında anında engellenir!',
    'analysis_parameters': 'Analiz Parametreleri',
    'keyword_maniac_threshold': 'Aşırı Kullanım Eşiği',
    'keyword_maniac_threshold_desc': 'Her anahtar kelime tweeti +1 puan. Bu puana ulaşan kullanıcı otomatik engellenir.',
    'scoring_system': 'Puanlama Sistemi',
    'scoring_rule_1': 'Kullanıcı anahtar kelime içeren tweet atınca +1 puan',
    'scoring_rule_2': 'Aşırı kullanım eşiğine ulaşınca otomatik engellenir',
    'scoring_rule_3': 'Örnek: Eşik 3 ise, 3 anahtar kelime tweeti = engel',
    'profile_scan_ratio': 'Profil Analizi Oranı',
    'profile_scan_ratio_desc': 'Bu oranın üstünde anahtar kelime tweeti olan kullanıcı engellenir (0.3 = %30)',
    'min_tweets_analysis': 'Analiz için Min Tweet',
    'min_tweets_analysis_desc': 'Bu kadar tweet analiz edildikten sonra oran kontrolü yapılır (gerçek zamanlı takipte daha az)',
    'section_blocked_users': 'Engellenen Kullanıcılar',
    'section_user_stats': 'Kullanıcı İstatistikleri',
    'total_analyzed_users': 'Analiz Edilen Kullanıcılar',
    'total_blocked_users': 'Engellenen Kullanıcılar',
    'avg_user_score': 'Ort. Kullanıcı Skoru',
    'protection_level': 'Koruma Seviyesi',
    'no_blocked_users': 'Henüz engellenen kullanıcı yok',
    'no_blocked_users_desc': 'Aşırı anahtar kelime kullanımı nedeniyle otomatik engellenen kullanıcılar burada görünecek',
    'clear_all': 'Tümünü Temizle',
    
    // User Notes
    'section_user_notes': 'Kullanıcı Notları',
    'manage_notes': 'Yönet',
    'no_user_notes': 'Henüz kullanıcı notu yok',
    'no_user_notes_desc': 'Twitter\'da kullanıcı adının yanındaki not simgesine tıklayarak kullanıcılara not ekleyin',
    'note_for_user': 'Kullanıcı Notu:',
    'add_note_placeholder': 'Bu kullanıcı hakkında not ekleyin...',
    'delete': 'Sil',
    'confirm_delete_note': 'Bu notu silmek istediğinize emin misiniz?',
    'edit_note_for': 'Kullanıcı notunu düzenle',
    'delete_note_for': 'Kullanıcı notunu sil',
    
    // User Filter Messages
    'blocked_by_user_analysis': 'Kullanıcı Analizi Tarafından Engellendi',
    'user_detected_as_keyword_abuser': 'Kullanıcı aşırı anahtar kelime kullanıcısı olarak tespit edildi',
    'excessive_keyword_usage': 'Aşırı anahtar kelime kullanımı tespit edildi',
    'user_score': 'Kullanıcı Skoru',
    'user_handle': 'Kullanıcı',
    'keyword_ratio': 'anahtar kelime oranı',
    
    // Theme and Language
    'theme_toggle': 'Temayı değiştir',
    'language_toggle': 'Dil değiştir',
    'theme_dark': 'Koyu Tema',
    'theme_light': 'Açık Tema',
    'theme_auto': 'Otomatik Tema',
    'language_turkish': 'Türkçe',
    'language_english': 'English',
    
    // Preferences
    'section_preferences': 'Tercihler',
    'theme_setting': 'Tema',
    'theme_setting_desc': 'Açık ve koyu temalar arasında geçiş yapın',
    'language_setting': 'Dil',
    'language_setting_desc': 'Arayüz dilini değiştirin',
    'dark_theme': 'Koyu',
    'light_theme': 'Açık',
    'current_language': 'Türkçe',
    
    // Settings Tab
    'section_general': 'Genel Ayarlar',
    'section_appearance': 'Görünüm',
    'section_advanced': 'Gelişmiş',
    'section_data': 'Veri Yönetimi',
    'section_blocking': 'Engelleme Davranışı',
    'section_about': 'Hakkında',
    
    // New Settings Keys
    'hide_filtered_completely': 'Filtrelenmiş İçeriği Tamamen Gizle',
    'hide_filtered_completely_desc': 'Engellenen içeriği filtre mesajı göstermek yerine tamamen kaldır',
    'case_sensitive_filtering': 'Büyük/Küçük Harf Duyarlı Filtreleme',
    'case_sensitive_filtering_desc': 'Anahtar kelimeleri tam harf eşleşmesiyle ara',
    'export_settings': 'Ayarları Dışa Aktar',
    'import_settings': 'Ayarları İçe Aktar',
    'reset_settings': 'Tüm Ayarları Sıfırla',
    'export_all_data': 'Tüm Verileri Dışa Aktar',
    'export_keywords': 'Anahtar Kelimeleri Dışa Aktar',
    'export_communities': 'Toplulukları Dışa Aktar',
    'export_user_keywords': 'Kullanıcı Kelimelerini Dışa Aktar',
    'import_all_data': 'Tüm Verileri İçe Aktar',
    'import_keywords': 'Anahtar Kelimeleri İçe Aktar',
    'import_communities': 'Toplulukları İçe Aktar',
    'import_user_keywords': 'Kullanıcı Kelimelerini İçe Aktar',
    'settings_management': 'Ayar Yönetimi',
    'add_button': 'Ekle',
    'version': 'Sürüm',
    'developer': 'Geliştirici',
    'visit_website': 'Web Sitesini Ziyaret Et',
    'report_issue': 'Sorun Bildir',
    
    // Quick Actions
    'quick_block': 'Engelle',
    'block_text': 'Engelle: ',
    'blocked': 'Engellendi!',
    'block_user': 'Kullanıcıyı Engelle',
    'block_community': 'Topluluğu Engelle',
    'user_blocked': 'Kullanıcı Engellendi!',
    'community_blocked': 'Topluluk Engellendi!',
    'keyword_added': 'Anahtar kelime eklendi!',
    'community_added': 'Topluluk eklendi!',
    'community_exists': 'Topluluk zaten engelli!',
    'user_keyword_added': 'Kullanıcı analiz kelimesi eklendi!',
    'add_new': 'Ekle',
    'promoted_account_detected': 'Tanıtılan hesap tespit edildi ve engellendi',
    
    // Visibility Settings
    'hide_filtered_content': 'Filtrelenmiş İçeriği Tamamen Gizle',
    'hide_filtered_content_desc': 'Filtrelenmiş tweet\'ler "Filtrelendi" mesajı göstermek yerine tamamen gizlenir',
    'section_visibility': 'Görünürlük Ayarları',
    
    // Ad Blocking
    'block_advertisements': 'Reklamları Engelle',
    'block_advertisements_desc': 'Twitter reklamlarını otomatik olarak engeller',
    'blocked_by_ad_blocker': 'Reklam engelleyici tarafından engellendi',
    'advertisement_detected': 'Reklam tespit edildi ve engellendi',
    
    // Community Link Processing
    'community_link_processed': 'Community linki işlendi',
    'community_id_extracted': 'Community ID çıkarıldı',
    'invalid_community_link': 'Geçersiz community linki. Lütfen geçerli bir link veya ad girin.',
    'community_prefix': 'Topluluk:'
  },
  
  'en': {
    // Header
    'app_title': 'Block The Unwanted',
    'status_text': 'Content Blocker',
    'status_active': 'Active',
    'status_inactive': 'Inactive',
    'toggle_all_filtering': 'Toggle all filtering',
    'donate': 'Donate',
    'support_development': 'Support Development',
    
    // Navigation
    'nav_keywords': 'Keywords',
    'nav_filters': 'Filters',
    'nav_settings': 'Settings',
    'nav_stats': 'Stats',
    
    // Keywords Tab
    'section_keywords': 'Keywords',
    'section_communities': 'Communities',
    'add_button': 'Add',
    'keyword_placeholder': 'Enter keyword to block...',
    'community_placeholder': 'Enter community name or link (e.g., /i/communities/123456789)',
    'cancel_button': 'Cancel',
    'save_button': 'Save',
    'no_keywords_added': 'No keywords added yet',
    'no_keywords_subtitle': 'Add keywords to filter content',
    'no_communities_added': 'No communities blocked yet',
    'no_communities_subtitle': 'Add communities to block them',
    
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
    'section_data_management': 'Data Management',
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
    
    // User Analysis
    'user_behavior_analysis': 'User Behavior Analysis',
    'user_behavior_analysis_desc': 'Automatically detect excessive keyword usage',
    'section_user_analysis': 'User Analysis Settings',
    'user_analysis_keywords': 'User Analysis Keywords',
    'user_keyword_placeholder': 'Example: clock, hourly, quick profit...',
    'no_user_keywords_added': 'No user analysis keywords added yet',
    'no_user_keywords_subtitle': 'Add keywords to detect excessive usage',
    'profile_analysis': 'Profile Analysis',
    'profile_analysis_info': 'These keywords are scanned not only in the main feed but also on the user\'s profile page. When you visit a user\'s profile, all of their tweets are automatically analyzed for these keywords.',
    'automatic_profile_analysis': 'Automatic Profile Analysis',
    'automatic_profile_analysis_info': 'When you see a tweet containing these keywords in your main feed, the extension automatically analyzes that user\'s profile in the background. You don\'t need to visit their profile page!',
    'realtime_user_tracking': 'Real-Time User Tracking',
    'realtime_user_tracking_info': 'When you see a tweet containing these keywords in your main feed, that user is automatically tracked. All their future tweets are analyzed and they are instantly blocked when thresholds are exceeded!',
    'analysis_parameters': 'Analysis Parameters',
    'keyword_maniac_threshold': 'Excessive Usage Threshold',
    'keyword_maniac_threshold_desc': 'Each keyword tweet gives +1 point. User is auto-blocked when reaching this score.',
    'scoring_system': 'Scoring System',
    'scoring_rule_1': 'User gets +1 point for each keyword tweet',
    'scoring_rule_2': 'Auto-blocked when reaching the threshold',
    'scoring_rule_3': 'Example: Threshold 3 = blocked after 3 keyword tweets',
    'profile_scan_ratio': 'Profile Analysis Ratio',
    'profile_scan_ratio_desc': 'Users with keyword tweet ratio above this value are blocked (0.3 = 30%)',
    'min_tweets_analysis': 'Min Tweets for Analysis',
    'min_tweets_analysis_desc': 'Ratio check starts after analyzing this many tweets (fewer in real-time tracking)',
    'section_blocked_users': 'Blocked Users',
    'section_user_stats': 'User Statistics',
    'total_analyzed_users': 'Analyzed Users',
    'total_blocked_users': 'Blocked Users',
    'avg_user_score': 'Avg User Score',
    'protection_level': 'Protection Level',
    'no_blocked_users': 'No blocked users yet',
    'no_blocked_users_desc': 'Users will appear here when they\'re automatically blocked for excessive keyword usage',
    'clear_all': 'Clear All',
    
    // User Notes
    'section_user_notes': 'User Notes',
    'manage_notes': 'Manage',
    'no_user_notes': 'No user notes yet',
    'no_user_notes_desc': 'Add notes to users by clicking the note icon next to their username on Twitter',
    'note_for_user': 'Note for',
    'add_note_placeholder': 'Add a note about this user...',
    'delete': 'Delete',
    'confirm_delete_note': 'Are you sure you want to delete this note?',
    'edit_note_for': 'Edit note for',
    'delete_note_for': 'Delete note for',
    
    // User Filter Messages
    'blocked_by_user_analysis': 'Blocked by User Analysis',
    'user_detected_as_keyword_abuser': 'User detected as excessive keyword user',
    'excessive_keyword_usage': 'Excessive keyword usage detected',
    'user_score': 'User Score',
    'user_handle': 'User',
    'keyword_ratio': 'keyword ratio',
    
    // Theme and Language
    'theme_toggle': 'Toggle theme',
    'language_toggle': 'Change language',
    'theme_dark': 'Dark Theme',
    'theme_light': 'Light Theme',
    'theme_auto': 'Auto Theme',
    'language_turkish': 'Türkçe',
    'language_english': 'English',
    
    // Preferences
    'section_preferences': 'Preferences',
    'theme_setting': 'Theme',
    'theme_setting_desc': 'Switch between light and dark themes',
    'language_setting': 'Language',
    'language_setting_desc': 'Change interface language',
    'dark_theme': 'Dark',
    'light_theme': 'Light',
    'current_language': 'English',
    
    // Settings Tab
    'section_general': 'General Settings',
    'section_appearance': 'Appearance',
    'section_advanced': 'Advanced',
    'section_data': 'Data Management',
    'section_blocking': 'Blocking Behavior',
    'section_about': 'About',
    
    // New Settings Keys
    'hide_filtered_completely': 'Hide Filtered Content Completely',
    'hide_filtered_completely_desc': 'Remove blocked content instead of showing "Filtered" message',
    'case_sensitive_filtering': 'Case-Sensitive Filtering',
    'case_sensitive_filtering_desc': 'Filter keywords by exact match',
    'export_settings': 'Export Settings',
    'import_settings': 'Import Settings',
    'reset_settings': 'Reset All Settings',
    'export_all_data': 'Export All Data',
    'export_keywords': 'Export Keywords',
    'export_communities': 'Export Communities',
    'export_user_keywords': 'Export User Keywords',
    'import_all_data': 'Import All Data',
    'import_keywords': 'Import Keywords',
    'import_communities': 'Import Communities',
    'import_user_keywords': 'Import User Keywords',
    'settings_management': 'Settings Management',
    'add_button': 'Add',
    'version': 'Version',
    'developer': 'Developer',
    'visit_website': 'Visit Website',
    'report_issue': 'Report Issue',
    
    // Quick Actions
    'quick_block': 'Block',
    'block_text': 'Block: ',
    'blocked': 'Blocked!',
    'block_user': 'Block User',
    'block_community': 'Block Community',
    'user_blocked': 'User Blocked!',
    'community_blocked': 'Community Blocked!',
    'keyword_added': 'Keyword added!',
    'community_added': 'Community added!',
    'community_exists': 'Community already blocked!',
    'user_keyword_added': 'User analysis keyword added!',
    'add_new': 'Add',
    'promoted_account_detected': 'Promoted account detected and blocked',
    
    // Visibility Settings
    'hide_filtered_content': 'Hide Filtered Content Completely',
    'hide_filtered_content_desc': 'Filtered tweets will be completely hidden instead of showing "Filtered" message',
    'section_visibility': 'Visibility Settings',
    
    // Ad Blocking
    'block_advertisements': 'Block Advertisements',
    'block_advertisements_desc': 'Automatically block Twitter advertisements',
    'blocked_by_ad_blocker': 'Blocked by ad blocker',
    'advertisement_detected': 'Advertisement detected and blocked',
    
    // Community Link Processing
    'community_link_processed': 'Community link processed',
    'community_id_extracted': 'Community ID extracted',
    'invalid_community_link': 'Invalid community link. Please enter a valid link or name.',
    'community_prefix': 'Community:'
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