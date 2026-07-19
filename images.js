// Lightweight helpers for images used across the app.
// We avoid bundling real airline trademarks/logos - instead we generate a
// clean, deterministic "letter mark" logo per airline, and use a stable
// placeholder photo service for destination imagery.

const PALETTE = [
  "#1c6dd0", "#0b2447", "#2ea043", "#d9455f",
  "#7c5cff", "#f2a900", "#0f9b8e", "#c2410c",
];

function hashString(str = "") {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

/** Deterministic brand color for a given name (airline, airport, etc). */
export function colorForName(name = "") {
  return PALETTE[hashString(name) % PALETTE.length];
}

/** Initials for an airline/airport name, e.g. "IndiGo Airlines" -> "IA" */
export function initials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

/** A stable, royalty-free placeholder photo URL for a destination/city card. */
export function destinationPhoto(seed, width = 600, height = 400) {
  const cleanSeed = encodeURIComponent(seed || "travel");
  return `https://picsum.photos/seed/${cleanSeed}/${width}/${height}`;
}

/** Wide hero/banner photo. */
export function bannerPhoto(seed, width = 1600, height = 700) {
  return destinationPhoto(seed, width, height);
}

/**
 * A real, keyword-matched photo for aviation topics (airports, cabins,
 * cockpits, etc), used by the AI assistant's "show me a picture of..."
 * feature. Looks up an actual photo from Wikimedia Commons — free,
 * keyless, CORS-enabled, and far more reliable than third-party
 * "placeholder" photo services (which are frequently rate-limited or
 * blocked and quietly fall back to a single stock image for everything).
 * Falls back to a generic seeded photo only if the lookup fails or turns
 * up nothing, so the chat always has something to show.
 */
export async function fetchTopicPhoto(query, width = 640) {
  const search = encodeURIComponent(`${query} filetype:bitmap`);
  const url =
    `https://commons.wikimedia.org/w/api.php?action=query&generator=search` +
    `&gsrsearch=${search}&gsrnamespace=6&gsrlimit=5&prop=imageinfo` +
    `&iiprop=url|extmetadata&iiurlwidth=${width}&format=json&origin=*`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Commons search failed: ${res.status}`);
    const data = await res.json();
    const pages = data?.query?.pages;
    if (!pages) return null;
    for (const page of Object.values(pages)) {
      const info = page?.imageinfo?.[0];
      const src = info?.thumburl || info?.url;
      if (src && /\.(jpe?g|png|webp)$/i.test(src)) {
        return { url: src, credit: page?.title?.replace(/^File:/, "") || null };
      }
    }
    return null;
  } catch {
    return null;
  }
}

/** Deterministic fallback photo, used only if the Commons lookup above fails. */
export function topicPhotoFallback(seed, width = 640, height = 420) {
  return destinationPhoto(seed, width, height);
}
