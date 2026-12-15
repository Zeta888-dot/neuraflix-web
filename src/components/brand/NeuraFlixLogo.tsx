import { cn } from "@/lib/cn";
import { NeuraFlixMark } from "./NeuraFlixMark";

type NeuraFlixLogoProps = {
  /** Mark size in px; the wordmark stays 20/28. */
  markSize?: number;
  className?: string;
};

/** Sidebar lockup: mark + "NeuraFlix" wordmark, 8px gap. */
export function NeuraFlixLogo({ markSize = 24, className }: NeuraFlixLogoProps) {
  return (
    <span className={cn("flex min-w-0 items-center gap-2", className)}>
      <NeuraFlixMark size={markSize} />
      <span className="truncate text-[20px] leading-7 font-semibold">
        NeuraFlix
      </span>
    </span>
  );
}
