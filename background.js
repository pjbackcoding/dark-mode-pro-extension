// Dark Mode Pro - Background Service Worker
chrome.runtime.onInstalled.addListener(() => {
    console.log('Dark Mode Pro installed');
    
    // Set default settings
    chrome.storage.sync.set({
        enabled: true,
        theme: 'dark',
        brightness: 100,
        contrast: 100,
        sepia: 0,
        grayscale: 0,
        exclude: [],
        customSites: {}
    });
});

// Handle messages from content scripts and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'getSettings') {
        chrome.storage.sync.get(null, (settings) => {
            sendResponse(settings);
        });
        return true;
    }
    
    if (request.action === 'saveSettings') {
        chrome.storage.sync.set(request.settings, () => {
            // Notify all tabs to update settings
            chrome.tabs.query({}, (tabs) => {
                tabs.forEach(tab => {
                    if (tab.id) {
                        chrome.tabs.sendMessage(tab.id, {
                            action: 'updateSettings',
                            settings: request.settings
                        }).catch(() => {}); // Ignore errors for inactive tabs
                    }
                });
            });
            sendResponse({ success: true });
        });
        return true;
    }
    
    if (request.action === 'toggleTab') {
        if (sender.tab && sender.tab.id) {
            chrome.tabs.sendMessage(sender.tab.id, {
                action: 'toggle',
                enabled: request.enabled
            });
        }
    }
});

// Handle tab updates
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.url) {
        // Inject dark mode for new tabs if enabled
        chrome.storage.sync.get(['enabled'], (result) => {
            if (result.enabled) {
                chrome.tabs.sendMessage(tabId, { action: 'getStatus' })
                    .catch(() => {}); // Ignore if content script not ready
            }
        });
    }
});

// Handle keyboard shortcuts
chrome.commands.onCommand.addListener((command) => {
    if (command === 'toggle-dark-mode') {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]) {
                chrome.tabs.sendMessage(tabs[0].id, { action: 'getStatus' }, (response) => {
                    if (response) {
                        const newState = !response.enabled;
                        chrome.tabs.sendMessage(tabs[0].id, {
                            action: 'toggle',
                            enabled: newState
                        });
                        
                        // Update storage
                        chrome.storage.sync.get(['customSites'], (result) => {
                            const customSites = result.customSites || {};
                            customSites[response.hostname] = { enabled: newState };
                            chrome.storage.sync.set({ customSites });
                        });
                    }
                });
            }
        });
    }
});

// Context menu for quick toggle
chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: 'toggle-dark-mode',
        title: 'Toggle Dark Mode',
        contexts: ['page', 'action']
    });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === 'toggle-dark-mode') {
        chrome.tabs.sendMessage(tab.id, { action: 'getStatus' }, (response) => {
            if (response) {
                const newState = !response.enabled;
                chrome.tabs.sendMessage(tab.id, {
                    action: 'toggle',
                    enabled: newState
                });
            }
        });
    }
});
