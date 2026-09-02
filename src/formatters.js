const titleOf = (tab) => tab.title?.trim() || tab.url;

const escapeLinkText = (text) => text.replace(/[[\]]/g, "\\$&");

export const FORMATS = {
  plain: {
    label: "Plain URLs",
    format: (tabs) => tabs.map((tab) => tab.url).join("\n"),
  },
  markdown: {
    label: "Markdown",
    format: (tabs) =>
      tabs
        .map((tab) => `- [${escapeLinkText(titleOf(tab))}](${tab.url})`)
        .join("\n"),
  },
  titleUrl: {
    label: "Title + URL",
    format: (tabs) =>
      tabs.map((tab) => `${titleOf(tab)}\n${tab.url}`).join("\n\n"),
  },
};

export function formatTabs(formatId, tabs) {
  const format = FORMATS[formatId];
  if (!format) {
    throw new Error(`Unknown format: ${formatId}`);
  }
  const ordered = [...tabs].sort((a, b) => a.index - b.index);
  return `${format.format(ordered)}\n`;
}
