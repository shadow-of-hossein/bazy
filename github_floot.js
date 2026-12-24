(function (global) {
  "use strict";

  // Floot entry loader: Floot -> FILE 1 -> FILE 10 -> all modules and game folders.
  const OWNER = "shadow-of-hossein";
  const REPO = "bazy";
  const BRANCH = "main";
  const API = `https://api.github.com/repos/${OWNER}/${REPO}`;
  const ROOT = `https://raw.githack.com/${OWNER}/${REPO}/${BRANCH}/`;

  async function start() {
    const response = await fetch(API + "/commits/" + BRANCH, {
      headers: { Accept: "application/vnd.github+json" },
      cache: "no-store"
    });
    if (!response.ok) throw new Error("دریافت نسخه GitHub ناموفق بود.");
    const commit = await response.json();

    await new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = ROOT + "floot_connection.js?v=" + encodeURIComponent(commit.sha);
      script.onload = resolve;
      script.onerror = () => reject(new Error("فایل شماره ۱ (اتصال به Floot) بارگذاری نشد."));
      document.head.appendChild(script);
    });

    if (!global.NEXORA_FLOOT_READY) {
      throw new Error("فایل شماره ۱ راه‌اندازی نشد.");
    }
    const result = await global.NEXORA_FLOOT_READY;
    global.dispatchEvent(new CustomEvent("nexora:github-ready", { detail: result }));
    return result;
  }

  global.NEXORA_GITHUB_READY = start().catch(error => {
    console.error("[NEXORA] Startup failed:", error);
    global.dispatchEvent(new CustomEvent("nexora:github-error", {
      detail: { message: error.message || String(error) }
    }));
    throw error;
  });
})(window);
