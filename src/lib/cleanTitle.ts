const MAX_TITLE_LENGTH = 60;

/** Quotes that may wrap a raw title, e.g. `"Logo request"`. */
const WRAPPING_QUOTES = /^["'“”‘’«»]+|["'“”‘’«»]+$/g;

/** Markdown heading marker at the start of a title. */
const HEADING_MARKER = /^#{1,6}\s*/;

/** Trailing punctuation we never show in the sidebar (incl. "..." and "…"). */
const TRAILING_PUNCTUATION = /[\s.,:…]+$/;

/**
 * Normalise any chat title before it enters the sidebar list.
 *
 * - trims whitespace and collapses runs of it (incl. newlines) to one space
 * - strips wrapping quotes
 * - strips markdown (#, *, `)
 * - removes trailing periods, colons, "..." and "…"
 * - caps at 60 chars on a word boundary (no ellipsis — the UI truncates)
 */
export function cleanTitle(raw: string): string {
  let title = raw.replace(/\s+/g, " ").trim();

  title = title.replace(WRAPPING_QUOTES, "").trim();
  title = title.replace(HEADING_MARKER, "");
  title = title.replace(/[*`]/g, "");
  title = title.replace(TRAILING_PUNCTUATION, "").trim();

  if (title.length > MAX_TITLE_LENGTH) {
    const clipped = title.slice(0, MAX_TITLE_LENGTH);
    const lastSpace = clipped.lastIndexOf(" ");
    title = (lastSpace > 0 ? clipped.slice(0, lastSpace) : clipped).trim();
    title = title.replace(WRAPPING_QUOTES, "");
    title = title.replace(TRAILING_PUNCTUATION, "").trim();
  }

  return title;
}
