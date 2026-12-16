"use client";

import { type ReactNode, useState } from "react";
import {
  ArrowsOutLineHorizontal,
  Check,
  Code,
  Copy,
} from "@/components/icons";
import { Tooltip } from "@/components/ui/Tooltip";
import { cn } from "@/lib/cn";
import { useCopy } from "@/lib/useCopy";

type CodeBlockProps = {
  language: string | null;
  code: string;
  /** Highlighted code nodes from rehype-highlight. */
  children: ReactNode;
};

const LANGUAGE_LABELS: Record<string, string> = {
  js: "JavaScript",
  javascript: "JavaScript",
  jsx: "JSX",
  ts: "TypeScript",
  typescript: "TypeScript",
  tsx: "TSX",
  py: "Python",
  python: "Python",
  rb: "Ruby",
  ruby: "Ruby",
  sh: "Bash",
  bash: "Bash",
  zsh: "Bash",
  shell: "Bash",
  json: "JSON",
  css: "CSS",
  scss: "SCSS",
  html: "HTML",
  xml: "XML",
  md: "Markdown",
  markdown: "Markdown",
  yml: "YAML",
  yaml: "YAML",
  sql: "SQL",
  go: "Go",
  rust: "Rust",
  rs: "Rust",
  java: "Java",
  c: "C",
  cpp: "C++",
  csharp: "C#",
  php: "PHP",
  text: "Text",
  plaintext: "Text",
  none: "Text",
};

function languageLabel(language: string | null): string {
  if (!language) return "Text";
  return LANGUAGE_LABELS[language.toLowerCase()] ?? language;
}

/**
 * Fenced / indented code block (design/screens/01-chat-shell.md §10): 44px
 * header with language label, word-wrap toggle and copy, no Run button.
 */
export function CodeBlock({ language, code, children }: CodeBlockProps) {
  const [wrap, setWrap] = useState(false);
  const { copied, copy } = useCopy();

  const controlClass =
    "inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-muted transition-colors duration-100 hover:bg-white/10 hover:text-text";

  return (
    <div className="my-4 overflow-hidden rounded-[16px] border border-border bg-bg">
      <div className="flex h-11 items-center justify-between gap-4 border-b border-border bg-surface-2 px-4">
        <div className="flex min-w-0 items-center gap-2">
          <Code size={18} className="shrink-0 text-muted" />
          <span className="truncate text-[14px] leading-5 font-semibold">
            {languageLabel(language)}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Tooltip
            label={wrap ? "Disable word wrap" : "Enable word wrap"}
            side="bottom"
          >
            <button
              type="button"
              aria-label={wrap ? "Disable word wrap" : "Enable word wrap"}
              aria-pressed={wrap}
              onClick={() => setWrap((current) => !current)}
              className={cn(controlClass, wrap && "bg-white/10 text-text")}
            >
              <ArrowsOutLineHorizontal size={18} />
            </button>
          </Tooltip>
          <Tooltip label={copied ? "Copied" : "Copy"} side="bottom">
            <button
              type="button"
              aria-label="Copy code"
              onClick={() => void copy(code)}
              className={controlClass}
            >
              {copied ? <Check size={18} /> : <Copy size={18} />}
            </button>
          </Tooltip>
        </div>
      </div>

      <div
        className={cn(
          wrap ? "overflow-hidden" : "scroll-thin overflow-x-auto",
        )}
      >
        <pre
          className="m-0 p-4 [tab-size:4]"
          style={{
            whiteSpace: wrap ? "pre-wrap" : "pre",
            overflowWrap: wrap ? "anywhere" : undefined,
          }}
        >
          <code
            dir="ltr"
            className="hljs block font-mono text-[14px] leading-5 font-normal"
          >
            {children}
          </code>
        </pre>
      </div>
    </div>
  );
}
