// Rendering for BLEND LAB: updates every visible part of the page from the
// state. Reads state only; never changes game state.

export function gradeForScore(score) {
  if (score >= 1200) return "S";
  if (score >= 900) return "A";
  if (score >= 600) return "B";
  return "C";
}

function makeTiles(container, letters, marks) {
  container.textContent = "";
  letters.forEach((letter, i) => {
    const tile = document.createElement("span");
    tile.className = "tile";
    if (marks && marks[i]) tile.classList.add(marks[i]);
    tile.textContent = letter || "";
    container.appendChild(tile);
  });
}

export function render(state, elements) {
  const round = state.rounds[state.roundIndex];

  elements.screenTitle.hidden = state.phase !== "title";
  elements.screenPlay.hidden = state.phase !== "play";
  elements.screenResults.hidden = state.phase !== "done";

  if (state.phase === "title") {
    if (state.best > 0) {
      elements.bestScore.hidden = false;
      elements.bestScore.textContent = `Best score: ${state.best}`;
    } else {
      elements.bestScore.hidden = true;
    }
    return;
  }

  if (state.phase === "play") {
    elements.roundLabel.textContent = `Round ${state.roundIndex + 1} of ${state.rounds.length}`;
    elements.scoreLabel.textContent = `Score ${state.score}`;
    elements.streakLabel.textContent = `Streak ${state.streak}`;

    elements.sourceA.textContent = round.a;
    elements.sourceB.textContent = round.b;
    elements.clue.textContent = round.clue;

    // Answer tiles show the letters typed so far for the current try.
    const currentLetters = state.current.split("");
    while (currentLetters.length < round.blend.length) currentLetters.push("");
    makeTiles(elements.answerTiles, currentLetters, null);
    elements.answerTiles.querySelectorAll(".tile").forEach((tile, i) => {
      if (i < state.current.length) tile.classList.add("current");
    });

    // Three guess rows: finished tries show their marks, the current try
    // shows what is being typed, later rows stay empty.
    elements.guessRows.textContent = "";
    for (let row = 0; row < 3; row++) {
      const rowEl = document.createElement("div");
      rowEl.className = "guess-row";
      if (row < state.attempts.length) {
        const attempt = state.attempts[row];
        makeTiles(rowEl, attempt.word.split(""), attempt.marks);
      } else if (row === state.attempts.length && !state.roundOver) {
        const letters = state.current.split("");
        while (letters.length < round.blend.length) letters.push("");
        makeTiles(rowEl, letters, null);
      } else {
        makeTiles(rowEl, Array(round.blend.length).fill(""), null);
      }
      if (state.shake && row === state.attempts.length) {
        rowEl.classList.add("shake");
      }
      elements.guessRows.appendChild(rowEl);
    }

    elements.message.textContent = state.message;
    elements.hintBtn.disabled = state.hintUsed || state.roundOver;
    elements.nextBtn.hidden = !state.roundOver;
    return;
  }

  if (state.phase === "done") {
    elements.finalScore.textContent = String(state.score);
    elements.finalGrade.textContent = gradeForScore(state.score);
    elements.finalSolved.textContent = `${state.solvedCount} of ${state.rounds.length} solved`;
    elements.finalStreak.textContent = `Best streak ${state.bestStreak}`;

    elements.resultsList.textContent = "";
    state.rounds.forEach((r, i) => {
      const item = document.createElement("li");
      const words = document.createElement("span");
      words.textContent = `${r.a} + ${r.b} = ${r.blend}`;
      const mark = document.createElement("span");
      mark.className = "mark " + (state.solved[i] ? "yes" : "no");
      mark.textContent = state.solved[i] ? "✓" : "✗";
      item.appendChild(words);
      item.appendChild(mark);
      elements.resultsList.appendChild(item);
    });
  }
}
