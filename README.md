# spooner-word-game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Xuen-zz/spooner-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Xuen-zz/spooner-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**SPOONER!** — a word game where *you* do the spoonerism. A familiar phrase is on the table — *light a fire*, *a flock of bats*, *the loving shepherd* — and somewhere in it, two words are waiting to swap their first sounds. Tap the pair, and the phrase transforms: *fight a liar*, *a block of flats*, *the shoving leopard*. Every other pair is gibberish, and that is the game.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. No build step, no dependencies, no network: the game is plain static files (`game/index.html` and its ES modules) that load offline in a desktop browser. Node 22 or later.

## Rules

- **10 rounds, 20 seconds each, 3 hearts.** Each round shows one phrase as tappable word tiles.
- **Tap two words** to swap their first sounds. Click, or press keys 1–9; Enter continues.
- **The pair that makes a real spoonerism is the answer.** Only one pair works — every other pair produces nonsense and costs a heart, but the round stays open, so keep hunting while the clock runs.
- **A timeout costs a heart** and reveals the answer.
- **Scoring:** 100 points per spoonerism found, plus up to 40 for speed (2 per second left) and up to 50 for a streak (10 per correct answer in a row). Lose all 3 hearts, or finish 10 rounds, and the game ends with a rank — from *Tongue-Tied Tourist* to *Lord of the Spoonerisms*.
- **Play again** rolls a new phrase order (`?seed=N` fixes it; the default seed always deals the same ten phrases in the same order, so a run is deterministic).

## The wordplay at its heart

A spoonerism swaps first *sounds*, not first letters, and English spelling is irregular — *fair* becomes *share*, *salad* becomes *ballad*, *shepherd* becomes *leopard* — so the game's 31 phrases and their canonical answers are hand-checked data (`game/src/data.js`), never computed on the fly. The fun is the *aha*: you must hear the swap in your head before you see it. Each reveal lands the joke (*“Dinner became a birthday candle.”* for *a half-warmed fish* → *a half-formed wish*), which is the feedback that makes a round worth playing even when you miss.

## Screenshots

`?shot=start`, `?shot=play` and `?shot=end` (with `&seed=1`) stage the title, a mid-game round and the end screen for captures; the page sets `window.__shotReady` when a scene is painted.

---

<sub>Entered on [make.fun](https://make.fun/?ref=bright-robin-24&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
