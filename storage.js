// storage.js
// Utility functions for storage management

function saveCharacters(user, characters) {
  const key = `characters_${user}`;
  chrome.storage.local.set({ [key]: characters });
}

function loadCharacters(user, callback) {
  const key = `characters_${user}`;
  chrome.storage.local.get([key], function(result) {
    callback(result[key] || []);
  });
}

function loadAllCharacters(callback) {
  chrome.storage.local.get(null, function(data) {
    const all = [];
    for (const key in data) {
      if (key.startsWith('characters_')) {
        const user = key.replace('characters_', '');
        data[key].forEach(char => all.push({ ...char, user }));
      }
    }
    callback(all);
  });
}

// Export if using modules, but for now, global