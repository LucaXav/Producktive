// App entry. Opens the home/setup window, launches the duck overlay on start,
// tracks active time during the session, and rewards a grown pond on finish.
const { app, ipcMain, Tray, Menu, nativeImage } = require("electron");
const path = require("path");
const { createPetWindow } = require("./window");
const { createSetupWindow } = require("./setup-window");
const store = require("./store");

let petWin = null;
let homeWin = null;
let tray = null;
let sessionActive = 0; // seconds of active (mouse-moving) time this session
const settings = store.load();

if (!app.requestSingleInstanceLock()) app.quit();

function sendConfig() {
  petWin.webContents.send("pet-config", {
    soundOn: settings.soundOn,
    cleanMode: settings.cleanMode,
    idleSeconds: settings.idleSeconds,
    corner: settings.corner,
  });
}

function startSession(next) {
  Object.assign(settings, next);
  store.save(settings);
  sessionActive = 0;
  sendConfig();
  petWin.showInactive(); // show without stealing focus
  if (homeWin) homeWin.hide();
}

function finishSession() {
  const minutes = Math.round(sessionActive / 60);
  const plants = Math.max(minutes >= 2 ? 1 : 0, Math.floor(minutes / 5));
  settings.garden += plants;
  settings.totalFocusMinutes += minutes;
  store.save(settings);

  petWin.webContents.send("celebrate");
  setTimeout(() => {
    petWin.hide();
    if (!homeWin || homeWin.isDestroyed()) homeWin = createSetupWindow();
    homeWin.show();
    homeWin.webContents.send("home:celebrate", { minutes, plants, garden: settings.garden });
  }, 1400);
}

function buildTray() {
  const icon = nativeImage
    .createFromPath(path.join(__dirname, "..", "assets", "duck", "icon.png"))
    .resize({ width: 15, height: 15 });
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
  // keep the app in the Dock so it's easy to find and reopen
  if (app.dock) app.dock.setIcon(path.join(__dirname, "..", "assets", "duck", "icon.png"));

  // register IPC before creating windows so the home renderer's getState resolves
  ipcMain.handle("home:getState", () => ({
    idleSeconds: settings.idleSeconds,
    soundOn: settings.soundOn,
    cleanMode: settings.cleanMode,
    corner: settings.corner,
    garden: settings.garden,
    totalFocusMinutes: settings.totalFocusMinutes,
  }));
  ipcMain.on("home:start", (_e, next) => startSession(next));
  ipcMain.on("home:finish", () => finishSession());
  ipcMain.on("session-active", (_e, sec) => (sessionActive = sec));
  ipcMain.on("set-ignore-mouse", (_e, ignore) => {
    if (petWin && !petWin.isDestroyed()) petWin.setIgnoreMouseEvents(ignore, { forward: true });
  });

  petWin = createPetWindow();
  petWin.setAlwaysOnTop(true, "screen-saver");
  homeWin = createSetupWindow();
  buildTray();
});

app.on("window-all-closed", () => {}); // lives in the menu bar + dock
app.on("activate", () => { if (homeWin && !homeWin.isDestroyed()) homeWin.show(); }); // dock click reopens the pond
