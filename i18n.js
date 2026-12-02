// Texts in both languages. {name} marks a value filled in at runtime.
// HTML elements are translated through data attributes (see applyLanguage):
//   data-i18n="key"        -> textContent
//   data-i18n-html="key"   -> innerHTML (for texts with <strong>)
//   data-i18n-aria="key"   -> aria-label
const STRINGS = {
  en: {
    title: "Plate Zero",
    pageTitle: "Plate Zero: number game with Spanish licence plates",
    subtitle: "Combine the numbers with + − × ÷ to reach exactly 0.",
    useLetters: "Use letters",
    useLettersHint: "(harder: +3 numbers)",

    undo: "Undo",
    reset: "Reset",
    newPlate: "New plate",
    impossible: "Impossible!",
    giveUp: "Give up",
    instructions: "Instructions",
    share: "Share",
    copied: "Copied!",
    copyPrompt: "Copy your result:",

    helpTitle: "How to play",
    help1: "<strong>Goal:</strong> end with exactly <strong>0</strong>.",
    help2: "You must use <strong>every number</strong> (the 4 digits), and each one <strong>only once</strong>.",
    help3: "Numbers can be combined in <strong>any order</strong>, not just neighbours.",
    help4: "Click a number, then an operator (+ − × ÷), then a second number. Both are replaced by the result, which you can keep combining.",
    help5: "<strong>Division must be exact</strong> (a whole number). 7 ÷ 2 is not allowed, and you can't divide by 0.",
    help6: "Results may be negative along the way, but <strong>0 is only allowed as the final result</strong>. You can't make a 0 earlier (like 1 − 1), so the last step is always two equal numbers subtracted.",
    help7: "<strong>Use letters</strong> adds the 3 plate letters as numbers: each is worth its position in the alphabet (A = 1, B = 2, C = 3…), not counting Ñ, CH or LL. You then use <strong>7 numbers</strong> in total, and there is always a solution.",
    help8: "Some plates have <strong>no solution</strong>. If you think so, press <strong>Impossible!</strong>. If you're right you win, if you're wrong the solution is shown.",
    help9: "<strong>Give up</strong> shows a solution (or confirms there isn't one).",
    help10: "<strong>Undo</strong> goes back one step, <strong>Reset</strong> restarts the plate.",
    helpExample: "Example: 4 8 2 1 → 4 × 2 = 8, 8 ÷ 8 = 1, 1 − 1 = 0",
    letterValues: "Letter values",
    alphabetNote: "Position in the alphabet: A = 1 … Z = 26, not counting Ñ, CH or LL. Plates only use 20 consonants (no vowels, Ñ or Q), so A never appears: B is 2 and Z is 26.",

    aboutTitle: "Matrícula Cero, the number game with Spanish licence plates",
    aboutP1: "Matrícula Cero is a mental arithmetic game built around Spanish licence plates. Each round gives you a plate, for example 4821 BCD, and your goal is to combine its four numbers with addition, subtraction, multiplication and division until you reach exactly 0.",
    aboutP2: "You must use every number once, divisions have to be exact, and 0 can only appear in the last step. Some plates have no solution: if you suspect that, press “Impossible!”.",
    aboutP3: "Want more of a challenge? Turn on “Use letters” and the three letters of the plate count as numbers too (A = 1, B = 2…). When you solve it, share your time with your friends.",

    solution: "Solution",
    yourSteps: "Your steps",
    numbers: "Numbers",
    operations: "Operations",
    themeAria: "Switch between light and dark mode",
    langAria: "Switch language",
    stepAria: "Step {i}: {text}",

    msgExact: "Division must be exact.",
    msgDivZero: "Cannot divide by zero.",
    msgNoZero: "0 is only allowed as the final result.",
    msgWin: "You win! You reached 0.",
    msgEnded: "Ended with {n}, not 0. Undo or reset.",
    msgImpossibleRight: "Correct! There is no way to reach 0 under the rules.",
    msgImpossibleWrong: "Wrong, there is a solution:",
    msgGiveUpNone: "No solution exists for this plate under the rules.",
    msgGiveUpSolution: "One possible solution:",

    timeLabel: "Time",
    shareLetters: "(+letters)",
    shareInvite: "Can you reach 0 too?",
  },

  es: {
    title: "Matrícula Cero",
    pageTitle: "Matrícula Cero: juego de números con matrículas españolas",
    subtitle: "Combina los números con + − × ÷ para llegar exactamente a 0.",
    useLetters: "Usar letras",
    useLettersHint: "(más difícil: +3 números)",

    undo: "Deshacer",
    reset: "Reiniciar",
    newPlate: "Nueva matrícula",
    impossible: "¡Imposible!",
    giveUp: "Rendirse",
    instructions: "Instrucciones",
    share: "Compartir",
    copied: "¡Copiado!",
    copyPrompt: "Copia tu resultado:",

    helpTitle: "Cómo se juega",
    help1: "<strong>Objetivo:</strong> terminar exactamente en <strong>0</strong>.",
    help2: "Debes usar <strong>todos los números</strong> (los 4 dígitos), y cada uno <strong>una sola vez</strong>.",
    help3: "Puedes combinar los números en <strong>cualquier orden</strong>, no solo los vecinos.",
    help4: "Pulsa un número, luego un operador (+ − × ÷) y después otro número. Ambos se sustituyen por el resultado, que puedes seguir combinando.",
    help5: "<strong>La división debe ser exacta</strong> (un número entero). 7 ÷ 2 no está permitido, y no se puede dividir entre 0.",
    help6: "Los resultados pueden ser negativos por el camino, pero <strong>el 0 solo se permite como resultado final</strong>. No puedes hacer un 0 antes (como 1 − 1), así que el último paso siempre es restar dos números iguales.",
    help7: "<strong>Usar letras</strong> añade las 3 letras de la matrícula como números: cada una vale su posición en el alfabeto (A = 1, B = 2, C = 3…), sin contar Ñ, CH ni LL. Entonces usas <strong>7 números</strong> en total, y siempre hay solución.",
    help8: "Algunas matrículas <strong>no tienen solución</strong>. Si crees que es así, pulsa <strong>¡Imposible!</strong>. Si aciertas, ganas; si te equivocas, se muestra la solución.",
    help9: "<strong>Rendirse</strong> muestra una solución (o confirma que no hay ninguna).",
    help10: "<strong>Deshacer</strong> vuelve un paso atrás, <strong>Reiniciar</strong> empieza de nuevo la matrícula.",
    helpExample: "Ejemplo: 4 8 2 1 → 4 × 2 = 8, 8 ÷ 8 = 1, 1 − 1 = 0",
    letterValues: "Valor de las letras",
    alphabetNote: "Posición en el alfabeto: A = 1 … Z = 26, sin contar Ñ, CH ni LL. Las matrículas solo usan 20 consonantes (sin vocales, Ñ ni Q), así que la A no aparece: la B vale 2 y la Z vale 26.",

    aboutTitle: "Matrícula Cero, el juego de números con matrículas españolas",
    aboutP1: "Matrícula Cero es un juego de cálculo mental con matrículas españolas. Cada partida te da una matrícula, por ejemplo 4821 BCD, y tu objetivo es combinar sus cuatro números con sumas, restas, multiplicaciones y divisiones hasta llegar exactamente a 0.",
    aboutP2: "Debes usar todos los números una sola vez, las divisiones tienen que ser exactas y el 0 solo puede aparecer en el último paso. Algunas matrículas no tienen solución: si lo sospechas, pulsa «¡Imposible!».",
    aboutP3: "¿Quieres más reto? Activa «Usar letras» y las tres letras de la matrícula también cuentan como números (A = 1, B = 2…). Cuando lo consigas, comparte tu tiempo con tus amigos.",

    solution: "Solución",
    yourSteps: "Tus pasos",
    numbers: "Números",
    operations: "Operaciones",
    themeAria: "Cambiar entre modo claro y oscuro",
    langAria: "Cambiar idioma",
    stepAria: "Paso {i}: {text}",

    msgExact: "La división debe ser exacta.",
    msgDivZero: "No se puede dividir entre cero.",
    msgNoZero: "El 0 solo se permite como resultado final.",
    msgWin: "¡Has ganado! Has llegado a 0.",
    msgEnded: "Has terminado con {n}, no con 0. Deshaz o reinicia.",
    msgImpossibleRight: "¡Correcto! No hay forma de llegar a 0 con estas reglas.",
    msgImpossibleWrong: "Incorrecto, hay una solución:",
    msgGiveUpNone: "Esta matrícula no tiene solución con estas reglas.",
    msgGiveUpSolution: "Una posible solución:",

    timeLabel: "Tiempo",
    shareLetters: "(+letras)",
    shareInvite: "¿Y tú, puedes sacar el 0?",
  },
};

