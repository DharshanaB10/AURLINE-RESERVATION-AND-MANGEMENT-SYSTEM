// Turns a spoken phrase like "flights from Chennai to Delhi" or
// "Mumbai to Bangalore" into { source, destination }. Falls back to
// matching whatever city names are actually in the system (fuzzy,
// case-insensitive substring match) so a slightly mis-heard word like
// "Chenai" still resolves to "Chennai" if that's the closest known city.

function bestCityMatch(word, cityNames) {
  if (!word) return null;
  const w = word.trim().toLowerCase();
  if (!w) return null;

  // Exact match first.
  const exact = cityNames.find((c) => c.toLowerCase() === w);
  if (exact) return exact;

  // Substring either direction (handles "New Delhi" vs "Delhi", or a
  // trailing/leading word the recognizer tacked on).
  const partial = cityNames.find(
    (c) => c.toLowerCase().includes(w) || w.includes(c.toLowerCase())
  );
  if (partial) return partial;

  // Loose character-overlap fallback for minor mis-hearing (e.g. "Chenai").
  let best = null;
  let bestScore = 0;
  cityNames.forEach((c) => {
    const cl = c.toLowerCase();
    let score = 0;
    for (let i = 0; i < Math.min(cl.length, w.length); i++) {
      if (cl[i] === w[i]) score++;
    }
    if (score > bestScore && score >= Math.min(3, cl.length - 1)) {
      bestScore = score;
      best = c;
    }
  });
  return best;
}

export function parseVoiceQuery(rawText, cityNames = []) {
  const text = (rawText || "").trim();
  const lower = text.toLowerCase();

  // Pattern: "... from X to Y ..." or "... between X and Y ..."
  let match = lower.match(/(?:from\s+)?(.+?)\s+to\s+(.+)/i);
  if (!match) {
    match = lower.match(/between\s+(.+?)\s+and\s+(.+)/i);
  }

  let sourceWord = "";
  let destWord = "";

  if (match) {
    sourceWord = match[1].replace(/^flights?\s+/i, "").trim();
    destWord = match[2].trim();
  } else {
    // No "to"/"and" found — treat the whole phrase as a destination-only
    // search, e.g. "show me flights to Goa".
    destWord = lower.replace(/^(show me\s+)?flights?\s+(to\s+)?/i, "").trim();
  }

  const source = bestCityMatch(sourceWord, cityNames);
  const destination = bestCityMatch(destWord, cityNames);

  return {
    source: source || "",
    destination: destination || "",
    recognized: text,
    matchedSource: !!source,
    matchedDestination: !!destination,
  };
}
