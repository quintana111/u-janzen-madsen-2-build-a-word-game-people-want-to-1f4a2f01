// Game state and all scoring rules for BLEND LAB. No DOM access in this file.
import { normalizeWord, scoreGuess, isCorrect } from "./blend.js";

const BASE_POINTS = { 1: 100, 2: 60, 3: 30 };
const MAX_TRIES = 3;

export function createGame(rounds) {
  return {
    rounds,
    phase: "title", // one of: title, play, done
    roundIndex: 0,
    attempts: [], // array of { word, marks } for the current round
    current: "", // letters typed for the current try
    score: 0,
    streak: 0,
    bestStreak: 0,
    solvedCount: 0,
    solved: rounds.map(() => false), // one entry per round
    hintUsed: false,
    roundOver: false,
    message: "",
    lastAward: 0,
    best: 0,
    shake: false,
  };
}

export function currentRound(state) {
  return state.rounds[state.roundIndex];
}

function resetRound(state) {
  state.attempts = [];
  state.current = "";
  state.hintUsed = false;
  state.roundOver = false;
  state.message = "";
  state.lastAward = 0;
  state.shake = false;
}

export function startGame(state) {
  state.phase = "play";
  state.roundIndex = 0;
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.solvedCount = 0;
  state.solved = state.rounds.map(() => false);
  resetRound(state);
  return state;
}

// Base award for solving on a given try (1, 2 or 3), before the streak
// bonus. A hint halves the award: 50 / 30 / 15.
// Accepts either (tryNumber, hintUsed) or a state object.
export function roundPoints(tryNumberOrState, hintUsed = false) {
  let tryNumber = tryNumberOrState;
  let hint = hintUsed;
  if (typeof tryNumberOrState === "object" && tryNumberOrState !== null) {
    tryNumber = tryNumberOrState.attempts.length;
    hint = tryNumberOrState.hintUsed;
  }
  const base = BASE_POINTS[tryNumber] || 0;
  return hint ? Math.floor(base / 2) : base;
}

export function submitGuess(state) {
  if (state.phase !== "play" || state.roundOver) {
    return { accepted: false, correct: false, failed: false };
  }
  const round = currentRound(state);
  const guess = normalizeWord(state.current);

  if (guess.length !== round.blend.length) {
    state.message = `Type all ${round.blend.length} letters first`;
    state.shake = true;
    return { accepted: false, correct: false, failed: false, incomplete: true };
  }

  const marks = scoreGuess(guess, round.blend);
  state.attempts.push({ word: guess, marks });
  state.current = "";
  state.shake = false;

  if (isCorrect(marks)) {
    const tryNumber = state.attempts.length;
    let award = roundPoints(tryNumber, state.hintUsed);
    if (tryNumber === 1) {
      state.streak += 1;
      if (state.streak > state.bestStreak) state.bestStreak = state.streak;
      award += 10 * state.streak;
    } else {
      state.streak = 0;
    }
    state.score += award;
    state.lastAward = award;
    state.solvedCount += 1;
    state.solved[state.roundIndex] = true;
    state.roundOver = true;
    state.message = "Nice blend!";
    return { accepted: true, correct: true, failed: false };
  }

  if (state.attempts.length >= MAX_TRIES) {
    state.streak = 0;
    state.lastAward = 0;
    state.roundOver = true;
    state.message = `Out of tries! The blend was ${round.blend}`;
    return { accepted: true, correct: false, failed: true };
  }

  state.message = "Not quite — try again";
  return { accepted: true, correct: false, failed: false };
}

export function useHint(state) {
  if (state.phase !== "play" || state.roundOver || state.hintUsed) {
    return false;
  }
  state.hintUsed = true;
  const round = currentRound(state);
  state.current = round.blend[0];
  state.message = `Hint: the blend starts with ${round.blend[0]}.`;
  return true;
}

export function nextRound(state) {
  if (state.phase !== "play") return state;
  if (state.roundIndex >= state.rounds.length - 1) {
    state.phase = "done";
    return state;
  }
  state.roundIndex += 1;
  resetRound(state);
  return state;
}
