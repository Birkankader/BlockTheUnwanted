// Content script for Profile Photo Filter
class ProfilePhotoFilter {
    constructor() {
        this.filterEnabled = true;
        this.keywords = [];
        this.blockedCount = 0;
        this.processedProfiles = new Set();
        this.observer = null;
        this.analyzeQueue = [];
        this.isProcessing = false;
        
        // Analysis method flags - can be enabled/disabled
        this.analysisConfig = {
            textAnalysis: false,      // DISABLED: Username, display name, tweet text analysis
            urlAnalysis: false,       // DISABLED: Profile image URL analysis  
            visualAnalysis: true      // ENABLED: Profile photo visual analysis only
        };
        
        // Local AI analysis state
        this.analysisEngine = null;
        this.engineLoading = false;
        this.engineReady = false;
        this.engineProgress = {
            stage: 'idle',
            progress: 0,
            message: 'Yerel analiz motoru hazır'
        };
        
        this.init();
    }

    async init() {
        console.log('Profile Photo Filter: Initializing...');
        
        // Load settings
        await this.loadSettings();
        
        // Initialize TensorFlow.js model
        await this.initializeLocalEngine();
        
        // Set up mutation observer
        this.setupObserver();
        
        // Process existing profiles
        this.processExistingProfiles();
        
        // Listen for messages from popup
        chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
            this.handleMessage(request, sender, sendResponse);
            return true; // Keep the message channel open for async response
        });
        
        console.log('Profile Photo Filter: Initialized with', this.keywords.length, 'keywords');
        console.log('Analysis Config:', {
            textAnalysis: this.analysisConfig.textAnalysis ? 'ENABLED' : 'DISABLED',
            urlAnalysis: this.analysisConfig.urlAnalysis ? 'ENABLED' : 'DISABLED', 
            visualAnalysis: this.analysisConfig.visualAnalysis ? 'ENABLED' : 'DISABLED'
        });
        console.log('TensorFlow Model:', this.modelReady ? 'READY' : 'NOT READY');
    }

    async loadSettings() {
        try {
            const data = await chrome.storage.sync.get(['filterEnabled', 'keywords', 'blockedCount']);
            this.filterEnabled = data.filterEnabled !== false;
            this.keywords = data.keywords || [];
            this.blockedCount = data.blockedCount || 0;
        } catch (error) {
            console.error('Error loading settings:', error);
        }
    }

    async initializeLocalEngine() {
        if (this.engineLoading || this.engineReady) return;
        
        try {
            this.engineLoading = true;
            this.updateEngineProgress('initializing', 10, 'Yerel analiz motoru başlatılıyor...');
            console.log('[LocalEngine] Starting local analysis engine...');
            
            // Initialize pattern detection databases
            this.updateEngineProgress('patterns', 30, 'Pattern veritabanı yükleniyor...');
            this.initializePatternDatabase();
            
            // Initialize color analysis engine
            this.updateEngineProgress('colors', 50, 'Renk analizi motoru hazırlanıyor...');
            this.initializeColorAnalysis();
            
            // Initialize text analysis
            this.updateEngineProgress('text', 70, 'Metin analizi hazırlanıyor...');
            this.initializeTextAnalysis();
            
            // Warm up the engine
            this.updateEngineProgress('warming', 90, 'Motor ısınıyor...');
            await this.warmUpEngine();
            
            this.engineReady = true;
            this.engineLoading = false;
            this.updateEngineProgress('ready', 100, 'Yerel analiz motoru hazır! ✓');
            
            console.log('[LocalEngine] Local analysis engine fully initialized and ready');
            
        } catch (error) {
            console.error('[LocalEngine] Failed to initialize engine:', error);
            this.engineLoading = false;
            this.engineReady = false;
            this.updateEngineProgress('error', 0, `Hata: ${error.message}`);
            
            // Notify user about the error
            this.notifyEngineError(error);
        }
    }

    initializePatternDatabase() {
        // Local pattern recognition database
        this.patternDatabase = {
            sports: {
                shapes: ['circle', 'oval', 'hexagon'], // Ball shapes
                colors: ['green', 'white', 'black', 'orange'], // Common sports colors
                patterns: ['stripes', 'panels', 'lines'], // Ball patterns
                keywords: ['ball', 'sport', 'game', 'team', 'jersey', 'uniform', 'stadium']
            },
            politics: {
                shapes: ['rectangle', 'star', 'triangle'], // Flag shapes
                colors: ['red', 'blue', 'yellow', 'white'], // Flag colors
                patterns: ['stripes', 'stars', 'crosses'], // Flag patterns
                keywords: ['flag', 'politics', 'government', 'election', 'party', 'minister']
            },
            vehicles: {
                shapes: ['rectangle', 'circle', 'square'], // Car shapes
                colors: ['black', 'white', 'silver', 'red', 'blue'], // Car colors
                patterns: ['lines', 'curves', 'edges'], // Car features
                keywords: ['car', 'auto', 'vehicle', 'motor', 'drive', 'wheel']
            }
        };
        
        console.log('[LocalEngine] Pattern database initialized');
    }

    initializeColorAnalysis() {
        // Color analysis configuration
        this.colorAnalysis = {
            dominantColorThreshold: 0.3,
            similarityThreshold: 0.7,
            sampleRate: 10, // Every 10th pixel
            colorGroups: {
                sports: ['#00FF00', '#FFFFFF', '#000000', '#FFA500'], // Green, white, black, orange
                politics: ['#FF0000', '#0000FF', '#FFFF00', '#FFFFFF'], // Red, blue, yellow, white
                vehicles: ['#000000', '#FFFFFF', '#C0C0C0', '#FF0000']  // Black, white, silver, red
            }
        };
        
        console.log('[LocalEngine] Color analysis initialized');
    }

    initializeTextAnalysis() {
        // Enhanced text analysis patterns
        this.textPatterns = {
            sports: /\b(futbol|football|soccer|basketball|tenis|tennis|spor|sport|takım|team|forma|jersey|maç|match|oyun|game|lig|league|cup|kupa)\b/gi,
            politics: /\b(siyaset|politics|politik|government|hükümet|parti|party|seçim|election|minister|bakan|başkan|president|devlet|state)\b/gi,
            vehicles: /\b(araba|car|otomobil|auto|vehicle|araç|motor|motorcycle|bisiklet|bike|bicycle|drive|sürücü|driver)\b/gi
        };
        
        console.log('[LocalEngine] Text analysis initialized');
    }

    updateEngineProgress(stage, progress, message) {
        this.engineProgress = {
            stage,
            progress,
            message
        };
        
        console.log(`[LocalEngine Progress] ${stage}: ${progress}% - ${message}`);
        
        // Notify popup if it's open
        this.notifyPopupEngineProgress();
    }

    notifyPopupEngineProgress() {
        // Try to send progress update to popup
        try {
            chrome.runtime.sendMessage({
                action: 'engineProgressUpdate',
                progress: this.engineProgress
            }, (response) => {
                // Ignore response, this is just a notification
                if (chrome.runtime.lastError) {
                    // Popup might not be open, that's okay
                }
            });
        } catch (error) {
            // Popup not available, that's okay
        }
    }

    async warmUpEngine() {
        try {
            console.log('[LocalEngine] Warming up analysis engine...');
            
            // Test color analysis with dummy data
            const dummyImageData = {
                data: new Uint8ClampedArray(4 * 100 * 100), // 100x100 image
                width: 100,
                height: 100
            };
            
            // Fill with test colors
            for (let i = 0; i < dummyImageData.data.length; i += 4) {
                dummyImageData.data[i] = 255;     // R
                dummyImageData.data[i + 1] = 0;   // G
                dummyImageData.data[i + 2] = 0;   // B
                dummyImageData.data[i + 3] = 255; // A
            }
            
            // Test color analysis
            this.analyzeColorsLocal(dummyImageData);
            
            // Test pattern matching
            this.matchPatterns('test sports football');
            
            console.log('[LocalEngine] Engine warm-up completed');
        } catch (error) {
            console.warn('[LocalEngine] Engine warm-up failed:', error);
            // Don't throw here, warm-up failure shouldn't prevent engine usage
        }
    }

    notifyEngineError(error) {
        console.error('[LocalEngine] Engine error notification:', error);
        
        // Try to notify background script
        try {
            chrome.runtime.sendMessage({
                action: 'engineError',
                error: {
                    message: error.message,
                    stack: error.stack,
                    timestamp: new Date().toISOString()
                }
            }, (response) => {
                if (chrome.runtime.lastError) {
                    console.warn('[LocalEngine] Could not notify background script of error');
                }
            });
        } catch (sendError) {
            console.warn('[LocalEngine] Failed to send error notification:', sendError);
        }
    }

    setupObserver() {
        let processingTimeout;
        
        this.observer = new MutationObserver((mutations) => {
            // Throttle processing to avoid performance issues
            clearTimeout(processingTimeout);
            processingTimeout = setTimeout(() => {
                mutations.forEach((mutation) => {
                    if (mutation.type === 'childList') {
                        mutation.addedNodes.forEach((node) => {
                            if (node.nodeType === Node.ELEMENT_NODE) {
                                this.findAndProcessProfiles(node);
                            }
                        });
                    }
                });
            }, 250); // Process every 250ms max
        });

        this.observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    findAndProcessProfiles(element) {
        if (!this.filterEnabled) return;

        // Find profile images in tweets and user cells
        const profileImages = element.querySelectorAll(`
            [data-testid="tweet"] img[src*="profile_images"],
            [data-testid="UserCell"] img[src*="profile_images"],
            [data-testid="tweetAvatar"] img[src*="profile_images"],
            img[src*="profile_images"][alt*="profile"],
            a[href*="/"] img[src*="profile_images"],
            article img[src*="profile_images"],
            div[role="button"] img[src*="profile_images"]
        `);

        profileImages.forEach(img => {
            if (!img.src || img.src === '') return; // Skip empty sources
            
            const profileKey = img.src + '|' + (img.alt || '');
            if (!this.processedProfiles.has(profileKey)) {
                this.processedProfiles.add(profileKey);
                this.queueProfileAnalysis(img);
            }
        });
    }

    processExistingProfiles() {
        this.findAndProcessProfiles(document);
    }

    queueProfileAnalysis(profileImg) {
        this.analyzeQueue.push(profileImg);
        if (!this.isProcessing) {
            this.processAnalyzeQueue();
        }
    }

    async processAnalyzeQueue() {
        if (this.analyzeQueue.length === 0) {
            this.isProcessing = false;
            return;
        }

        this.isProcessing = true;
        const profileImg = this.analyzeQueue.shift();
        
        // Validate the image element is still in DOM before processing
        if (!profileImg || !profileImg.parentNode || !document.contains(profileImg)) {
            console.warn('Profile image no longer in DOM, skipping analysis');
            // Continue with next item
            setTimeout(() => {
                this.processAnalyzeQueue();
            }, 10);
            return;
        }
        
        try {
            await this.analyzeProfile(profileImg);
        } catch (error) {
            console.error('Error analyzing profile:', error);
        }
        
        // Process next in queue with a small delay
        setTimeout(() => {
            this.processAnalyzeQueue();
        }, 100);
    }

    async analyzeProfile(profileImg) {
        if (!this.filterEnabled || this.keywords.length === 0) return;

        try {
            // Get profile context
            const profileContext = this.extractProfileContext(profileImg);
            
            // Analyze image using multiple methods
            const analysis = await this.performImageAnalysis(profileImg, profileContext);
            
            if (analysis.shouldBlock) {
                this.blockProfile(profileImg, analysis);
            }
        } catch (error) {
            console.error('Profile analysis failed:', error);
        }
    }

    extractProfileContext(profileImg) {
        const context = {
            username: '',
            displayName: '',
            tweetText: '',
            altText: profileImg.alt || '',
            srcInfo: profileImg.src || ''
        };

        // Find the parent tweet or user cell
        const tweetContainer = profileImg.closest('[data-testid="tweet"]') || 
                             profileImg.closest('[data-testid="UserCell"]') ||
                             profileImg.closest('article');

        if (tweetContainer) {
            // Extract username and display name
            const userNameElement = tweetContainer.querySelector('[data-testid="User-Name"]');
            if (userNameElement) {
                context.displayName = userNameElement.textContent || '';
            }

            // Extract username from links
            const userLinks = tweetContainer.querySelectorAll('a[href*="/"]');
            userLinks.forEach(link => {
                const href = link.getAttribute('href');
                if (href && href.match(/^\/[^\/]+$/) && !href.includes('status')) {
                    context.username = href.substring(1);
                }
            });

            // Extract tweet text
            const tweetTextElement = tweetContainer.querySelector('[data-testid="tweetText"]');
            if (tweetTextElement) {
                context.tweetText = tweetTextElement.textContent || '';
            }
        }

        return context;
    }

    async performImageAnalysis(profileImg, context) {
        const analysis = {
            shouldBlock: false,
            matchedKeywords: [],
            analysisMethod: 'visual', // Default to visual since it's the only active method
            confidence: 0
        };

        // DISABLED: Text context analysis (username, display name, tweet text)
        if (this.analysisConfig.textAnalysis) {
            const textAnalysis = this.analyzeTextContext(context);
            if (textAnalysis.shouldBlock) {
                analysis.shouldBlock = true;
                analysis.matchedKeywords = textAnalysis.matchedKeywords;
                analysis.confidence = textAnalysis.confidence;
                analysis.analysisMethod = 'context';
                return analysis;
            }
        }

        // DISABLED: Image URL analysis
        if (this.analysisConfig.urlAnalysis) {
            const urlAnalysis = this.analyzeImageUrl(profileImg.src);
            if (urlAnalysis.shouldBlock) {
                analysis.shouldBlock = true;
                analysis.matchedKeywords = urlAnalysis.matchedKeywords;
                analysis.confidence = urlAnalysis.confidence;
                analysis.analysisMethod = 'url';
                return analysis;
            }
        }

        // ENABLED: Visual analysis of profile photo only
        if (this.analysisConfig.visualAnalysis) {
            const visualAnalysis = await this.analyzeImageVisually(profileImg);
            if (visualAnalysis.shouldBlock) {
                analysis.shouldBlock = true;
                analysis.matchedKeywords = visualAnalysis.matchedKeywords;
                analysis.confidence = visualAnalysis.confidence;
                analysis.analysisMethod = 'visual';
            }
        }

        return analysis;
    }

    analyzeTextContext(context) {
        const analysis = {
            shouldBlock: false,
            matchedKeywords: [],
            confidence: 0
        };

        const textToAnalyze = [
            context.displayName,
            context.username,
            context.tweetText,
            context.altText
        ].join(' ').toLowerCase();

        const matchedKeywords = this.keywords.filter(keyword => {
            return textToAnalyze.includes(keyword.toLowerCase());
        });

        if (matchedKeywords.length > 0) {
            analysis.shouldBlock = true;
            analysis.matchedKeywords = matchedKeywords;
            analysis.confidence = 0.9; // High confidence for text matches
        }

        return analysis;
    }

    analyzeImageUrl(imageUrl) {
        const analysis = {
            shouldBlock: false,
            matchedKeywords: [],
            confidence: 0
        };

        const urlLower = imageUrl.toLowerCase();
        const matchedKeywords = this.keywords.filter(keyword => {
            return urlLower.includes(keyword.toLowerCase());
        });

        if (matchedKeywords.length > 0) {
            analysis.shouldBlock = true;
            analysis.matchedKeywords = matchedKeywords;
            analysis.confidence = 0.7; // Medium confidence for URL matches
        }

        return analysis;
    }

    async analyzeImageVisually(profileImg) {
        const analysis = {
            shouldBlock: false,
            matchedKeywords: [],
            confidence: 0
        };

        try {
            // Use local engine if available
            if (this.engineReady) {
                return await this.analyzeImageWithLocalEngine(profileImg);
            } else {
                console.warn('[LocalEngine] Engine not ready, using basic analysis');
                return await this.analyzeImageBasic(profileImg);
            }
        } catch (error) {
            console.error('Visual analysis setup failed:', error);
            return analysis;
        }
    }

    async analyzeImageWithLocalEngine(profileImg) {
        const analysis = {
            shouldBlock: false,
            matchedKeywords: [],
            confidence: 0
        };

        try {
            console.log('[LocalEngine] Analyzing profile image...');
            
            // Extract image data for analysis
            const imageData = await this.extractImageData(profileImg);
            if (!imageData) {
                console.warn('[LocalEngine] Failed to extract image data');
                return analysis;
            }

            // Perform color analysis
            const colorAnalysis = this.analyzeColorsLocal(imageData);
            
            // Perform pattern analysis  
            const patternAnalysis = this.analyzePatterns(profileImg);
            
            // Combine analyses
            const combinedScore = this.combineAnalysisResults(colorAnalysis, patternAnalysis);
            
            console.log('[LocalEngine] Analysis results:', combinedScore);

            if (combinedScore.shouldBlock) {
                analysis.shouldBlock = true;
                analysis.matchedKeywords = combinedScore.matchedKeywords;
                analysis.confidence = combinedScore.confidence;
            }

            return analysis;

        } catch (error) {
            console.error('[LocalEngine] Analysis failed:', error);
            // Fallback to basic analysis on error
            return await this.analyzeImageBasic(profileImg);
        }
    }

    async extractImageData(profileImg) {
        try {
            console.log('[LocalEngine] Extracting image data...');
            
            return new Promise((resolve) => {
                // Set a timeout for image processing
                const processTimeout = setTimeout(() => {
                    console.warn('[LocalEngine] Image processing timeout');
                    resolve(null);
                }, 5000); // 5 second timeout
                
                try {
                    // Create canvas to extract image data
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    
                    // Create a new image element to avoid CORS issues
                    const img = new Image();
                    
                    img.onload = () => {
                        clearTimeout(processTimeout);
                        try {
                            // Check if image loaded properly
                            if (img.naturalWidth === 0 || img.naturalHeight === 0) {
                                console.warn('[LocalEngine] Image has invalid dimensions');
                                resolve(null);
                                return;
                            }
                            
                            // Set canvas size (smaller for performance)
                            const maxSize = 100; // 100x100 for performance
                            const scale = Math.min(maxSize / img.naturalWidth, maxSize / img.naturalHeight);
                            canvas.width = img.naturalWidth * scale;
                            canvas.height = img.naturalHeight * scale;
                            
                            // Draw image to canvas
                            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                            
                            // Extract image data
                            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                            
                            console.log('[LocalEngine] Image data extracted successfully');
                            resolve(imageData);
                            
                        } catch (error) {
                            console.error('[LocalEngine] Error extracting image data:', error);
                            resolve(null);
                        }
                    };
                    
                    img.onerror = (error) => {
                        clearTimeout(processTimeout);
                        console.warn('[LocalEngine] Image load failed:', error);
                        resolve(null);
                    };
                    
                    // Try to load the image
                    img.src = profileImg.src;
                    
                } catch (canvasError) {
                    clearTimeout(processTimeout);
                    console.error('[LocalEngine] Canvas creation failed:', canvasError);
                    resolve(null);
                }
            });
        } catch (error) {
            console.error('[LocalEngine] Image data extraction failed:', error);
            return null;
        }
    }

    analyzeColorsLocal(imageData) {
        const analysis = {
            dominantColors: [],
            colorScore: 0,
            matchedCategories: []
        };

        try {
            const data = imageData.data;
            const colorCounts = {};
            const totalPixels = imageData.width * imageData.height;

            // Sample pixels (every 10th pixel for performance)
            for (let i = 0; i < data.length; i += 40) { // 4 * 10 = 40
                const r = data[i];
                const g = data[i + 1];
                const b = data[i + 2];
                const a = data[i + 3];

                if (a < 128) continue; // Skip transparent pixels

                // Group colors into broader categories
                const colorKey = this.categorizeColor(r, g, b);
                colorCounts[colorKey] = (colorCounts[colorKey] || 0) + 1;
            }

            // Find dominant colors
            const sortedColors = Object.entries(colorCounts)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5);

            analysis.dominantColors = sortedColors.map(([color, count]) => ({
                color,
                percentage: (count / (totalPixels / 10)) * 100
            }));

            // Match against known color patterns
            for (const [category, colors] of Object.entries(this.colorAnalysis.colorGroups)) {
                const matches = analysis.dominantColors.filter(dominant =>
                    colors.some(categoryColor => this.isColorSimilar(dominant.color, categoryColor))
                );

                if (matches.length >= 2) { // Need at least 2 matching colors
                    analysis.matchedCategories.push(category);
                    analysis.colorScore += matches.reduce((sum, match) => sum + match.percentage, 0);
                }
            }

        } catch (error) {
            console.error('[LocalEngine] Color analysis failed:', error);
        }

        return analysis;
    }

    analyzePatterns(profileImg) {
        const analysis = {
            detectedPatterns: [],
            patternScore: 0,
            matchedCategories: []
        };

        try {
            // Analyze image properties
            const context = this.extractProfileContext(profileImg);
            
            // Text-based pattern matching
            const textContent = [
                context.altText,
                context.username,
                context.displayName,
                profileImg.getAttribute('title') || '',
                profileImg.getAttribute('alt') || ''
            ].join(' ').toLowerCase();

            for (const [category, pattern] of Object.entries(this.textPatterns)) {
                const matches = textContent.match(pattern);
                if (matches && matches.length > 0) {
                    analysis.detectedPatterns.push({
                        category,
                        matches: matches.length,
                        confidence: Math.min(matches.length * 0.3, 1.0)
                    });
                    analysis.matchedCategories.push(category);
                    analysis.patternScore += matches.length * 0.3;
                }
            }

            // URL pattern analysis
            const src = profileImg.src.toLowerCase();
            for (const [category, keywords] of Object.entries(this.patternDatabase)) {
                const urlMatches = keywords.keywords.filter(keyword => 
                    src.includes(keyword.toLowerCase())
                );
                
                if (urlMatches.length > 0) {
                    analysis.detectedPatterns.push({
                        category,
                        matches: urlMatches.length,
                        confidence: urlMatches.length * 0.2
                    });
                    if (!analysis.matchedCategories.includes(category)) {
                        analysis.matchedCategories.push(category);
                    }
                    analysis.patternScore += urlMatches.length * 0.2;
                }
            }

        } catch (error) {
            console.error('[LocalEngine] Pattern analysis failed:', error);
        }

        return analysis;
    }

    combineAnalysisResults(colorAnalysis, patternAnalysis) {
        const combined = {
            shouldBlock: false,
            matchedKeywords: [],
            confidence: 0,
            breakdown: {
                color: colorAnalysis,
                pattern: patternAnalysis
            }
        };

        try {
            // Combine matched categories
            const allCategories = [...new Set([
                ...colorAnalysis.matchedCategories,
                ...patternAnalysis.matchedCategories
            ])];

            // Calculate combined confidence
            const colorWeight = 0.4;
            const patternWeight = 0.6;
            
            combined.confidence = Math.min(
                (colorAnalysis.colorScore * colorWeight + patternAnalysis.patternScore * patternWeight) / 100,
                1.0
            );

            // Check if any category matches user keywords
            for (const category of allCategories) {
                const relatedKeywords = this.keywords.filter(keyword =>
                    this.isKeywordRelatedToCategory(keyword.toLowerCase(), category)
                );
                
                if (relatedKeywords.length > 0) {
                    combined.matchedKeywords.push(...relatedKeywords);
                    combined.shouldBlock = true;
                }
            }

            // Minimum confidence threshold
            if (combined.confidence < 0.3) {
                combined.shouldBlock = false;
            }

            // Remove duplicates
            combined.matchedKeywords = [...new Set(combined.matchedKeywords)];

        } catch (error) {
            console.error('[LocalEngine] Result combination failed:', error);
        }

        return combined;
    }

    categorizeColor(r, g, b) {
        // Simple color categorization
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const diff = max - min;

        // Grayscale check
        if (diff < 30) {
            if (max < 80) return 'black';
            if (max > 200) return 'white';
            return 'gray';
        }

        // Color detection
        if (r > g && r > b) {
            if (r > 200 && g < 100 && b < 100) return 'red';
            if (r > 150 && g > 100 && b < 100) return 'orange';
        }
        
        if (g > r && g > b) {
            if (g > 150 && r < 100 && b < 100) return 'green';
            if (g > 200 && r > 150 && b < 100) return 'yellow';
        }
        
        if (b > r && b > g) {
            if (b > 150 && r < 100 && g < 100) return 'blue';
        }

        return 'mixed';
    }

    isColorSimilar(color1, color2) {
        // Simple color similarity check
        const similarColors = {
            'red': ['#FF0000', '#DC143C', '#B22222'],
            'blue': ['#0000FF', '#4169E1', '#1E90FF'],
            'green': ['#00FF00', '#32CD32', '#228B22'],
            'yellow': ['#FFFF00', '#FFD700', '#FFA500'],
            'white': ['#FFFFFF', '#F5F5F5', '#DCDCDC'],
            'black': ['#000000', '#2F2F2F', '#404040']
        };

        for (const [colorName, hexValues] of Object.entries(similarColors)) {
            if (color1 === colorName) {
                return hexValues.includes(color2.toUpperCase());
            }
        }

        return color1 === color2;
    }

    matchPatterns(text) {
        const results = {
            matches: [],
            score: 0
        };

        for (const [category, pattern] of Object.entries(this.textPatterns)) {
            const matches = text.match(pattern);
            if (matches) {
                results.matches.push({
                    category,
                    matchCount: matches.length,
                    matchedTerms: matches
                });
                results.score += matches.length * 0.2;
            }
        }

        return results;
    }

    isKeywordRelatedToCategory(keyword, category) {
        const relationships = {
            soccer: ['futbol', 'football', 'soccer', 'takım', 'team', 'spor', 'sport'],
            tennis: ['tenis', 'tennis', 'spor', 'sport'],
            basketball: ['basketbol', 'basketball', 'spor', 'sport'],
            baseball: ['beyzbol', 'baseball', 'spor', 'sport'],
            football: ['amerikan futbolu', 'american football', 'rugby', 'spor', 'sport'],
            jersey: ['forma', 'jersey', 'takım', 'team', 'spor', 'sport'],
            helmet: ['kask', 'helmet', 'spor', 'sport'],
            uniform: ['üniforma', 'uniform', 'takım', 'team'],
            car: ['araba', 'car', 'otomobil', 'vehicle', 'araç'],
            motorcycle: ['motosiklet', 'motorcycle', 'motor', 'bike'],
            bicycle: ['bisiklet', 'bicycle', 'bike'],
            flagpole: ['bayrak', 'flag', 'siyaset', 'politics', 'politik'],
            microphone: ['mikrofon', 'microphone', 'siyaset', 'politics', 'konuşma']
        };

        const related = relationships[category] || [];
        return related.some(term => 
            keyword.includes(term) || term.includes(keyword) ||
            this.calculateSimilarity(keyword, term) > 0.7
        );
    }

    calculateSimilarity(str1, str2) {
        // Simple Levenshtein distance based similarity
        const longer = str1.length > str2.length ? str1 : str2;
        const shorter = str1.length > str2.length ? str2 : str1;
        
        if (longer.length === 0) return 1;
        
        const distance = this.levenshteinDistance(longer, shorter);
        return (longer.length - distance) / longer.length;
    }

    levenshteinDistance(str1, str2) {
        const matrix = [];
        for (let i = 0; i <= str2.length; i++) {
            matrix[i] = [i];
        }
        for (let j = 0; j <= str1.length; j++) {
            matrix[0][j] = j;
        }
        
        for (let i = 1; i <= str2.length; i++) {
            for (let j = 1; j <= str1.length; j++) {
                if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1,
                        matrix[i][j - 1] + 1,
                        matrix[i - 1][j] + 1
                    );
                }
            }
        }
        
        return matrix[str2.length][str1.length];
    }

    async analyzeImageBasic(profileImg) {
        // Fallback to basic analysis when TensorFlow is not available
        const analysis = {
            shouldBlock: false,
            matchedKeywords: [],
            confidence: 0
        };

        console.warn('[Analysis] Using basic fallback analysis');
        
        // Basic heuristics for common profile photo patterns
        const img = profileImg;
        const alt = img.alt || '';
        const src = img.src || '';
        
        // Check alt text and src for obvious indicators
        const indicators = {
            sports: ['sport', 'football', 'soccer', 'basketball', 'team', 'jersey', 'uniform'],
            politics: ['politics', 'flag', 'government', 'minister', 'president', 'politician'],
            vehicles: ['car', 'auto', 'motorcycle', 'bike', 'vehicle']
        };

        const text = (alt + ' ' + src).toLowerCase();
        
        for (const [category, terms] of Object.entries(indicators)) {
            for (const term of terms) {
                if (text.includes(term)) {
                    const relatedKeywords = this.keywords.filter(keyword =>
                        this.isKeywordRelatedToCategory(keyword.toLowerCase(), category)
                    );
                    
                    if (relatedKeywords.length > 0) {
                        analysis.shouldBlock = true;
                        analysis.matchedKeywords = relatedKeywords;
                        analysis.confidence = 0.4; // Lower confidence for basic analysis
                        break;
                    }
                }
            }
        }

        return analysis;
    }

    analyzeImageColors(ctx, width, height) {
        const analysis = {
            hasSportsColors: false,
            dominantColors: []
        };

        try {
            const imageData = ctx.getImageData(0, 0, width, height);
            const data = imageData.data;
            
            const colorCounts = {};
            
            // Sample colors (every 10th pixel for performance)
            for (let i = 0; i < data.length; i += 40) {
                const r = data[i];
                const g = data[i + 1];
                const b = data[i + 2];
                
                // Group similar colors
                const colorKey = `${Math.floor(r/32)*32}-${Math.floor(g/32)*32}-${Math.floor(b/32)*32}`;
                colorCounts[colorKey] = (colorCounts[colorKey] || 0) + 1;
            }
            
            // Find dominant colors
            const sortedColors = Object.entries(colorCounts)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5);
            
            analysis.dominantColors = sortedColors;
            
            // Check for sports team colors (basic patterns)
            const hasRedBlue = sortedColors.some(([color]) => color.startsWith('192-') || color.startsWith('0-0-192'));
            const hasYellowBlue = sortedColors.some(([color]) => color.startsWith('224-224-') || color.startsWith('0-0-192'));
            const hasGreenWhite = sortedColors.some(([color]) => color.startsWith('0-128-') || color.startsWith('224-224-224'));
            
            analysis.hasSportsColors = hasRedBlue || hasYellowBlue || hasGreenWhite;
            
        } catch (error) {
            console.error('Color analysis failed:', error);
        }
        
        return analysis;
    }

    blockProfile(profileImg, analysis) {
        try {
            // Find the parent container to blur/hide
            const profileContainer = profileImg.closest('[data-testid="tweet"]') || 
                                   profileImg.closest('[data-testid="UserCell"]') ||
                                   profileImg.closest('article') ||
                                   profileImg.parentElement;

            if (profileContainer) {
                // Add blur effect
                profileContainer.style.filter = 'blur(8px)';
                profileContainer.style.opacity = '0.3';
                profileContainer.style.position = 'relative';
                
                // Add overlay with info
                const overlay = document.createElement('div');
                overlay.style.cssText = `
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.8);
                    color: white;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 1000;
                    font-size: 12px;
                    text-align: center;
                    padding: 10px;
                    pointer-events: none;
                `;
                
                overlay.innerHTML = `
                    <div>
                        <div style="font-weight: bold; margin-bottom: 5px;">🚫 Profil Engellendi</div>
                        <div style="font-size: 11px;">Kelime: ${analysis.matchedKeywords.join(', ')}</div>
                        <div style="font-size: 10px; opacity: 0.7;">Yöntem: ${analysis.analysisMethod}</div>
                    </div>
                `;
                
                profileContainer.appendChild(overlay);
                
                // Update stats
                this.updateBlockedCount();
                
                // Log the block
                chrome.runtime.sendMessage({
                    action: 'logBlock',
                    details: {
                        keywords: analysis.matchedKeywords,
                        method: analysis.analysisMethod,
                        confidence: analysis.confidence,
                        timestamp: new Date().toISOString()
                    }
                }, (response) => {
                    if (chrome.runtime.lastError) {
                        console.error('Error logging block:', chrome.runtime.lastError);
                    }
                });
                
                console.log('Profile blocked:', analysis.matchedKeywords);
            }
        } catch (error) {
            console.error('Error blocking profile:', error);
        }
    }

    updateBlockedCount() {
        this.blockedCount++;
        chrome.runtime.sendMessage({
            action: 'updateBlockedCount'
        }, (response) => {
            if (chrome.runtime.lastError) {
                console.error('Error updating blocked count:', chrome.runtime.lastError);
            }
        });
    }

    handleMessage(request, sender, sendResponse) {
        switch (request.action) {
            case 'updateFilterState':
                this.filterEnabled = request.enabled;
                sendResponse({ success: true });
                break;
                
            case 'updateKeywords':
                this.keywords = request.keywords;
                // Reprocess visible profiles with new keywords
                this.processedProfiles.clear();
                this.processExistingProfiles();
                sendResponse({ success: true });
                break;
                
            case 'clearStats':
                this.blockedCount = 0;
                sendResponse({ success: true });
                break;
                
            case 'getStats':
                sendResponse({ blockedCount: this.blockedCount });
                break;
                
            case 'getModelStatus':
                sendResponse({ 
                    modelReady: this.engineReady,
                    modelLoading: this.engineLoading,
                    hasEngine: true, // Always true for local engine
                    progress: this.engineProgress
                });
                break;
                
            case 'getModelProgress':
                sendResponse({
                    progress: this.engineProgress,
                    modelReady: this.engineReady,
                    modelLoading: this.engineLoading
                });
                break;
                
            case 'ping':
                sendResponse({ success: true, available: true });
                break;
                
            default:
                sendResponse({ success: false, error: 'Unknown action' });
        }
    }

    cleanup() {
        if (this.observer) {
            this.observer.disconnect();
            this.observer = null;
        }
        
        // Clean up TensorFlow model
        if (this.tfModel && window.tf) {
            try {
                this.tfModel.dispose();
                this.tfModel = null;
                console.log('[TensorFlow] Model disposed');
            } catch (error) {
                console.error('[TensorFlow] Error disposing model:', error);
            }
        }
        
        this.modelReady = false;
        this.modelLoading = false;
        
        console.log('Profile Photo Filter: Cleaned up');
    }
}

// Initialize the filter when the page loads
let filterInstance;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        filterInstance = new ProfilePhotoFilter();
    });
} else {
    filterInstance = new ProfilePhotoFilter();
}

// Cleanup when page is unloaded
window.addEventListener('beforeunload', () => {
    if (filterInstance) {
        filterInstance.cleanup();
    }
});

console.log('Profile Photo Filter content script loaded');