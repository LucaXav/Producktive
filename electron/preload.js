// Safe bridge between the main process and the duck overlay renderer.
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("pet", {
  // toggle window click-through (false = capture clicks, used over the duck)
  setIgnore: (ignore) => ipcRenderer.send("set-ignore-mouse", ignore),

  // session config: { soundOn, cleanMode, idleSeconds, corner }
  onConfig: (cb) => ipcRenderer.on("pet-config", (_e, data) => cb(data)),

  // play the happy celebration (sent when a session is rewarded)
  onCelebrate: (cb) => ipcRenderer.on("celebrate", () => cb()),

  // report cumulative active seconds so the session can be rewarded
  report: (seconds) => ipcRenderer.send("session-active", seconds),

  ready: () => ipcRenderer.send("pet-ready"),
});
