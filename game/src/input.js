// Input: clicks on word tiles and buttons, plus keys 1-9 to pick words and
// Enter/Space to continue. Delegated from the app root so re-renders never
// leave stale listeners behind.

export function createInput(app, handlers) {
  app.addEventListener("click", (event) => {
    const word = event.target.closest("[data-word]");
    if (word) {
      handlers.onWord(Number(word.dataset.word));
      return;
    }
    if (event.target.closest("#start-button")) handlers.onStart();
    else if (event.target.closest("#next-button")) handlers.onNext();
    else if (event.target.closest("#again-button")) handlers.onAgain();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key >= "1" && event.key <= "9") handlers.onWord(Number(event.key) - 1);
    else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handlers.onConfirm();
    }
  });
}
