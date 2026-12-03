// The screen: one DOM renderer. It paints the whole screen from the game
// state (title, play, reveal, over) and leaves the timer bar to main.js,
// which updates only its width so the clock never rebuilds the buttons
// under the player's fingers.

import { ROUND_SECONDS, rankFor } from "./config.js";
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_REVEAL, SCREEN_TITLE, currentItem } from "./logic.js";

const HEART_FULL = "♥";
const HEART_EMPTY = "♡";

function heartsHtml(game) {
  let out = "";
  for (let i = 0; i < 3; i++) out += `<span class="heart ${i < game.hearts ? "full" : "empty"}">${i < game.hearts ? HEART_FULL : HEART_EMPTY}</span>`;
  return out;
}

function headerHtml(game) {
  return `<div class="topbar">
    <div class="stat"><span class="label">Round</span><span class="value">${Math.min(game.roundIndex + 1, 10)} / 10</span></div>
    <div class="stat"><span class="label">Score</span><span class="value">${game.score}</span></div>
    <div class="stat"><span class="label">Streak</span><span class="value">${game.streak > 1 ? `×${game.streak}` : "—"}</span></div>
    <div class="stat hearts">${heartsHtml(game)}</div>
  </div>
  <div class="timer ${game.timeLeft <= 5 ? "low" : ""}"><div id="timer-fill" class="timer-fill" style="width:${(game.timeLeft / ROUND_SECONDS) * 100}%"></div></div>`;
}

function wordsHtml(game) {
  const item = currentItem(game);
  return `<div class="words" role="group" aria-label="Phrase words. Tap two to swap their first sounds.">
    ${item.words
      .map(
        (w, i) =>
          `<button type="button" class="word ${game.selected === i ? "selected" : ""}" data-word="${i}" aria-label="Word ${i + 1}: ${w}"><span class="key">${i + 1}</span>${w}</button>`,
      )
      .join("")}
  </div>`;
}

function titleHtml(game) {
  return `<section class="screen title-screen">
    <p class="kicker">A word game in one swap</p>
    <h1>SPOONER!</h1>
    <p class="tagline">Swap the first sounds of two words.<br>Find the pair that makes a real phrase.</p>
    <div class="example">
      <p class="example-phrase">light a fire</p>
      <p class="example-arrow">↓ swap <b>light</b> and <b>fire</b> ↓</p>
      <p class="example-answer">fight a liar</p>
      <p class="example-note">Suddenly the campfire is a courtroom drama.</p>
    </div>
    <button type="button" class="big-button" id="start-button">▶&nbsp; Start swapping</button>
    <p class="fine">10 rounds · 20 seconds each · 3 hearts · keys 1–9 pick words, Enter continues</p>
    ${game.best > 0 ? `<p class="fine">Best score: <b>${game.best}</b></p>` : ""}
  </section>`;
}

function playHtml(game) {
  const item = currentItem(game);
  const tried = game.lastTry
    ? `<p class="try-line ${game.lastTry.already ? "muted" : "wrong"}">${game.lastTry.already ? "Already tried that pair — " : "✗ Not a real phrase — "}<b>“${game.lastTry.phrase}”</b> ${game.lastTry.already ? "pick another pair." : "costs a heart. Keep hunting!"}</p>`
    : `<p class="try-line muted">Tap two words to swap their first sounds.</p>`;
  return `<section class="screen play-screen">
    ${headerHtml(game)}
    <p class="prompt">Which two words swap into a real phrase?</p>
    ${wordsHtml(game)}
    ${tried}
    <p class="hint">Only one pair works. The rest is gibberish — that is the game.</p>
  </section>`;
}

function revealHtml(game) {
  const r = game.reveal;
  const item = currentItem(game);
  const head = r.timedOut
    ? `<h2 class="reveal-title bad">⏱ Time up!</h2>`
    : r.correct
      ? `<h2 class="reveal-title good">✓ That's a real spoonerism!</h2>`
      : `<h2 class="reveal-title bad">✗ Out of hearts!</h2>`;
  const points = r.correct ? `<p class="points">+${r.points} points</p>` : "";
  const next = game.hearts <= 0 || game.roundIndex >= 9 ? "See my score" : "Next phrase →";
  return `<section class="screen reveal-screen">
    ${headerHtml(game)}
    ${head}
    <p class="reveal-phrase">${r.phrase}</p>
    <p class="reveal-note">${r.note}</p>
    ${points}
    <p class="reveal-original">From: <i>${item.words.join(" ")}</i></p>
    <button type="button" class="big-button" id="next-button">${next}</button>
  </section>`;
}

function overHtml(game) {
  return `<section class="screen over-screen">
    <p class="kicker">Game over</p>
    <h1>${game.score}</h1>
    <p class="tagline">points · ${game.correctCount} of 10 spoonerisms found · best streak ${game.bestStreak}</p>
    <p class="rank">Rank: <b>${rankFor(game.score)}</b></p>
    ${game.score > game.best && game.best > 0 ? `<p class="fine">New best! (was ${game.best})</p>` : ""}
    <button type="button" class="big-button" id="again-button">Play again</button>
    <p class="fine">Same phrases, new order — or add ?seed= to roll your own.</p>
  </section>`;
}

export function render(app, game) {
  if (game.screen === SCREEN_TITLE) app.innerHTML = titleHtml(game);
  else if (game.screen === SCREEN_PLAY) app.innerHTML = playHtml(game);
  else if (game.screen === SCREEN_REVEAL) app.innerHTML = revealHtml(game);
  else if (game.screen === SCREEN_OVER) app.innerHTML = overHtml(game);
}

export function renderTimer(game) {
  const fill = document.getElementById("timer-fill");
  if (fill) fill.style.width = `${(game.timeLeft / ROUND_SECONDS) * 100}%`;
  const bar = fill?.parentElement;
  if (bar) bar.classList.toggle("low", game.timeLeft <= 5);
}
