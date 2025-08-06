// Dark Mode Pro - Options Page Script
document.addEventListener('DOMContentLoaded', function() {
    // Elements
    const globalEnabled = document.getElementById('globalEnabled');
    const defaultTheme = document.getElementById('defaultTheme');
    const excludeInput = document.getElementById('excludeInput');
    const addExcludeBtn = document.getElementById('addExcludeBtn');
    const excludeList = document.getElementById('excludeList');
    const siteUrl = document.getElementById('siteUrl');
    const customCSS = document.getElementById('customCSS');
    const addCustomBtn = document.getElementById('addCustomBtn');
    const customSitesList = document.getElementById('customSitesList');
    const globalBrightness = document.getElementById('globalBrightness');
    const globalBrightnessValue = document.getElementById('globalBrightnessValue');
    const globalContrast = document.getElementById('globalContrast');
    const globalContrastValue = document.getElementById('globalContrastValue');
    const globalSepia = document.getElementById('globalSepia');
    const globalSepiaValue = document.getElementById('globalSepiaValue');
    const globalGrayscale = document.getElementById('globalGrayscale');
    const globalGrayscaleValue = document.getElementById('globalGrayscaleValue');
    const saveBtn = document.getElementById('saveBtn');
    const resetAllBtn = document.getElementById('resetAllBtn');
    const exportBtn = document.getElementById('exportBtn');
    const importBtn = document.getElementById('importBtn');
    const importFile = document.getElementById('importFile');
    const configureShortcuts = document.getElementById('configureShortcuts');
    
    let settings = {};
    
    // Load settings
    loadSettings();
    
    function loadSettings() {
        chrome.storage.sync.get({
            enabled: true,
            theme: 'dark',
            brightness: 100,
            contrast: 100,
            sepia: 0,
            grayscale: 0,
            exclude: [],
            customSites: {}
        }, function(data) {
            settings = data;
            updateUI();
        });
    }
    
    function updateUI() {
        globalEnabled.checked = settings.enabled;
        defaultTheme.value = settings.theme;
        globalBrightness.value = settings.brightness;
        globalBrightnessValue.textContent = settings.brightness + '%';
        globalContrast.value = settings.contrast;
        globalContrastValue.textContent = settings.contrast + '%';
        globalSepia.value = settings.sepia;
        globalSepiaValue.textContent = settings.sepia + '%';
        globalGrayscale.value = settings.grayscale;
        globalGrayscaleValue.textContent = settings.grayscale + '%';
        
        renderExcludeList();
        renderCustomSites();
    }
    
    function renderExcludeList() {
        excludeList.innerHTML = '';
        settings.exclude.forEach(site => {
            const li = document.createElement('li');
            li.className = 'tag';
            li.innerHTML = `
                ${site}
                <button class="remove" data-site="${site}">×</button>
            `;
            excludeList.appendChild(li);
        });
    }
    
    function renderCustomSites() {
        customSitesList.innerHTML = '';
        Object.entries(settings.customSites || {}).forEach(([url, rules]) => {
            const div = document.createElement('div');
            div.className = 'custom-site';
            div.innerHTML = `
                <div class="custom-site-header">
                    <span class="custom-site-url">${url}</span>
                    <button class="remove" data-url="${url}">Remove</button>
                </div>
                <pre>${rules.css || ''}</pre>
            `;
            customSitesList.appendChild(div);
        });
    }
    
    // Event listeners
    globalEnabled.addEventListener('change', function() {
        settings.enabled = this.checked;
    });
    
    defaultTheme.addEventListener('change', function() {
        settings.theme = this.value;
    });
    
    [globalBrightness, globalContrast, globalSepia, globalGrayscale].forEach(slider => {
        slider.addEventListener('input', function() {
            const value = parseInt(this.value);
            settings[this.id.replace('global', '').toLowerCase()] = value;
            document.getElementById(this.id + 'Value').textContent = value + '%';
        });
    });
    
    addExcludeBtn.addEventListener('click', function() {
        const site = excludeInput.value.trim();
        if (site && !settings.exclude.includes(site)) {
            settings.exclude.push(site);
            excludeInput.value = '';
            renderExcludeList();
        }
    });
    
    excludeInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addExcludeBtn.click();
        }
    });
    
    excludeList.addEventListener('click', function(e) {
        if (e.target.classList.contains('remove')) {
            const site = e.target.dataset.site;
            settings.exclude = settings.exclude.filter(s => s !== site);
            renderExcludeList();
        }
    });
    
    addCustomBtn.addEventListener('click', function() {
        const url = siteUrl.value.trim();
        const css = customCSS.value.trim();
        if (url && css) {
            if (!settings.customSites) settings.customSites = {};
            settings.customSites[url] = { css };
            siteUrl.value = '';
            customCSS.value = '';
            renderCustomSites();
        }
    });
    
    customSitesList.addEventListener('click', function(e) {
        if (e.target.classList.contains('remove')) {
            const url = e.target.dataset.url;
            delete settings.customSites[url];
            renderCustomSites();
        }
    });
    
    saveBtn.addEventListener('click', function() {
        chrome.storage.sync.set(settings, function() {
            // Notify all tabs to update
            chrome.tabs.query({}, function(tabs) {
                tabs.forEach(tab => {
                    if (tab.id) {
                        chrome.tabs.sendMessage(tab.id, {
                            action: 'updateSettings',
                            settings: settings
                        }).catch(() => {});
                    }
                });
            });
            
            // Show success message
            showNotification('Settings saved successfully!');
        });
    });
    
    resetAllBtn.addEventListener('click', function() {
        if (confirm('Are you sure you want to reset all settings to defaults?')) {
            chrome.storage.sync.clear(function() {
                loadSettings();
                showNotification('Settings reset to defaults!');
            });
        }
    });
    
    exportBtn.addEventListener('click', function() {
        const dataStr = JSON.stringify(settings, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'dark-mode-pro-settings.json';
        a.click();
        URL.revokeObjectURL(url);
    });
    
    importBtn.addEventListener('click', function() {
        importFile.click();
    });
    
    importFile.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const importedSettings = JSON.parse(e.target.result);
                    settings = { ...settings, ...importedSettings };
                    updateUI();
                    showNotification('Settings imported successfully!');
                } catch (error) {
                    showNotification('Error importing settings: Invalid JSON file');
                }
            };
            reader.readAsText(file);
        }
    });
    
    configureShortcuts.addEventListener('click', function() {
        chrome.tabs.create({ url: 'chrome://extensions/shortcuts' });
    });
    
    function showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #4CAF50;
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
    
    // Add CSS animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
    `;
    document.head.appendChild(style);
});
