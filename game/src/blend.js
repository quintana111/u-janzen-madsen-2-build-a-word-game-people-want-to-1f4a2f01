// Letter feedback for BLEND LAB: compare a guess against the blend answer.

export function normalizeWord(word) {
  return String(word || "").trim().toUpperCase();
}

// Returns one mark per letter: "hit" (right letter, right spot),
// "near" (right letter, wrong spot), or "miss" (not in the blend).
// First pass marks exact hits and removes those answer letters from a
// remaining pool; second pass marks near/miss against the pool, so
// duplicate letters are handled by the pool counts.
export function scoreGuess(guess, answer) {
  const g = normalizeWord(guess).split("");
  const a = normalizeWord(answer).split("");
  const marks = new Array(g.length).fill("miss");
  const pool = [];

  for (let i = 0; i < g.length; i++) {
    if (i < a.length && g[i] === a[i]) {
      marks[i] = "hit";
    } else if (i < a.length) {
      pool.push(a[i]);
    }
  }

  for (let i = 0; i < g.length; i++) {
    if (marks[i] === "hit") continue;
    const at = pool.indexOf(g[i]);
    if (at !== -1) {
      marks[i] = "near";
      pool.splice(at, 1);
    } else {
      marks[i] = "miss";
    }
  }

  return marks;
}

export function isCorrect(marks) {
  return marks.length > 0 && marks.every((mark) => mark === "hit");
}
