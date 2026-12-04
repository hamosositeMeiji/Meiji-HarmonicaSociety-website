// Identify a text run by its section, original wording and occurrence within that section.
function homeCopyRuns(doc) {
  const walker = doc.createTreeWalker(doc.body, 4);
  const counts = new Map(), runs = [];
  while (walker.nextNode()) {
    const text = walker.currentNode, el = text.parentElement;
    if (!el || !el.closest("header,main,footer,.latest-news-strip") ||
        el.closest("script,style,template,svg,.visually-hidden,.latest-news-title,.latest-news-date,#join .join-inner > div:first-child > h2,#join .join-inner > div:first-child > p:not(.managed-visit-info)")) continue;
    const original = text.homeOriginal ?? text.data;
    if (!original.trim()) continue;
    const scope = el.closest("section[id],header,footer,.hero,.ticker,.latest-news-strip");
    const identity = [scope?.id || scope?.className || "", original.trim()].join("|");
    let hash = 2166136261;
    for (let i=0;i<identity.length;i++) hash = Math.imul(hash ^ identity.charCodeAt(i),16777619);
    const index = counts.get(hash) || 0;
    counts.set(hash,index+1);
    text.homeOriginal = original;
    runs.push({key:"copy_"+(hash>>>0).toString(36)+"_"+index, text, original, el});
  }
  return runs;
}
function paintHomeCopy(runs, fields) {
  for (const {key,text,original} of runs) {
    const value = fields[key] || original;
    if (value.includes("\n") && fields[key]) text.parentElement.style.whiteSpace = "pre-line";
    if (text.data !== value) text.data = value;
  }
}
