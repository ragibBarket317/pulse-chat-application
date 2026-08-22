export interface User {
  id: string;
  name: string;
  phone: string;
}

export type ConversationType = "direct" | "group";

export interface Conversation {
  id: string;
  type: ConversationType;
  name: string | null;
  participants: User[];
  admins?: string[];
  lastMessage?: {
    text: string;
    createdAt: string;
    senderId: string;
  } | null;
  updatedAt: string;
}

export type MessageStatus = "sending" | "sent" | "failed";

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  createdAt: string;
  /** Client-only field for optimistic UI / offline queue. Never comes from the server. */
  status?: MessageStatus;
}

export interface MessagePage {
  messages: Message[];
  hasMore: boolean;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface ApiErrorShape {
  message: string;
  statusCode?: number;
}
