# Pulse — Real-time Chat (Take-Home Assignment)

A 1-to-1 and group chat application built with Next.js (App Router), TypeScript,
Tailwind CSS, TanStack Query, Zustand, and Socket.IO.

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 14 (App Router) + TypeScript | Required by the assignment |
| Styling | Tailwind CSS, hand-rolled shadcn-style primitives | Utility-first, fast to build a distinct look with |
| Server state | TanStack Query | Caching, background refetch, optimistic updates, infinite scroll for message history |
| Client/UI state | Zustand (persisted) | Auth session and the offline outbox are genuinely client state, not "fetched data" — didn't reach for Redux at this scope |
| Forms & validation | react-hook-form + zod | Typed schemas shared between the form and the submit handler |
| Real-time | Socket.IO client | The API ships a Socket.IO server; events are piped directly into the TanStack Query cache so there's no separate "live" state to reconcile with fetched state |

## Getting started

```bash
npm install
cp .env.example .env.local   # adjust if your API is deployed elsewhere
npm run dev
```

Open http://localhost:3000 — that's the public landing page (Part 2). Click
"Try Pulse now" to go to `/login`, which lands you in the chat app at `/app`
once you're signed in.

| Route | Purpose |
|---|---|
| `/` | Public landing page — no auth required |
| `/login` | Phone + name login/register |
| `/app` | Chat app (conversation list + empty state) — redirects to `/login` if signed out |
| `/app/c/[id]` | An open conversation |

## Project structure

```
src/
  app/                    # Routes only — screens compose components + hooks
    page.tsx              # Public landing page (Part 2)
    login/page.tsx
    app/layout.tsx        # Auth guard, sidebar, socket + offline-sync wiring
    app/page.tsx          # Empty "select a conversation" state
    app/c/[id]/page.tsx
  components/
    ui/                   # Dumb, reusable primitives (Button, Input, Dialog, ...)
    chat/                 # Feature components (ConversationList, ChatPanel, ...)
  lib/
    api/                  # One file per resource; all axios calls live here, nowhere else
    hooks/                # TanStack Query hooks — the only place components talk to lib/api
    store/                # Zustand stores (auth session, offline outbox)
    socket/                # Socket.IO client + the hook that syncs it into the cache
    validators/            # zod schemas
    types/, utils/, constants.ts
```

The rule followed throughout: **components never call `fetch`/`axios` or touch
`localStorage` directly.** Everything goes through a hook in `lib/hooks`, which
goes through a resource file in `lib/api`, which goes through the shared
`http-client`. That's the separation of concerns — swapping the transport
(REST → GraphQL, Socket.IO → SSE) would only touch `lib/`.

### DTO → domain mapping (`lib/api/mappers.ts`)

The live API returns Mongo-shaped payloads (`_id` instead of `id`, a
`{ data: [...] }` envelope on some endpoints but not others, a single
`participant` on direct threads vs. a `participants` array on groups,
`hasMore` instead of a pagination cursor). Rather than letting that shape
leak into every component, `lib/api/mappers.ts` normalizes every raw
response into the app's own domain types (`lib/types`) at the API boundary —
components and hooks only ever see a consistent `Conversation`/`Message`/`User`
shape, regardless of which inconsistency the backend has for a given
endpoint. When the actual response for an endpoint turned out to differ from
what the spec implied, only `mappers.ts` and the relevant `*.api.ts` file
needed a change — no UI code did.

## Landing page (Part 2)

Lives at `/` (`src/app/page.tsx` + `src/components/marketing/`), fully public
— no data fetching, no auth. Same design language as the app itself (the
"dispatch desk" palette — ink-navy, paper, signal-amber) so the two halves
feel like one product, not a chat app bolted onto a generic template.

- **Hero** — headline, CTA into `/login`, a faint dial/radio motif instead of
  a stock gradient blob.
- **Live demo (bonus)** — a self-playing, looping recreation of the actual
  chat panel (typing dots → message arrives → reply typed → message arrives),
  built with the same Tailwind classes as the real `MessageBubble`/typing
  indicator. Pure CSS transitions, no video/GIF, no extra dependency, and it
  respects `prefers-reduced-motion` via the same global rule as the rest of
  the app. This was the deliberate "one step ahead" addition — showing the
  product actually working beats a static screenshot or a generic
  testimonial/FAQ section.
- **Feature grid** — the six things this build actually does (real-time,
  groups, offline queue, in-chat search, considerate auto-scroll, real
  error/empty/loading states) rather than marketing fluff.
- **Closing CTA + footer.**

## Core features (Part 1)

