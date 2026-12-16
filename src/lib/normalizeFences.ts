/**
 * CommonMark closes a fenced block at the first bare closing fence it meets, so
 * a ```markdown block that itself contains ```bash fences breaks apart: the
 * inner close ends the outer block and everything after it spills out as prose.
 *
 * `normalizeFences` rewrites only markdown-ish outer fences (`markdown`, `md`,
 * `text`, `txt`) so they use a longer backtick run than any fence they contain.
 * The nested fences then stay literal content. Every other line is left
 * byte-for-byte intact.
 *
 * Pure and O(n): safe to run on every streamed chunk, including partial input
 * where the outer block has not closed yet.
 */

const OUTER_LANGUAGES = new Set(["markdown", "md", "text", "txt"]);

/** 0–3 leading spaces, a backtick run of 3+, then the info string. */
const FENCE_RE = /^( {0,3})(`{3,})(.*)$/;

const MIN_FENCE = 4;

type FenceLine = {
  indent: string;
  run: number;
  rest: string;
};

function parseFence(line: string): FenceLine | null {
  const match = FENCE_RE.exec(line);
  if (!match) return null;
  return {
    indent: match[1],
    run: match[2].length,
    rest: match[3],
  };
}

function isOuterLanguage(rest: string): boolean {
  const info = rest.trim();
  if (!info) return false;
  const language = info.split(/\s+/)[0]?.toLowerCase() ?? "";
  return OUTER_LANGUAGES.has(language);
}

function rewriteOpening(line: string, fence: FenceLine, run: number): string {
  return `${fence.indent}${"`".repeat(run)}${fence.rest}`;
}

export function normalizeFences(text: string): string {
  // Fast path: no backtick fence at all.
  if (!text.includes("```")) return text;

  const lines = text.split("\n");
  let changed = false;
  let index = 0;

  while (index < lines.length) {
    const opener = parseFence(lines[index]);
    if (!opener || !isOuterLanguage(opener.rest)) {
      index += 1;
      continue;
    }

    // Walk to the matching close (or to the end of a still-streaming block),
    // tracking nested fences and the longest inner backtick run.
    let depth = 0;
    let maxInnerRun = 0;
    let closeIndex = -1;

    for (let scan = index + 1; scan < lines.length; scan += 1) {
      const fence = parseFence(lines[scan]);
      // Fence-like lines indented 4+ spaces are code content, not fences.
      if (!fence) continue;

      maxInnerRun = Math.max(maxInnerRun, fence.run);

      if (fence.rest.trim()) {
        // A fence with an info string opens a nested block.
        depth += 1;
      } else if (depth > 0) {
        // A bare fence closes the innermost nested block.
        depth -= 1;
      } else {
        // Bare fence at depth 0 closes the outer block.
        closeIndex = scan;
        break;
      }
    }

    // Grow (never shrink) the outer fence past the widest inner run.
    const run = Math.max(MIN_FENCE, maxInnerRun + 1, opener.run);

    if (run !== opener.run) {
      lines[index] = rewriteOpening(lines[index], opener, run);
      changed = true;
    }

    if (closeIndex !== -1) {
      const closer = parseFence(lines[closeIndex]);
      if (closer) {
        lines[closeIndex] = `${closer.indent}${"`".repeat(run)}`;
        changed = true;
      }
    }

    index = closeIndex === -1 ? lines.length : closeIndex + 1;
  }

  return changed ? lines.join("\n") : text;
}
