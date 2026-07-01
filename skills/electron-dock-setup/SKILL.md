---
name: electron-dock-setup
description: Set up and control how an Electron app appears in the macOS Dock — give it a custom Dock icon, hide it from the Dock so it lives only in the menu bar (LSUIElement / accessory mode), make a Dock click reopen the window, bounce or badge the icon for attention, and keep a transparent overlay window (desktop pet) from spawning its own Dock entry. Use whenever you are building or configuring an Electron desktop app, menu-bar app, or desktop pet on macOS and need to decide and implement its Dock behavior. Grounded in the producktive desktop-pet app. Do NOT use for Windows taskbar work or for non-Electron (native Swift/AppKit) Dock configuration.
---

# Electron macOS Dock setup

Teaches a builder how to make an Electron app behave the way they want in the **macOS Dock**: custom icon, hidden-from-Dock (menu-bar-only), click-to-reopen, bounce/badge, and the desktop-pet case where a transparent overlay must NOT create a second Dock icon.

Everything here is macOS-only. The `app.dock` object is **`undefined` on Windows and Linux**, so every call must be guarded (`if (app.dock) …`) or the app crashes cross-platform.

## Step 0 — Decide which Dock mode you want

Pick one before writing code; it changes the packaging config, not just the runtime calls.

| Mode | Dock icon? | Menu-bar (Tray)? | When to use | How |
| --- | --- | --- | --- | --- |
| **A. Normal app** | Yes | Optional | A regular windowed app the user launches and quits | Default Electron behavior. Just set a nice Dock icon (Step 1). |
| **B. Menu-bar only** | No | Yes (required) | A background utility with no main window most of the time | `app.setActivationPolicy('accessory')` or `LSUIElement` (Step 2). |
| **C. Dock + Tray** | Yes | Yes | A pet/companion you want easy to relaunch from the Dock **and** control from the menu bar | producktive's choice — set the Dock icon (Step 1) AND build a Tray (Step 3). |

producktive uses **Mode C**: a friendly Dock icon so the duck is easy to find and reopen, plus a menu-bar tray for "Finish session / Show home / Quit".

## Step 1 — Custom Dock icon

The Dock icon defaults to your packaged app icon, but you can set it at runtime (handy in dev, or to show state):

```js
const { app } = require("electron");
const path = require("path");

app.whenReady().then(() => {
  // macOS only — app.dock is undefined elsewhere
  if (app.dock) {
    app.dock.setIcon(path.join(__dirname, "..", "assets", "icon.png"));
  }
});
```

- Use a large square PNG (512×512 or 1024×1024). macOS downscales; a small icon looks blurry.
- The **packaged** icon (what shows before your JS runs, and in Finder) is set separately in `electron-builder` config — see Step 5. `setIcon` only affects the running Dock tile.

## Step 2 — Hide from the Dock (menu-bar-only / Mode B)

Two ways. They differ in *when* the icon disappears.

**Runtime (flexible, can toggle):**
```js
app.whenReady().then(() => {
  if (app.dock) app.dock.hide();   // remove the Dock icon now
  // app.dock.show();              // bring it back later if you want
});
```
`app.dock.hide()` is equivalent to `app.setActivationPolicy('accessory')`. Note: while hidden/accessory, the app can't be the "active" app in the normal way — a window you `show()` may open behind the frontmatter app. Call `win.show()` then `app.focus({ steal: true })` (or `win.setAlwaysOnTop`) if you need it up front.

**Declarative (hidden from the very first frame, no Dock flash):**
Set `LSUIElement` in the packaged `Info.plist`. With electron-builder:
```json
// package.json -> "build"
"mac": {
  "extendInfo": { "LSUIElement": true }
}
```
Prefer `LSUIElement` for a true "menu-bar app" so the icon never flashes on launch. Use `app.dock.hide()` when you want to toggle Dock presence at runtime.

> If you hide the Dock icon you MUST give the user another way to reach the app — a **Tray** (Step 3). Otherwise there is no way to quit or reopen it.

## Step 3 — Menu-bar Tray (pairs with Dock)

```js
const { Tray, Menu, nativeImage } = require("electron");

function buildTray() {
  const icon = nativeImage
    .createFromPath(path.join(__dirname, "..", "assets", "icon.png"))
    .resize({ width: 16, height: 16 }); // menu-bar icons are tiny
  const tray = new Tray(icon);
  tray.setToolTip("producktive");
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: "Show home", click: () => showMainWindow() },
    { type: "separator" },
    { label: "Quit", click: () => app.quit() },
  ]));
  return tray; // keep a reference! a GC'd Tray disappears from the menu bar
}
```
Gotcha: **store the Tray in a long-lived variable** (module scope). If it's garbage-collected the menu-bar icon vanishes.

## Step 4 — Dock click reopens the window

Clicking the Dock icon of a running app fires `activate`. Without handling it, clicking the Dock does nothing once your windows are closed.

```js
app.on("activate", () => {
  if (mainWin && !mainWin.isDestroyed()) mainWin.show();
  else mainWin = createMainWindow();
});
```

Pair this with a `window-all-closed` that does **not** quit, so closing the window leaves the app alive in the Dock/menu bar:
```js
// default Electron quits on macOS otherwise
app.on("window-all-closed", () => { /* stay resident in Dock + menu bar */ });
```

## Step 5 — Bounce for attention + badge count (optional)

```js
if (app.dock) {
  const id = app.dock.bounce("informational"); // or "critical" (bounces until focused)
  // app.dock.cancelBounce(id);
  app.dock.setBadge("3");   // red badge, e.g. unread count
  app.dock.setBadge("");    // clear
}
```
Use `"critical"` sparingly — it bounces until the user focuses the app.

## Step 6 — Desktop-pet trap: don't spawn a SECOND Dock icon

A pet/overlay app has two windows: the framed home window **and** a full-screen transparent overlay the character is drawn in. You want **one** Dock icon (or zero, in menu-bar mode) — not one per window.

- The overlay window must set **`skipTaskbar: true`** and be `frame: false`, `transparent: true`, `focusable: false`. It then rides the app's single Dock entry instead of registering its own.
- Add a **single-instance lock** so relaunching (double-clicking the Dock icon while running) focuses the existing app instead of starting a second one:
```js
if (!app.requestSingleInstanceLock()) app.quit();
```

This is exactly producktive's shape: one Dock icon for the app, a `skipTaskbar` transparent overlay for the duck, and a Tray for controls.

## Step 7 — Packaging the icon (electron-builder)

```json
// package.json -> "build" -> "mac"
"mac": {
  "icon": "assets/icon.icns",              // Finder + default Dock icon
  "category": "public.app-category.productivity"
}
```
- Ship an `.icns` (or a 1024×1024 `.png` electron-builder converts). This is the icon shown **before** your JS runs.
- `app.dock.setIcon()` (Step 1) overrides it only while running.

## Verify checklist

- [ ] Every `app.dock.*` call is guarded with `if (app.dock)` (no crash on Win/Linux).
- [ ] Launch → correct Dock icon (no default Electron icon flash).
- [ ] If menu-bar-only: no Dock icon appears, and the Tray can quit/reopen the app.
- [ ] Close the window → app stays alive; clicking the Dock icon reopens it (`activate`).
- [ ] Only **one** Dock icon exists even with the overlay window open.
- [ ] Relaunching while running focuses the existing instance (single-instance lock).

## Reference

`references/producktive-example.md` — the annotated real `main.js` / `window.js` Dock wiring from the producktive desktop pet (Mode C: Dock + Tray + transparent overlay).
