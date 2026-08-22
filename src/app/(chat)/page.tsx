import { MessageCircle } from "lucide-react";
import { EmptyState } from "@/components/chat/empty-state";

export default function ChatIndexPage() {
  return (
    <main className="hidden flex-1 sm:flex">
      <EmptyState
        icon={<MessageCircle className="h-6 w-6" />}
        title="Select a conversation"
        description="Pick someone from the list, or start a new chat to begin."
      />
    </main>
  );
}
