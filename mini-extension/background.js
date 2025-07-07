// Background script for Profile Photo Filter
chrome.runtime.onInstalled.addListener(function() {
    console.log('Profile Photo Filter installed');
    
    // Set default settings
    chrome.storage.sync.set({
        filterEnabled: true,
        keywords: [],
        blockedCount: 0
    });
});

// Handle messages from content script
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
    if (request.action === 'updateBlockedCount') {
        chrome.storage.sync.get(['blockedCount'], function(data) {
            if (chrome.runtime.lastError) {
                console.error('Error getting blocked count:', chrome.runtime.lastError);
                sendResponse({ success: false, error: chrome.runtime.lastError.message });
                return;
            }
            
            const newCount = (data.blockedCount || 0) + 1;
            chrome.storage.sync.set({ blockedCount: newCount }, function() {
                if (chrome.runtime.lastError) {
                    console.error('Error setting blocked count:', chrome.runtime.lastError);
                    sendResponse({ success: false, error: chrome.runtime.lastError.message });
                } else {
                    sendResponse({ success: true, newCount: newCount });
                }
            });
        });
        return true; // Keep the message channel open for async response
    }
    
    if (request.action === 'logBlock') {
        console.log('Profile blocked:', request.details);
        return true;
    }
    
    if (request.action === 'engineError') {
        console.error('Local Engine Error:', request.error);
        // Could implement user notification here if needed
        return true;
    }
    
    if (request.action === 'engineProgressUpdate') {
        console.log('Engine Progress:', request.progress);
        // Progress updates don't need response
        return true;
    }
    
    // Legacy support for old action names
    if (request.action === 'modelError') {
        console.error('Model Error (Legacy):', request.error);
        return true;
    }
    
    if (request.action === 'modelProgressUpdate') {
        console.log('Model Progress (Legacy):', request.progress);
        return true;
    }
});