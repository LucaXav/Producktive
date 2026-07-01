# producktive 🦆

A watercolor duck that lives in the corner of your screen, hangs out doing cute things, and keeps you on task. Stay active and your duck's pond grows. Let your mouse go still for too long and the duck gets angry, growls, and swears at you to get back to work.

It is a desktop pet, not a window: a transparent, always-on-top, click-through overlay. The duck stays put in its corner and never gets in your way.

## How it works

- **Launch screen.** When you open producktive, a home window lets you set how long you can sit idle before it gets grumpy (a slider, 1 to 30 min), toggle sound and swearing, and see your duck's pond. Hit **Start focusing**.
- **It chills in the corner** and rotates through small in-place activities: chilling, fishing, working, sleeping, cycling, waddling, coffee, stretching.
- **It catches you slacking.** If your mouse doesn't move for your chosen grace time, it flips to angry, **growls** (a synthesized growl), and **scolds you** with a speech bubble. The longer you're gone, the more it nags. Move the mouse and it calms down.
- **It rewards you.** When you finish a session (menu bar -> Finish session), the longer you stayed locked in, the more your duck's pond grows. Lily pads fill in the water over time.

## Controls

The duck lives in the macOS menu bar:

- **Finish session 🎁** - end the session and collect your pond reward
- **Show home** - reopen the setup / pond window
- **Quit**

Click the duck to switch its activity, or drag it anywhere on screen.

## Built with

- **Electron** for the transparent, frameless, always-on-top, click-through overlay (clicks pass through everywhere except the duck).
- **Watercolor duck clips** preloaded and stacked; switching activity just toggles which clip is visible and playing (no source swap, so no flash).
- **Renderer-side idle detection** off real mouse movement (the overlay receives forwarded `mousemove` globally), so "you haven't moved your mouse in N minutes" is exact.
- **A procedural growl** synthesized with the Web Audio API (no audio file to ship).
- **JSON in userData** for settings and the persistent pond.

## Project layout

```
electron/
  main.js          app entry: home window + pet overlay + tray + reward flow
  window.js        transparent always-on-top overlay config
  setup-window.js  the framed home / setup window
  store.js         settings + pond persistence (JSON in userData)
  preload.js       pet overlay IPC bridge
  setup-preload.js home window IPC bridge
renderer/
  index.html       the duck clips + speech bubble
  duck.js          activity rotation, idle -> angry, session reporting
  lines.js         what the duck says (spicy + clean sets)
  sound.js         the synthesized growl
  styles.css       overlay + bubble styles
  setup.html/.css/.js   the home window: slider, toggles, pond, win screen
assets/duck/       the watercolor activity clips + tray icon + pond art
```

## Run it

```bash
npm install
npm start          # the home window opens; pick your settings and start
```

Package a macOS app:

```bash
npm run dist       # electron-builder -> dist/
```

## Bundled skill

producktive ships with an agent skill that teaches how one part of it is built:

- [`skills/electron-dock-setup`](skills/electron-dock-setup/SKILL.md) — set up and
  control how an Electron app appears in the macOS Dock (custom icon, menu-bar-only
  mode, Dock-click-to-reopen, bounce/badge, and keeping a transparent overlay from
  spawning a second Dock icon). Grounded in producktive's own `main.js` / `window.js`.

Drop the `skills/` folder into a Claude Code `skills/` directory (or plug it into an
open-source skills collection) to use it.

## License

MIT. See [LICENSE](LICENSE).
