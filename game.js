// Spanish plates only use these 20 consonants (no vowels, Ñ or Q).
const LETTERS = "BCDFGHJKLMNPRSTVWXYZ";
// Each letter is worth its position in the alphabet: A = 1, B = 2 ... Z = 26. Ñ, CH and LL are not
// counted (so P is 16, not 17), and A never appears because plates have no vowels.
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LETTER_VALUES = Object.fromEntries([...LETTERS].map((letter) => [letter, ALPHABET.indexOf(letter) + 1]));
const SYMBOLS = { "+": "+", "-": "−", "*": "×", "/": "÷" };
const UNSOLVABLE_RATE = 0.1; // share of digits-only plates with no solution
const NODE_CAP = 400000;     // solver safety limit (7-number searches can be huge)

let useLetters = false; // "Use letters" checkbox: add the 3 letter values (7 numbers in total)

let revealed = [];    // solution steps shown after "Give up" / wrong "Impossible"
let locked = false;   // true once the round is over (revealed / claimed)

let plate = { digits: [], letters: [], values: [], labels: [], withLetters: false };
let pool = [];        // current numbers: [{ id, value, label }] (label = plate letter, or null)
let stack = [];       // snapshots for undo: [{ pool, history }]
let history = [];     // steps taken: [{ a, b, sym, result }], a/b = { value, label }
let won = false;      // true once the player has reached 0
let startedAt = 0;    // performance.now() when this plate appeared (Reset does not restart it)
let solveMs = 0;      // time from the plate appearing to reaching 0
let selectedA = null; // id of first selected tile
let selectedOp = null;
let nextId = 0;
let animateId = null; // id of the tile just created by a combine; render() plays its effect once
let message = { key: "", type: "", vars: {} }; // key = translation key, so it follows a language switch

// Returns the result, or null if the operation is not allowed.
function applyOp(a, op, b) {
  if (op === "+") return a + b;
  if (op === "-") return a - b;
  if (op === "*") return a * b;
  if (op === "/") return b !== 0 && a % b === 0 ? a / b : null;
  return null;
}

// Finds a way to reach 0 using every number exactly once.
// Returns a list of step strings (e.g. "4 × 2 = 8"), or null if none was found
// (impossible, or the node cap was hit).
function findSolution(values, cap = Infinity) {
  const failed = new Set(); // states (sorted numbers) already known to be dead ends
  let nodes = 0;

  function search(vals) {
    if (vals.length === 1) return vals[0] === 0 ? [] : null;
    const key = vals.slice().sort((a, b) => a - b).join(",");
    if (failed.has(key)) return null;
    if (++nodes > cap) return null;

    const tried = new Set(); // identical pairs of values only need trying once
    for (let i = 0; i < vals.length; i++) {
      for (let j = i + 1; j < vals.length; j++) {
        const a = vals[i];
        const b = vals[j];
        const pairKey = a < b ? `${a},${b}` : `${b},${a}`;
        if (tried.has(pairKey)) continue;
        tried.add(pairKey);

        const rest = vals.filter((_, k) => k !== i && k !== j);
        // + and × are symmetric, so one order is enough; − and ÷ need both.
        const options = [["+", a, b], ["*", a, b], ["-", a, b], ["-", b, a], ["/", a, b], ["/", b, a]];
        for (const [op, x, y] of options) {
          const r = applyOp(x, op, y);
          if (r === null) continue;
          if (r === 0 && vals.length > 2) continue; // 0 is only allowed as the final result
          const tail = search([...rest, r]);
          if (tail) return [`${x} ${SYMBOLS[op]} ${y} = ${r}`, ...tail];
        }
      }
    }
    failed.add(key);
    return null;
  }

  return search(values);
}

const solvable = (values) => findSolution(values) !== null;

const rand = (n) => Math.floor(Math.random() * n);

function randomPlate() {
  return {
    digits: Array.from({ length: 4 }, () => 1 + rand(9)),
    letters: Array.from({ length: 3 }, () => LETTERS[rand(LETTERS.length)]),
  };
}

