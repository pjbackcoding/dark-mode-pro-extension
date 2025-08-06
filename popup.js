// Dark Mode Pro - Popup Script
document.addEventListener('DOMContentLoaded', function() {
    const toggleSwitch = document.getElementById('toggleSwitch');
    const statusText = document.getElementById('statusText');
    const brightnessSlider = document.getElementById('brightness');
    const brightnessValue = document.getElementById('brightnessValue');
    const contrastSlider = document.getElementById('contrast');
    const contrastValue = document.getElementById('contrastValue');
    const sepiaSlider = document.getElementById('sepia');
    const sepiaValue = document.getElementById('sepiaValue');
    const grayscaleSlider = document.getElementById('grayscale');
    const grayscaleValue = document.getElementById('grayscaleValue');
    const applyBtn = document.getElementById('applyBtn');
    const resetBtn = document.getElementById('resetBtn');
    const optionsBtn = document.getElementById('optionsBtn');
    
    let currentSettings = {};
    
    // Load settings
    chrome.storage.sync.get({
        enabled: true,
        brightness: 100,
        contrast: 100,
        sepia: 0,
        grayscale: 0
    }, function(settings) {
        currentSettings = settings;
        updateUI();
    });
    
    function updateUI() {
        toggleSwitch.checked = currentSettings.enabled;
        statusText.textContent = currentSettings.enabled ? 'Enabled' : 'Disabled';
        
        brightnessSlider.value = currentSettings.brightness;
        brightnessValue.textContent = currentSettings.brightness + '%';
        
        contrastSlider.value = currentSettings.contrast;
        contrastValue.textContent = currentSettings.contrast + '%';
        
        sepiaSlider.value = currentSettings.sepia;
        sepiaValue.textContent = currentSettings.sepia + '%';
        
        grayscaleSlider.value = currentSettings.grayscale;
        grayscaleValue.textContent = currentSettings.grayscale + '%';
    }
    
    // Event listeners
    toggleSwitch.addEventListener('change', function() {
        currentSettings.enabled = this.checked;
        statusText.textContent = this.checked ? 'Enabled' : 'Disabled';
        saveSettings();
    });
    
    brightnessSlider.addEventListener('input', function() {
        brightnessValue.textContent = this.value + '%';
        currentSettings.brightness = parseInt(this.value);
    });
    
    contrastSlider.addEventListener('input', function() {
        contrastValue.textContent = this.value + '%';
        currentSettings.contrast = parseInt(this.value);
    });
    
    sepiaSlider.addEventListener('input', function() {
        sepiaValue.textContent = this.value + '%';
        currentSettings.sepia = parseInt(this.value);
    });
    
    grayscaleSlider.addEventListener('input', function() {
        grayscaleValue.textContent = this.value + '%';
        currentSettings.grayscale = parseInt(this.value);
    });
    
    applyBtn.addEventListener('click', function() {
        saveSettings();
        window.close();
    });
    
    resetBtn.addEventListener('click', function() {
        currentSettings = {
            enabled: true,
            brightness: 100,
            contrast: 100,
            sepia: 0,
            grayscale: 0
        };
        updateUI();
        saveSettings();
    });
    
    optionsBtn.addEventListener('click', function() {
        chrome.runtime.openOptionsPage();
        window.close();
    });
    
    function saveSettings() {
        chrome.storage.sync.set(currentSettings, function() {
            // Notify content script to update
            chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
                if (tabs[0]) {
                    chrome.tabs.sendMessage(tabs[0].id, {
                        action: 'updateSettings',
                        settings: currentSettings
                    });
                }
            });
        });
    }
    
    // Get current tab status
    chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
        if (tabs[0]) {
            chrome.tabs.sendMessage(tabs[0].id, { action: 'getStatus' }, function(response) {
                if (response) {
                    // Update status based on current tab
                    console.log('Current tab status:', response);
                }
            });
        }
    });
});
