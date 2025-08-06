// Dark Mode Pro - Content Script

(function() {
    // Default settings
    let settings = {
        enabled: true,
        theme: 'dark',
        brightness: 100,
        contrast: 100,
        sepia: 0,
        grayscale: 0
    };
    
    let isEnabled = true;
    let currentHostname = window.location.hostname;
    let customStyles = null;
    let currentTheme = 'dark';
    let customSettings = {};
    let observer = null;
    
    // Initialize dark mode
    async function initDarkMode() {
        const settings = await chrome.storage.sync.get({
            enabled: true,
            theme: 'dark',
            brightness: 100,
            contrast: 100,
            sepia: 0,
            grayscale: 0,
            exclude: [],
            customSites: {}
        });
        
        isEnabled = settings.enabled;
        currentTheme = settings.theme;
        customSettings = settings;
        
        if (isEnabled && !isExcludedSite(settings.exclude)) {
            applyDarkMode(settings);
            setupObserver();
        }
    }
    
    function isExcludedSite(excludeList) {
        const currentSite = window.location.hostname;
        return excludeList.some(site => 
            currentSite.includes(site) || site.includes(currentSite)
        );
    }
    
    function applyDarkMode(settings) {
        // Force dark mode with comprehensive styling
        forceDarkMode();
        
        // Apply custom filters
        const filters = [];
        if (settings.brightness !== 100) filters.push(`brightness(${settings.brightness}%)`);
        if (settings.contrast !== 100) filters.push(`contrast(${settings.contrast}%)`);
        if (settings.sepia !== 0) filters.push(`sepia(${settings.sepia}%)`);
        if (settings.grayscale !== 0) filters.push(`grayscale(${settings.grayscale}%)`);
        
        if (filters.length > 0) {
            document.documentElement.style.filter = filters.join(' ');
        }
    }
    
    function forceDarkMode() {
        const style = document.createElement('style');
        style.id = 'dark-mode-pro-force';
        style.textContent = `
            /* Force dark mode with highest specificity */
            html, body, div, span, applet, object, iframe,
            h1, h2, h3, h4, h5, h6, p, blockquote, pre,
            a, abbr, acronym, address, big, cite, code,
            del, dfn, em, img, ins, kbd, q, s, samp,
            small, strike, strong, sub, sup, tt, var,
            b, u, i, center,
            dl, dt, dd, ol, ul, li,
            fieldset, form, label, legend,
            table, caption, tbody, tfoot, thead, tr, th, td,
            article, aside, canvas, details, embed, 
            figure, figcaption, footer, header, hgroup, 
            menu, nav, output, ruby, section, summary,
            time, mark, audio, video {
                background-color: #1a1a1a !important;
                color: #ffffff !important;
                border-color: #444444 !important;
            }
            
            /* Background colors */
            body {
                background-color: #1a1a1a !important;
                color: #ffffff !important;
            }
            
            /* Text colors */
            * {
                color: #ffffff !important;
            }
            
            /* Links */
            a, a:link, a:visited {
                color: #4da6ff !important;
            }
            
            a:hover {
                color: #66b3ff !important;
            }
            
            /* Form elements */
            input, textarea, select, button {
                background-color: #2a2a2a !important;
                color: #ffffff !important;
                border: 1px solid #444444 !important;
            }
            
            input:focus, textarea:focus, select:focus {
                background-color: #333333 !important;
                border-color: #4da6ff !important;
            }
            
            /* Tables */
            table, th, td {
                background-color: #2a2a2a !important;
                border-color: #444444 !important;
            }
            
            th {
                background-color: #333333 !important;
            }
            
            /* Code blocks */
            code, pre {
                background-color: #2a2a2a !important;
                color: #ffffff !important;
                border: 1px solid #444444 !important;
            }
            
            /* Headers */
            h1, h2, h3, h4, h5, h6 {
                color: #ffffff !important;
            }
            
            /* Lists */
            ul, ol {
                background-color: transparent !important;
            }
            
            /* Images - preserve but dim */
            img {
                opacity: 0.9 !important;
                filter: brightness(0.9) !important;
            }
            
            /* Scrollbars */
            ::-webkit-scrollbar {
                width: 8px !important;
            }
            
            ::-webkit-scrollbar-track {
                background: #2a2a2a !important;
            }
            
            ::-webkit-scrollbar-thumb {
                background: #444444 !important;
                border-radius: 4px !important;
            }
            
            ::-webkit-scrollbar-thumb:hover {
                background: #555555 !important;
            }
            
            /* Common background colors */
            [style*="background-color: rgb(255, 255, 255)"],
            [style*="background-color: white"],
            [style*="background-color: #ffffff"],
            [style*="background-color: #fff"] {
                background-color: #1a1a1a !important;
            }
            
            /* Common text colors */
            [style*="color: rgb(0, 0, 0)"],
            [style*="color: black"],
            [style*="color: #000000"],
            [style*="color: #000"] {
                color: #ffffff !important;
            }
            
            /* Force dark backgrounds on containers */
            .container, .wrapper, .main, .content, .page, .site,
            .app, .root, #root, #app, [class*="container"],
            [class*="wrapper"], [class*="main"], [class*="content"] {
                background-color: #1a1a1a !important;
                color: #ffffff !important;
            }
            
            /* Force dark on common UI elements */
            .header, .footer, .sidebar, .nav, .navigation,
            .menu, .panel, .card, .box, .section {
                background-color: #2a2a2a !important;
                color: #ffffff !important;
                border-color: #444444 !important;
            }
            
            /* Force dark on modals and overlays */
            .modal, .overlay, .popup, .dialog, .lightbox {
                background-color: rgba(26, 26, 26, 0.95) !important;
                color: #ffffff !important;
            }
            
            /* Force dark on dropdowns */
            .dropdown, .select, .menu-item {
                background-color: #2a2a2a !important;
                color: #ffffff !important;
                border-color: #444444 !important;
            }
            
            /* Force dark on tooltips */
            .tooltip, .hint, .popover {
                background-color: #333333 !important;
                color: #ffffff !important;
                border-color: #555555 !important;
            }
        `;
        
        // Remove any existing dark mode styles
        const existing = document.getElementById('dark-mode-pro-force');
        if (existing) existing.remove();
        
        document.head.appendChild(style);
    }
    
    function injectCustomCSS(settings) {
        let styleElement = document.getElementById('dark-mode-pro-css');
        if (!styleElement) {
            styleElement = document.createElement('style');
            styleElement.id = 'dark-mode-pro-css';
            document.head.appendChild(styleElement);
        }
        
        const customSite = settings.customSites[window.location.hostname];
        let css = generateDarkModeCSS(customSite || {});
        
        styleElement.textContent = css;
    }
    
    // Legacy CSS generation - now handled by forceDarkMode()
    
    function setupObserver() {
        if (observer) observer.disconnect();
        
        observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'childList') {
                    mutation.addedNodes.forEach((node) => {
                        if (node.nodeType === Node.ELEMENT_NODE) {
                            // Re-apply dark mode to new elements
                            setTimeout(() => {
                                if (isEnabled) {
                                    const elements = node.querySelectorAll && node.querySelectorAll('[style*="background-color: rgb(255, 255, 255)"], [style*="color: rgb(0, 0, 0)"]');
                                    if (elements) {
                                        elements.forEach(el => {
                                            if (el.style.backgroundColor === 'rgb(255, 255, 255)') {
                                                el.style.backgroundColor = '#1a1a1a';
                                            }
                                            if (el.style.color === 'rgb(0, 0, 0)') {
                                                el.style.color = '#e0e0e0';
                                            }
                                        });
                                    }
                                }
                            }, 100);
                        }
                    });
                }
            });
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }
    
    function removeDarkMode() {
        // Remove all dark mode styles
        const forceStyle = document.getElementById('dark-mode-pro-force');
        if (forceStyle) forceStyle.remove();
        
        document.documentElement.style.filter = '';
        document.documentElement.style.backgroundColor = '';
        document.body.style.backgroundColor = '';
        document.body.style.color = '';
    }
    
    // Listen for messages from popup/options
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (request.action === 'toggle') {
            isEnabled = request.enabled;
            if (isEnabled && !isExcludedSite(customSettings.exclude)) {
                applyDarkMode(customSettings);
                setupObserver();
            } else {
                removeDarkMode();
            }
        } else if (request.action === 'updateSettings') {
            customSettings = request.settings;
            if (isEnabled && !isExcludedSite(customSettings.exclude)) {
                removeDarkMode();
                applyDarkMode(customSettings);
            }
        } else if (request.action === 'getStatus') {
            sendResponse({
                enabled: isEnabled,
                hostname: window.location.hostname
            });
        }
    });
    
    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initDarkMode);
    } else {
        initDarkMode();
    }
    
    // Handle dynamic content changes
    let lastUrl = location.href;
    new MutationObserver(() => {
        const url = location.href;
        if (url !== lastUrl) {
            lastUrl = url;
            setTimeout(initDarkMode, 100);
        }
    }).observe(document, { subtree: true, childList: true });
})();
