# Twitter Content Filter Chrome Extension

A Chrome extension that automatically filters and hides unwanted content from your Twitter/X feed based on keywords and creator names.

## Features

- **Real-time Content Filtering**: Automatically hides posts containing blocked keywords
- **Creator Blocking**: Filter posts from specific creators/channels
- **YouTube Link Detection**: Identifies and filters YouTube embeds and links
- **Performance Monitoring**: Tracks filtering performance with minimal impact
- **Show Anyway**: Option to reveal filtered content when needed
- **Debug Mode**: Developer console for troubleshooting
- **Local Storage**: All settings stored locally for privacy

## Installation

### Method 1: Load Unpacked Extension (Recommended for Testing)

1. **Download the Extension**
   - Download all files from the `extension/` folder
   - Keep the folder structure intact

2. **Open Chrome Extensions Page**
   - Open Google Chrome
   - Go to `chrome://extensions/` or click Menu → More Tools → Extensions

3. **Enable Developer Mode**
   - Toggle "Developer mode" in the top right corner

4. **Load the Extension**
   - Click "Load unpacked"
   - Select the `extension` folder containing `manifest.json`
   - The extension should appear in your extensions list

5. **Pin the Extension**
   - Click the puzzle piece icon in Chrome toolbar
   - Find "Twitter Content Filter" and click the pin icon

### Method 2: Create Extension Package

1. **Package the Extension**
   - Go to `chrome://extensions/`
   - Click "Pack extension"
   - Select the `extension` folder
   - This creates a `.crx` file

2. **Install the Package**
   - Drag the `.crx` file to the extensions page
   - Click "Add extension" when prompted

## Usage

### Getting Started

1. **Visit Twitter/X**
   - Go to twitter.com or x.com
   - The extension will automatically start filtering

2. **Open Extension Popup**
   - Click the filter icon in your Chrome toolbar
   - The popup shows current settings and statistics

### Managing Keywords

1. **Add Keywords**
   - Enter creator names or keywords in the input field
   - Click the "+" button or press Enter
   - Keywords are case-insensitive

2. **Remove Keywords**
   - Click the "×" button next to any keyword
   - Use "Clear All" to remove all keywords at once

3. **Default Keywords**
   - "Enes Batur" and "specific_creator" are included by default
   - These can be removed if not needed

### Extension Controls

- **Enable/Disable Filtering**: Toggle the main switch
- **Debug Mode**: Shows technical information and logs
- **Performance Stats**: View filtering speed and efficiency

## How It Works

### Content Detection

1. **DOM Scanning**: Uses MutationObserver to detect new tweets
2. **Text Extraction**: Scans tweet text, usernames, and display names
3. **Link Analysis**: Checks YouTube URLs and descriptions
4. **Keyword Matching**: Case-insensitive substring matching

### Performance Optimization

- **Debounced Processing**: Prevents excessive scanning (100ms debounce)
- **Efficient Selectors**: Uses optimized CSS selectors for Twitter's DOM
- **Minimal Memory Usage**: Lightweight filtering logic
- **Performance Target**: <5ms processing time per scan

### Privacy & Security

- **Local Storage Only**: All data stored in browser's local storage
- **No External Calls**: No data sent to external servers
- **No User Tracking**: Extension doesn't track user behavior
- **Minimal Permissions**: Only requires access to Twitter/X domains

## Troubleshooting

### Common Issues

**Extension Not Working**
- Refresh Twitter/X page after installing
- Check if extension is enabled in chrome://extensions/
- Ensure you're on twitter.com or x.com

**Keywords Not Filtering**
- Check spelling and case sensitivity
- Try shorter, more specific keywords
- Enable debug mode to see filtering activity

**Performance Issues**
- Reduce number of keywords if experiencing slowdown
- Check performance stats in extension popup
- Disable debug mode for better performance

### Debug Information

Enable debug mode to see:
- Content filtering activity in browser console
- Processing time measurements
- DOM scanning frequency
- Storage usage statistics

## Technical Details

### Browser Compatibility
- Chrome 88+ (Manifest V3 support required)
- Chromium-based browsers (Edge, Brave, etc.)

### Permissions Required
- `storage`: For saving user preferences
- `activeTab`: For accessing current Twitter tab
- Host permissions for `*.twitter.com` and `*.x.com`

### File Structure
```
extension/
├── manifest.json       # Extension configuration
├── content.js         # Main filtering logic
├── popup.html         # Extension popup interface
├── popup.js           # Popup functionality
├── popup.css          # Popup styling
├── background.js      # Service worker
├── styles.css         # Content page styles
└── icons/             # Extension icons
```

### Performance Metrics
- **Target Processing Time**: <5ms per scan
- **Memory Usage**: <2MB typical
- **CPU Impact**: <1% on modern systems
- **Storage Usage**: <10KB for settings

## Contributing

### Development Setup
1. Clone the repository
2. Make changes to extension files
3. Test by loading unpacked extension
4. Follow Chrome extension development guidelines

### Reporting Issues
- Check browser console for error messages
- Enable debug mode for detailed logging
- Include browser version and Twitter page URL
- Describe exact steps to reproduce issue

## Version History

### v1.0 - Initial Release
- Basic keyword filtering
- Creator name blocking
- YouTube link detection
- Performance monitoring
- Debug mode support

## License

This extension is provided as-is for educational and personal use. Please review Twitter's Terms of Service regarding automated content manipulation.

## Support

For issues or questions:
1. Check this README for troubleshooting steps
2. Enable debug mode to gather technical information
3. Check browser developer console for error messages

---

**Note**: This extension modifies the appearance of Twitter content but does not interfere with Twitter's core functionality or violate their Terms of Service. It simply hides content client-side based on user preferences.