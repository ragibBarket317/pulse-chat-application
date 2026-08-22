/**
 * Centralized query-key factory. Keeping this in one place avoids typo'd
 * cache keys scattered across hooks and makes invalidation predictable.
 */
export const queryKeys = {
  me: () => ["me"] as const,
  users: {
    search: (q: string) => ["users", "search", q] as const,
  },
  conversations: {
    all: () => ["conversations"] as const,
    messages: (conversationId: string) =>
      ["conversations", conversationId, "messages"] as const,
  },
};
