# producktive Dock wiring (annotated)

The real Dock setup from the producktive desktop pet — **Mode C**: one Dock icon,
a menu-bar Tray, and a transparent overlay window that shares the single Dock entry.
Use this as the copy-from template.

## `electron/main.js` — the Dock-relevant lines

```js
const { app, ipcMain, Tray, Menu, nativeImage } = require("electron");
const path = require("path");

// (1) Single-instance lock: double-clicking the Dock icon while running
//     focuses the existing app instead of launching a second one.
if (!app.requestSingleInstanceLock()) app.quit();

let homeWin = null;
let tray = null; // (2) module-scope so the Tray is never garbage-collected

function buildTray() {
  const icon = nativeImage
    .createFromPath(path.join(__dirname, "..", "assets", "duck", "icon.png"))
    .resize({ width: 15, height: 15 }); // menu-bar icons are tiny
  tray = new Tray(icon);
  tray.setToolTip("producktive");
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: "Finish session 🎁", click: () => finishSession() },
      { label: "Show home", click: () => homeWin && homeWin.show() },
      { type: "separator" },
      { label: "Quit", click: () => app.quit() },
    ])
  );
}

app.whenReady().then(() => {
  // (3) Custom Dock icon at runtime (macOS only — guard app.dock).
  if (app.dock) app.dock.setIcon(path.join(__dirname, "..", "assets", "duck", "icon.png"));

  // ... create windows ...
  buildTray();
});

// (4) Stay resident: closing the window does NOT quit — the app lives in the
//     Dock + menu bar.
app.on("window-all-closed", () => {});

// (5) Dock-click reopens the home window.
app.on("activate", () => {
  if (homeWin && !homeWin.isDestroyed()) homeWin.show();
});
```

Why each piece matters:

1. **`requestSingleInstanceLock()`** — without it, clicking the Dock icon of a
   packaged app can spin up a *second* copy. The lock makes the OS route the
   relaunch to the running instance.
2. **`let tray = null` at module scope** — a `Tray` stored in a local variable
   gets garbage-collected and silently disappears from the menu bar.
3. **`if (app.dock) app.dock.setIcon(...)`** — `app.dock` is `undefined` on
   Windows/Linux; the guard keeps the same code cross-platform.
4. **Empty `window-all-closed`** — Electron quits on `window-all-closed` by
   default (even on macOS if you don't handle it). Empty handler = stay alive.
5. **`activate`** — the only way a Dock click can reopen a closed window.

## `electron/window.js` — why the overlay doesn't add a 2nd Dock icon

```js
const win = new BrowserWindow({
  transparent: true,
  frame: false,
  skipTaskbar: true,   // (*) do not register a separate Dock/taskbar entry
  focusable: false,    // never steal focus / activate over other apps
  show: false,
  // ...
});
```

`skipTaskbar: true` is the key line: the always-on-top transparent overlay the
duck is drawn in rides the app's single Dock entry instead of claiming its own.
Drop it and you'd see two icons in the Dock.

## To make producktive menu-bar-only instead

producktive keeps its Dock icon on purpose. If you wanted the duck to live
*only* in the menu bar, you would:

1. Add `"mac": { "extendInfo": { "LSUIElement": true } }` to the
   `electron-builder` config (no Dock icon, no launch flash), **or** call
   `app.dock.hide()` in `whenReady`.
2. Keep the Tray (already present) as the only entry point — it can already
   `Show home` and `Quit`.
