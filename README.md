# Matrícula Cero

A number puzzle built around Spanish licence plates. You get a plate such as **4821 BCD** and have to combine
its numbers with **+ − × ÷** until you end on exactly **0**.

Play it at <https://www.matricula-cero.es> (Spanish by default, English available).

## How the game works

**The plate.** Each round shows a Spanish plate: 4 digits (1 to 9, repeats allowed) and 3 letters.

**A move.** Click a number, then an operator, then a second number. Both numbers are replaced by the result,
which can be combined again. Keep going until one number is left. If it is **0**, you win.

**The rules**

- Every number is used **once**, in any order (not only neighbours).
- Division must be **exact**: 7 ÷ 2 is not allowed, and there is no dividing by 0.
- Results may be negative along the way.
- **0 can only appear as the final result.** Making a 0 earlier (like 1 − 1) is blocked, which closes the
  shortcut of making a 0 and then multiplying everything by it.

Example with `4 8 2 1`: 4 × 2 = 8, then 8 ÷ 8 = 1, then 1 − 1 = 0.

**Impossible plates.** About 1 plate in 10 has no solution at all. If you think a plate can't be solved, press
*¡Imposible!*: if you are right you win, and if you are wrong the game shows you a solution. *Rendirse* (give
up) shows a solution, or confirms there is none.

**Use letters.** An optional, harder mode: the 3 letters of the plate also count as numbers, so you combine
7 numbers. Each letter is worth its position in the alphabet, A = 1 … Z = 26, not counting Ñ, CH or LL
(so B = 2, P = 16, Z = 26). Spanish plates only use consonants, so A never appears. The value of every letter
is shown on screen, and every plate in this mode has a solution.

**Also in the game:** undo, reset and new plate buttons, a clock that runs until you reach 0, and a *Compartir*
button that shares your result:

```
Matrícula Cero 4821 BCD ✅ · ⏱️ 1:23
¿Y tú, puedes sacar el 0?
```

The game is in Spanish and English (switch at the top), with a light and a dark theme.

## Technology

- **HTML5, CSS3 and plain JavaScript.** No frameworks, no libraries, no build step and no backend.
- **Puzzle engine.** Every plate is checked by a recursive search with memoization, so each puzzle is either
  guaranteed solvable or deliberately impossible, and a solution can always be shown. It handles the 7-number
  mode in a few milliseconds.
- **Rules tuned with data.** I measured how each rule changes the puzzle: with digits only, only 3,561 of the
  6,561 possible plates stay solvable once 0 is restricted to the last step, so impossible plates are chosen
  on purpose to keep the "impossible" button meaningful.
- **Two languages.** A small custom translation system (Spanish and English). Spanish is also written in the
  HTML itself, so search engines see the right language.
- **Responsive and accessible.** Layout built with flexbox, grid and `clamp()`, checked down to 320 px wide;
  light and dark themes with CSS custom properties; ARIA labels, keyboard focus styles and support for
  "reduce motion".
- **Browser features.** Web Share and Clipboard APIs (with fallbacks), `localStorage` for the theme, language
  and mode, and CSS animations.
- **Search and security ready.** Open Graph and Twitter cards, canonical link, sitemap and favicon set. The
  code uses no inline scripts or styles and makes no third-party requests, so it runs under a strict
  Content-Security-Policy.
