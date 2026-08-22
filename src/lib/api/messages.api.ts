import { httpClient } from "@/lib/api/http-client";
import { toMessage, type RawMessage } from "@/lib/api/mappers";

export const messagesApi = {
  send: async (payload: { conversationId: string; text: string }) => {
    const { data } = await httpClient.post<RawMessage>("/messages", {
      conversationId: payload.conversationId,
      text: payload.text,
    });
    return toMessage(data);
  },
};
