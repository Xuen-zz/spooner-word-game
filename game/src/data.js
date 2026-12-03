// The spoonerisms. Each item is a familiar phrase, the two words whose first
// sounds swap, the canonical spoonerism that results, and the joke it lands.
//
// A spoonerism swaps first SOUNDS, not first letters, and English spelling is
// irregular ("fair" -> "share", "salad" -> "ballad", "shepherd" -> "leopard"),
// so the answer is stored data, hand-checked, never computed: the letter-swap
// in logic.js is only used to show a wrong pair's gibberish result. Every
// item was checked so that no other pair of its words produces the answer.

export const ITEMS = [
  { words: ["light", "a", "fire"], pair: [0, 2], answer: "fight a liar", note: "Suddenly the campfire is a courtroom drama." },
  { words: ["tease", "my", "ears"], pair: [0, 2], answer: "ease my tears", note: "From playground taunt to soap-opera finale." },
  { words: ["a", "blushing", "crow"], pair: [1, 2], answer: "a crushing blow", note: "The shy bird just got a lot more dangerous." },
  { words: ["a", "lack", "of", "pies"], pair: [1, 3], answer: "a pack of lies", note: "The bakery was lying to you all along." },
  { words: ["a", "well-boiled", "icicle"], pair: [1, 2], answer: "a well-oiled bicycle", note: "Somehow the icicle learned to ride." },
  { words: ["the", "queer", "old", "dean"], pair: [1, 3], answer: "the dear old queen", note: "The dean got a promotion and a crown." },
  { words: ["a", "half-warmed", "fish"], pair: [1, 2], answer: "a half-formed wish", note: "Dinner became a birthday candle." },
  { words: ["the", "loving", "shepherd"], pair: [1, 2], answer: "the shoving leopard", note: "The flock should run. Now." },
  { words: ["a", "flock", "of", "bats"], pair: [1, 3], answer: "a block of flats", note: "The bats just became real estate." },
  { words: ["a", "nosey", "little", "cook"], pair: [1, 3], answer: "a cosy little nook", note: "The snoop retired into a reading corner." },
  { words: ["shake", "a", "tower"], pair: [0, 2], answer: "take a shower", note: "Demolition, but make it hygiene." },
  { words: ["a", "bad", "salad"], pair: [1, 2], answer: "a sad ballad", note: "The lettuce is singing the blues now." },
  { words: ["a", "jelly", "bean"], pair: [1, 2], answer: "a belly jean", note: "One very confused pair of trousers." },
  { words: ["a", "light", "sleeper"], pair: [1, 2], answer: "a slight leaper", note: "He does not sleep much, but he jumps a bit." },
  { words: ["a", "fair", "shake"], pair: [1, 2], answer: "a share fake", note: "The deal was a counterfeit all along." },
  { words: ["a", "hot", "dog"], pair: [1, 2], answer: "a dot hog", note: "A very small, very greedy pig." },
  { words: ["a", "mad", "dash"], pair: [1, 2], answer: "a dad mash", note: "Father has entered the potato business." },
  { words: ["a", "fair", "deal"], pair: [1, 2], answer: "a dare feel", note: "The bargain just got brave." },
  { words: ["a", "tall", "story"], pair: [1, 2], answer: "a stall tory", note: "The lie set up shop in politics." },
  { words: ["a", "mild", "winter"], pair: [1, 2], answer: "a wild minter", note: "Somewhere, coins are being minted ferociously." },
  { words: ["a", "nice", "day"], pair: [1, 2], answer: "a dice nay", note: "The gambler refused. Politely." },
  { words: ["a", "spare", "tire"], pair: [1, 2], answer: "a tare spire", note: "A church steeple, weighed and found wanting." },
  { words: ["the", "bright", "lights"], pair: [1, 2], answer: "the light brights", note: "The city dimmed, the headlights stayed on." },
  { words: ["a", "fair", "play"], pair: [1, 2], answer: "a pair flay", note: "Sportsmanship just got medieval." },
  { words: ["the", "moon", "light"], pair: [1, 2], answer: "the loon mite", note: "A tiny bird, glowing faintly." },
  { words: ["the", "quick", "sand"], pair: [1, 2], answer: "the sick wand", note: "The wizard is feeling unwell." },
  { words: ["a", "sun", "beam"], pair: [1, 2], answer: "a bun seem", note: "The bakery display looks… sunny?" },
  { words: ["a", "lame", "duck"], pair: [1, 2], answer: "a dame luck", note: "Fortune has gone theatrical." },
  { words: ["a", "square", "meal"], pair: [1, 2], answer: "a mare squeal", note: "Dinner is served. The horse objects." },
  { words: ["a", "thick", "skin"], pair: [1, 2], answer: "a sick thin", note: "Confidence caught a cold." },
  { words: ["a", "hot", "spot"], pair: [1, 2], answer: "a sot hop", note: "A drunkard, hopping. (Sot: an old word for a drunk.)" },
];

const VOWELS = new Set(["a", "e", "i", "o", "u"]);

/** Split a word into [onset, rest]. Onset = leading consonants before the first
 *  vowel (y counts as a vowel unless first); "qu" stays together as one onset. */
export function splitOnset(word) {
  const lower = word.toLowerCase();
  let i = 0;
  while (i < lower.length) {
    const ch = lower[i];
    if (VOWELS.has(ch) || (ch === "y" && i > 0)) break;
    i++;
    // "qu": the u belongs to the onset (queen -> qu + een).
    if (ch === "q" && lower[i] === "u") i++;
  }
  return [word.slice(0, i), word.slice(i)];
}

/** Swap the onsets of words[i] and words[j]; returns the new phrase string.
 *  Used only to display a WRONG pair's result (gibberish by construction);
 *  a correct pair always shows the item's stored canonical answer. */
export function swapPair(words, i, j) {
  const [o1, r1] = splitOnset(words[i]);
  const [o2, r2] = splitOnset(words[j]);
  const out = words.slice();
  out[i] = o2 + r1;
  out[j] = o1 + r2;
  return out.join(" ");
}

/** All unordered word-index pairs of a phrase. */
export function allPairs(n) {
  const pairs = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pairs.push([i, j]);
  return pairs;
}

/** A small seeded random number generator (mulberry32): the same seed gives
 *  the same game, which is what makes the screenshot scenes repeatable. */
export function createRandom(seed) {
  let a = seed | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Seeded shuffle; returns a new array. */
export function shuffled(arr, rand) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
