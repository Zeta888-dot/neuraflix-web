"use client";

import {
  createContext,
  isValidElement,
  memo,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/cn";
import { normalizeFences } from "@/lib/normalizeFences";
import { CodeBlock } from "./CodeBlock";

/**
 * True while rendering the <code> child of a <pre>. Fenced and indented code
 * blocks both live inside a pre, so this distinguishes them from inline code
 * without guessing from a trailing newline (which flickers while streaming).
 */
const BlockCodeContext = createContext(false);

function nodeToText(node: ReactNode): string {
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeToText).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return nodeToText(node.props.children);
  }
  return "";
}

const LIST_ITEM_RE = /^ {0,3}(?:[-+*]|\d{1,9}[.)])(?:[ \t]|$)/;
const TABLE_ROW_RE = /^ {0,3}\|/;
const TABLE_DELIMITER_RE =
  /^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?\s*$/;
const FENCE_RE = /^ {0,3}(?:`{3,}|~{3,})/;

/**
 * A streamed table/list has no closing token. Until a blank line (or the end
 * of the stream) tells us it is finished, show the trailing block as plain
 * text so a half-written table cannot collapse into a broken layout. Fenced
 * code is deliberately excluded: an open fence is already a valid code block
 * and should appear with its header immediately.
 */
function isUnfinishedTableOrList(block: string): boolean {
  const lines = block.split("\n");
  const first = lines.find((line) => line.trim().length > 0);
  if (!first) return false;

  // Never hold code: the CodeBlock should render as soon as the fence opens.
  if (lines.some((line) => FENCE_RE.test(line))) return false;

  if (LIST_ITEM_RE.test(first)) return true;
  if (TABLE_ROW_RE.test(first)) return true;

  // Tables without a leading pipe: header row followed by the --- delimiter.
  return lines.length > 1 && TABLE_DELIMITER_RE.test(lines[1] ?? "");
}

function splitStreamingContent(
  content: string,
  streaming: boolean,
): { markdown: string; pending: string } {
  if (!streaming) return { markdown: content, pending: "" };

  // Split at the final blank line. Everything before it is stable; the final
  // block may still be growing.
  const separator = /\n[ \t]*\n/g;
  let last: RegExpExecArray | null = null;
  let match: RegExpExecArray | null;
  while ((match = separator.exec(content)) !== null) last = match;

  if (!last) {
    return isUnfinishedTableOrList(content)
      ? { markdown: "", pending: content }
      : { markdown: content, pending: "" };
  }

  const splitAt = last.index + last[0].length;
  const markdown = content.slice(0, splitAt);
  const pending = content.slice(splitAt);

  if (!pending.trim() || !isUnfinishedTableOrList(pending)) {
    return { markdown: content, pending: "" };
  }

  return { markdown, pending };
}

function Code({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  const isBlock = useContext(BlockCodeContext);
  const raw = nodeToText(children);
  const language = /language-([\w-]+)/.exec(className ?? "")?.[1] ?? null;

  if (isBlock) {
    return (
      <CodeBlock language={language} code={raw.replace(/\n$/, "")}>
        {children}
      </CodeBlock>
    );
  }

  return (
    <code
      dir="auto"
      className="rounded-[6px] bg-surface-2 px-1.5 py-0.5 font-mono text-[14px] leading-5 text-text"
    >
      {children}
    </code>
  );
}

const components: Components = {
  // Drop the markdown <pre>; CodeBlock supplies its own container.
  pre({ children }) {
    return (
      <BlockCodeContext.Provider value={true}>
        {children}
      </BlockCodeContext.Provider>
    );
  },
  code: Code,
  p({ children }) {
    return (
      <p
        dir="auto"
        className="mb-4 text-[16px] leading-6 text-text break-words [overflow-wrap:anywhere]"
      >
        {children}
      </p>
    );
  },
  h1({ children }) {
    return (
      <h1
        dir="auto"
        className="mt-6 mb-3 text-[24px] leading-8 font-semibold text-text"
      >
        {children}
      </h1>
    );
  },
  h2({ children }) {
    return (
      <h2
        dir="auto"
        className="mt-6 mb-3 text-[20px] leading-7 font-semibold text-text"
      >
        {children}
      </h2>
    );
  },
  h3({ children }) {
    return (
      <h3
        dir="auto"
        className="mt-5 mb-2 text-[18px] leading-[26px] font-semibold text-text"
      >
        {children}
      </h3>
    );
  },
  h4({ children }) {
    return (
      <h4
        dir="auto"
        className="mt-4 mb-2 text-[16px] leading-6 font-semibold text-text"
      >
        {children}
      </h4>
    );
  },
  h5({ children }) {
    return (
      <h5
        dir="auto"
        className="mt-4 mb-2 text-[16px] leading-6 font-semibold text-text"
      >
        {children}
      </h5>
    );
  },
  h6({ children }) {
    return (
      <h6
        dir="auto"
        className="mt-4 mb-2 text-[16px] leading-6 font-semibold text-text"
      >
        {children}
      </h6>
    );
  },
  ul({ className, children }) {
    return (
      <ul
        dir="auto"
        className={cn("mb-4 list-disc pl-6 marker:text-muted", className)}
      >
        {children}
      </ul>
    );
  },
  ol({ className, children, start }) {
    return (
      <ol
        dir="auto"
        start={start}
        className={cn("mb-4 list-decimal pl-7 marker:text-muted", className)}
      >
        {children}
      </ol>
    );
  },
  li({ className, children }) {
    return (
      <li
        dir="auto"
        className={cn("my-1.5 break-words [overflow-wrap:anywhere]", className)}
      >
        {children}
      </li>
    );
  },
  blockquote({ children }) {
    return (
      <blockquote
        dir="auto"
        className="my-4 border-l-[3px] border-border-strong pl-4 text-muted"
      >
        {children}
      </blockquote>
    );
  },
  hr() {
    return <hr className="my-6 border-0 border-t border-border" />;
  },
  a({ href, children }) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="break-words text-text underline decoration-border-strong underline-offset-2 [overflow-wrap:anywhere] hover:decoration-text"
      >
        {children}
      </a>
    );
  },
  strong({ children }) {
    return <strong className="font-semibold">{children}</strong>;
  },
  em({ children }) {
    return <em className="italic">{children}</em>;
  },
  del({ children }) {
    return <del className="line-through">{children}</del>;
  },
  img({ src, alt, title }) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- arbitrary assistant image URLs
      <img
        src={src}
        alt={alt ?? ""}
        title={title}
        loading="lazy"
        decoding="async"
        className="my-4 block h-auto max-h-48 w-auto max-w-full rounded-[12px] border border-border"
      />
    );
  },
  table({ children }) {
    return (
      <div className="scroll-thin my-4 max-w-full overflow-x-auto rounded-[12px] border border-border">
        <table
          dir="auto"
          className="w-full border-collapse text-start text-[15px] leading-6"
        >
          {children}
        </table>
      </div>
    );
  },
  thead({ children }) {
    return <thead className="bg-surface-2">{children}</thead>;
  },
  th({ children }) {
    return (
      <th
        dir="auto"
        className="border-b border-border px-3 py-2 text-start font-semibold break-words"
      >
        {children}
      </th>
    );
  },
  td({ children }) {
    return (
      <td
        dir="auto"
        className="border-b border-border px-3 py-2 align-top break-words"
      >
        {children}
      </td>
    );
  },
  input({ checked }) {
    return (
      <input
        type="checkbox"
        checked={Boolean(checked)}
        disabled
        readOnly
        className="accent-[var(--text-muted)]"
      />
    );
  },
};

type MarkdownProps = {
  content: string;
  /** True while the assistant is still streaming this content. */
  streaming?: boolean;
  className?: string;
};

/**
 * Assistant markdown (design/screens/01-chat-shell.md §9.2): GFM, highlight.js
 * classes, no raw HTML. Every text block is dir="auto" so Urdu/Khowar gets the
 * Nastaliq font while mixed English/Urdu still follows bidi rules.
 */
export const Markdown = memo(function Markdown({
  content,
  streaming = false,
  className,
}: MarkdownProps) {
  // Rewrite markdown-ish outer fences so nested fences stay inside the block.
  // Memoised per message: the stored content and Copy output are untouched.
  const normalized = useMemo(() => normalizeFences(content), [content]);
  const { markdown, pending } = splitStreamingContent(normalized, streaming);

  return (
    <div
      dir="auto"
      className={cn(
        "markdown w-full min-w-0 max-w-full text-[16px] leading-6 text-text",
        className,
      )}
    >
      {markdown ? (
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[[rehypeHighlight, { ignoreMissing: true }]]}
          components={components}
        >
          {markdown}
        </ReactMarkdown>
      ) : null}
      {pending ? (
        <p
          dir="auto"
          className={cn(
            "text-[16px] leading-6 text-text whitespace-pre-wrap break-words [overflow-wrap:anywhere]",
            markdown && "mt-4",
          )}
        >
          {pending}
        </p>
      ) : null}
    </div>
  );
});
