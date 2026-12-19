// The app's logic, without DOM access, so `node --test` covers it (PWA standards ARCH-06).
// Replace this module with your app's own model.

/** A fresh tally. */
export function createTally() {
  return { count: 0 };
}

/** The tally after adding `step` (negative to subtract); never below zero. */
export function addToTally(tally, step = 1) {
  return { ...tally, count: Math.max(0, tally.count + step) };
}

/** A tally read back from storage text; a fresh one if the text is missing or broken. */
export function parseTally(text) {
  try {
    const count = JSON.parse(text)?.count;
    return Number.isInteger(count) && count >= 0 ? { count } : createTally();
  } catch {
    return createTally();
  }
}
