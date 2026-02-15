// Background service worker for API calls
console.log('LinkedIn AI Assistant: Background script loaded');

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'generateMessage') {
    generatePersonalizedMessage(request.profile)
      .then(message => sendResponse({ message }))
      .catch(error => sendResponse({ error: error.message }));
    return true; // Keep message channel open for async response
  }
});

async function generatePersonalizedMessage(profile) {
  try {
    // For MVP: use a simple template-based approach
    // TODO: Replace with actual OpenAI API call in production
    
    const { name, title, company, about } = profile;
    
    // Check if we have API key stored
    const { openaiKey } = await chrome.storage.sync.get(['openaiKey']);
    
    if (openaiKey) {
      // Use OpenAI API
      return await callOpenAI(profile, openaiKey);
    } else {
      // Fallback to template-based message
      return generateTemplateMessage(profile);
    }
    
  } catch (error) {
    console.error('Error generating message:', error);
    throw new Error('Failed to generate message. Please try again.');
  }
}

async function callOpenAI(profile, apiKey) {
  const prompt = `You are an expert at writing personalized LinkedIn connection requests and messages. 

Profile Information:
- Name: ${profile.name || 'Unknown'}
- Title: ${profile.title || 'Not specified'}
- Company: ${profile.company || 'Not specified'}
${profile.about ? `- About: ${profile.about}` : ''}

Write a short, personalized LinkedIn message (2-3 sentences) that:
1. Is friendly and professional
2. References something specific from their profile
3. Includes a clear call-to-action
4. Feels genuine, not salesy
5. Is under 200 characters if possible

Do NOT use generic phrases like "I came across your profile" or "I'd love to connect".
Be specific and authentic.

Generate the message now:`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are a professional LinkedIn outreach expert.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 150,
      temperature: 0.8
    })
  });

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.statusText}`);
  }

  const data = await response.json();
  return data.choices[0].message.content.trim();
}

function generateTemplateMessage(profile) {
  const { name, title, company } = profile;
  
  // Template-based messages (will be replaced by AI in production)
  const templates = [
    `Hi ${name}! Noticed your work as ${title}${company ? ` at ${company}` : ''}. Would love to exchange insights on the industry. Open to a quick chat?`,
    
    `${name}, your experience in ${extractSkillFromTitle(title)} caught my eye. I'm working on something in a similar space—would you be open to connecting?`,
    
    `Hey ${name}! Saw your profile${company ? ` and ${company}'s work` : ''} in my feed. I'd love to learn more about your approach to ${extractSkillFromTitle(title)}. Coffee chat?`,
  ];
  
  // Pick a random template
  const template = templates[Math.floor(Math.random() * templates.length)];
  return template;
}

function extractSkillFromTitle(title) {
  if (!title) return 'your field';
  
  // Extract key skill/domain from title
  const keywords = ['engineering', 'design', 'marketing', 'sales', 'product', 'data', 'AI', 'ML'];
  const lowerTitle = title.toLowerCase();
  
  for (const keyword of keywords) {
    if (lowerTitle.includes(keyword.toLowerCase())) {
      return keyword;
    }
  }
  
  return 'your field';
}
