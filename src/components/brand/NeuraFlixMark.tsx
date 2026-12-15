import { useId } from "react";
import { cn } from "@/lib/cn";

type NeuraFlixMarkProps = {
  /** Rendered size in px (the source viewBox is 200×200). */
  size?: number;
  className?: string;
  /** Accessible name. Without a title the mark is decorative (aria-hidden). */
  title?: string;
};

/**
 * NeuraFlix mark. Geometry, masks and dot position come from
 * design/brand/neuraflix-mark.svg — do not redraw it.
 * Arcs follow the current text color; the dot is always the lime accent.
 */
export function NeuraFlixMark({
  size = 24,
  className,
  title,
}: NeuraFlixMarkProps) {
  // useId() returns values like ":r1:" — strip colons so url(#…) references work.
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const topClip = `nf-mark-top-${uid}`;
  const bottomClip = `nf-mark-bottom-${uid}`;
  const maskA = `nf-mark-mask-a-${uid}`;
  const maskB = `nf-mark-mask-b-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={cn("shrink-0", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      <defs>
        <clipPath id={topClip}>
          <rect x="0" y="0" width="200" height="100" />
        </clipPath>
        <clipPath id={bottomClip}>
          <rect x="0" y="100" width="200" height="100" />
        </clipPath>
        <mask
          id={maskB}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="200"
          height="200"
        >
          <rect width="200" height="200" fill="#fff" />
          <g clipPath={`url(#${topClip})`}>
            <path
              d="M32.45 122.7 A50 50 0 1 1 54.3 144.55"
              fill="none"
              stroke="#000"
              strokeWidth="23"
            />
          </g>
        </mask>
        <mask
          id={maskA}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="200"
          height="200"
        >
          <rect width="200" height="200" fill="#fff" />
          <g clipPath={`url(#${bottomClip})`}>
            <path
              d="M167.55 77.3 A50 50 0 1 1 145.7 55.45"
              fill="none"
              stroke="#000"
              strokeWidth="23"
            />
          </g>
        </mask>
      </defs>

      <path
        d="M32.45 122.7 A50 50 0 1 1 54.3 144.55"
        fill="none"
        stroke="currentColor"
        strokeWidth="13"
        strokeLinecap="butt"
        mask={`url(#${maskA})`}
      />
      <path
        d="M167.55 77.3 A50 50 0 1 1 145.7 55.45"
        fill="none"
        stroke="currentColor"
        strokeWidth="13"
        strokeLinecap="butt"
        mask={`url(#${maskB})`}
      />
      <circle
        cx="158.355"
        cy="64.645"
        r="6.5"
        fill="var(--accent)"
      />
    </svg>
  );
}