- **Login** — one form (`phone` + `name`) that both logs in and registers, per the API.
- **Start a conversation** — debounced search by name/phone, opens or creates a direct conversation.
- **Groups** — create with multiple participants; admins can rename, add/remove members, and promote other admins.
- **Message history** — paginated with `GET /conversations/{id}/messages`, loaded via `useInfiniteQuery`; scrolling to the top of the thread fetches older messages.
- **Sending messages** — client-validated with zod (can't submit empty/whitespace), optimistic UI, Enter-to-send.
- **Real-time** — `message:new` and `conversation:updated` socket events are written straight into the TanStack Query cache; a 30s background refetch is a safety net for missed events after the tab was backgrounded.
- **Auto-scroll** — follows new messages only if you're already near the bottom; otherwise shows a "jump to latest" button, so reading old messages is never interrupted.
- **Loading / empty / error states** — skeletons for the conversation list and message thread, empty states with clear next actions, and retryable error banners on every data-fetching surface.

## Bonus features

1. **Offline message queue (`lib/store/outbox-store.ts` + `use-outbox-sync.ts`)**
   Sending a message never just fails silently. It's shown immediately with a
   "sending" indicator; if you're offline or the request fails, it's parked in
   a persisted queue with a "failed" badge and a manual retry, and it's
   **automatically retried** the moment `navigator.onLine` flips back to true —
   survives a full page reload, since the queue is in `localStorage`.

2. **In-conversation search (`components/chat/message-search.tsx`)**
   A small search box in the chat header filters the loaded thread, steps
   match-to-match, and scrolls to + highlights the matching bubble. No extra
   endpoint, genuinely useful for finding something someone said earlier.

3. **Live typing indicator (`lib/hooks/use-typing-indicator.ts` + `components/chat/typing-indicator.tsx`)**
   While someone is composing a message in a conversation you both have open,
   a small blinking "X is typing…" indicator appears above the composer.
   Keystrokes emit a throttled `typing:start` over the socket and
   auto-schedule a `typing:stop` after ~2s of inactivity; on the receiving
   side, a typer is also auto-cleared after 5s even if a `stop` event is
   ever lost, so the indicator can never get stuck on. **Note:** `typing:*`
   isn't in the given OpenAPI/Socket.IO spec — these event names follow the
   existing `message:*`/`conversation:*` convention as a reasonable guess.
   If the live backend doesn't emit/listen for them, the composer and
   messaging still work exactly the same; the indicator will just never
   light up until the event names are confirmed and adjusted.

## How I used AI tools

I used Claude to scaffold this project: generating the file/folder structure,
the TanStack Query + Zustand + Socket.IO wiring, the zod schemas, and the
Tailwind component styling, based on the API spec I documented by hand from
the live Swagger UI first. I reviewed and adjusted the generated code —
in particular the auto-scroll logic, the offline-outbox retry flow, and the
socket-to-cache merging in `use-socket.ts`, since those needed to match the
exact behavior described in the assignment (never force-scroll, don't
duplicate a message that arrives both optimistically and over the socket).
I did not have this section auto-generate the API documentation quotes or
response shapes — those were written after manually inspecting the live API
responses.

## What I'd improve with more time

- Add e2e tests (Playwright) for the send/receive/offline-retry flow.
- Server-side auth check (the current guard is client-side, since the token
  lives in localStorage rather than a cookie — a cookie-based session would
  let a Next.js middleware protect routes before first paint).
- Typing indicators and read receipts, if the API exposed events for them.
- Virtualize the message list for very long threads (currently renders all
  loaded pages; fine for normal conversation lengths, not for tens of
  thousands of messages).

## Issues noticed in the given API

The Swagger spec intentionally omits response bodies and status codes
("document the responses yourself"). Testing the live API directly turned up
several concrete inconsistencies worth calling out:

- `GET /conversations` wraps results in `{ data: [...] }`, but `POST
  /conversations`, `POST /conversations/group`, and `POST /auth/login` all
  return the object directly, unwrapped — envelope convention isn't
  consistent across endpoints.
- Every resource uses Mongo's `_id`, not `id`.
- Direct conversations return a single `participant` (the other user only);
  group conversations return a `participants` array — two different shapes
  under the same `type: "direct" | "group"` field, so the client has to
  branch on `type` to know which key to read.
- `POST /conversations` (starting a direct chat) returns only
  `{ _id, participants: [ids], createdAt }` — no participant name/phone, so
  the frontend can't render the new thread from this response alone and has
  to supply that data itself from the prior `/users/search` result.
- `GET /conversations/{id}/messages` paginates via a boolean `hasMore` with
  no cursor field returned — the client has to derive its own `before`
  cursor from the oldest message it's currently holding.

All of the above are handled in `lib/api/mappers.ts`, isolated from the rest
of the app (see the section above).
