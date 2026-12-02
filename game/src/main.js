// Bootstrap for BLEND LAB: builds the state, grabs the page elements,
// binds input, and stages a screenshot scene when a shot parameter is
// present — otherwise shows the title screen for interactive play.
import { ROUNDS } from "./rounds.js";
import {
  createGame,
  startGame,
  submitGuess,
  useHint,
  nextRound,
} from "./game.js";
import { render } from "./render.js";
import { bindInput } from "./input.js";
import { stageShot } from "./shots.js";

const BEST_KEY = "blendLabBest";

function readBest() {
  try {
    const stored = window.localStorage.getItem(BEST_KEY);
    const value = stored === null ? 0 : parseInt(stored, 10);
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch (error) {
    return 0;
  }
}

function saveBest(state) {
  if (state.phase !== "done") return;
  if (state.score > state.best) {
    state.best = state.score;
    try {
      window.localStorage.setItem(BEST_KEY, String(state.score));
    } catch (error) {
      // Best score is a nicety; never break the game over it.
    }
  }
}

const state = createGame(ROUNDS);
state.best = readBest();

const elements = {
  screenTitle: document.getElementById("screen-title"),
  screenPlay: document.getElementById("screen-play"),
  screenResults: document.getElementById("screen-results"),
  bestScore: document.getElementById("best-score"),
  startBtn: document.getElementById("start-btn"),
  playAgainBtn: document.getElementById("play-again-btn"),
  roundLabel: document.getElementById("round-label"),
  scoreLabel: document.getElementById("score-label"),
  streakLabel: document.getElementById("streak-label"),
  muteBtn: document.getElementById("mute-btn"),
  sourceA: document.getElementById("source-a"),
  sourceB: document.getElementById("source-b"),
  clue: document.getElementById("clue"),
  answerTiles: document.getElementById("answer-tiles"),
  guessRows: document.getElementById("guess-rows"),
  message: document.getElementById("message"),
  hintBtn: document.getElementById("hint-btn"),
  nextBtn: document.getElementById("next-btn"),
  keyboard: document.getElementById("keyboard"),
  finalScore: document.getElementById("final-score"),
  finalGrade: document.getElementById("final-grade"),
  finalSolved: document.getElementById("final-solved"),
  finalStreak: document.getElementById("final-streak"),
  resultsList: document.getElementById("results-list"),
};

function renderAndSave(currentState, els) {
  render(currentState, els);
  saveBest(currentState);
}

bindInput(state, { startGame, submitGuess, useHint, nextRound }, renderAndSave, elements);

const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");

if (shot === "start" || shot === "play" || shot === "end") {
  // A seed parameter, if present, changes nothing: the game uses no
  // randomness anywhere.
  stageShot(shot, state);
  renderAndSave(state, elements);
} else {
  render(state, elements);
}
