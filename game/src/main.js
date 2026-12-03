// Boot and the one loop: input is read on clicks and keys, the clock ticks
// in requestAnimationFrame while a round is live, and the renderer paints
// what is there. The game moves between four screens: title, play, reveal
// and game over.
//
// ?seed=N fixes the phrase order. ?shot=start|play|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, DEFAULT_SEED } from "./config.js";
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_REVEAL, SCREEN_TITLE, createGame, currentItem, nextRound, pickWord, startGame, tick } from "./logic.js";
import { createInput } from "./input.js";
import { render, renderTimer } from "./render.js";
import { stageShot } from "./shots.js";

const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");
const seedParam = Number.parseInt(params.get("seed") ?? "", 10);
const seed = Number.isInteger(seedParam) ? seedParam : DEFAULT_SEED;

const app = document.getElementById("app");
const status = document.getElementById("status");
const game = createGame(seed);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? "0", 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

game.best = readBest();

function announce(message) {
  status.textContent = message;
}

function leaveReveal() {
  nextRound(game);
  if (game.screen === SCREEN_PLAY) announce(`Round ${game.roundIndex + 1} of 10.`);
  else if (game.screen === SCREEN_OVER) {
    if (game.score > game.best) {
      game.best = game.score;
      saveBest(game.best);
    }
    announce(`Game over. Score ${game.score}. Best ${game.best}.`);
  }
  render(app, game);
}

function afterAction(outcome) {
  if (outcome === "correct") {
    const r = game.reveal;
    announce(`Correct! ${r.phrase}. ${r.note} Plus ${r.points} points.`);
  } else if (outcome === "wrong") {
    announce(`Not a real phrase: ${game.lastTry.phrase}. ${game.hearts} ${game.hearts === 1 ? "heart" : "hearts"} left.`);
  } else if (outcome === "retry") {
    announce(`Already tried that pair: ${game.lastTry.phrase}.`);
  }
  render(app, game);
}

function runShot(name) {
  stageShot(name, game);
  let painted = 0;
  function paint() {
    render(app, game);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  createInput(app, {
    onWord(i) {
      if (game.screen === SCREEN_PLAY) afterAction(pickWord(game, i));
    },
    onStart() {
      if (game.screen === SCREEN_TITLE) {
        startGame(game, game.seed);
        announce(`Playing. Round 1 of 10. Tap two words to swap their first sounds.`);
        render(app, game);
      }
    },
    onNext() {
      if (game.screen === SCREEN_REVEAL) leaveReveal();
    },
    onAgain() {
      if (game.screen === SCREEN_OVER) {
        startGame(game, Math.floor(Math.random() * 4294967296));
        announce(`Playing again. Round 1 of 10.`);
        render(app, game);
      }
    },
    onConfirm() {
      if (game.screen === SCREEN_TITLE) {
        startGame(game, game.seed);
        announce(`Playing. Round 1 of 10. Tap two words to swap their first sounds.`);
        render(app, game);
      } else if (game.screen === SCREEN_REVEAL) {
        leaveReveal();
      } else if (game.screen === SCREEN_OVER) {
        startGame(game, Math.floor(Math.random() * 4294967296));
        render(app, game);
      }
    },
  });

  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    if (game.screen === SCREEN_PLAY) {
      const was = game.screen;
      tick(game, dt);
      renderTimer(game);
      if (game.screen !== was) {
        const r = game.reveal;
        announce(r.timedOut ? `Time up! The answer was ${r.phrase}. ${r.note}` : `Out of hearts. The answer was ${r.phrase}.`);
        render(app, game);
      }
    }
  }

  // Leaving the tab pauses the clock rather than letting a round run out unseen.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) last = performance.now();
  });

  announce("Spooner. Swap the first sounds of two words. Press Space or click to start.");
  render(app, game);
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
