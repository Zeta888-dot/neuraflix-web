import { ChatRouteReporter } from "@/components/chat/ChatRouteReporter";

/** `/` always means a new, unsaved chat. */
export default function NewChatPage() {
  return <ChatRouteReporter chatId={null} />;
}
