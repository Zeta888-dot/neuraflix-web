import { notFound } from "next/navigation";
import { MarkdownPreview } from "./MarkdownPreview";

export default function DevMarkdownPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return <MarkdownPreview />;
}
