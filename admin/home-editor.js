(() => {
  const $ = id => document.getElementById(id);
  const frame = $("frame");
  const apiRoot = "https://hamoso-admin-auth.hamososaitoguanli.workers.dev";
  const token = sessionStorage.getItem("hamoso_admin_token");
  if (!token) { location.replace("./login.html"); return; }
  const selectors = {photo:".hero-image", join:"#join .join-inner > div", news:".latest-news-strip"};
  const inputs = ["alt","title","text","newsTitle","newsDate","newsUrl"];
  let saved, draft, revision, canUndo, fallback, previewPhoto, file, busy = false;
  let part = "photo";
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
  function changed() { return !!saved && (file || inputs.some(id => draft[id] !== saved[id])); }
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
    render(); controls();
  }
  function select(name, scroll) {
    part = name;
    document.querySelectorAll("[data-part]").forEach(b => b.setAttribute("aria-pressed", b.dataset.part === part));
    document.querySelectorAll("[data-panel]").forEach(p => p.hidden = p.dataset.panel !== part);
    if (fallback) {
      Object.keys(selectors).forEach(key => node(key).classList.toggle("editing",key === part));
      if (scroll) node(part).scrollIntoView({block:"center"});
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
    doc().addEventListener("click", event => {
      event.preventDefault();
      const hit = Object.keys(selectors).find(key => node(key).contains(event.target));
      if (hit) select(hit,false);
    },true);
    sync(); select(part,false);
  };
  frame.src = "../index.html";
  for (const mode of ["mobile","desktop"]) $(mode).onclick = () => {
    frame.classList.toggle("mobile",mode === "mobile");
    for (const id of ["mobile","desktop"]) $(id).setAttribute("aria-pressed",id === mode);
    if (fallback) node(part).scrollIntoView({block:"center"});
  };
  inputs.forEach(id => $(id).oninput = () => {
    draft[id] = $(id).value.trim();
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
        draft.photoUploaded = (await api("/api/media",{type:file.type,data})).url;
      }
      if (file) changes.photo = draft.photoUploaded;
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
