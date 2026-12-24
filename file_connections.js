(function (global) {
  "use strict";

  global.NEXORA_FILE_CONNECTIONS = Object.freeze({
    owner: "shadow-of-hossein",
    repository: "bazy",
    branch: "main",
    entry: "index.html",
    bridge: "github_floot.js",
    modules: Object.freeze([
      "floot_connection.js",
      "login.js",
      "list.js",
      "gear.js",
      "chat.js",
      "reset.js",
      "pin.js",
      "settings.js"
    ]),
    gamesDirectory: "games"
  });
})(window);
