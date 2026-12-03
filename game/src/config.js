// Every tuning number and colour in one place. The layout is a centred
// column that fits a desktop browser window; no rule depends on screen size.

/** Rounds per game. */
export const ROUNDS = 10;
/** Seconds to solve one phrase before the round times out. */
export const ROUND_SECONDS = 20;
/** Hearts per game: a wrong pair or a timeout costs one. */
export const HEARTS = 3;

/** Points for a correct pair, before bonuses. */
export const POINTS_BASE = 100;
/** Time bonus: 2 points per whole second left, capped. */
export const POINTS_PER_SECOND = 2;
export const POINTS_TIME_CAP = 40;
/** Streak bonus: 10 points per correct answer in a row, capped. */
export const POINTS_PER_STREAK = 10;
export const POINTS_STREAK_CAP = 50;

/** The seed a fresh load plays with: the same ten phrases, in the same order,
 *  every time, so a run is deterministic. ?seed=N overrides it, and Play
 *  again rolls a new one. */
export const DEFAULT_SEED = 20261203;

/** Rank titles for the end screen, by final score. */
export const RANKS = [
  { min: 1800, title: "Lord of the Spoonerisms" },
  { min: 1500, title: "Sound-Swap Sharp" },
  { min: 1000, title: "Certified Spooner" },
  { min: 500, title: "First-Sound Fumbler" },
  { min: 0, title: "Tongue-Tied Tourist" },
];

export function rankFor(score) {
  for (const rank of RANKS) if (score >= rank.min) return rank.title;
  return RANKS[RANKS.length - 1].title;
}

export const PALETTE = {
  // ui-ux-pro-max design system for "Spooner" (entertainment word game,
  // playful): Minimalism & Swiss Style — word green + letter amber.
  // Google Fonts (Fredoka/Nunito) are NOT loaded: the game must run with no
  // network, so the stacks below fall back to rounded system sans.
  primary: "#15803d",
  onPrimary: "#ffffff",
  secondary: "#059669",
  accent: "#d97706",
  onAccent: "#000000",
  background: "#ffffff",
  foreground: "#0f172a",
  card: "#ffffff",
  muted: "#f0f7f3",
  mutedForeground: "#475569",
  border: "#e2efe7",
  destructive: "#dc2626",
  onDestructive: "#ffffff",
  ring: "#15803d",
  good: "#15803d",
  bad: "#dc2626",
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = "spooner.best";