function newPlate() {
  let p, values, solution;
  if (useLetters) {
    // 7 numbers: plates with no solution practically don't exist, so just re-roll them.
    do {
      p = randomPlate();
      values = [...p.digits, ...p.letters.map((l) => LETTER_VALUES[l])];
      solution = findSolution(values, NODE_CAP);
    } while (solution === null);
  } else {
    // Some digits-only plates are deliberately impossible, so "Impossible" is a real choice.
    const wantSolvable = Math.random() >= UNSOLVABLE_RATE;
    do {
      p = randomPlate();
      values = p.digits;
      solution = findSolution(values);
    } while ((solution !== null) !== wantSolvable);
  }
  // labels[i] = the plate letter behind values[i], or null for a digit
  const labels = values.map((_, i) => (i < 4 ? null : p.letters[i - 4]));
  plate = { ...p, values, labels, solution, withLetters: useLetters };
  startedAt = performance.now(); // the clock runs from the moment the plate is shown
  resetGame();
}

function resetGame() {
  pool = plate.values.map((value, i) => ({ id: nextId++, value, label: plate.labels[i] }));
  stack = [];
  history = [];
  won = false;
  revealed = [];
  locked = false;
  selectedA = null;
  selectedOp = null;
  setMessage("", "");
  render();
}

// "Impossible" button: the player claims there is no solution.
function claimImpossible() {
  if (locked) return;
  locked = true;
  if (plate.solution === null) {
    setMessage("msgImpossibleRight", "win");
  } else {
    revealed = plate.solution;
    setMessage("msgImpossibleWrong", "error");
  }
  render();
}

// "Give up" button: reveal the answer (or confirm there is none).
function giveUp() {
  if (locked) return;
  locked = true;
  if (plate.solution === null) {
    setMessage("msgGiveUpNone", "");
  } else {
    revealed = plate.solution;
    setMessage("msgGiveUpSolution", "");
  }
  render();
}

// key: a key from STRINGS in i18n.js ("" = no message); vars fill its {placeholders}
function setMessage(key, type, vars = {}) {
  message = { key, type, vars };
}

// Turns a solver step like "4 × 2 = 8" into the same shape as a played step.
function parseStep(text) {
  const m = text.match(/^(-?\d+) (.) (-?\d+) = (-?\d+)$/);
  return { a: { value: +m[1], label: null }, sym: m[2], b: { value: +m[3], label: null }, result: +m[4] };
}

function onTile(id) {
  if (locked) return;
  if (selectedA === null) {
    selectedA = id;
  } else if (selectedA === id) {
    selectedA = null; // deselect
  } else if (selectedOp === null) {
    selectedA = id; // no operator yet: change first tile
  } else {
    compute(selectedA, selectedOp, id);
    return;
  }
  render();
}

function onOp(op) {
  if (locked) return;
  selectedOp = selectedOp === op ? null : op;
  setMessage("", "");
  render();
}

function compute(idA, op, idB) {
  const a = pool.find((t) => t.id === idA);
  const b = pool.find((t) => t.id === idB);
  const result = applyOp(a.value, op, b.value);

  // 0 is only allowed as the very last result (otherwise "x − x = 0, then × everything" is too easy)
  const makesEarlyZero = result === 0 && pool.length > 2;

  if (result === null || makesEarlyZero) {
    setMessage(
      makesEarlyZero ? "msgNoZero" : b.value === 0 ? "msgDivZero" : "msgExact",
      "error",
    );
    selectedA = null;
    selectedOp = null;
    render();
    return;
  }

  stack.push({ pool: pool.slice(), history: history.slice() });
  pool = pool.filter((t) => t.id !== idA && t.id !== idB);
  animateId = nextId;
  pool.push({ id: nextId++, value: result, label: null });
  history.push({
    a: { value: a.value, label: a.label },
    b: { value: b.value, label: b.label },
    sym: SYMBOLS[op],
    result,
  });
  selectedA = null;
  selectedOp = null;

  if (pool.length === 1) {
    if (pool[0].value === 0) {
      locked = true;
      won = true;
      solveMs = performance.now() - startedAt; // fixed here, not when Share is pressed
      setMessage("msgWin", "win");
    } else setMessage("msgEnded", "error", { n: pool[0].value });
  } else {
    setMessage("", "");
  }
  render();
}

function undo() {
  if (locked) return;
  const last = stack.pop();
  if (!last) return;
  pool = last.pool;
  history = last.history;
  selectedA = null;
  selectedOp = null;
  setMessage("", "");
  render();
}

const tileEls = new Map(); // tile id -> its button, kept between redraws so a running effect isn't cut off

