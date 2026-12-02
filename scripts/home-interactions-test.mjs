import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const html = fs.readFileSync("index.html", "utf8");
function script(id) {
  const start = html.indexOf(`<script id="${id}">`);
  const end = html.indexOf("</script>", start);
  assert.ok(start >= 0 && end > start, `${id} is present`);
  return html.slice(html.indexOf(">", start) + 1, end);
}

function node(tag) {
  return {
    tag, children: [], style: {}, attributes: {}, listeners: {}, parent: null,
    setAttribute(name, value) { this.attributes[name] = value; },
    append(...children) { for (const child of children) { child.parent = this; this.children.push(child); } },
    addEventListener(name, handler) { this.listeners[name] = handler; },
    replaceWith(next) {
      const index = this.parent.children.indexOf(this);
      assert.ok(index >= 0);
      next.parent = this.parent;
      this.parent.children[index] = next;
    },
    focus() { this.focused = true; },
  };
}

const concert = node("section");
const document = {
  createElement: node,
  querySelector(selector) { return selector === "#concert" ? concert : null; },
  querySelectorAll() { return []; },
};
const fetch = async () => ({ ok: true, json: async () => ({ content: { media: { videos: ["https://youtu.be/abc123"] } } }) });
await vm.runInNewContext(script("hamoso-managed-site-content"), {
  document, fetch, URL, location: { href: "https://example.test/" }, console,
});
const section = concert.children[0];
const card = section.children[2].children[0];
const preview = card.children[0];
assert.equal(preview.tag, "button");
preview.listeners.click();
assert.equal(card.children[0].tag, "iframe", "the player replaces the button, not its contents");
assert.equal(card.children[0].focused, true, "keyboard focus moves to the player");
assert.equal(card.children[0].title, "ハモソ演奏動画 1");

class Element {
  constructor(footer = false) { this.footer = footer; }
  closest(selector) { return selector === ".footer-brand" && this.footer ? this : null; }
}
const listeners = {};
const navigations = [];
const footerDocument = {
  baseURI: "https://example.test/",
  addEventListener(name, callback) { listeners[`document:${name}`] = callback; },
};
const window = {
  addEventListener(name, callback) { listeners[`window:${name}`] = callback; },
  clearTimeout() {},
  setTimeout() { return 1; },
  location: { assign(url) { navigations.push(url); } },
};
vm.runInNewContext(script("hamoso-admin-entry-trigger"), { document: footerDocument, window, URL, Element });
const key = (target, value) => ({ target, key: value, repeat: false, ctrlKey: false, altKey: false, metaKey: false, preventDefault() {} });
for (const value of "HAMOSO") listeners["window:keydown"](key(new Element(), value));
assert.equal(navigations.length, 0, "typing elsewhere must not trigger a navigation");
listeners["window:keydown"](key(new Element(true), "Enter"));
assert.equal(navigations.pop(), "https://example.test/admin/login.html");
for (let i = 0; i < 7; i++) listeners["document:click"]({ target: new Element(true), preventDefault() {} });
assert.equal(navigations.pop(), "https://example.test/admin/login.html", "seven-tap entry remains available");

const ticker = { paused: false, classList: { toggle(name) { assert.equal(name, "is-paused"); ticker.paused = !ticker.paused; return ticker.paused; } } };
const tickerButton = node("button");
tickerButton.hidden = true;
const tickerDocument = {
  querySelector(selector) { return selector === ".ticker" ? ticker : null; },
  getElementById(id) { return id === "ticker-control" ? tickerButton : null; },
};
vm.runInNewContext(script("hamoso-ticker-control"), { document: tickerDocument });
assert.equal(tickerButton.hidden, false, "the pause control is available when scripting runs");
tickerButton.listeners.click();
assert.equal(ticker.paused, true);
assert.equal(tickerButton.textContent, "動きを再開");
tickerButton.listeners.click();
assert.equal(ticker.paused, false);
assert.equal(tickerButton.textContent, "動きを止める");
console.log("Home interaction tests passed: accessible video, keyboard-safe admin entry, and pausable motion.");
