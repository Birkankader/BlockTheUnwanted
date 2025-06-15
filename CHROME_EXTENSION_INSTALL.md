# Twitter Content Filter Chrome Extension - Installation Guide

## Quick Installation Steps

### Step 1: Download Extension Files
1. Download all files from the `extension/` folder
2. Keep the folder structure intact on your computer

### Step 2: Install in Chrome
1. Open Google Chrome
2. Go to `chrome://extensions/` (or Menu → More Tools → Extensions)
3. Turn on "Developer mode" (toggle in top-right corner)
4. Click "Load unpacked"
5. Select the `extension` folder containing `manifest.json`

### Step 3: Start Using
1. Visit twitter.com or x.com
2. The extension automatically starts filtering content
3. Click the extension icon in Chrome toolbar to manage settings

## Extension Features

**Real-time Filtering**: Automatically hides posts containing blocked keywords
- Default keywords: "Enes Batur", "specific_creator"
- Add custom keywords through the popup interface
- Case-insensitive matching

**Performance Monitoring**: 
- Shows filtered content count
- Processing time tracking
- Minimal impact on page performance

**User Controls**:
- Enable/disable filtering
- Add/remove keywords
- Show hidden content option
- Debug mode for troubleshooting

## How It Works

The extension scans Twitter posts in real-time using:
- Tweet text content
- Author names and usernames  
- YouTube video links and descriptions
- Embedded media content

When a post matches a blocked keyword, it's hidden with a "Content Filtered" message and "Show Anyway" button.

## Troubleshooting

**Extension not working:**
- Refresh Twitter page after installing
- Check extension is enabled in chrome://extensions/
- Ensure you're on twitter.com or x.com

**Keywords not filtering:**
- Check spelling and try shorter keywords
- Keywords are case-insensitive
- Enable debug mode to see filtering activity

**Performance issues:**
- Reduce number of keywords if needed
- Check performance stats in popup
- Disable debug mode for optimal speed

## Privacy & Security

- All data stored locally in your browser
- No external servers or data collection
- Only accesses Twitter/X websites
- No user tracking or analytics

## Technical Requirements

- Chrome 88+ or Chromium-based browser
- Access to twitter.com or x.com
- Local storage permissions

The extension follows Chrome's security policies and Twitter's terms of service by only hiding content client-side without interfering with core functionality.