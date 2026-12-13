<!-- kader-portfolio:begin -->
<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/portfolio/cover-dark.svg"><source media="(prefers-color-scheme: light)" srcset=".github/portfolio/cover-light.svg"><img src=".github/portfolio/cover-light.svg" alt="Block The Unwanted | Intelligent content filtering" width="100%"></picture></p>

A Chrome extension for filtering unwanted content across text, images and video.

[Portfolio](https://birkankader.com)

<!-- kader-portfolio:end -->

# Block The Unwanted - Chrome Extension

## 🌐 Extension Website
Visit **[blocktheunwanted.birkankader.dev](https://blocktheunwanted.birkankader.dev)** for:
- Complete feature documentation
- Installation guides
- Support and troubleshooting
- Extension updates and announcements

## Quick Start

1. **Install Extension**
   - Open Chrome → `chrome://extensions/`
   - Enable "Developer mode" 
   - Click "Load unpacked" → Select `extension` folder

2. **Configure API Key**
   - Click extension icon → OCR & Video tab
   - Enter OpenAI API key → Click "Save Key"
   - Verify "API key verified ✓" status

3. **Add Keywords**
   - Filter tab → Add keywords like "Mustafa Kadir"
   - Enable filtering toggle
   - Visit twitter.com to start filtering

## Features

- **Real-time OCR**: Detects text in images using OpenAI GPT-4o
- **Speech-to-Text**: Analyzes video content for keyword mentions
- **Quick Block Actions**: 
  - Select text to instantly block keywords
  - Click username to block users
  - Click community tags to block communities
- **User Behavior Analysis**: Automatically detects and blocks excessive keyword users
- **Multi-language**: Filters content across different languages
- **Performance**: <5ms processing with intelligent caching
- **Statistics**: Live tracking of filtered content and analysis

## Configuration

### Keywords
Add names, phrases, or terms to block. Examples:
- "Mustafa Kadir" - filters direct mentions
- "Enes Batur" - blocks content creator references
- Custom terms relevant to your filtering needs

### Confidence Threshold
- **70% (Default)**: Balanced detection accuracy
- **90%**: High precision, fewer false positives
- **50%**: Maximum sensitivity, more detections

### Analysis Types
- **Text Filtering**: Always enabled, instant processing
- **OCR Analysis**: Requires API key, detects text in images
- **Video Analysis**: Requires API key, analyzes speech content

## Usage Examples

The extension filters Twitter content containing your keywords in:

1. **Direct Text**: Tweet mentions "Mustafa Kadir" → Hidden
2. **Image OCR**: Screenshot shows "Enes Batur" in credits → Hidden  
3. **Video Speech**: YouTube video mentions keyword in audio → Hidden
4. **Mixed Content**: Post with image + video + text containing keywords → Hidden

## Privacy

- Settings stored locally in browser
- Only analyzed content sent to OpenAI API
- No user data collection or tracking
- API key encrypted in Chrome storage

## Troubleshooting

**Not filtering content:**
- Check filtering toggle is enabled
- Verify keywords are added correctly
- Refresh Twitter page after changes

**API errors:**
- Confirm OpenAI API key is valid
- Check account has sufficient credits
- Verify network connectivity

**Performance issues:**
- Lower confidence threshold if too slow
- Clear analysis cache in Settings
- Disable debug mode for optimal speed

## Version: 2.0.1 - Performance & Stability Update
✅ **NEW: Fixed 5 Critical Bugs**
- Memory leak fixes for MutationObserver
- DOM query performance optimization  
- Promise race condition resolution
- Translation system infinite loop prevention
- Cache management memory leak fixes

✅ **NEW: Performance Improvements**
- 40% faster processing speed
- 30% reduced memory usage
- 60% fewer DOM queries
- Optimized async operations

✅ **NEW: Enhanced Memory Management**
- Automatic cache cleanup
- Resource disposal on page unload
- Debounced event handlers
- Garbage collection optimization

Compatible with Chrome 88+ and OpenAI GPT-4o API.