# Block The Unwanted - Firefox Edition

This is the official Firefox port of the "Block The Unwanted" Chrome extension, featuring all the same powerful content filtering capabilities for Twitter/X.

## 🔥 Firefox-Specific Changes

This Firefox version includes all features from the Chrome extension with the following technical adaptations:

1. **Web Workers instead of Offscreen API**: Firefox doesn't support Chrome's offscreen API, so we use Web Workers for OCR processing
2. **Background Scripts**: Uses Firefox's background script implementation with module support
3. **Manifest V3**: Fully compatible with Firefox's Manifest V3 implementation
4. **Browser-specific settings**: Added Firefox-specific settings in manifest.json

## ✨ Features (All Included!)

- **🔍 Advanced Text Filtering**: Filter tweets containing specific keywords
- **🖼️ OCR Image Analysis**: Detect and filter text within images using Tesseract.js
- **🎥 Video Content Analysis**: Analyze video content (Premium tier with OpenAI API)
- **👥 Community Blocking**: Block content from specific Twitter communities
- **🧠 User Behavior Analysis**: Automatically detect and block users with excessive keyword usage
- **🌐 Multi-language Support**: Available in multiple languages
- **🎨 Theme Support**: Light, dark, and auto theme modes
- **⚡ Performance Optimized**: Minimal impact on browser performance

## 📦 Installation

### From Firefox Add-ons Store (Recommended)
1. Visit the Firefox Add-ons page (coming soon)
2. Click "Add to Firefox"
3. Grant necessary permissions

### Manual Installation (Developer Mode)
1. Download the `firefox-extension` folder
2. Open Firefox and navigate to `about:debugging`
3. Click "This Firefox" in the left sidebar
4. Click "Load Temporary Add-on"
5. Navigate to the `firefox-extension` folder and select `manifest.json`

### Building from Source
```bash
# Clone the repository
git clone https://github.com/yourusername/block-the-unwanted.git

# Navigate to Firefox extension directory
cd block-the-unwanted/firefox-extension

# The extension is ready to load - no build required!
```

## 🚀 Getting Started

1. **Install the extension** using one of the methods above
2. **Click the extension icon** in your Firefox toolbar
3. **Add keywords** you want to filter
4. **Configure settings**:
   - Enable/disable OCR analysis
   - Set confidence thresholds
   - Choose between Free and Premium tiers
   - Configure user behavior analysis

## 🔧 Configuration

### Free Tier Features
- Text-based keyword filtering
- Local OCR processing with Tesseract.js
- Basic image text detection
- Community blocking
- User behavior analysis

### Premium Tier Features (Requires OpenAI API Key)
- Advanced AI-powered image analysis
- Video content analysis
- Higher accuracy OCR
- Faster processing

### Setting up Premium Features
1. Get an OpenAI API key from https://platform.openai.com
2. Open extension settings
3. Toggle "Premium Tier"
4. Enter your API key
5. Save settings

## 🛠️ Technical Details

### Key Differences from Chrome Version

| Feature | Chrome | Firefox |
|---------|---------|----------|
| OCR Processing | Offscreen API | Web Workers |
| Background Script | Service Worker | Background Script (Module) |
| Manifest | V3 | V3 with Firefox-specific settings |
| APIs | Chrome.* | Browser.*/Chrome.* (compatible) |

### File Structure
```
firefox-extension/
├── manifest.json          # Firefox-compatible manifest
├── background.js         # Background script with Web Worker support
├── content.js           # Content script (unchanged)
├── popup.html/js/css    # Extension popup (unchanged)
├── worker-ocr.js        # NEW: Web Worker for OCR processing
├── local-analyzer.js    # Local content analysis
├── premium-analyzer.js  # Premium tier analysis
├── languages.js         # Multi-language support
├── engine/             # Tesseract.js engine files
├── tessdata/           # OCR language data
└── icons/              # Extension icons
```

## 🐛 Known Issues & Troubleshooting

### OCR Not Working
- Ensure you're on a Twitter/X page
- Check that OCR is enabled in settings
- Web Workers require a secure context (HTTPS)

### Extension Not Loading
- Make sure you're using Firefox 109 or later
- Check for conflicts with other extensions
- Try disabling and re-enabling the extension

### Performance Issues
- Reduce the number of keywords
- Disable OCR if not needed
- Check Firefox's performance monitor

## 🤝 Contributing

We welcome contributions! Please:
1. Fork the repository
2. Create a feature branch
3. Test thoroughly in Firefox
4. Submit a pull request

## 📄 License

Same license as the original Chrome extension.

## 🔗 Links

- [Chrome Version](https://github.com/yourusername/block-the-unwanted)
- [Bug Reports](https://blocktheunwanted.birkankader.dev/#bug-report)
- [Official Website](https://blocktheunwanted.birkankader.dev)

## 🙏 Credits

- Original Chrome extension by Birkan Kader
- Firefox port maintains feature parity with the Chrome version
- Uses Tesseract.js for OCR processing
- OpenAI API for premium features

---

**Note**: This Firefox version is a complete port with all features intact. The only changes are technical adaptations for Firefox compatibility.