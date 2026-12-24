(function (global) {
  "use strict";

  // FILE 1 — GitHub to Floot runtime bridge.
  const OWNER = "shadow-of-hossein";
  const REPO = "bazy";
  const BRANCH = "main";
  const API = "https://api.github.com/repos/" + OWNER + "/" + REPO;
  const ROOT = "https://raw.githack.com/" + OWNER + "/" + REPO + "/" + BRANCH + "/";
  const MODULES = ["login.js", "list.js", "gear.js", "chat.js", "reset.js", "pin.js", "settings.js"];

  function loadScript(path, revision) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = ROOT + path + "?v=" + encodeURIComponent(revision);
      script.async = false;
      script.onload = () => resolve(path);
      script.onerror = () => reject(new Error("بارگذاری فایل ناموفق بود: " + path));
      document.head.appendChild(script);
    });
  }

  async function loadGames(path, revision, loaded) {
    const response = await fetch(API + "/contents/" + path + "?ref=" + BRANCH, {
      headers: { Accept: "application/vnd.github+json" },
      cache: "no-store"
    });
    if (!response.ok) throw new Error("دریافت پوشه بازی‌ها ناموفق بود.");
    const entries = await response.json();
    for (const entry of entries) {
      if (entry.type === "dir") {
        await loadGames(entry.path, revision, loaded);
      } else if (entry.type === "file" && /\.js$/i.test(entry.name)) {
        await loadScript(entry.path, revision);
        loaded.push(entry.path);
      }
    }
  }

  async function start() {
    const commitResponse = await fetch(API + "/commits/" + BRANCH, {
      headers: { Accept: "application/vnd.github+json" },
      cache: "no-store"
    });
    if (!commitResponse.ok) throw new Error("دریافت نسخه مخزن GitHub ناموفق بود.");
    const commit = await commitResponse.json();
    const revision = commit.sha;
    const loaded = [];

    for (const path of MODULES) {
      await loadScript(path, revision);
      loaded.push(path);
    }
    await loadGames("games", revision, loaded);

    global.NEXORA_FLOOT = Object.freeze({
      repository: OWNER + "/" + REPO,
      branch: BRANCH,
      revision,
      loadedFiles: loaded.slice(),
      syncedAt: new Date().toISOString()
    });
    global.dispatchEvent(new CustomEvent("nexora:floot-ready", { detail: global.NEXORA_FLOOT }));
    return global.NEXORA_FLOOT;
  }

  global.NEXORA_FLOOT_READY = start().catch(error => {
    console.error("[NEXORA] GitHub/Floot connection failed:", error);
    global.dispatchEvent(new CustomEvent("nexora:floot-error", {
      detail: { message: error.message || String(error) }
    }));
    throw error;
  });
})(window);
