# Copy Window URLs

A Chrome extension (Manifest V3) that copies the URLs of every tab in the current window to the clipboard in one click, in your choice of format. Personal-use only — loaded unpacked, no build step, no dependencies.

## Formats

| Button | Output | Example line |
|---|---|---|
| Plain URLs | One URL per line | `https://example.com/page` |
| Markdown | Markdown list of links | `- [Page Title](https://example.com/page)` |
| Title + URL | Title, then URL, blank line between tabs | `Page Title` ⏎ `https://example.com/page` |

Tabs are emitted in left-to-right window order and the output always ends with a trailing newline. Tabs with no title yet (still loading) fall back to their URL in title-based formats. Square brackets in titles are escaped in the Markdown format so links render correctly.

## Install

1. Open `chrome://extensions`.
2. Enable **Developer mode** (top right).
3. Click **Load unpacked** and select the `src/` directory of this repo.
4. Optionally pin the extension from the puzzle-piece menu in the toolbar.

To pick up code changes, click the reload icon on the extension's card in `chrome://extensions`.

## Usage

1. Click the toolbar icon. The popup shows how many tabs are in the current window.
2. Click a format button. The formatted list is written to the clipboard.
3. The popup shows "Copied N tabs ✓" and the icon badge shows the tab count for 3 seconds.

If the clipboard write is rejected, the popup shows "Couldn't copy — try again".

## Behavior notes

- **Badge clearing:** There is no background service worker. The 3-second badge clear is scheduled from the popup, so if you close the popup before it fires the badge stays until the next time the popup opens, at which point it is cleared.
- **Incognito windows:** Tabs in incognito windows are only visible if you enable **Allow in Incognito** on the extension's details page. Otherwise the popup reports the tabs of the nearest regular window.
- **No filtering:** Pinned tabs, `chrome://` pages, and duplicate URLs are all included as-is.

## Permissions

Only `tabs`, which is required to read the URL and title of every tab in the window. Clipboard writes happen inside the popup on a user gesture, so no `clipboardWrite` permission or host permissions are needed.

## Project structure

```
.
├── docs/
│   └── specification.md   # product spec (v1)
├── scripts/
│   └── generate-icon.py   # renders src/icons/icon128.png (stdlib only)
├── src/                   # the extension — point "Load unpacked" here
│   ├── manifest.json
│   ├── popup.html
│   ├── popup.css
│   ├── popup.js           # DOM wiring + chrome.* / clipboard calls
│   ├── formatters.js      # pure output formatters (unit tested)
│   └── icons/
│       └── icon128.png
├── tests/
│   └── formatters.test.js
├── CHANGELOG.md
├── LICENSE
└── package.json           # scripts only, no dependencies
```

## Development

```sh
npm test    # runs tests/ with node:test (Node 20+)
npm run icon    # regenerates src/icons/icon128.png
```

`popup.js` is loaded as an ES module so `formatters.js` can be shared with the Node test runner without any bundling.

## Decisions on spec open questions

1. **Format set:** Shipped the proposed three (Plain, Markdown, Title + URL). Adding a format is a single entry in `FORMATS` in `src/formatters.js` plus a button in `popup.html`.
2. **Popup after copy:** Stays open with an inline "Copied ✓" message. This also makes the badge clear timer far more likely to fire.
3. **Badge clear delay:** 3 seconds (`BADGE_CLEAR_DELAY_MS` in `src/popup.js`).

## References

- [Chrome Extensions — Manifest V3 overview](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)
- [`chrome.tabs` API](https://developer.chrome.com/docs/extensions/reference/api/tabs)
- [`chrome.action` API](https://developer.chrome.com/docs/extensions/reference/api/action)
- [Clipboard API — `navigator.clipboard.writeText()`](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText)
- [Load an unpacked extension](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked)
- [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
- [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/)
