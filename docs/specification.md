# Product Specification: Copy Window URLs

**Version:** 1.0 (draft)
**Status:** Ready for review
**Distribution:** Personal use only — loaded unpacked in developer mode

## Summary

A Chrome extension that copies the URLs of all tabs in the current window to the clipboard, in one of several user-selectable formats, via a toolbar popup.

## Goals

- One-click copying of every tab URL in the window the popup was opened from.
- Support multiple output formats, each triggered by its own button.
- Confirm success visually via badge text on the extension icon.

## Non-Goals (v1)

- No window or tab picker: the extension always operates on the current window.
- No tab filtering (pinned tabs, internal `chrome://` pages, and duplicates are all included as-is). *Deferred.*
- No configurable options page or persisted settings.
- No keyboard shortcuts or context-menu triggers.
- No session saving, restoring, syncing, or URL editing.
- No Chrome Web Store publication (no store listing, icons beyond the minimum, or privacy policy).

## User Flow

1. User clicks the extension's toolbar icon.
2. A popup opens showing the tab count for the current window (e.g., "12 tabs in this window") and one button per output format.
3. User clicks a format button.
4. The formatted list is written to the clipboard.
5. The popup closes (or shows inline confirmation) and the icon badge displays the number of tabs copied (e.g., "12").
6. The badge clears automatically after a few seconds (proposed: 3s).

## Output Formats

Each format is a separate button in the popup. Proposed v1 set:

| Button | Format | Example line |
|---|---|---|
| Plain URLs | One URL per line | `https://example.com/page` |
| Markdown | Markdown list of links | `- [Page Title](https://example.com/page)` |
| Title + URL | Title, then URL, blank line between tabs | `Page Title` ⏎ `https://example.com/page` |

Tabs are listed in their left-to-right window order. Output ends with a trailing newline.

## Functional Requirements

- **FR-1:** The popup queries all tabs in the current window (`chrome.tabs.query({ currentWindow: true })`).
- **FR-2:** The popup displays the number of tabs found.
- **FR-3:** Each format button, when clicked, serializes all tab URLs (and titles where the format requires) and writes the result to the clipboard using `navigator.clipboard.writeText()`.
- **FR-4:** On successful copy, the extension sets badge text to the tab count via `chrome.action.setBadgeText`, then clears it after ~3 seconds.
- **FR-5:** On copy failure, the popup shows an inline error message ("Couldn't copy — try again").
- **FR-6:** Tabs with no title (still loading) fall back to their URL as the title in title-based formats.

## Technical Decisions

- **Manifest:** Manifest V3.
- **Permissions:** `tabs` only (required to read URLs and titles of all tabs in the window). No host permissions, no `clipboardWrite` needed — clipboard writes happen inside the popup on a user gesture, which is allowed.
- **Architecture:** Popup-only. No background service worker required for v1; badge clearing can be scheduled with `setTimeout` in the popup, with a fallback of clearing the badge the next time the popup opens (in case the popup closes before the timeout fires).
- **Files:** `manifest.json`, `popup.html`, `popup.js`, `popup.css`, one 128px icon.
- **No build tooling:** Plain HTML/CSS/JS, loaded unpacked via `chrome://extensions` → Developer mode → "Load unpacked".

## Edge Cases

- **Window with 1 tab:** Works normally; badge shows "1".
- **Tabs still loading:** URL is available immediately; title may be empty → fall back to URL (FR-6).
- **Popup opened from an incognito window:** Only works if the user enables "Allow in Incognito" for the extension; otherwise the incognito window's tabs are not visible. Acceptable for personal use — document, don't handle.
- **Clipboard write rejected:** Rare in a popup context, but show the FR-5 error rather than failing silently.

## Deferred to Future Versions

- Tab filtering (exclude pinned, internal pages, duplicates)
- Format customization / options page
- Keyboard shortcut trigger
- Multi-window or tab-selection support
- Tab group awareness

## Open Questions

1. Is the proposed three-format set (Plain, Markdown, Title + URL) right, or should any be swapped (e.g., JSON, HTML links)?
2. Should the popup close immediately after a successful copy, or stay open with a "Copied ✓" message?
3. Badge clear delay — is 3 seconds right?
