(function (global) {
  "use strict";

  global.NEXORA_FLOOT = Object.freeze({
    projectId: "5083e865-6e28-4bae-968d-7aee836efe93",
    projectName: "NEXORA Live",
    account: "H4",
    appUrl: "https://bazy-ba-zy.floot.app",
    repository: "shadow-of-hossein/bazy",
    branch: "main",
    syncMode: "github-to-floot-read-only-polling",
    syncIntervalMs: 12000
  });

  global.dispatchEvent(new CustomEvent("nexora:floot-ready", {
    detail: global.NEXORA_FLOOT
  }));
})(window);
