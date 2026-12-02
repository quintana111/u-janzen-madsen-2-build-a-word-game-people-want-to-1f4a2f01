// Deterministic screenshot staging for BLEND LAB. Drives the same state
// functions the interactive game uses — no separate fake rendering path.
// No DOM access in this file.
import { startGame, submitGuess, nextRound } from "./game.js";

function typeGuess(state, word) {
  state.current = word;
  submitGuess(state);
}

// Stages one exact scene and returns the state ready to render.
export function stageShot(scene, state) {
  if (scene === "start") {
    // Title screen, fresh state, no best score shown.
    state.best = 0;
    return state;
  }

  if (scene === "play") {
    // Round 3 (SPORK) in progress.
    // Round 1 solved on the first try with SMOG: 100 + streak bonus 10 = 110.
    startGame(state);
    typeGuess(state, "SMOG");
    nextRound(state);
    // Round 2 solved on the second try: BRUNCE wrong, BRUNCH right (+60,
    // streak reset to 0; score now 170).
    typeGuess(state, "BRUNCE");
    typeGuess(state, "BRUNCH");
    nextRound(state);
    // Round 3 with one wrong guess already on the board (SPORT: S, P, O, R
    // hit and T miss) and S, P, O typed so far in the current guess.
    typeGuess(state, "SPORT");
    state.current = "SPO";
    state.message = "";
    return state;
  }

  if (scene === "end") {
    // All ten rounds solved on the first try: final score 1550, grade S,
    // 10 of 10 solved, best streak 10, results screen shown.
    startGame(state);
    state.rounds.forEach((round, index) => {
      typeGuess(state, round.blend);
      nextRound(state);
    });
    return state;
  }

  return state;
}
