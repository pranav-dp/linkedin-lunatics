// Background service worker for LinkedIn Cringe Blocker extension

// Handle messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'classify-posts') {
    classifyPosts(request.posts, request.provider, request.apiKey)
      .then(classifications => {
        sendResponse({ success: true, classifications });
      })
      .catch(error => {
        console.error('Classification error:', error);
        sendResponse({ success: false, error: error.message });
      });
    return true; // Keep message channel open for async response
  }
});

// Function to classify posts using selected LLM provider
async function classifyPosts(posts, provider, apiKey) {
  if (!apiKey) {
    throw new Error(`API key not found for ${provider}. Please set it in the options page.`);
  }

  const instruction = `You are a LinkedIn content classifier. Your task is to classify LinkedIn posts as either "cringe" or "normal".

A post should be classified as "cringe" if it contains:
- Excessive self-promotion or humble bragging
- Fake inspirational stories that seem made up
- Over-the-top motivational content with buzzwords like "10x", "rise and grind", "boss babe", "hustle culture"
- flexing their views and impressions on linkedin, talking about engagement
- pretending to be a guru
- Virtue signaling or performative posts
- Posts that are clearly trying too hard to go viral
- Inappropriate personal sharing in a professional context
- Posts with excessive emojis and dramatic formatting
- "LinkedIn influencer" style content that feels inauthentic

A post should be classified as "normal" if it contains:
- Genuine professional updates or achievements
- Thoughtful industry insights or discussions
- Authentic personal experiences with professional relevance
- Job postings or career-related content
- Educational or informative content
- Reasonable networking or collaboration requests

Respond with ONLY a JSON array in this exact format:
[{"index":0,"label":"cringe"}, {"index":1,"label":"normal"}, {"index":2,"label":"cringe"}]

Do not include any other text or explanation.`;

  // Format posts for the API
  const postsText = posts.map((post, index) => `Post ${index}: ${post.text}`).join('\n\n');

  switch (provider) {
    case 'openai':
      return await callOpenAI(postsText, apiKey, instruction);
    case 'gemini':
      return await callGemini(postsText, apiKey, instruction);
    case 'anthropic':
      return await callAnthropic(postsText, apiKey, instruction);
    default:
      throw new Error(`Unsupported provider: ${provider}`);
  }
}

// OpenAI API call
async function callOpenAI(postsText, apiKey, instruction) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: instruction },
        { role: 'user', content: postsText }
      ],
      temperature: 0.3,
      max_tokens: 1000
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`OpenAI API error: ${error.error?.message || 'Unknown error'}`);
  }

  const data = await response.json();
  const content = data.choices[0].message.content.trim();
  
  try {
    return JSON.parse(content);
  } catch (parseError) {
    console.error('Failed to parse OpenAI response:', content);
    throw new Error('Invalid response format from OpenAI');
  }
}

// Google Gemini API call
async function callGemini(postsText, apiKey, instruction) {
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      contents: [{
        parts: [{
          text: `${instruction}\n\nPosts to classify:\n${postsText}`
        }]
      }],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 1000
      }
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Gemini API error: ${error.error?.message || 'Unknown error'}`);
  }

  const data = await response.json();
  const content = data.candidates[0].content.parts[0].text.trim();
  
  try {
    return JSON.parse(content);
  } catch (parseError) {
    console.error('Failed to parse Gemini response:', content);
    throw new Error('Invalid response format from Gemini');
  }
}

// Anthropic Claude API call
async function callAnthropic(postsText, apiKey, instruction) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-3-haiku-20240307',
      max_tokens: 1000,
      system: instruction,
      messages: [
        { role: 'user', content: postsText }
      ]
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Anthropic API error: ${error.error?.message || 'Unknown error'}`);
  }

  const data = await response.json();
  const content = data.content[0].text.trim();
  
  try {
    return JSON.parse(content);
  } catch (parseError) {
    console.error('Failed to parse Anthropic response:', content);
    throw new Error('Invalid response format from Anthropic');
  }
}
