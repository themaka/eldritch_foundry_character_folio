// content.js
console.log('Content script loaded');

function getCurrentUser() {
  // Assume username is in an element with class 'user-name' or similar
  // Adjust based on actual site structure
  const userElement = document.querySelector('.user-name, .username, [data-user]');
  const user = userElement ? userElement.textContent.trim() || userElement.getAttribute('data-user') : 'default';
  console.log('Detected user:', user);
  return user;
}

function getCurrentPage() {
  const selectedPage = document.querySelector('.MuiPaginationItem-root.Mui-selected');
  const page = selectedPage ? parseInt(selectedPage.textContent) : 1;
  console.log('Current page:', page);
  return page;
}

function captureCharacters() {
  console.log('Attempting to capture characters');
  const savedMinis = document.querySelectorAll('.saved-mini');
  console.log('Found saved-mini elements:', savedMinis.length);
  const characters = [];
  const user = getCurrentUser();
  const page = getCurrentPage();

  savedMinis.forEach((mini, index) => {
    const label = mini.querySelector('.saved-mini__label');
    const imgDiv = mini.querySelector('.saved-mini__img');
    if (label && imgDiv) {
      const name = label.textContent.trim();
      const style = window.getComputedStyle(imgDiv);
      const bgImage = style.backgroundImage;
      const urlMatch = bgImage.match(/url\(["']?(.*?)["']?\)/);
      const image = urlMatch ? urlMatch[1] : '';
      console.log(`Character ${index + 1}: ${name}, image: ${image}`);
      characters.push({
        name,
        image,
        page,
        dateAdded: new Date().toISOString(),
        notes: '',
        tags: []
      });
    }
  });

  console.log('Captured characters:', characters.length);

  // Store in chrome.storage.local
  const key = `characters_${user}`;
  chrome.storage.local.get([key], function(result) {
    const existing = result[key] || [];
    // Merge or update (simple: add new, avoid duplicates by name)
    const merged = [...existing];
    characters.forEach(newChar => {
      const existingIndex = merged.findIndex(c => c.name === newChar.name);
      if (existingIndex === -1) {
        merged.push(newChar);
      } else {
        // Update if needed
        merged[existingIndex] = { ...merged[existingIndex], ...newChar };
      }
    });
    chrome.storage.local.set({ [key]: merged }, function() {
      console.log('Stored characters for user:', user, merged.length);
    });
  });
}

// Initial check
if (document.querySelector('.saved')) {
  console.log('Saved panel found on load');
  captureCharacters();
}

// Observe for saved characters panel
const observer = new MutationObserver(function(mutations) {
  mutations.forEach(function(mutation) {
    if (mutation.type === 'childList') {
      const savedPanel = document.querySelector('.saved');
      if (savedPanel && savedPanel.style.display !== 'none') {
        console.log('Saved panel detected via mutation');
        captureCharacters();
      }
    }
  });
});

observer.observe(document.body, { childList: true, subtree: true });

// Observe changes within .saved-minis for pagination
const minisObserver = new MutationObserver(function(mutations) {
  mutations.forEach(function(mutation) {
    if (mutation.type === 'childList' && document.querySelector('.saved')) {
      console.log('Changes in saved-minis detected');
      captureCharacters();
    }
  });
});

const savedContainer = document.querySelector('.saved-minis');
if (savedContainer) {
  minisObserver.observe(savedContainer, { childList: true });
} else {
  // Wait for it
  const waitObserver = new MutationObserver(function() {
    const container = document.querySelector('.saved-minis');
    if (container) {
      waitObserver.disconnect();
      minisObserver.observe(container, { childList: true });
    }
  });
  waitObserver.observe(document.body, { childList: true, subtree: true });
}

// Listen for messages
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
  if (request.action === 'refresh' || request.action === 'capture') {
    console.log('Received message:', request.action);
    captureCharacters();
  }
});