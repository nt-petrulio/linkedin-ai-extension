// LinkedIn profile scraper
console.log('LinkedIn AI Assistant: Content script loaded');

// Extract profile data from LinkedIn page
function extractProfile() {
  const profile = {
    name: null,
    title: null,
    company: null,
    location: null,
    about: null,
    url: window.location.href
  };

  try {
    // Name - multiple selectors for different LinkedIn layouts
    const nameSelectors = [
      'h1.text-heading-xlarge',
      'h1.inline',
      '.pv-text-details__left-panel h1'
    ];
    
    for (const selector of nameSelectors) {
      const nameEl = document.querySelector(selector);
      if (nameEl) {
        profile.name = nameEl.textContent.trim();
        break;
      }
    }

    // Title/Headline
    const titleSelectors = [
      '.text-body-medium.break-words',
      '.pv-text-details__left-panel .text-body-medium',
      'div.text-body-medium:not(.break-words)'
    ];
    
    for (const selector of titleSelectors) {
      const titleEl = document.querySelector(selector);
      if (titleEl && titleEl.textContent.trim()) {
        profile.title = titleEl.textContent.trim();
        break;
      }
    }

    // Company - try to extract from title or experience section
    const companySelectors = [
      '.pv-text-details__right-panel .pv-text-details__company-name',
      '.experience-item__company',
      'li.pvs-list__paged-list-item span[aria-hidden="true"]'
    ];
    
    for (const selector of companySelectors) {
      const companyEl = document.querySelector(selector);
      if (companyEl) {
        profile.company = companyEl.textContent.trim();
        break;
      }
    }

    // Location
    const locationSelectors = [
      '.text-body-small.inline.t-black--light.break-words',
      '.pv-text-details__left-panel .text-body-small'
    ];
    
    for (const selector of locationSelectors) {
      const locationEl = document.querySelector(selector);
      if (locationEl && locationEl.textContent.includes(',')) {
        profile.location = locationEl.textContent.trim();
        break;
      }
    }

    // About section
    const aboutSelectors = [
      '#about ~ .pvs-list__outer-container span[aria-hidden="true"]',
      '.pv-about-section .inline-show-more-text'
    ];
    
    for (const selector of aboutSelectors) {
      const aboutEl = document.querySelector(selector);
      if (aboutEl) {
        const text = aboutEl.textContent.trim();
        if (text.length > 20) {
          profile.about = text.substring(0, 500); // Limit to 500 chars
          break;
        }
      }
    }

  } catch (error) {
    console.error('Error extracting profile:', error);
  }

  console.log('Extracted profile:', profile);
  return profile;
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getProfile') {
    const profile = extractProfile();
    sendResponse({ profile });
  }
  return true; // Keep message channel open
});

// Auto-extract on page load (cache for quick access)
let cachedProfile = null;
window.addEventListener('load', () => {
  setTimeout(() => {
    cachedProfile = extractProfile();
  }, 2000); // Wait for dynamic content to load
});
