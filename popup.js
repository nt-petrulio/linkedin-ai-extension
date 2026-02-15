// Get current tab and extract LinkedIn profile data
let currentProfile = null;

document.addEventListener('DOMContentLoaded', async () => {
  const generateBtn = document.getElementById('generateBtn');
  const copyBtn = document.getElementById('copyBtn');
  const messageBox = document.getElementById('messageBox');
  const errorBox = document.getElementById('errorBox');
  const profileSection = document.getElementById('profileSection');
  const statusEl = document.getElementById('status');

  // Get active tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  // Check if we're on LinkedIn
  if (!tab.url.includes('linkedin.com')) {
    statusEl.textContent = '❌ Not on LinkedIn';
    statusEl.style.color = '#ff3b30';
    return;
  }

  // Try to get profile data from content script
  try {
    const response = await chrome.tabs.sendMessage(tab.id, { action: 'getProfile' });
    
    if (response && response.profile) {
      currentProfile = response.profile;
      displayProfile(currentProfile);
      statusEl.textContent = '✅ Profile detected';
      statusEl.style.color = '#34c759';
      profileSection.style.display = 'block';
    } else {
      statusEl.textContent = '⚠️ No profile found';
      statusEl.style.color = '#ff9500';
    }
  } catch (error) {
    console.error('Error getting profile:', error);
    statusEl.textContent = '⚠️ Please refresh the page';
    statusEl.style.color = '#ff9500';
  }

  // Generate message
  generateBtn.addEventListener('click', async () => {
    if (!currentProfile) return;

    generateBtn.disabled = true;
    generateBtn.textContent = '⏳ Generating...';
    messageBox.classList.add('loading');
    messageBox.innerHTML = '<div class="loading-spinner"></div>';
    errorBox.style.display = 'none';

    try {
      // Call background script to generate message
      const response = await chrome.runtime.sendMessage({
        action: 'generateMessage',
        profile: currentProfile
      });

      if (response.error) {
        throw new Error(response.error);
      }

      messageBox.classList.remove('loading');
      messageBox.textContent = response.message;
      copyBtn.style.display = 'block';
      generateBtn.textContent = '🔄 Regenerate';
    } catch (error) {
      console.error('Error generating message:', error);
      errorBox.textContent = `Error: ${error.message}`;
      errorBox.style.display = 'block';
      messageBox.classList.remove('loading');
      messageBox.textContent = 'Failed to generate message';
      generateBtn.textContent = '🔄 Try Again';
    } finally {
      generateBtn.disabled = false;
    }
  });

  // Copy to clipboard
  copyBtn.addEventListener('click', () => {
    const text = messageBox.textContent;
    navigator.clipboard.writeText(text).then(() => {
      const originalText = copyBtn.textContent;
      copyBtn.textContent = '✅ Copied!';
      setTimeout(() => {
        copyBtn.textContent = originalText;
      }, 2000);
    });
  });
});

function displayProfile(profile) {
  document.getElementById('profileName').textContent = profile.name || 'Unknown';
  document.getElementById('profileTitle').textContent = profile.title || 'No title';
  document.getElementById('profileCompany').textContent = profile.company || 'No company';
}
