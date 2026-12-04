// Reveal the destination without delaying native links or fragment scrolling.
(() => {
  if (!document.referrer || window !== window.top || !Element.prototype.animate) return;
  const root = new URL("../", document.currentScript.src);
  const from = new URL(document.referrer);
  if (from.origin !== root.origin || !from.pathname.startsWith(root.pathname) ||
      from.pathname.startsWith(root.pathname + "admin/") ||
      (from.pathname === location.pathname && from.search === location.search) ||
      performance.getEntriesByType("navigation")[0]?.type === "reload") return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.body.matches(".hm-motion-reduced,.hm-lightweight")) return;
  try {
    if (["reduced","light"].includes(localStorage.getItem("hm-motion-mode"))) return;
  } catch {}

  const veil = document.createElement("div");
  veil.setAttribute("aria-hidden","true");
  veil.style.cssText = "position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:2147483646";
  document.body.append(veil);
  const strokes = [
    ["#f4c85a", "polygon(0 0, 102% 0, 89% 100%, 0 100%)", 470],
    ["#17263a", "polygon(0 0, 98% 0, 75% 100%, 0 100%)", 370]
  ];
  for (const [color, shape, duration] of strokes) {
    const stroke = document.createElement("div");
    stroke.style.cssText = "position:absolute;inset:0;background:" + color + ";clip-path:" + shape;
    veil.append(stroke);
    stroke.animate([{transform:"translateX(0)"},{transform:"translateX(-103%)"}],
      {duration, easing:"cubic-bezier(.42,0,.22,1)", fill:"forwards"});
  }
  const clear = () => veil.remove();
  setTimeout(clear, 480);
  window.addEventListener("pagehide", clear, {once:true});
})();
