# Eldritch Foundry Browser Extension

A Chrome extension to enhance browsing of saved characters in Eldritch Foundry.

## Features

- Auto-capture character data when viewing saved characters
- Local storage with multi-user support
- Enhanced popup UI with search, sort, and filtering
- Add notes and tags to characters
- Export character data

## Installation

1. Clone or download this repository.
2. Open Chrome and go to `chrome://extensions/`.
3. Enable "Developer mode" in the top right.
4. Click "Load unpacked" and select this folder.
5. The extension should appear in your extensions list.

## Usage

1. Visit Eldritch Foundry and open the "Saved Characters" panel.
2. The extension will auto-capture visible characters.
3. Click the extension icon to view and manage characters.
4. Use the popup to search, sort, and add notes.
5. Click "Open in New Tab" for a full-window view.
6. Use "Clear Data" to remove stored characters (for selected user or all).
7. If auto-capture doesn't work, use "Capture Now" button in the popup.
8. Check browser console (F12 > Console) for debug logs.

## Development

- Manifest V3
- Content script: `content.js`
- Popup: `popup/popup.html`, `popup/popup.js`, `popup/popup.css`
- Background: `background.js`
- Storage utilities: `storage.js`

## Notes

- Icons are placeholders; replace with actual images in `icons/` folder.
- User detection assumes a `.user-name` element on the site; adjust in `content.js` if needed.
- For production, package and publish to Chrome Web Store.
