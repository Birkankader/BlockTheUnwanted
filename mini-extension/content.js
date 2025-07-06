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
        
        this.init();
    }

    async init() {
        console.log('Profile Photo Filter: Initializing...');
        
        // Load settings
        await this.loadSettings();
        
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
            // Create canvas to analyze image
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            // Load image
            const img = new Image();
            // Don't set crossOrigin to avoid CORS issues for Twitter images
            
            return new Promise((resolve) => {
                img.onload = () => {
                    try {
                        canvas.width = img.naturalWidth || img.width;
                        canvas.height = img.naturalHeight || img.height;
                        
                        // Try to draw image, catch CORS errors
                        try {
                            ctx.drawImage(img, 0, 0);
                            
                            // Analyze dominant colors
                            const colorAnalysis = this.analyzeImageColors(ctx, canvas.width, canvas.height);
                            
                            // Check for sports-related colors (e.g., football team colors)
                            const sportsKeywords = this.keywords.filter(k => 
                                ['futbol', 'football', 'soccer', 'takım', 'team', 'spor', 'sport'].includes(k.toLowerCase())
                            );
                            
                            if (sportsKeywords.length > 0 && colorAnalysis.hasSportsColors) {
                                analysis.shouldBlock = true;
                                analysis.matchedKeywords = sportsKeywords;
                                analysis.confidence = 0.6; // Medium confidence for visual analysis
                            }
                        } catch (corsError) {
                            console.warn('CORS error during image analysis, skipping visual analysis:', corsError);
                        }
                        
                        resolve(analysis);
                    } catch (error) {
                        console.error('Visual analysis error:', error);
                        resolve(analysis);
                    }
                };
                
                img.onerror = () => {
                    console.warn('Image load error, skipping visual analysis');
                    resolve(analysis);
                };
                
                img.src = profileImg.src;
            });
        } catch (error) {
            console.error('Visual analysis setup failed:', error);
            return analysis;
        }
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
                
            default:
                sendResponse({ success: false, error: 'Unknown action' });
        }
    }

    cleanup() {
        if (this.observer) {
            this.observer.disconnect();
            this.observer = null;
        }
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