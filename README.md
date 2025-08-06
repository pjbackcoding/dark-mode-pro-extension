# Dark Mode Pro - Chrome Extension

A comprehensive dark mode extension for Chrome with advanced features, customizable themes, and per-site settings.

## Features

### Core Features
- **Global Dark Mode**: Applies dark mode to all websites
- **Per-Site Settings**: Enable/disable dark mode for specific sites
- **Custom CSS Rules**: Add custom styling for individual websites
- **Advanced Filters**: Adjust brightness, contrast, sepia, and grayscale
- **Multiple Themes**: Choose from dark, AMOLED black, sepia, or blue themes

### User Interface
- **Popup Interface**: Quick access to toggle and basic settings
- **Options Page**: Comprehensive settings management
- **Keyboard Shortcuts**: Ctrl+Shift+D to toggle dark mode
- **Context Menu**: Right-click to toggle dark mode on any page

### Advanced Features
- **Site Exclusions**: Blacklist sites where dark mode shouldn't apply
- **Import/Export**: Backup and restore settings
- **Real-time Updates**: Changes apply immediately across all tabs
- **Memory Efficient**: Minimal impact on browser performance

## Installation

### Developer Mode
1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" in the top right
3. Click "Load unpacked" and select the extension folder
4. The extension will appear in your toolbar

### Files Structure
```
chrome_extension_basis/
├── manifest.json          # Extension configuration
├── background.js          # Service worker for background tasks
├── content.js            # Content script for page injection
├── popup.html            # Extension popup interface
├── popup.css             # Popup styling
├── popup.js              # Popup functionality
├── options.html          # Advanced settings page
├── options.css           # Options page styling
├── options.js            # Options functionality
├── dark-mode.css         # Base dark mode styles
└── README.md             # This file
```

## Usage

### Basic Usage
1. **Toggle Globally**: Click the extension popup and use the toggle switch
2. **Quick Settings**: Use the popup to adjust brightness, contrast, etc.
3. **Keyboard Shortcut**: Press `Ctrl+Shift+D` (or `Cmd+Shift+D` on Mac)
4. **Context Menu**: Right-click on any page and select "Toggle Dark Mode"

### Advanced Settings
1. Right-click the extension and select "Options"
2. Configure global settings, exclusions, and custom rules
3. Add specific CSS rules for individual websites
4. Import/export your settings for backup

## Settings

### Global Settings
- **Enabled**: Toggle dark mode globally
- **Default Theme**: Choose from dark, AMOLED, sepia, or blue themes
- **Brightness**: Adjust global brightness (50-150%)
- **Contrast**: Adjust global contrast (50-150%)
- **Sepia**: Add sepia tone (0-100%)
- **Grayscale**: Convert to grayscale (0-100%)

### Site Exclusions
Add websites where dark mode should not apply:
- Enter domain names (e.g., "example.com")
- Supports partial matching
- Use "*" for wildcard patterns

### Custom Site Rules
Add custom CSS for specific websites:
- Enter the website URL
- Provide custom CSS rules
- Rules override global settings for that site

## API Reference

### Storage Schema
```javascript
{
  enabled: boolean,        // Global dark mode toggle
  theme: string,          // Theme name
  brightness: number,     // Brightness percentage (50-150)
  contrast: number,       // Contrast percentage (50-150)
  sepia: number,          // Sepia percentage (0-100)
  grayscale: number,      // Grayscale percentage (0-100)
  exclude: [string],      // Array of excluded domains
  customSites: {          // Custom CSS rules by domain
    "example.com": {
      css: "body { background: #000 !important; }"
    }
  }
}
```

### Message Passing
The extension uses Chrome's message passing API for communication:

- **toggle**: Toggle dark mode for current tab
- **updateSettings**: Update settings across all tabs
- **getStatus**: Get current dark mode status
- **getSettings**: Retrieve current settings

## Development

### Testing
1. Load the extension in developer mode
2. Open the popup and test basic functionality
3. Visit various websites to test compatibility
4. Use the options page to test advanced features

### Debugging
- **Background Script**: Check `chrome://extensions/` → Developer Tools → Service Workers
- **Content Script**: Use browser DevTools on any webpage
- **Popup/Options**: Right-click → Inspect

### Contributing
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly across different websites
5. Submit a pull request

## Browser Compatibility
- Chrome 88+
- Edge 88+
- Opera 74+
- Brave (Chromium-based)
- Firefox (Manifest V3 not supported)
- Safari (Manifest V3 not supported)

## Troubleshooting

### Common Issues

**Dark mode not applying:**
1. Check if the site is in exclusions
2. Verify extension is enabled
3. Try refreshing the page

**Performance issues:**
1. Reduce the number of custom CSS rules
2. Lower filter intensity values
3. Check for conflicting extensions

**Settings not saving:**
1. Check Chrome storage permissions
2. Verify sync is enabled in Chrome
3. Try resetting settings to defaults

### Support
For issues and feature requests, please check:
1. Chrome Web Store reviews
2. GitHub issues (if available)
3. Extension options page help section

## License
This extension is provided as-is for educational and personal use. Please respect website terms of service and use responsibly.

## Changelog

### v1.0.0
- Initial release with core dark mode functionality
- Popup interface with basic controls
- Advanced options page
- Site exclusions and custom CSS
- Import/export settings
- Keyboard shortcuts and context menu
