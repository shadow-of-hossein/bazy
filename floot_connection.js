(function (global) {
  "use strict";

  // FILE 1: Floot bridge. It loads FILE 10, then everything registered there.
  const OWNER = "shadow-of-hossein";
  const REPO = "bazy";
  const BRANCH = "main";
  const ROOT = `https://raw.githack.com/${OWNER}/${REPO}/${BRANCH}/`;
  const API = `https://api.github.com/repos/${OWNER}/${REPO}`;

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

  async function loadDirectory(path, revision) {
    const response = await fetch(API + "/contents/" + encodeURIComponent(path) + "?ref=" + BRANCH, {
      headers: { Accept: "application/vnd.github+json" },
      cache: "no-store"
    });
    if (!response.ok) throw new Error("دریافت پوشه ناموفق بود: " + path);
    const entries = await response.json();
    for (const entry of entries) {
      if (entry.type === "file" && /\.js$/i.test(entry.name)) {
        await loadScript(entry.path, revision);
      } else if (entry.type === "dir") {
        await loadDirectory(entry.path, revision);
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

    // FILE 1 connects to FILE 10 first.
    await loadScript("file_connections.js", revision);
    const registry = global.NEXORA_FILE_CONNECTIONS;
    if (!registry || !Array.isArray(registry.files) || !Array.isArray(registry.directories)) {
      throw new Error("فایل شماره ۱۰ یا فهرست اتصال آن معتبر نیست.");
    }

    // Every root module and every game-folder script is connected through FILE 10.
    for (const path of registry.files) await loadScript(path, revision);
    for (const directory of registry.directories) await loadDirectory(directory, revision);

    global.NEXORA_FLOOT = Object.freeze({
      projectName: "NEXORA Live",
      account: "H4",
      projectId: "5083e865-6e28-4bae-968d-7aee836efe93",
      appUrl: "https://bazy-ba-zy.floot.app",
      repository: OWNER + "/" + REPO,
      branch: BRANCH,
      revision,
      connectedFiles: registry.files.slice(),
      connectedDirectories: registry.directories.slice(),
      syncedAt: new Date().toISOString()
    });

    global.dispatchEvent(new CustomEvent("nexora:floot-ready", {
      detail: global.NEXORA_FLOOT
    }));
    return global.NEXORA_FLOOT;
  }

  global.NEXORA_FLOOT_READY = start().catch(error => {
    console.error("[NEXORA] Floot bridge failed:", error);
    global.dispatchEvent(new CustomEvent("nexora:floot-error", {
      detail: { message: error.message || String(error) }
    }));
    throw error;
  });
})(window);
