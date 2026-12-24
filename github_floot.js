(function (global) {
  "use strict";

  const OWNER = "shadow-of-hossein";
  const REPOSITORY = "bazy";
  const BRANCH = "main";
  const ROOT = `https://raw.githack.com/${OWNER}/${REPOSITORY}/${BRANCH}/`;
  const API = `https://api.github.com/repos/${OWNER}/${REPOSITORY}`;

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

  async function start() {
    const revisionResponse = await fetch(API + "/commits/" + BRANCH, {
      headers: { Accept: "application/vnd.github+json" },
      cache: "no-store"
    });
    if (!revisionResponse.ok) throw new Error("دریافت نسخه GitHub ناموفق بود.");
    const revisionData = await revisionResponse.json();
    const revision = revisionData.sha;

    await loadScript("file_connections.js", revision);
    const connection = global.NEXORA_FILE_CONNECTIONS;
    if (!connection || !Array.isArray(connection.modules)) {
      throw new Error("فهرست اتصال فایل‌ها در دسترس نیست.");
    }

    for (const path of connection.modules) await loadScript(path, revision);

    const gamesResponse = await fetch(API + "/contents/" + connection.gamesDirectory + "?ref=" + BRANCH, {
      headers: { Accept: "application/vnd.github+json" },
      cache: "no-store"
    });
    if (gamesResponse.ok) {
      const files = await gamesResponse.json();
      for (const file of files) {
        if (file.type === "file" && /\.js$/i.test(file.name)) {
          await loadScript(connection.gamesDirectory + "/" + file.name, revision);
        }
      }
    }

    global.NEXORA_GITHUB = Object.freeze({
      revision,
      repository: OWNER + "/" + REPOSITORY,
      branch: BRANCH,
      syncedAt: new Date().toISOString()
    });
    global.dispatchEvent(new CustomEvent("nexora:github-ready", { detail: global.NEXORA_GITHUB }));
    return global.NEXORA_GITHUB;
  }

  global.NEXORA_GITHUB_READY = start().catch((error) => {
    console.error("[NEXORA] GitHub connection failed:", error);
    global.dispatchEvent(new CustomEvent("nexora:github-error", { detail: String(error) }));
    throw error;
  });
})(window);
