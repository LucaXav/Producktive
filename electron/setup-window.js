// The home / setup window: a normal framed window where you set the grace time,
// pick a corner, and see your duck's pond grow. Also shows the win screen.
const { BrowserWindow } = require("electron");
const path = require("path");

function createSetupWindow() {
  const win = new BrowserWindow({
    width: 440,
    height: 600,
    resizable: false,
    fullscreenable: false,
    title: "producktive",
    backgroundColor: "#1b1e27",
    webPreferences: {
      preload: path.join(__dirname, "setup-preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.loadFile(path.join(__dirname, "..", "renderer", "setup.html"));
  return win;
}

module.exports = { createSetupWindow };
