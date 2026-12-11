import { AIChatInterface } from "@/components/ai-chat-interface"

export default function ChatPage({ user }) {
  return <AIChatInterface userId={user.id} />
}