function makeTile(t) {
  const btn = document.createElement("button");
  btn.className = "tile" + (t.label ? " tile-letter" : "");
  btn.textContent = t.value;
  if (t.label) {
    const badge = document.createElement("span");
    badge.className = "tile-badge";
    badge.textContent = t.label;
    btn.appendChild(badge);
  }
  btn.addEventListener("click", () => onTile(t.id));
  // The pop-in effect is a CSS animation; drop its class when it ends
  btn.addEventListener("animationend", () => btn.classList.remove("tile-new"));
  return btn;
}

// Redraws the tiles WITHOUT rebuilding the ones that stay. Rebuilding every tile on each click
// (e.g. selecting the next number) would cancel the new tile's effect half-way through.
function renderBoard() {
  const board = document.getElementById("board");
  const live = new Set(pool.map((t) => t.id));
  for (const [id, el] of tileEls) {
    if (!live.has(id)) { el.remove(); tileEls.delete(id); }
  }
  let cursor = board.firstChild; // walks the existing tiles; only out-of-place ones get moved
  pool.forEach((t) => {
    let el = tileEls.get(t.id);
    if (!el) {
      el = makeTile(t);
      if (t.id === animateId) el.classList.add("tile-new"); // new result: play the effect once
      tileEls.set(t.id, el);
    }
    el.classList.toggle("selected", t.id === selectedA);
    if (el === cursor) cursor = cursor.nextSibling;
    else board.insertBefore(el, cursor);
  });
  animateId = null;
}

function render() {
  document.getElementById("plate-digits").textContent = plate.digits.join("");

  // Each plate letter shows its value underneath (visible only in "Use letters" mode).
  const lettersEl = document.getElementById("plate-letters");
  lettersEl.innerHTML = "";
  plate.letters.forEach((letter) => {
    const el = document.createElement("span");
    el.className = "plate-letter";
    el.textContent = letter;
    const value = document.createElement("span");
    value.className = "plate-letter-value";
    value.textContent = LETTER_VALUES[letter];
    el.appendChild(value);
    lettersEl.appendChild(el);
  });
  document.querySelector(".game").classList.toggle("letters-on", plate.withLetters);

  renderBoard();

  document.querySelectorAll(".op").forEach((btn) => {
    btn.classList.toggle("selected", btn.dataset.op === selectedOp);
  });

  const msg = document.getElementById("message");
  msg.textContent = message.key ? t(message.key, message.vars) : "";
  msg.className = "message" + (message.type ? " " + message.type : "");

  renderSteps("history", history, { winLast: won });
  renderSteps("solution", revealed.map(parseStep), { shown: true });
  document.getElementById("solution-box").hidden = revealed.length === 0;

  // After a win: the time taken and the Share button
  document.getElementById("result").hidden = !won;
  document.getElementById("solve-time").textContent = won ? `⏱️ ${t("timeLabel")}: ${formatTime(solveMs)}` : "";

  ["undo", "impossible", "giveup"].forEach((id) => {
    document.getElementById(id).disabled = locked;
  });
  // With 7 numbers there is practically always a solution, so there is nothing to claim.
  document.getElementById("impossible").hidden = plate.withLetters;
}

// One number as a small tile-like chip. Numbers that came from a plate letter keep their badge.
function makeChip(n, extraClass = "") {
  const chip = document.createElement("span");
  chip.className = "chip" + (n.label ? " chip-letter" : "") + (extraClass ? " " + extraClass : "");
  chip.textContent = n.value;
  if (n.label) {
    const badge = document.createElement("span");
    badge.className = "chip-badge";
    badge.textContent = n.label;
    chip.appendChild(badge);
  }
  return chip;
}

function makeText(className, text) {
  const el = document.createElement("span");
  el.className = className;
  el.textContent = text;
  return el;
}

// Draws steps as rows of chips:  1.  [4] × [2] = [8]
// shown: the app is showing the solution (not the player's own steps)
// winLast: highlight the final 0 of a winning game
function renderSteps(id, steps, { shown = false, winLast = false } = {}) {
  const list = document.getElementById(id);
  list.innerHTML = "";
  steps.forEach((s, i) => {
    const li = document.createElement("li");
    li.className = "step";
    li.setAttribute("aria-label", t("stepAria", {
      i: i + 1,
      text: `${s.a.value} ${s.sym} ${s.b.value} = ${s.result}`,
    }));
    const resultClass = "chip-result" + (shown ? " chip-shown" : "")
      + (winLast && i === steps.length - 1 ? " chip-win" : "");
    li.append(
      makeText("step-index", i + 1),
      makeChip(s.a),
      makeText("step-op", s.sym),
      makeChip(s.b),
      makeText("step-op", "="),
      makeChip({ value: s.result, label: null }, resultClass),
    );
    list.appendChild(li);
  });
}

