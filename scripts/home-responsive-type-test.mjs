import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const html = fs.readFileSync("index.html", "utf8");
const start = html.indexOf('<script id="hamoso-accessibility-script">');
const end = html.indexOf("</script>", start);
assert.ok(start >= 0 && end > start);
const source = html.slice(html.indexOf(">", start) + 1, end);

function style() {
  const values = new Map(), priorities = new Map();
  return {
    setProperty(name, value, priority = "") { values.set(name, String(value)); priorities.set(name, priority); },
    getPropertyValue(name) { return values.get(name) || ""; },
    getPropertyPriority(name) { return priorities.get(name) || ""; },
    removeProperty(name) { values.delete(name); priorities.delete(name); },
  };
}
function element(dataset = {}) {
  return {
    dataset, style: style(), children: [], listeners: {}, attributes: {},
    matches() { return true; },
    addEventListener(name, handler) { this.listeners[name] = handler; },
    setAttribute(name, value) { this.attributes[name] = value; },
    focus() {},
  };
}
const heading = element(), authored = element(), root = { style: style() };
authored.style.setProperty("font-size", "25px", "important");
const controls = [element({ hmSize: "small" }), element({ hmSize: "normal" }), element({ hmSize: "large" })];
const motions = [element({ hmMotion: "standard" }), element({ hmMotion: "reduced" }), element({ hmMotion: "light" })];
const contrast = element(), toggle = element();
const bar = {
  hidden: true,
  contains() { return false; },
  querySelectorAll(selector) { return selector === "[data-hm-size]" ? controls : selector === "[data-hm-motion]" ? motions : []; },
};
const body = {
  querySelectorAll() { return [heading, authored]; },
  classList: { toggle() {} },
};
const doc = {
  documentElement: root, body,
  getElementById(id) { return { "hamoso-accessibility": bar, "hm-contrast": contrast, "hm-settings-toggle": toggle }[id]; },
  addEventListener() {},
};
let viewport = 1024, pending = null, frame = 0;
const listeners = {};
const window = {
  matchMedia() { return { matches: false }; },
  addEventListener(name, callback) { listeners[name] = callback; },
  requestAnimationFrame(callback) { pending = callback; return ++frame; },
  cancelAnimationFrame() { pending = null; },
};
const getComputedStyle = el => {
  assert.equal(root.style.getPropertyValue("--hm-font-scale"), "100%", "measure at the unscaled root size");
  const declared = el.style.getPropertyValue("font-size");
  return { fontSize: declared || (el === heading ? (viewport <= 400 ? "24px" : "46px") : "16px") };
};
const storage = { getItem() { return null; }, setItem() {} };
vm.runInNewContext(source, { document: doc, window, localStorage: storage, getComputedStyle, console });
function resize(width) { viewport = width; listeners.resize(); assert.ok(pending); const callback = pending; pending = null; callback(); }
assert.equal(heading.style.getPropertyValue("font-size"), "", "normal size does not freeze responsive CSS");
resize(390);
assert.equal(heading.style.getPropertyValue("font-size"), "");
controls[2].listeners.click();
assert.equal(heading.style.getPropertyValue("font-size"), "31.200000000000003px");
assert.equal(authored.style.getPropertyValue("font-size"), "32.5px");
resize(1024);
assert.equal(heading.style.getPropertyValue("font-size"), "59.800000000000004px", "desktop base is remeasured");
resize(390);
assert.equal(heading.style.getPropertyValue("font-size"), "31.200000000000003px", "mobile base is remeasured");
controls[1].listeners.click();
assert.equal(heading.style.getPropertyValue("font-size"), "");
assert.equal(authored.style.getPropertyValue("font-size"), "25px");
assert.equal(authored.style.getPropertyPriority("font-size"), "important", "author priority is restored");
controls[2].listeners.click();
authored.style.setProperty("font-size", "28px");
resize(1024);
assert.equal(authored.style.getPropertyValue("font-size"), "36.4px", "later author changes become the new base");
controls[1].listeners.click();
assert.equal(authored.style.getPropertyValue("font-size"), "28px");
assert.equal(authored.style.getPropertyPriority("font-size"), "");
console.log("Responsive text tests passed: viewport changes, scaling and author styles.");
