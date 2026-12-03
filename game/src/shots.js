// The screenshot scenes behind ?shot=start|play|end. Each one plays the
// real rules forward from a fresh game with fixed picks, so the frame is
// what a short game really looks like and the same seed always gives the
// same frame. No clock is involved: picks are made at a fixed timeLeft.

import { SCREEN_OVER, SCREEN_PLAY, SCREEN_REVEAL, SCREEN_TITLE, createGame, currentItem, nextRound, pickWord, startGame, tick } from "./logic.js";

/** Pick the correct pair of the current round at a fixed timeLeft. */
function answerCorrectly(game) {
  game.timeLeft = 14;
  const item = currentItem(game);
  pickWord(game, item.pair[0]);
  pickWord(game, item.pair[1]);
}

/** Pick a wrong pair of the current round that has not been tried yet. */
function answerWrongly(game) {
  const item = currentItem(game);
  for (let i = 0; i < item.words.length; i++) {
    for (let j = i + 1; j < item.words.length; j++) {
      if (i === item.pair[0] && j === item.pair[1]) continue;
      const key = i < j ? `${i},${j}` : `${j},${i}`;
      if (game.tried.includes(key)) continue;
      pickWord(game, i);
      pickWord(game, j);
      return;
    }
  }
}

/**
 * Set `game` to the named scene (start, play or end; any other name is start)
 * and return the screen to draw over it.
 */
export function stageShot(name, game) {
  if (name === "reveal") {
    startGame(game, game.seed);
    answerCorrectly(game);
    nextRound(game);
    answerCorrectly(game);
    nextRound(game);
    answerCorrectly(game);
    return { screen: SCREEN_REVEAL };
  }
  if (name !== "play" && name !== "end") {
    Object.assign(game, createGame(game.seed), { screen: SCREEN_TITLE });
    return { screen: SCREEN_TITLE };
  }
  startGame(game, game.seed);
  if (name === "play") {
    for (let round = 0; round < 5; round++) {
      answerCorrectly(game);
      nextRound(game);
    }
    // Round 6, mid-hunt: one wrong pair already tried, one word selected.
    answerWrongly(game);
    game.selected = currentItem(game).pair[0];
    return { screen: SCREEN_PLAY };
  }
  // End: two rounds right, then three timeouts in a row: out of hearts.
  answerCorrectly(game);
  nextRound(game);
  answerCorrectly(game);
  nextRound(game);
  tick(game, 21);
  nextRound(game);
  tick(game, 21);
  nextRound(game);
  tick(game, 21);
  nextRound(game);
  return { screen: SCREEN_OVER };
}