// Spanish is the default language (the game is published for the Spanish market).
// Only an explicit choice with the ES | EN switch, remembered in the browser, changes it.
const DEFAULT_LANG = "es";

function detectLanguage() {
  try {
    const saved = localStorage.getItem("lang");
    if (saved === "en" || saved === "es") return saved;
  } catch (e) { /* storage unavailable */ }
  return DEFAULT_LANG;
}

let lang = detectLanguage();

// Text for a key in the current language, with {name} placeholders filled from vars.
function t(key, vars = {}) {
  // A missing translation falls back to the default language (Spanish), then to the key itself
  const text = (STRINGS[lang] && STRINGS[lang][key]) ?? STRINGS[DEFAULT_LANG][key] ?? key;
  return text.replace(/\{(\w+)\}/g, (_, name) => (vars[name] !== undefined ? vars[name] : ""));
}

// Translates everything marked with data attributes, plus the page title and language switch.
function applyLanguage() {
  document.documentElement.lang = lang;
  document.title = t("pageTitle"); // the browser tab and search results show the longer title
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    el.setAttribute("aria-label", t(el.dataset.i18nAria));
  });
  document.querySelectorAll("[data-lang]").forEach((el) => {
    el.classList.toggle("active", el.dataset.lang === lang);
  });
}

function setLanguage(next) {
  lang = next;
  try { localStorage.setItem("lang", lang); } catch (e) { /* storage unavailable */ }
  applyLanguage();
}
