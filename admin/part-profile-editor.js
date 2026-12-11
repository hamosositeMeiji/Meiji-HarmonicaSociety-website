function createPartProfileEditor({onChange, photos}) {
  const container = document.getElementById("profile-fields");
  const selector = document.getElementById("profile-part");
  const preview = document.getElementById("profile-preview");
  const inputs = new Map();
  let profiles = {};
  let supported = false;

  for (const [id, part] of Object.entries(partData)) selector.add(new Option(part.name, id));
  selector.value = "bass";

  function paintPreview() {
    const id = selector.value;
    if (preview.contentWindow?.location.pathname.endsWith("/parts/detail.html") &&
        new URLSearchParams(preview.contentWindow.location.search).get("part") === id)
      preview.contentWindow.renderProfile?.(profiles[id], photos()?.[id]);
  }

  for (const [key, [label, max]] of Object.entries(partProfileFields)) {
    const field = document.createElement("div");
    field.className = "field";
    const heading = document.createElement("label");
    const input = document.createElement(["intro", "detail", "group"].includes(key) ? "textarea" : "input");
    heading.textContent = label;
    heading.htmlFor = input.id = "profile-" + key;
    input.maxLength = max;
    inputs.set(key, input);
    input.oninput = () => {
      const id = selector.value;
      const fields = profiles[id] ||= {};
      if (input.value.trim()) fields[key] = input.value.trim();
      else delete fields[key];
      if (!Object.keys(fields).length) delete profiles[id];
      onChange();
      paintPreview();
    };
    field.append(heading, input);
    container.append(field);
  }

  function show() {
    const id = selector.value;
    const defaults = resolvePartProfile(id);
    for (const [key, input] of inputs) {
      input.value = profiles[id]?.[key] || "";
      input.placeholder = defaults[key];
    }
    preview.src = "../parts/detail.html?part=" + id + "&preview=1#main-content";
  }
  selector.onchange = show;
  preview.onload = paintPreview;
  return {
    fill(values, enabled) {
      profiles = structuredClone(values || {});
      supported = enabled;
      container.disabled = !enabled;
      document.getElementById("profile-support").hidden = enabled;
      show();
    },
    paintPreview,
    setLocked(locked) { container.disabled = locked || !supported; },
    collect() { return supported ? {partProfiles: structuredClone(profiles)} : {}; }
  };
}
