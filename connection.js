(() => {
  "use strict";
  const isAllowedParent = (origin) => {
    if (origin === "https://nexora-game.floot.app" || origin === "https://floot.com") return true;
    try { return new URL(origin).hostname.endsWith(".sandbox.floot.app"); } catch { return false; }
  };
  const parentCandidate = (() => {
    try {
      const ancestor = window.location.ancestorOrigins && window.location.ancestorOrigins[0];
      if (ancestor && isAllowedParent(ancestor)) return ancestor;
    } catch {}
    try {
      const referrer = new URL(document.referrer).origin;
      if (isAllowedParent(referrer)) return referrer;
    } catch {}
    return "*";
  })();
  let roomCode = null;
  let connectionStatus = "connecting";
  const listeners = new Map();

  function emit(name, detail) {
    (listeners.get(name) || []).forEach((fn) => { try { fn(detail); } catch (error) { console.error(error); } });
  }
  function post(type, extra = {}) {
    if (window.parent === window) return false;
    window.parent.postMessage({ type, ...extra }, parentCandidate);
    return true;
  }

  window.addEventListener("message", (event) => {
    if (!isAllowedParent(event.origin) || !event.data || typeof event.data !== "object") return;
    const message = event.data;
    if (message.type === "royal:connection") {
      connectionStatus = message.status || "disconnected";
      emit("connection", connectionStatus);
    } else if (message.type === "royal:joined") {
      roomCode = message.roomCode || roomCode;
      emit("joined", message);
    } else if (message.type === "royal:message") {
      emit("room", message.payload);
    } else if (message.type === "royal:lobby-message") {
      emit("lobby", message.payload);
    } else if (message.type === "royal:presence") {
      emit("presence", message.roster || { members: [], count: 0 });
    } else if (message.type === "royal:error") {
      emit("error", message.message || "خطای ارتباط آنلاین");
    }
  });

  window.RoyalNetwork = {
    status: () => connectionStatus,
    on(name, callback) {
      if (!listeners.has(name)) listeners.set(name, new Set());
      listeners.get(name).add(callback);
      return () => listeners.get(name)?.delete(callback);
    },
    join(code) {
      roomCode = String(code || "").trim();
      return post("royal:subscribe", { roomCode });
    },
    leave() {
      post("royal:unsubscribe");
      roomCode = null;
    },
    publish(payload) {
      if (!roomCode) return false;
      return post("royal:publish", { roomCode, payload });
    },
    lobby(payload) {
      return post("royal:lobby-publish", { payload });
    },
    roomCode: () => roomCode
  };

  const announce = () => post("royal:hello");
  if (document.readyState === "complete") announce();
  else window.addEventListener("load", announce, { once: true });
})();
