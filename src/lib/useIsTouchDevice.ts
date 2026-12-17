"use client";

import { useEffect, useState } from "react";

const TOUCH_QUERY = "(hover: none), (pointer: coarse)";

/** True on phones/tablets (primary interaction is touch, no hover). */
export function useIsTouchDevice(): boolean {
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(TOUCH_QUERY);
    const update = () => setIsTouch(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return isTouch;
}