// 83000 ms -> "1:23", 5000 -> "0:05", 3723000 -> "1:02:03"
function formatTime(ms) {
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const ss = String(total % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

// ---------- Share ----------
function shareText() {
  const mode = plate.withLetters ? " " + t("shareLetters") : "";
  const lines = [
    `${t("title")} ${plate.digits.join("")} ${plate.letters.join("")}${mode} ✅ · ⏱️ ${formatTime(solveMs)}`,
    t("shareInvite"),
  ];
  // Add the game's address only when it is a real web page (not a local file)
  if (/^https?:/.test(location.href)) lines.push(location.href.split("#")[0]);
  return lines.join("\n");
}

async function shareResult() {
  const text = shareText();
  const btn = document.getElementById("share");
  const flash = (label) => {
    btn.textContent = label;
    setTimeout(() => { btn.textContent = t("share"); }, 1500);
  };
  try {
    // Phones: the native share sheet. Everywhere else: copy to the clipboard.
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      await navigator.share({ text });
      return;
    }
    await navigator.clipboard.writeText(text);
    flash(t("copied"));
  } catch (e) {
    if (e && e.name === "AbortError") return; // the player closed the share sheet
    try {
      // Older browsers / insecure pages: copy through a temporary text box
      const box = document.createElement("textarea");
      box.value = text;
      box.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(box);
      box.select();
      const ok = document.execCommand("copy");
      box.remove();
      if (ok) { flash(t("copied")); return; }
    } catch (e2) { /* fall through */ }
    window.prompt(t("copyPrompt"), text);
  }
}

document.querySelectorAll(".op").forEach((btn) => {
  btn.addEventListener("click", () => onOp(btn.dataset.op));
});
document.getElementById("undo").addEventListener("click", undo);
document.getElementById("impossible").addEventListener("click", claimImpossible);
document.getElementById("giveup").addEventListener("click", giveUp);
document.getElementById("share").addEventListener("click", shareResult);
document.getElementById("reset").addEventListener("click", resetGame);
document.getElementById("new").addEventListener("click", newPlate);

// ---------- "Use letters" option (remembered) ----------
const lettersBox = document.getElementById("use-letters");

try { useLetters = localStorage.getItem("useLetters") === "1"; } catch (e) { /* storage unavailable */ }
lettersBox.checked = useLetters;

lettersBox.addEventListener("change", () => {
  useLetters = lettersBox.checked;
  try { localStorage.setItem("useLetters", useLetters ? "1" : "0"); } catch (e) { /* storage unavailable */ }
  newPlate();
});

// Reference table of letter values inside the Instructions
const tableEl = document.getElementById("letter-table");
Object.entries(LETTER_VALUES).forEach(([letter, value]) => {
  const chip = document.createElement("span");
  chip.className = "letter-chip";
  chip.innerHTML = `<b>${letter}</b> ${value}`;
  tableEl.appendChild(chip);
});

// ---------- Instructions: tap to open/close (hover still works on desktop) ----------
const help = document.querySelector(".help");
document.getElementById("help").addEventListener("click", () => help.classList.toggle("open"));
document.addEventListener("click", (e) => {
  if (!help.contains(e.target)) help.classList.remove("open");
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") help.classList.remove("open");
});

// ---------- Theme (system default, manual toggle remembered) ----------
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

function currentTheme() {
  return document.documentElement.dataset.theme || (systemDark.matches ? "dark" : "light");
}

function updateToggle() {
  // Shows the theme you would switch TO.
  document.getElementById("theme-toggle").textContent = currentTheme() === "dark" ? "☀️" : "🌙";
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem("theme", theme); } catch (e) { /* storage unavailable */ }
  updateToggle();
}

try {
  const saved = localStorage.getItem("theme");
  if (saved === "light" || saved === "dark") document.documentElement.dataset.theme = saved;
} catch (e) { /* storage unavailable */ }

document.getElementById("theme-toggle").addEventListener("click", () => {
  setTheme(currentTheme() === "dark" ? "light" : "dark");
});
systemDark.addEventListener("change", updateToggle);
updateToggle();

// ---------- Language (browser language by default, toggle remembered) ----------
document.getElementById("lang-toggle").addEventListener("click", () => {
  setLanguage(lang === "en" ? "es" : "en");
  render(); // refreshes the texts built in code (current message, step labels)
});
applyLanguage();

newPlate();
