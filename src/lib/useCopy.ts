"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Clipboard helper with a short-lived "copied" flag used to swap the Copy icon
 * for a check mark (design/screens/01-chat-shell.md §9.3 / §10).
 */
export function useCopy(duration = 1500) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const copy = useCallback(
    async (text: string) => {
      const markCopied = () => {
        setCopied(true);
        if (timerRef.current !== null) window.clearTimeout(timerRef.current);
        timerRef.current = window.setTimeout(() => {
          timerRef.current = null;
          setCopied(false);
        }, duration);
      };

      try {
        await navigator.clipboard.writeText(text);
        markCopied();
        return true;
      } catch {
        // Permissions policy / older browsers: fall back to a temporary
        // textarea + execCommand so Copy still works on a user gesture.
        const area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.top = "-9999px";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();

        let ok = false;
        try {
          ok = document.execCommand("copy");
        } catch {
          ok = false;
        }
        area.remove();

        if (ok) markCopied();
        return ok;
      }
    },
    [duration],
  );

  return { copied, copy };
}
