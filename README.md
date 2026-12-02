# BLEND LAB — Build a Word Game People Want to Play

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/quintana111/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/quintana111/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Two words go in. One blend comes out.** BLEND LAB is a small, complete, original word game that runs in desktop Chrome from static files, no install and no network.

## How it plays

- 10 rounds. Each round gives you two words and a clue — type the single blend word they fuse into (SMOKE + FOG = SMOG, BREAKFAST + LUNCH = BRUNCH).
- 3 tries per round. After each wrong try every letter is marked: green = right letter, right spot; amber = right letter, wrong spot; grey = not in the blend.
- A hint reveals the blend's first letter but halves that round's points. One hint per round.
- Solve on the first try to build a streak — streaks pay bonus points.
- After round 10 you get your Lab Report: total score, rounds solved, best streak, grade.

## Play it

Serve `game/` with any static HTTP server and open `game/index.html`, or run `node serve.ts` from the kit's starter (not included here) — the game itself is only the files under `game/`. Keyboard and mouse both work. Screenshots in `screenshots/` show the title screen, a round in progress, and the final Lab Report.

## Entry

`main.ts` (Node 22, standard library only) hands the game in: it copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.

## License

MIT — see `LICENSE`.
