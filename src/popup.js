import { formatTabs } from "./formatters.js";

const BADGE_CLEAR_DELAY_MS = 3000;
const BADGE_COLOR = "#3b5bdb";
const COPY_ERROR_MESSAGE = "Couldn't copy — try again";

const tabCountEl = document.getElementById("tab-count");
const statusEl = document.getElementById("status");
const formatButtons = document.querySelectorAll("button[data-format]");

const queryWindowTabs = () => chrome.tabs.query({ currentWindow: true });

const clearBadge = () => chrome.action.setBadgeText({ text: "" });

function pluralize(count, noun) {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

function renderTabCount(count) {
  tabCountEl.textContent = `${pluralize(count, "tab")} in this window`;
}

function showStatus(message, kind = "") {
  statusEl.textContent = message;
  statusEl.dataset.kind = kind;
}

async function copyTabs(formatId) {
  const tabs = await queryWindowTabs();
  renderTabCount(tabs.length);

  try {
    await navigator.clipboard.writeText(formatTabs(formatId, tabs));
  } catch {
    showStatus(COPY_ERROR_MESSAGE, "error");
    return;
  }

  showStatus(`Copied ${pluralize(tabs.length, "tab")} ✓`, "success");
  await chrome.action.setBadgeText({ text: String(tabs.length) });
  // Only fires while the popup stays open; init() covers the case where it closed first.
  setTimeout(clearBadge, BADGE_CLEAR_DELAY_MS);
}

async function init() {
  // Fallback for a badge left behind when the popup closed before its clear timer fired.
  await clearBadge();
  await chrome.action.setBadgeBackgroundColor({ color: BADGE_COLOR });

  const tabs = await queryWindowTabs();
  renderTabCount(tabs.length);

  for (const button of formatButtons) {
    button.addEventListener("click", () => copyTabs(button.dataset.format));
  }
}

init();
