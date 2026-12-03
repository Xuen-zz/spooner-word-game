// The game, as pure state: no DOM here, so the same rules can be driven by
// the browser, by the screenshot scenes, and by a Node test.
//
// Screens: title -> play -> reveal -> play ... -> over.
// A round: the phrase's words are shown as tiles. Tap two words to swap
// their first sounds. The pair that makes a real spoonerism is the answer;
// any other pair is gibberish and costs a heart, and the round stays open
// so the player can keep hunting (the timer keeps running). A timeout costs
// a heart and reveals the answer. Three hearts gone, or ten rounds done,
// ends the game.

import { ITEMS, allPairs, createRandom, shuffled, swapPair } from "./data.js";
import {
  HEARTS,
  POINTS_BASE,
  POINTS_PER_SECOND,
  POINTS_PER_STREAK,
  POINTS_STREAK_CAP,
  POINTS_TIME_CAP,
  ROUNDS,
  ROUND_SECONDS,
  rankFor,
} from "./config.js";

export const SCREEN_TITLE = "title";
export const SCREEN_PLAY = "play";
export const SCREEN_REVEAL = "reveal";
export const SCREEN_OVER = "over";

/** A fresh game: ten phrases in seeded order, waiting on the title screen. */
export function createGame(seed) {
  const rounds = shuffled(ITEMS, createRandom(seed)).slice(0, ROUNDS);
  return {
    seed,
    rounds,
    screen: SCREEN_TITLE,
    roundIndex: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    correctCount: 0,
    hearts: HEARTS,
    timeLeft: ROUND_SECONDS,
    selected: null,
    tried: [],
    lastTry: null,
    reveal: null,
    best: 0,
  };
}

/** The phrase of the current round. */
export function currentItem(game) {
  return game.rounds[game.roundIndex];
}

/** Start (or restart) a game with fresh rounds. */
export function startGame(game, seed) {
  const fresh = createGame(seed);
  fresh.best = game.best;
  Object.assign(game, fresh, { screen: SCREEN_PLAY });
}

/** Set up a round's per-round state. */
function resetRound(game) {
  game.timeLeft = ROUND_SECONDS;
  game.selected = null;
  game.tried = [];
  game.lastTry = null;
  game.reveal = null;
}

/** Points for a correct answer with this much time left and this streak. */
export function pointsFor(timeLeft, streak) {
  const time = Math.min(Math.max(Math.floor(timeLeft), 0) * POINTS_PER_SECOND, POINTS_TIME_CAP);
  const streakBonus = Math.min(streak * POINTS_PER_STREAK, POINTS_STREAK_CAP);
  return POINTS_BASE + time + streakBonus;
}

const pairKey = (i, j) => (i < j ? `${i},${j}` : `${j},${i}`);

/**
 * Tap word `i`. Returns what happened: "selected" (first word picked),
 * "deselected", "ignored" (not the time to tap), "retry" (that pair was
 * already tried), "wrong" (gibberish: a heart lost, round stays open) or
 * "correct" (the spoonerism found: the reveal opens). The caller re-renders.
 */
export function pickWord(game, i) {
  if (game.screen !== SCREEN_PLAY) return "ignored";
  const item = currentItem(game);
  if (i < 0 || i >= item.words.length) return "ignored";
  if (game.selected === null) {
    game.selected = i;
    return "selected";
  }
  if (game.selected === i) {
    game.selected = null;
    return "deselected";
  }
  const [a, b] = [game.selected, i];
  game.selected = null;
  const key = pairKey(a, b);
  if (game.tried.includes(key)) {
    game.lastTry = { phrase: swapPair(item.words, a, b), already: true };
    return "retry";
  }
  game.tried.push(key);
  if (a === item.pair[0] && b === item.pair[1]) {
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    game.correctCount += 1;
    const points = pointsFor(game.timeLeft, game.streak);
    game.score += points;
    game.reveal = { correct: true, phrase: item.answer, note: item.note, points, timedOut: false };
    game.screen = SCREEN_REVEAL;
    return "correct";
  }
  game.streak = 0;
  game.hearts -= 1;
  game.lastTry = { phrase: swapPair(item.words, a, b), already: false };
  if (game.hearts <= 0) {
    game.reveal = { correct: false, phrase: item.answer, note: item.note, points: 0, timedOut: false, outOfHearts: true };
    game.screen = SCREEN_REVEAL;
  }
  return "wrong";
}

/** Advance the clock; a timeout costs a heart and reveals the answer. */
export function tick(game, dt) {
  if (game.screen !== SCREEN_PLAY) return;
  game.timeLeft -= dt;
  if (game.timeLeft > 0) return;
  game.timeLeft = 0;
  game.streak = 0;
  game.hearts -= 1;
  const item = currentItem(game);
  game.reveal = { correct: false, phrase: item.answer, note: item.note, points: 0, timedOut: true, outOfHearts: game.hearts <= 0 };
  game.screen = SCREEN_REVEAL;
}

/** Move on from a reveal: next round, or the end screen. */
export function nextRound(game) {
  if (game.screen !== SCREEN_REVEAL) return;
  if (game.hearts <= 0 || game.roundIndex >= ROUNDS - 1) {
    game.screen = SCREEN_OVER;
    return;
  }
  game.roundIndex += 1;
  resetRound(game);
  game.screen = SCREEN_PLAY;
}

/** The end screen's rank title. */
export function rankTitle(game) {
  return rankFor(game.score);
}

/** Every pair of the current phrase, for the screenshot scenes' autopilot. */
export function pairsOf(game) {
  return allPairs(currentItem(game).words.length);
}
