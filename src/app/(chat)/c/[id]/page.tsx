import { Suspense } from "react";
import { ChatRouteReporter } from "@/components/chat/ChatRouteReporter";

/**
 * The page only reports `[id]` into the persistent provider. Params are runtime
 * data under cacheComponents, so the async reader sits in its own Suspense
 * boundary inside the shared layout.
 */
export default function ChatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <ChatRoute params={params} />
    </Suspense>
  );
}

async function ChatRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ChatRouteReporter chatId={id} />;
}
