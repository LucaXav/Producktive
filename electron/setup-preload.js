// Bridge for the home / setup window.
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("home", {
  getState: () => ipcRenderer.invoke("home:getState"),
  start: (settings) => ipcRenderer.send("home:start", settings),
  finish: () => ipcRenderer.send("home:finish"),
  onCelebrate: (cb) => ipcRenderer.on("home:celebrate", (_e, data) => cb(data)),
});
