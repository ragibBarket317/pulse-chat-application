export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  "https://frontend-task-chatapp.onrender.com/api";

export const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL ??
  "https://frontend-task-chatapp.onrender.com";

export const AUTH_TOKEN_STORAGE_KEY = "pulse.auth-token";
export const OUTBOX_STORAGE_KEY = "pulse.outbox";

export const MESSAGES_PAGE_SIZE = 30;

/** Pixels from the bottom of the message list that still counts as "at the bottom". */
export const AUTO_SCROLL_THRESHOLD_PX = 120;
