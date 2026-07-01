// Tiny JSON settings store in the app's userData dir. No dependency.
const { app } = require("electron");
const fs = require("fs");
const path = require("path");

const FILE = path.join(app.getPath("userData"), "producktive-settings.json");

const DEFAULTS = {
  idleSeconds: 300, // get grumpy after 5 minutes with no mouse movement
  cleanMode: false, // false = the duck is allowed to swear at you
  soundOn: true,
  corner: "br", // tl | tr | bl | br
  garden: 0, // plants grown across all productive sessions
  totalFocusMinutes: 0,
};

function load() {
  try {
    return { ...DEFAULTS, ...JSON.parse(fs.readFileSync(FILE, "utf8")) };
  } catch {
    return { ...DEFAULTS };
  }
}

function save(settings) {
  try {
    fs.writeFileSync(FILE, JSON.stringify(settings, null, 2));
  } catch {
    /* ignore write errors, keep running with in-memory settings */
  }
}

module.exports = { load, save, DEFAULTS };
