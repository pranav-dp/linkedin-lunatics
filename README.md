# LinkedIn Cringe Blocker 🚫

A Chrome extension that automatically hides "cringe" LinkedIn posts using AI classification. Built on the Prompt Enhancer framework with support for OpenAI, Google Gemini, and Anthropic Claude APIs.

## Features

- **AI-Powered Classification**: Uses advanced LLMs to identify cringe posts
- **Batch Processing**: Processes posts in configurable batches (5-20 posts)
- **Multiple AI Providers**: Support for OpenAI GPT, Google Gemini, and Anthropic Claude
- **Infinite Scroll Support**: Automatically processes new posts as you scroll
- **Real-time Stats**: Track how many posts have been hidden and processed
- **Smooth Animations**: Posts fade out gracefully when hidden
- **Privacy-First**: All API keys stored locally, never shared

## What Gets Blocked

The AI classifies posts as "cringe" based on:

- Excessive self-promotion or humble bragging
- Fake inspirational stories that seem made up
- Over-the-top motivational content with buzzwords like "10x", "rise and grind", "boss babe"
- Virtue signaling or performative posts
- Posts clearly trying too hard to go viral
- Inappropriate personal sharing in professional context
- Posts with excessive emojis and dramatic formatting
- "LinkedIn influencer" style content that feels inauthentic

## Installation

1. Clone or download this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the extension folder
5. The extension will appear in your toolbar

## Setup

1. Click the extension icon in your toolbar
2. Click the settings (gear) icon
3. Choose your preferred AI provider
4. Enter your API key for the selected provider
5. Adjust batch size and other preferences
6. Save settings

### Getting API Keys

- **OpenAI**: Get your key from [OpenAI Platform](https://platform.openai.com/api-keys)
- **Google Gemini**: Get your key from [Google AI Studio](https://makersuite.google.com/app/apikey)
- **Anthropic Claude**: Get your key from [Anthropic Console](https://console.anthropic.com/)

## Usage

1. Navigate to LinkedIn.com
2. The extension automatically starts scanning posts
3. Posts identified as "cringe" will fade out and be hidden
4. View stats and toggle the extension from the popup
5. Adjust settings as needed

## Configuration

### Popup Controls
- **Enable/Disable**: Toggle automatic blocking on/off
- **Batch Size**: Adjust how many posts are processed per API call
- **Stats**: View hidden and processed post counts
- **Reset Stats**: Clear the statistics

### Settings Page
- **AI Provider**: Choose between OpenAI, Gemini, or Anthropic
- **API Keys**: Securely store your API credentials
- **Test Connection**: Verify your API setup works
- **Batch Size**: Fine-tune processing batch size

## Technical Details

### Architecture
- **Manifest V3**: Modern Chrome extension format
- **Content Script**: Scans LinkedIn DOM for posts
- **Background Script**: Handles API calls securely
- **MutationObserver**: Detects new posts from infinite scroll
- **Batch Processing**: Efficient API usage with configurable batching

### Post Detection
The extension uses multiple CSS selectors to find LinkedIn posts:
- `div.feed-shared-update-v2`
- `div.feed-shared-update`
- `div[data-urn*="urn:li:activity"]`

### Text Extraction
Extracts post content from various LinkedIn elements:
- `.feed-shared-text__text-view`
- `.feed-shared-update-v2__description`
- `.update-components-text`
- And more fallback selectors

## Privacy & Security

- API keys are stored locally using Chrome's sync storage
- Keys are masked in the UI for security
- No data is sent to third parties except chosen AI provider
- All processing happens client-side

## Development

### File Structure
```
linkedin-cringe-blocker/
├── manifest.json          # Extension manifest
├── background.js          # Service worker for API calls
├── content.js            # LinkedIn DOM manipulation
├── popup.html            # Extension popup UI
├── popup.js              # Popup functionality
├── options.html          # Settings page
├── options.js            # Settings functionality
├── styles.css            # All styling
├── icons/                # Extension icons
└── README.md             # This file
```

### Key Functions

**Content Script (`content.js`)**:
- `scanForPosts()`: Finds new LinkedIn posts
- `extractPostText()`: Extracts text content
- `processQueue()`: Sends batches to background script
- `hidePost()`: Smoothly hides cringe posts

**Background Script (`background.js`)**:
- `classifyPosts()`: Routes to appropriate AI provider
- `callOpenAI()`, `callGemini()`, `callAnthropic()`: API implementations

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly on LinkedIn
5. Submit a pull request

## License

MIT License - feel free to modify and distribute.

## Changelog

### v1.0.0
- Initial release
- Support for OpenAI, Gemini, and Anthropic
- Batch processing with configurable size
- Real-time stats tracking
- Smooth fade-out animations
- Infinite scroll support

## Support

If you encounter issues:
1. Check that your API key is valid
2. Ensure you're on linkedin.com
3. Try refreshing the page
4. Check the browser console for errors
5. Test your API connection in settings

## Disclaimer

This extension is for educational and personal use. Use responsibly and in accordance with LinkedIn's terms of service. The AI classification is not perfect and may occasionally hide legitimate posts or miss actual cringe content.
