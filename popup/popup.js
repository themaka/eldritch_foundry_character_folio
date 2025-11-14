// popup.js
console.log('Popup script loaded');

document.addEventListener('DOMContentLoaded', function() {
  console.log('DOMContentLoaded fired');
  const userSelect = document.getElementById('user-select');
  const searchInput = document.getElementById('search');
  const sortSelect = document.getElementById('sort');
  const refreshBtn = document.getElementById('refresh');
  const captureBtn = document.getElementById('capture');
  const fullviewBtn = document.getElementById('fullview');
  const clearBtn = document.getElementById('clear');
  const exportBtn = document.getElementById('export');
  const characterList = document.getElementById('character-list');

  console.log('Elements found:', { userSelect, searchInput, sortSelect, refreshBtn, captureBtn, exportBtn, characterList });

  let characters = [];
  let users = new Set();

  // Load data from storage
  function loadData() {
    chrome.storage.local.get(null, function(data) {
      console.log('Loaded data from storage:', data);
      characters = [];
      users.clear();
      for (const key in data) {
        if (key.startsWith('characters_')) {
          const user = key.replace('characters_', '');
          users.add(user);
          data[key].forEach(char => {
            characters.push({ ...char, user });
          });
        }
      }
      console.log('Processed characters:', characters.length, 'users:', Array.from(users));
      updateUserSelect();
      renderCharacters();
    });
  }

  // Update user selector
  function updateUserSelect() {
    userSelect.innerHTML = '<option value="">All Users</option>';
    users.forEach(user => {
      const option = document.createElement('option');
      option.value = user;
      option.textContent = user;
      userSelect.appendChild(option);
    });
  }

  // Render characters
  function renderCharacters() {
    const selectedUser = userSelect.value;
    const searchTerm = searchInput.value.toLowerCase();
    const sortBy = sortSelect.value;

    let filtered = characters.filter(char => {
      if (selectedUser && char.user !== selectedUser) return false;
      if (searchTerm && !char.name.toLowerCase().includes(searchTerm)) return false;
      return true;
    });

    filtered.sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'date') return new Date(b.dateAdded) - new Date(a.dateAdded);
      if (sortBy === 'page') return a.page - b.page;
      return 0;
    });

    characterList.innerHTML = '';
    filtered.forEach(char => {
      const div = document.createElement('div');
      div.className = 'character';
      div.innerHTML = `
        <img src="${char.image}" alt="${char.name}">
        <div class="name">${char.name}</div>
        <div class="page">Page ${char.page}</div>
        <div class="notes">${char.notes || ''}</div>
      `;
      characterList.appendChild(div);
    });
  }

  // Event listeners
  userSelect.addEventListener('change', renderCharacters);
  searchInput.addEventListener('input', renderCharacters);
  sortSelect.addEventListener('change', renderCharacters);

  refreshBtn.addEventListener('click', function() {
    console.log('Refresh button clicked');
    // Trigger refresh in content script
    chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
      console.log('Tabs found:', tabs.length);
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'refresh' }, function(response) {
          if (chrome.runtime.lastError) {
            console.error('Send message error:', chrome.runtime.lastError.message);
          } else {
            console.log('Refresh message sent successfully');
            loadData(); // Reload data after refresh
          }
        });
      } else {
        console.log('No active tab found');
      }
    });
  });

  captureBtn.addEventListener('click', function() {
    console.log('Capture Now button clicked');
    // Trigger capture in content script
    chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
      console.log('Tabs found:', tabs.length);
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'capture' }, function(response) {
          if (chrome.runtime.lastError) {
            console.error('Send message error:', chrome.runtime.lastError.message);
          } else {
            console.log('Capture message sent successfully');
            loadData(); // Reload data after capture
          }
        });
      } else {
        console.log('No active tab found');
      }
    });
  });

  fullviewBtn.addEventListener('click', function() {
    console.log('Open in New Tab button clicked');
    chrome.tabs.create({ url: chrome.runtime.getURL('fullview/fullview.html') });
  });

  clearBtn.addEventListener('click', function() {
    const selectedUser = userSelect.value;
    if (confirm(`Clear all data${selectedUser ? ` for user "${selectedUser}"` : ' for all users'}?`)) {
      if (selectedUser) {
        const key = `characters_${selectedUser}`;
        chrome.storage.local.remove([key], function() {
          console.log(`Cleared data for user: ${selectedUser}`);
          loadData();
        });
      } else {
        chrome.storage.local.get(null, function(data) {
          const keysToRemove = Object.keys(data).filter(key => key.startsWith('characters_'));
          chrome.storage.local.remove(keysToRemove, function() {
            console.log('Cleared all character data');
            loadData();
          });
        });
      }
    }
  });

  exportBtn.addEventListener('click', function() {
    const dataStr = JSON.stringify(characters, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'characters.json';
    a.click();
    URL.revokeObjectURL(url);
  });

  loadData();
});