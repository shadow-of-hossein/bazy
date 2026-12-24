(function (global) {
  "use strict";

  // FILE 10: central registry. All application modules and game files connect here.
  global.NEXORA_FILE_CONNECTIONS = Object.freeze({
    owner: "shadow-of-hossein",
    repository: "bazy",
    branch: "main",
    entry: "index.html",
    bridge: "floot_connection.js",
    files: Object.freeze([
      "login.js",
      "list.js",
      "gear.js",
      "chat.js",
      "reset.js",
      "pin.js",
      "settings.js"
    ]),
    directories: Object.freeze(["games"])
  });

  global.dispatchEvent(new CustomEvent("nexora:manifest-ready", {
    detail: global.NEXORA_FILE_CONNECTIONS
  }));
})(window);
