// The pet overlay: a full-screen, transparent, frameless, always-on-top window.
// The duck is drawn inside it with CSS; the window itself is invisible and
// click-through everywhere except over the sprite (toggled from the renderer).
const { BrowserWindow, screen } = require("electron");
const path = require("path");

function createPetWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  const win = new BrowserWindow({
    width,
    height,
    x: 0,
    y: 0,
    transparent: true,
    frame: false,
    hasShadow: false, // macOS: avoids a faint rectangle shadow around the window
    resizable: false,
    movable: false,
    skipTaskbar: true,
    focusable: false, // never steal keyboard focus / activate over other apps
    fullscreenable: false,
    show: false, // revealed once the user starts a session from the setup window
    backgroundColor: "#00000000",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      autoplayPolicy: "no-user-gesture-required", // the growl can fire while you're away
    },
  });

  // Float above normal windows, other Spaces, and full-screen apps.
  win.setAlwaysOnTop(true, "screen-saver");
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true, skipTransformProcessType: true });

  // Start fully click-through; the renderer re-enables hits only over the duck.
  win.setIgnoreMouseEvents(true, { forward: true });

  win.loadFile(path.join(__dirname, "..", "renderer", "index.html"));
  return win;
}

module.exports = { createPetWindow };
