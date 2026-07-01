// What the duck says. SPICY is the default (it swears at you); CLEAN is the
// tray toggle. Lines escalate the longer you stay gone. Kept funny, not cruel.
export const SCOLD = {
  spicy: [
    "HEY. Get back to work.",
    "Quit doom-scrolling, you potato.",
    "Five minutes of nothing? Move your ass.",
    "Put the damn phone down.",
    "I will whack you with this ruler. Work.",
    "Oh we're just vibing now? Hell no. Focus.",
    "Your to-do list is laughing at you. So am I.",
    "Stop scrolling and do the thing, dammit.",
  ],
  clean: [
    "Hey. Back to work.",
    "Quit doom-scrolling, friend.",
    "Five minutes of nothing? Let's move.",
    "Put the phone down.",
    "Ruler's up. Get to it.",
    "We don't vibe on company time. Focus.",
    "Your to-do list misses you.",
    "Stop scrolling and do the thing.",
  ],
};

// Said when you come back from being away.
export const RELIEF = [
  "There you are. Good.",
  "Finally. Now we work.",
  "Welcome back. Don't do that again.",
];

// Said when you click/poke the duck.
export const POKE = [
  "I'm watching you.",
  "Yes? Working, I hope.",
  "Boop. Now focus.",
  "Pet me later. Work now.",
];

export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
