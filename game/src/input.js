// Input wiring for BLEND LAB: physical keyboard and on-screen clicks.
// Owns all event listeners.
import { currentRound } from "./game.js";
import { sound } from "./sound.js";

const KEY_ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];

function buildKeyboard(keyboardEl, onKey) {
  keyboardEl.textContent = "";
  KEY_ROWS.forEach((row) => {
    const rowEl = document.createElement("div");
    rowEl.className = "key-row";
    if (row === "ZXCVBNM") {
      const enter = document.createElement("button");
      enter.type = "button";
      enter.className = "key wide";
      enter.textContent = "ENTER";
      enter.addEventListener("click", () => onKey("Enter"));
      rowEl.appendChild(enter);
    }
    row.split("").forEach((letter) => {
      const key = document.createElement("button");
      key.type = "button";
      key.className = "key";
      key.textContent = letter;
      key.addEventListener("click", () => onKey(letter));
      rowEl.appendChild(key);
    });
    if (row === "ZXCVBNM") {
      const back = document.createElement("button");
      back.type = "button";
      back.className = "key wide";
      back.textContent = "⌫";
      back.addEventListener("click", () => onKey("Backspace"));
      rowEl.appendChild(back);
    }
    keyboardEl.appendChild(rowEl);
  });
}

export function bindInput(state, fns, renderFn, elements) {
  const { startGame, submitGuess, useHint, nextRound } = fns;

  buildKeyboard(elements.keyboard, (key) => handleKey(state, fns, renderFn, key));

  function rerender() {
    renderFn(state, elements);
  }

  function handleKey(state, fns, renderFn, key) {
    if (state.phase !== "play" || state.roundOver) return;
    const round = currentRound(state);

    if (key === "Enter") {
      const result = submitGuess(state);
      if (result.accepted) {
        if (result.correct) sound.correct();
        else if (result.failed) sound.wrong();
        else sound.click();
      } else if (result.incomplete) {
        sound.click();
      }
      rerender();
      return;
    }

    if (key === "Backspace") {
      state.current = state.current.slice(0, -1);
      sound.click();
      rerender();
      return;
    }

    if (/^[a-zA-Z]$/.test(key) && state.current.length < round.blend.length) {
      state.current += key.toUpperCase();
      sound.click();
      rerender();
    }
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && state.phase === "title") {
      startGame(state);
      sound.click();
      rerender();
      return;
    }
    if (event.key === "Enter" && state.phase === "done") return;
    handleKey(state, fns, renderFn, event.key);
  });

  elements.startBtn.addEventListener("click", () => {
    startGame(state);
    sound.click();
    rerender();
  });

  elements.playAgainBtn.addEventListener("click", () => {
    startGame(state);
    sound.click();
    rerender();
  });

  elements.hintBtn.addEventListener("click", () => {
    if (useHint(state)) {
      sound.click();
      rerender();
    }
  });

  elements.nextBtn.addEventListener("click", () => {
    nextRound(state);
    sound.click();
    rerender();
  });

  elements.muteBtn.addEventListener("click", () => {
    sound.toggle();
    elements.muteBtn.textContent = sound.muted ? "Sound: off" : "Sound: on";
  });

  elements.guessRows.addEventListener("animationend", (event) => {
    event.target.classList.remove("shake");
    state.shake = false;
  });
}
