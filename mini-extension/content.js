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
        
        // TensorFlow.js model state
        this.tfModel = null;
        this.modelLoading = false;
        this.modelReady = false;
        this.modelLoadingProgress = {
            stage: 'idle',
            progress: 0,
            message: 'Model hazır değil'
        };
        
        this.init();
    }

    async init() {
        console.log('Profile Photo Filter: Initializing...');
        
        // Load settings
        await this.loadSettings();
        
        // Initialize TensorFlow.js model
        await this.initializeTensorFlowModel();
        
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

    async initializeTensorFlowModel() {
        if (this.modelLoading || this.modelReady) return;
        
        try {
            this.modelLoading = true;
            this.updateModelProgress('library', 10, 'TensorFlow.js kütüphanesi yükleniyor...');
            console.log('[TensorFlow] Starting model initialization...');
            
            // Load TensorFlow.js and MobileNet dynamically
            await this.loadTensorFlowLibrary();
            this.updateModelProgress('library-loaded', 30, 'TensorFlow.js yüklendi, model indiriliyor...');
            
            // Load MobileNet model with multiple fallback URLs
            const modelUrls = [
                'https://storage.googleapis.com/tfjs-models/tfjs/mobilenet_v1_0.25_224/model.json',
                'https://tfhub.dev/google/tfjs-model/imagenet/mobilenet_v1_025_224/classification/3/default/1/model.json?tfjs-format=file'
            ];
            
            let modelLoaded = false;
            let lastError = null;
            
            for (const [index, modelUrl] of modelUrls.entries()) {
                try {
                    this.updateModelProgress('downloading', 40 + (index * 20), `Model indiriliyor... (${index + 1}/${modelUrls.length})`);
                    console.log(`[TensorFlow] Attempting to load model from: ${modelUrl}`);
                    
                    this.tfModel = await tf.loadLayersModel(modelUrl);
                    modelLoaded = true;
                    console.log(`[TensorFlow] Model loaded successfully from URL ${index + 1}`);
                    break;
                } catch (error) {
                    console.warn(`[TensorFlow] Failed to load from URL ${index + 1}:`, error);
                    lastError = error;
                    continue;
                }
            }
            
            if (!modelLoaded) {
                throw new Error(`Failed to load model from all URLs. Last error: ${lastError?.message}`);
            }
            
            this.updateModelProgress('warming', 90, 'Model ısınıyor...');
            
            // Warm up the model with a dummy prediction
            await this.warmUpModel();
            
            this.modelReady = true;
            this.modelLoading = false;
            this.updateModelProgress('ready', 100, 'Model hazır! ✓');
            
            console.log('[TensorFlow] MobileNet model fully initialized and ready');
            
        } catch (error) {
            console.error('[TensorFlow] Failed to load model:', error);
            this.modelLoading = false;
            this.modelReady = false;
            this.updateModelProgress('error', 0, `Hata: ${error.message}`);
            
            // Notify user about the error
            this.notifyModelError(error);
        }
    }

    async loadTensorFlowLibrary() {
        // Check if TensorFlow.js is already loaded and ready
        if (window.tf && typeof window.tf.loadLayersModel === 'function') {
            console.log('[TensorFlow] Library already available');
            return;
        }
        
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.15.0/dist/tf.min.js';
            
            // Set a timeout for library loading
            const loadTimeout = setTimeout(() => {
                console.error('[TensorFlow] Library load timeout');
                reject(new Error('TensorFlow.js load timeout'));
            }, 30000); // 30 second timeout
            
            script.onload = () => {
                clearTimeout(loadTimeout);
                
                // Wait a bit for TensorFlow to fully initialize
                const checkTensorFlow = () => {
                    if (window.tf && typeof window.tf.loadLayersModel === 'function') {
                        console.log('[TensorFlow] Library loaded and ready');
                        resolve();
                    } else {
                        // Check again after a short delay
                        setTimeout(checkTensorFlow, 100);
                    }
                };
                
                // Give TensorFlow a moment to initialize
                setTimeout(checkTensorFlow, 100);
            };
            
            script.onerror = () => {
                clearTimeout(loadTimeout);
                console.error('[TensorFlow] Failed to load library');
                reject(new Error('Failed to load TensorFlow.js'));
            };
            
            document.head.appendChild(script);
        });
    }

    updateModelProgress(stage, progress, message) {
        this.modelLoadingProgress = {
            stage,
            progress,
            message
        };
        
        console.log(`[TensorFlow Progress] ${stage}: ${progress}% - ${message}`);
        
        // Notify popup if it's open
        this.notifyPopupModelProgress();
    }

    notifyPopupModelProgress() {
        // Try to send progress update to popup
        try {
            chrome.runtime.sendMessage({
                action: 'modelProgressUpdate',
                progress: this.modelLoadingProgress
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

    async warmUpModel() {
        if (!this.tfModel || !window.tf) return;
        
        try {
            console.log('[TensorFlow] Warming up model...');
            
            // Create a dummy 224x224 image tensor
            const dummyInput = tf.randomNormal([1, 224, 224, 3]);
            
            // Run a prediction to warm up the model
            const prediction = this.tfModel.predict(dummyInput);
            
            // Get the result to ensure computation completes
            await prediction.data();
            
            // Clean up
            dummyInput.dispose();
            prediction.dispose();
            
            console.log('[TensorFlow] Model warm-up completed');
        } catch (error) {
            console.warn('[TensorFlow] Model warm-up failed:', error);
            // Don't throw here, warm-up failure shouldn't prevent model usage
        }
    }

    notifyModelError(error) {
        console.error('[TensorFlow] Model error notification:', error);
        
        // Try to notify background script
        try {
            chrome.runtime.sendMessage({
                action: 'modelError',
                error: {
                    message: error.message,
                    stack: error.stack,
                    timestamp: new Date().toISOString()
                }
            }, (response) => {
                if (chrome.runtime.lastError) {
                    console.warn('[TensorFlow] Could not notify background script of error');
                }
            });
        } catch (sendError) {
            console.warn('[TensorFlow] Failed to send error notification:', sendError);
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
            // Use TensorFlow.js model if available, otherwise fallback to basic analysis
            if (this.modelReady && window.tf) {
                return await this.analyzeImageWithTensorFlow(profileImg);
            } else {
                console.warn('[TensorFlow] Model not ready, using fallback analysis');
                return await this.analyzeImageBasic(profileImg);
            }
        } catch (error) {
            console.error('Visual analysis setup failed:', error);
            return analysis;
        }
    }

    async analyzeImageWithTensorFlow(profileImg) {
        const analysis = {
            shouldBlock: false,
            matchedKeywords: [],
            confidence: 0
        };

        try {
            // Double-check that TensorFlow and model are ready
            if (!window.tf || !this.tfModel) {
                console.warn('[TensorFlow] TensorFlow or model not ready');
                return analysis;
            }

            console.log('[TensorFlow] Analyzing profile image...');
            
            // Create and prepare image for TensorFlow
            const tensorImg = await this.prepareImageForTensorFlow(profileImg);
            if (!tensorImg) {
                console.warn('[TensorFlow] Failed to prepare image');
                return analysis;
            }

            // Verify tensor is valid before prediction
            if (!tensorImg.shape || tensorImg.shape.length !== 4) {
                console.warn('[TensorFlow] Invalid tensor shape');
                tensorImg.dispose();
                return analysis;
            }

            // Run prediction with additional safety checks
            const predictions = this.tfModel.predict(tensorImg);
            if (!predictions) {
                console.warn('[TensorFlow] Prediction failed');
                tensorImg.dispose();
                return analysis;
            }

            const scores = await predictions.data();
            
            // Clean up tensors
            tensorImg.dispose();
            predictions.dispose();

            // Validate scores before analysis
            if (!scores || scores.length === 0) {
                console.warn('[TensorFlow] Invalid prediction scores');
                return analysis;
            }

            // Analyze predictions for relevant content
            const relevantDetections = this.analyzeModelPredictions(scores);
            
            console.log('[TensorFlow] Predictions:', relevantDetections);

            if (relevantDetections.detected) {
                analysis.shouldBlock = true;
                analysis.matchedKeywords = relevantDetections.categories;
                analysis.confidence = relevantDetections.confidence;
            }

            return analysis;

        } catch (error) {
            console.error('[TensorFlow] Analysis failed:', error);
            // Fallback to basic analysis on error
            return await this.analyzeImageBasic(profileImg);
        }
    }

    async prepareImageForTensorFlow(profileImg) {
        try {
            // Create a new image element 
            const img = new Image();
            
            return new Promise((resolve) => {
                // Set a timeout for image loading
                const loadTimeout = setTimeout(() => {
                    console.warn('[TensorFlow] Image load timeout');
                    resolve(null);
                }, 10000); // 10 second timeout
                
                img.onload = () => {
                    clearTimeout(loadTimeout);
                    try {
                        // Check if image loaded properly
                        if (img.naturalWidth === 0 || img.naturalHeight === 0) {
                            console.warn('[TensorFlow] Image has invalid dimensions');
                            resolve(null);
                            return;
                        }
                        
                        // Create tensor from image (224x224 for MobileNet)
                        // MobileNet expects input normalized to [0, 1]
                        const tensor = tf.browser.fromPixels(img)
                            .resizeNearestNeighbor([224, 224])
                            .toFloat()
                            .div(255.0)  // Normalize to [0, 1] for MobileNet
                            .expandDims();
                        
                        console.log('[TensorFlow] Image tensor created successfully');
                        resolve(tensor);
                    } catch (error) {
                        console.error('[TensorFlow] Error creating tensor:', error);
                        resolve(null);
                    }
                };
                
                img.onerror = (error) => {
                    clearTimeout(loadTimeout);
                    console.warn('[TensorFlow] Image load failed:', error);
                    resolve(null);
                };
                
                // Try to load the image with CORS first, fallback without
                try {
                    img.crossOrigin = 'anonymous';
                    img.src = profileImg.src;
                } catch (corsError) {
                    console.warn('[TensorFlow] CORS failed, trying without crossOrigin');
                    img.crossOrigin = null;
                    img.src = profileImg.src;
                }
            });
        } catch (error) {
            console.error('[TensorFlow] Image preparation failed:', error);
            return null;
        }
    }

    analyzeModelPredictions(scores) {
        // ImageNet class indices for relevant categories
        const relevantClasses = {
            // Sports related
            soccer: [822], // soccer ball
            tennis: [852], // tennis ball
            basketball: [430], // basketball
            baseball: [429], // baseball
            football: [560, 561], // American football, rugby
            
            // Political/Flag related  
            flagpole: [659], // flagpole
            shield: [787], // shield
            microphone: [509], // microphone
            
            // Team/Sports equipment
            jersey: [610], // jersey
            helmet: [507, 518], // crash helmet, football helmet
            uniform: [849], // uniform
            
            // Vehicles (for car enthusiasts)
            car: [407, 436, 511, 627, 656, 751, 817], // various car types
            motorcycle: [665], // motorcycle
            bicycle: [444], // bicycle
        };

        const detections = {
            detected: false,
            categories: [],
            confidence: 0,
            scores: []
        };

        // Check each relevant category
        for (const [category, indices] of Object.entries(relevantClasses)) {
            for (const index of indices) {
                const score = scores[index];
                if (score > 0.3) { // 30% confidence threshold
                    detections.detected = true;
                    detections.categories.push(category);
                    detections.scores.push({category, score, index});
                    detections.confidence = Math.max(detections.confidence, score);
                }
            }
        }

        // Match detected categories with user keywords
        const matchedKeywords = [];
        const userKeywords = this.keywords.map(k => k.toLowerCase());
        
        for (const category of detections.categories) {
            // Check if any user keyword relates to detected category
            const relatedKeywords = userKeywords.filter(keyword => {
                return this.isKeywordRelatedToCategory(keyword, category);
            });
            matchedKeywords.push(...relatedKeywords);
        }

        if (matchedKeywords.length > 0) {
            detections.detected = true;
            detections.categories = [...new Set(matchedKeywords)]; // Remove duplicates
        } else {
            detections.detected = false;
        }

        return detections;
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
                    modelReady: this.modelReady,
                    modelLoading: this.modelLoading,
                    hasTensorFlow: !!window.tf,
                    progress: this.modelLoadingProgress
                });
                break;
                
            case 'getModelProgress':
                sendResponse({
                    progress: this.modelLoadingProgress,
                    modelReady: this.modelReady,
                    modelLoading: this.modelLoading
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