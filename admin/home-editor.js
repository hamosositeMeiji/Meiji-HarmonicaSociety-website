(() => {
  const $ = id => document.getElementById(id);
  const frame = $("frame");
  const apiRoot = "https://hamoso-admin-auth.hamososaitoguanli.workers.dev";
  const token = sessionStorage.getItem("hamoso_admin_token");
  if (!token) { location.replace("./login.html"); return; }
  const selectors = {photo:".hero-image", join:"#join .join-inner > div", news:".latest-news-strip"};
  const inputs = ["alt","title","text","newsTitle","newsDate","newsUrl"];
  let saved, draft, revision, canUndo, fallback, previewPhoto, file, busy = false;
  let part = "copy", runs = [], selectedKey;
  function editSelected() {
    if (!selectedKey?.includes(":")) return;
    const [panel,id] = selectedKey.split(":"); select(panel,true); $(id).focus();
  }
  $("findCopy").oninput = () => refreshRuns();
  function refreshRuns() {
    runs = homeCopyRuns(doc());
    const select = $("copyList");
    const query = $("findCopy").value.trim().toLowerCase();
    const seen = new Set();
    const options = runs.filter(run => { const block = copyBlock(run); if (seen.has(block)) return false; seen.add(block); return true; }).map(run => {
      const region = run.el.closest("section,header,footer");
      const where = region?.querySelector("h1,h2")?.textContent.trim().slice(0,24) || region?.id || "";
      const wording = groupText(run);
      return {run, label:[where,wording].filter(Boolean).join(" ／ ")};
    }).filter(item => item.label.toLowerCase().includes(query));
    const managed = [["join","title","入会案内"],["join","text","入会案内"],["news","newsTitle","お知らせ枠"]]
      .filter(([,id,label]) => query && (label + (draft?.[id] || fallback?.[id] || "")).toLowerCase().includes(query));
    select.replaceChildren(...options.map(item => new Option(item.label.slice(0,100),item.run.key)), ...managed.map(([part,id,label]) => new Option(label + " ／ " + (draft?.[id] || fallback?.[id] || "").slice(0,65),part + ":" + id)));
    selectedKey = options.some(item => item.run.key === selectedKey) ? selectedKey : (options.find(item => item.run.el.closest("h1")) || options[0])?.run.key || (managed[0] && managed[0][0]+":"+managed[0][1]);
    $("copyText").disabled = !selectedKey;
    if (!selectedKey || selectedKey.includes(":")) { $("copyText").disabled = true; $("copyText").value = ""; }
    select.value = selectedKey;
    showCopy();
  }
  function copyBlock(run) {
    const block = run.el.closest("h1,h2,h3,h4,p,summary,figcaption");
    return block && (block.matches(".hero-title") || block.querySelector("br")) ? block : run.text;
  }
  function siblings(run) {
    return runs.filter(item => copyBlock(item) === copyBlock(run));
  }
  function groupText(run) {
    return siblings(run).map(item => (draft?.[item.key] || item.original.trim()).replaceAll("\u200B","")).join("\n");
  }
  function showCopy() {
    const run = runs.find(item => item.key === selectedKey);
    if (run && document.activeElement !== $("copyText")) $("copyText").value = groupText(run);
  }
  $("copyList").onchange = () => {
    selectedKey = $("copyList").value; if (selectedKey.includes(":")) {editSelected();return;} $("copyText").disabled=false; showCopy();
    runs.find(item => item.key === selectedKey)?.el.scrollIntoView({block:"center"});
  };
  $("copyText").oninput = () => {
    const run = runs.find(item => item.key === selectedKey);
    if (!run || !draft) return;
    const group = siblings(run), lines = $("copyText").value.split("\n");
    group.forEach((item,index) => {
      const value = index === group.length - 1 ? lines.slice(index).join("\n") : lines[index];
      draft[item.key] = value || (group.length > 1 ? "\u200B" : "");
    });
    paintHomeCopy(group,draft); controls();
  };
  function copyChanges() {
    return Object.fromEntries(Object.entries(draft).filter(([key,value]) => key.startsWith("copy_") && value !== (saved[key] || "")));
  }
  function message(value) { $("msg").textContent = value; }
  async function api(path, body) {
    const options = {headers:{Authorization:"Bearer " + token}, cache:"no-store"};
    if (body) {
      options.method = "POST";
      options.headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(body);
    }
    const response = await fetch(apiRoot + path, options);
    if (response.status === 401) { location.replace("./login.html"); throw Error("再ログインしてください。"); }
    if (response.status === 409) throw Error("別の更新があります。ページを再読み込みして最新の内容を確認してください。");
    if (!response.ok) throw Error("管理APIに接続できません（HTTP " + response.status + "）。");
    return response.json();
  }
  const doc = () => frame.contentDocument;
  const node = name => doc().querySelector(selectors[name]);
  function changed() { return !!saved && (file || Object.keys(copyChanges()).length || inputs.some(id => draft[id] !== saved[id])); }
  function controls() {
    $("inputs").disabled = !saved || !fallback || busy;
    $("publish").disabled = !fallback || busy || !changed();
    $("undo").disabled = !fallback || busy || !canUndo || !!changed();
  }
  function render() {
    if (!fallback || !draft) return;
    const value = id => draft[id] || fallback[id];
    node("photo").style.backgroundImage = previewPhoto || draft.photo
      ? "url(" + JSON.stringify(previewPhoto || draft.photo) + ")" : fallback.photo;
    node("photo").setAttribute("aria-label",value("alt"));
    node("join").querySelector("h2").textContent = value("title");
    node("join").querySelector("p").textContent = value("text");
    node("news").querySelector(".latest-news-title").textContent = value("newsTitle");
    node("news").querySelector("time").textContent = value("newsDate").replaceAll("-",".");
  }
  function sync() {
    if (fallback && saved) inputs.forEach(id => { $(id).value = draft[id] || fallback[id]; });
    render(); if (fallback && draft) {paintHomeCopy(runs,draft); showCopy();} controls();
  }
  function select(name, scroll) {
    part = name;
    document.querySelectorAll("[data-part]").forEach(b => b.setAttribute("aria-pressed", b.dataset.part === part));
    document.querySelectorAll("[data-panel]").forEach(p => p.hidden = p.dataset.panel !== part);
    if (fallback) {
      Object.keys(selectors).forEach(key => node(key).classList.toggle("editing",key === part));
      if (scroll && selectors[part]) node(part).scrollIntoView({block:"center"});
    }
  }
  document.querySelectorAll("[data-part]").forEach(b => b.onclick = () => select(b.dataset.part,true));
  frame.onload = () => {
    if (!node("photo")) return;
    const style = doc().createElement("style");
    style.textContent = ".reveal,.hero-title,.hero-image{opacity:1!important;transform:none!important} .editing{outline:3px dashed #cd8426!important;outline-offset:-4px} .hero-image,.latest-news-strip,#join .join-inner>div:first-child{cursor:pointer}";
    doc().head.append(style);
    fallback = {photo:frame.contentWindow.getComputedStyle(node("photo")).backgroundImage,
      alt:node("photo").getAttribute("aria-label"),title:node("join").querySelector("h2").textContent,
      text:node("join").querySelector("p").textContent.trim(),newsTitle:node("news").querySelector(".latest-news-title").textContent,
      newsDate:node("news").querySelector("time").dateTime,newsUrl:node("news").href};
    refreshRuns();
    new MutationObserver(records => {
      if (records.some(record => [...record.addedNodes,...record.removedNodes].some(n => n.nodeType === 1 || n.textContent.trim()))) {
        refreshRuns(); if (draft) paintHomeCopy(runs,draft);
      }
    }).observe(doc().body,{childList:true,subtree:true});
    doc().addEventListener("click", event => {
      event.preventDefault();
      const hit = Object.keys(selectors).find(key => node(key).contains(event.target));
      if (hit) select(hit,false);
    },true);
    sync(); select(part,false);
  };
  frame.src = "../index.html?editor-preview";
  for (const mode of ["mobile","desktop"]) $(mode).onclick = () => {
    frame.classList.toggle("mobile",mode === "mobile");
    for (const id of ["mobile","desktop"]) $(id).setAttribute("aria-pressed",id === mode);
    if (fallback && selectors[part]) node(part).scrollIntoView({block:"center"});
  };
  inputs.forEach(id => $(id).oninput = () => {
    draft[id] = $(id).value;
    render(); controls(); message("プレビュー中。変更を公開するとサイトに反映されます。");
  });
  function clearPhoto() {
    if (previewPhoto) URL.revokeObjectURL(previewPhoto);
    previewPhoto = file = null;
    $("file").value = "";
  }
  $("file").onchange = async () => {
    const picked = $("file").files[0];
    if (!picked) return;
    busy = true; controls();
    try {
      if (!["image/jpeg","image/png","image/webp"].includes(picked.type) || picked.size > 1500*1024) throw Error("対応形式と容量を確認してください。");
      const clean = await window.hamosoPrepareImage(picked);
      clearPhoto(); delete draft.photoUploaded; file = clean; previewPhoto = URL.createObjectURL(clean);
      render(); message("写真を差し替えました。スマホ表示でも構図を確認できます。");
    } catch (error) { message(error.message); }
    finally { busy = false; controls(); }
  };
  function accept(state) {
    saved = state.fields; draft = {...saved}; revision = state.revision; canUndo = state.canUndo;
    clearPhoto(); sync();
  }
  async function commit(undo) {
    busy = true; controls();
    message(undo ? "直前の公開を元に戻しています…" : "変更を公開しています…");
    try {
      const changes = Object.fromEntries(inputs.filter(id => draft[id] !== saved[id]).map(id => [id,draft[id]]));
      if (!undo && changes.newsUrl && !/^https:\/\//i.test(changes.newsUrl)) throw Error("記事のリンク先は https:// で入力してください。");
      if (!undo && file && !draft.photoUploaded) {
        const data = await new Promise((resolve,reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result.split(",")[1]);
          reader.onerror = () => reject(Error("写真を読み込めません。"));
          reader.readAsDataURL(file);
        });
        message("写真をアップロードしています…");
        draft.photoUploaded = (await api("/api/media",{type:file.type,data})).url;
      }
      Object.assign(changes,copyChanges());
      if (file) {
        changes.photo = draft.photoUploaded;
        message("写真を含む変更を公開しています…");
      }
      accept(await api("/api/home-editor", {expectedRevision:revision,...(undo ? {undo:true} : {changes})}));
      message(undo ? "直前の公開を元に戻しました。" : "公開しました。公開サイトで確認できます。");
    } catch (error) { message(error.message); }
    finally { busy = false; controls(); }
  }
  $("publish").onclick = () => commit(false);
  $("undo").onclick = () => commit(true);
  window.addEventListener("beforeunload",event => { if (changed()) { event.preventDefault(); event.returnValue = ""; } });
  api("/api/home-editor").then(state => {accept(state); message("プレビューの編集したい場所を選んでください。");}).catch(error => message(error.message));
})();
