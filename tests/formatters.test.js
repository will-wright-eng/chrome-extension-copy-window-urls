import { test } from "node:test";
import assert from "node:assert/strict";

import { FORMATS, formatTabs } from "../src/formatters.js";

const tabs = [
  { index: 0, title: "Example", url: "https://example.com/" },
  { index: 1, title: "Docs [beta]", url: "https://example.com/docs" },
  { index: 2, title: "", url: "https://example.com/loading" },
];

test("plain: one URL per line with a trailing newline", () => {
  assert.equal(
    formatTabs("plain", tabs),
    [
      "https://example.com/",
      "https://example.com/docs",
      "https://example.com/loading",
      "",
    ].join("\n"),
  );
});

test("markdown: list of links, escaping brackets, URL fallback for empty title", () => {
  assert.equal(
    formatTabs("markdown", tabs),
    [
      "- [Example](https://example.com/)",
      "- [Docs \\[beta\\]](https://example.com/docs)",
      "- [https://example.com/loading](https://example.com/loading)",
      "",
    ].join("\n"),
  );
});

test("titleUrl: title then URL, blank line between tabs", () => {
  assert.equal(
    formatTabs("titleUrl", tabs),
    [
      "Example",
      "https://example.com/",
      "",
      "Docs [beta]",
      "https://example.com/docs",
      "",
      "https://example.com/loading",
      "https://example.com/loading",
      "",
    ].join("\n"),
  );
});

test("tabs are ordered by window index regardless of input order", () => {
  const shuffled = [tabs[2], tabs[0], tabs[1]];
  assert.equal(formatTabs("plain", shuffled), formatTabs("plain", tabs));
});

test("whitespace-only title falls back to URL", () => {
  const output = formatTabs("titleUrl", [
    { index: 0, title: "   ", url: "https://example.com/blank" },
  ]);
  assert.equal(output, "https://example.com/blank\nhttps://example.com/blank\n");
});

test("single tab still ends with exactly one trailing newline", () => {
  assert.equal(formatTabs("plain", [tabs[0]]), "https://example.com/\n");
});

test("unknown format throws", () => {
  assert.throws(() => formatTabs("json", tabs), /Unknown format: json/);
});

test("every format exposes a label", () => {
  for (const [id, format] of Object.entries(FORMATS)) {
    assert.ok(format.label, `${id} is missing a label`);
  }
});
