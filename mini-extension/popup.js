// Popup functionality for Profile Photo Filter
document.addEventListener('DOMContentLoaded', function() {
    const enableFilterToggle = document.getElementById('enableFilter');
    const keywordInput = document.getElementById('keywordInput');
    const addKeywordBtn = document.getElementById('addKeyword');
    const keywordList = document.getElementById('keywordList');
    const blockedCountSpan = document.getElementById('blockedCount');
    const keywordCountSpan = document.getElementById('keywordCount');
    const clearStatsBtn = document.getElementById('clearStats');
    const modelStatusDiv = document.getElementById('modelStatus');
    const modelStatusText = document.getElementById('modelStatusText');
    const modelProgressContainer = document.getElementById('modelProgressContainer');
    const modelProgressBar = document.getElementById('modelProgressBar');
    const modelProgressText = document.getElementById('modelProgressText');

    // Load settings from storage
    loadSettings();

    // Event listeners
    enableFilterToggle.addEventListener('click', toggleFilter);
    addKeywordBtn.addEventListener('click', addKeyword);
    keywordInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addKeyword();
        }
    });
    clearStatsBtn.addEventListener('click', clearStats);

    async function loadSettings() {
        try {
            const data = await chrome.storage.sync.get(['filterEnabled', 'keywords', 'blockedCount']);
            
            // Set filter toggle
            const filterEnabled = data.filterEnabled !== false; // Default to true
            enableFilterToggle.classList.toggle('active', filterEnabled);
            
            // Load keywords
            const keywords = data.keywords || [];
            displayKeywords(keywords);
            keywordCountSpan.textContent = keywords.length;
            
            // Load blocked count
            blockedCountSpan.textContent = data.blockedCount || 0;
        } catch (error) {
            console.error('Error loading settings:', error);
        }
    }

    async function toggleFilter() {
        const isActive = enableFilterToggle.classList.contains('active');
        const newState = !isActive;
        
        enableFilterToggle.classList.toggle('active', newState);
        
        await chrome.storage.sync.set({ filterEnabled: newState });
        
        // Notify content script
        chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
            if (chrome.runtime.lastError) {
                console.error('Error querying tabs:', chrome.runtime.lastError);
                return;
            }
            if (tabs && tabs[0]) {
                chrome.tabs.sendMessage(tabs[0].id, {
                    action: 'updateFilterState',
                    enabled: newState
                }, function(response) {
                    if (chrome.runtime.lastError) {
                        console.error('Error sending message:', chrome.runtime.lastError);
                    }
                });
            }
        });
    }

    async function addKeyword() {
        const keyword = keywordInput.value.trim().toLowerCase();
        if (!keyword) return;
        
        try {
            const data = await chrome.storage.sync.get(['keywords']);
            const keywords = data.keywords || [];
            
            if (!keywords.includes(keyword)) {
                keywords.push(keyword);
                await chrome.storage.sync.set({ keywords: keywords });
                
                displayKeywords(keywords);
                keywordCountSpan.textContent = keywords.length;
                
                // Notify content script
                chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
                    if (chrome.runtime.lastError) {
                        console.error('Error querying tabs:', chrome.runtime.lastError);
                        return;
                    }
                    if (tabs && tabs[0]) {
                        chrome.tabs.sendMessage(tabs[0].id, {
                            action: 'updateKeywords',
                            keywords: keywords
                        }, function(response) {
                            if (chrome.runtime.lastError) {
                                console.error('Error sending message:', chrome.runtime.lastError);
                            }
                        });
                    }
                });
            }
            
            keywordInput.value = '';
        } catch (error) {
            console.error('Error adding keyword:', error);
        }
    }

    async function removeKeyword(keyword) {
        try {
            const data = await chrome.storage.sync.get(['keywords']);
            const keywords = data.keywords || [];
            
            const updatedKeywords = keywords.filter(k => k !== keyword);
            await chrome.storage.sync.set({ keywords: updatedKeywords });
            
            displayKeywords(updatedKeywords);
            keywordCountSpan.textContent = updatedKeywords.length;
            
            // Notify content script
            chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
                if (chrome.runtime.lastError) {
                    console.error('Error querying tabs:', chrome.runtime.lastError);
                    return;
                }
                if (tabs && tabs[0]) {
                    chrome.tabs.sendMessage(tabs[0].id, {
                        action: 'updateKeywords',
                        keywords: updatedKeywords
                    }, function(response) {
                        if (chrome.runtime.lastError) {
                            console.error('Error sending message:', chrome.runtime.lastError);
                        }
                    });
                }
            });
        } catch (error) {
            console.error('Error removing keyword:', error);
        }
    }

    function displayKeywords(keywords) {
        keywordList.innerHTML = '';
        
        keywords.forEach(keyword => {
            const keywordItem = document.createElement('div');
            keywordItem.className = 'keyword-item';
            
            keywordItem.innerHTML = `
                <span class="keyword-text">${keyword}</span>
                <button class="remove-btn" data-keyword="${keyword}">Sil</button>
            `;
            
            keywordItem.querySelector('.remove-btn').addEventListener('click', function() {
                removeKeyword(keyword);
            });
            
            keywordList.appendChild(keywordItem);
        });
    }

    async function clearStats() {
        await chrome.storage.sync.set({ blockedCount: 0 });
        blockedCountSpan.textContent = '0';
        
        // Notify content script
        chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
            if (chrome.runtime.lastError) {
                console.error('Error querying tabs:', chrome.runtime.lastError);
                return;
            }
            if (tabs && tabs[0]) {
                chrome.tabs.sendMessage(tabs[0].id, {
                    action: 'clearStats'
                }, function(response) {
                    if (chrome.runtime.lastError) {
                        console.error('Error sending message:', chrome.runtime.lastError);
                    }
                });
            }
        });
    }

    // Update stats when popup is opened
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
        if (chrome.runtime.lastError) {
            console.error('Error querying tabs:', chrome.runtime.lastError);
            return;
        }
        if (tabs && tabs[0]) {
            // Check if this is a supported site (Twitter/X)
            const url = tabs[0].url;
            if (url && (url.includes('twitter.com') || url.includes('x.com'))) {
                // Test if content script is available
                chrome.tabs.sendMessage(tabs[0].id, {
                    action: 'ping'
                }, function(response) {
                    if (chrome.runtime.lastError) {
                        console.warn('Content script not available:', chrome.runtime.lastError);
                        showContentScriptUnavailable();
                        return;
                    }
                    
                    // Content script is available, proceed with normal operations
                    chrome.tabs.sendMessage(tabs[0].id, {
                        action: 'getStats'
                    }, function(response) {
                        if (chrome.runtime.lastError) {
                            console.error('Error getting stats:', chrome.runtime.lastError);
                            return;
                        }
                        if (response && response.blockedCount !== undefined) {
                            blockedCountSpan.textContent = response.blockedCount;
                        }
                    });
                    
                    // Start model status polling
                    startModelStatusPolling(tabs[0].id);
                });
            } else {
                showUnsupportedSite();
            }
        }
    });

    function updateModelStatus(tabId) {
        chrome.tabs.sendMessage(tabId, {
            action: 'getModelStatus'
        }, function(response) {
            if (chrome.runtime.lastError) {
                console.error('Error getting model status:', chrome.runtime.lastError);
                showModelError('Durum alınamadı');
                return;
            }
            
            if (response) {
                updateModelUI(response);
            }
        });
    }

    function updateModelUI(response) {
        const { modelReady, modelLoading, progress } = response;
        
        if (modelReady) {
            showModelReady();
        } else if (modelLoading) {
            showModelLoading(progress);
        } else {
            showModelFallback();
        }
    }

    function showModelReady() {
        modelStatusText.textContent = 'Yerel AI Motoru Hazır ✓';
        modelStatusDiv.style.background = '#d4edda';
        modelStatusDiv.style.color = '#155724';
        modelProgressContainer.style.display = 'none';
    }

    function showModelLoading(progress) {
        if (progress) {
            modelStatusText.textContent = `Yerel AI Motoru Başlatılıyor... (${progress.progress}%)`;
            modelProgressContainer.style.display = 'block';
            modelProgressBar.style.width = `${progress.progress}%`;
            modelProgressText.textContent = progress.message;
            
            // Color-code progress bar
            if (progress.progress < 30) {
                modelProgressBar.style.background = '#ffc107'; // yellow
            } else if (progress.progress < 80) {
                modelProgressBar.style.background = '#17a2b8'; // blue
            } else {
                modelProgressBar.style.background = '#28a745'; // green
            }
        } else {
            modelStatusText.textContent = 'Yerel AI Motoru Başlatılıyor...';
            modelProgressContainer.style.display = 'none';
        }
        
        modelStatusDiv.style.background = '#fff3cd';
        modelStatusDiv.style.color = '#856404';
    }

    function showModelFallback() {
        modelStatusText.textContent = 'Basit Analiz Modu (Yerel)';
        modelStatusDiv.style.background = '#d1ecf1';
        modelStatusDiv.style.color = '#0c5460';
        modelProgressContainer.style.display = 'none';
    }

    function showModelError(message) {
        modelStatusText.textContent = message;
        modelStatusDiv.style.background = '#f8d7da';
        modelStatusDiv.style.color = '#721c24';
        modelProgressContainer.style.display = 'none';
    }

    function showContentScriptUnavailable() {
        modelStatusText.textContent = 'Extension başlatılıyor... Sayfayı yenileyin';
        modelStatusDiv.style.background = '#fff3cd';
        modelStatusDiv.style.color = '#856404';
        modelProgressContainer.style.display = 'none';
    }

    function showUnsupportedSite() {
        modelStatusText.textContent = 'Bu site desteklenmiyor - Twitter/X\'e gidin';
        modelStatusDiv.style.background = '#d1ecf1';
        modelStatusDiv.style.color = '#0c5460';
        modelProgressContainer.style.display = 'none';
    }

    // Poll for model status updates every 2 seconds
    let modelStatusInterval;
    let currentTabId = null;
    
    function startModelStatusPolling(tabId) {
        // Clear any existing interval
        stopModelStatusPolling();
        
        currentTabId = tabId;
        
        // Initial update
        updateModelStatus(tabId);
        
        // Set up polling with validation
        modelStatusInterval = setInterval(() => {
            // Validate tab is still active before polling
            chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
                if (chrome.runtime.lastError || !tabs || !tabs[0] || tabs[0].id !== currentTabId) {
                    console.warn('Tab changed or unavailable, stopping polling');
                    stopModelStatusPolling();
                    return;
                }
                updateModelStatus(tabId);
            });
        }, 2000);
    }

    function stopModelStatusPolling() {
        if (modelStatusInterval) {
            clearInterval(modelStatusInterval);
            modelStatusInterval = null;
        }
        currentTabId = null;
    }

    // Stop polling when popup closes or becomes hidden
    window.addEventListener('beforeunload', stopModelStatusPolling);
    window.addEventListener('pagehide', stopModelStatusPolling);
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            stopModelStatusPolling();
        }
    });
});