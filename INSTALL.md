# Installation Guide - LinkedIn Cringe Blocker

## Quick Start

### 1. Load the Extension in Chrome

1. Open Google Chrome
2. Navigate to `chrome://extensions/`
3. Toggle "Developer mode" ON (top-right corner)
4. Click "Load unpacked"
5. Select the `linkedin-cringe-blocker` folder
6. The extension should now appear in your extensions list

### 2. Set Up Your API Key

1. Click the extension icon (🚫) in your Chrome toolbar
2. Click the settings gear icon in the popup
3. Choose your preferred AI provider:
   - **OpenAI GPT** (Recommended for accuracy)
   - **Google Gemini** (Good balance of speed/cost)
   - **Anthropic Claude** (Great for nuanced understanding)

4. Get your API key:
   - **OpenAI**: Visit [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
   - **Gemini**: Visit [makersuite.google.com/app/apikey](https://makersuite.google.com/app/apikey)
   - **Anthropic**: Visit [console.anthropic.com](https://console.anthropic.com/)

5. Paste your API key in the corresponding field
6. Click "Test Connection" to verify it works
7. Click "Save Settings"

### 3. Configure Settings (Optional)

- **Batch Size**: Adjust how many posts are processed at once (5-20)
- **Enable/Disable**: Toggle the extension on/off
- **Provider**: Switch between AI providers as needed

### 4. Start Using

1. Navigate to [linkedin.com](https://linkedin.com)
2. The extension will automatically start scanning posts
3. Cringe posts will fade out and disappear
4. Check the popup to see stats on hidden posts

## Troubleshooting

### Extension Not Working
- Make sure you're on linkedin.com (not linkedin.com/in/ or other subpages)
- Refresh the LinkedIn page after installing
- Check that your API key is valid by using "Test Connection"

### No Posts Being Hidden
- The AI might not find any posts cringe-worthy (lucky you!)
- Try adjusting to a different AI provider
- Check the browser console (F12) for any error messages

### API Errors
- Verify your API key is correct and has sufficient credits
- Check your internet connection
- Try a different AI provider

### Performance Issues
- Reduce batch size to 5-8 posts
- The extension processes posts every 2 seconds to avoid overwhelming the API

## Cost Considerations

### API Pricing (Approximate)
- **OpenAI GPT-4o-mini**: ~$0.0001 per post
- **Google Gemini**: ~$0.00005 per post  
- **Anthropic Claude Haiku**: ~$0.00008 per post

For typical usage (100 posts/day), monthly costs are usually under $1.

### Optimizing Costs
- Use smaller batch sizes for more frequent processing
- Use larger batch sizes for fewer API calls
- Gemini is typically the most cost-effective option

## Security Notes

- API keys are stored locally in Chrome's secure storage
- Keys are never transmitted except to your chosen AI provider
- Keys are masked in the UI for security
- You can clear keys anytime from the settings page

## Need Help?

1. Check the browser console (F12 → Console) for error messages
2. Try the "Test Connection" feature in settings
3. Refresh LinkedIn and try again
4. Make sure you have sufficient API credits with your provider

## Uninstalling

1. Go to `chrome://extensions/`
2. Find "LinkedIn Cringe Blocker"
3. Click "Remove"
4. Your API keys and settings will be automatically deleted
