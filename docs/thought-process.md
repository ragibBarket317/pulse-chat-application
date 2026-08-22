# Part 3 — Thought Process Write-up

## Approach, architecture, and trade-offs (Part 1)

I started by hitting every endpoint directly (Postman-style, via the Swagger
"Try it out" panel and manual calls) before writing a line of app code,
because the spec explicitly left response bodies undocumented. That turned
out to matter a lot — more on that in the "Issues" section below.

**Framework:** Next.js 14 with the App Router and TypeScript, since that's
what the role calls for. I split the app into two route trees on purpose:
`/` is a fully public landing page, and `/app/*` is the authenticated chat
experience, guarded client-side. I considered putting everything behind one
layout and conditionally rendering, but keeping the public marketing surface
and the authenticated app in genuinely separate route segments meant neither
one carries dead weight from the other — the landing page doesn't import
TanStack Query or the socket client at all.

**Server state — TanStack Query:** Conversations, message history, and user
search are all "data I fetched from a server that can go stale," which is
exactly what React Query is for: caching, background refetch, retry/backoff,
and — the part I leaned on most — `useInfiniteQuery` for paginated message
history and `setQueryData` as the single write-path both the REST mutations
*and* the socket event handlers use to update the cache. That last point was
a deliberate design decision: instead of a separate "live messages" state
that has to be reconciled with "fetched messages" on every render, there is
exactly one cache, and both real-time and REST writes go through the same
`appendMessageToCache` helper. That eliminated a whole category of
duplicate-message bugs I'd otherwise have had to guard against ad hoc.

**Client state — Zustand, not Redux or Context:** At this scope there are
really only two pieces of genuine client-only state: the auth session
(token + current user, persisted) and the offline outbox (persisted, see
below). Neither is "data fetched from a server" in the React Query sense, so
forcing them into query cache would be the wrong tool, and Redux felt like
overhead for two small stores with no cross-cutting middleware needs. Plain
Context would have worked for auth but doesn't give persistence or
selector-based re-renders for free the way Zustand's `persist` middleware
does.

**Forms — react-hook-form + zod:** Every form (login, message composer,
group creation) shares the same pattern: a zod schema defines the shape
once, `zodResolver` wires it into RHF, and the same schema could later back
a server-side check with no duplication. The trade-off is one more
dependency for what could be plain `useState` + manual validation on a form
this small — I chose it anyway because it's what I'd actually reach for on
a real team project, and the assignment asked for production-mindset code,
not the minimum viable form.

**Real-time — Socket.IO client, cache-first:** The API ships a Socket.IO
server, so I didn't reach for polling as the primary transport — `message:new`
and `conversation:updated` write straight into the React Query cache. I kept
a 30-second background `refetchInterval` on the conversation list purely as
a safety net for missed events after a backgrounded tab reconnects, not as
the primary sync mechanism.

**API boundary — a dedicated DTO → domain mapping layer:** This was the
single decision that paid off the most. The live API's actual responses
turned out to differ from the spec in several ways (documented below), and
because every raw shape gets normalized once in `lib/api/mappers.ts` before
anything else in the app ever sees it, fixing each discrepancy as I found it
only ever touched that one file plus the relevant `*.api.ts` module — never
a component, never a hook.

## Design reasoning (Part 2)

The landing page uses the same visual language as the app itself (the same
ink-navy/paper/signal-amber palette, the same type scale) rather than a
separate "marketing look," because the point of Part 2 is to *showcase* what
was built in Part 1 — if the two feel like different products, the showcase
undersells the thing it's showcasing.

The one deliberate bonus element is the live, self-playing demo panel on the
landing page: a small looping recreation of the actual chat UI (typing dots
appear → a message slides in → the other side starts typing → their reply
appears), built from the same Tailwind classes as the real `MessageBubble`
and typing indicator, with no video/GIF and no extra dependency. I avoided
the two things the brief explicitly called out as *not* counting toward the
bonus — a stock testimonial block and a standard FAQ accordion — because
neither would have said anything true about this specific app. Showing the
actual interaction felt like the more honest and more original choice.

## Issues encountered in the given API

The Swagger spec intentionally left response bodies and status codes
undocumented ("document the responses yourself"), so I tested every
endpoint directly before writing the API documentation or any client code.
The live responses differed from what the spec's shape implied in several
concrete ways:

- **Inconsistent envelopes.** `GET /conversations` wraps its array in
  `{ data: [...] }`, but `POST /auth/login`, `POST /conversations`, and
  `POST /conversations/group` all return the object directly, unwrapped.
  There's no single rule to code against — the client has to know per
  endpoint.
- **Every resource uses Mongo's `_id`, not `id`.**
- **Direct vs. group conversations don't share a participant shape.** A
  direct conversation returns a single `participant` (the other user only);
  a group returns a `participants` array. Same `type` field, two different
  keys to read depending on its value.
- **`POST /conversations` returns almost nothing useful for display** —
  just `{ _id, participants: [ids], createdAt }`, no name or phone for the
  other person. I worked around this by having the client build the full
  conversation object itself from the user record it already had from
  `/users/search`, rather than waiting on this response for display data.
- **Message pagination uses `hasMore: boolean`, not a cursor.** The spec's
  `before` query param implies a cursor-based scheme, but the response
  never returns one — the client has to derive its own cursor (the oldest
  currently-held message's `_id`) to request the next page back.

None of these blocked anything; I handled all of them in the mapper layer
described above. What I couldn't fully verify: the exact response shape for
`GET /auth/me`, `GET /users/search`, `POST /messages`, and the group
admin-management endpoints (add/remove/promote/rename) — I assumed they
follow the same unwrapped, `_id`-based convention as everything else I did
confirm, since that was consistent everywhere I checked, but I'd want a real
call against each before calling that certain. I also implemented a live
typing indicator as an additional feature, but the Swagger/Socket.IO spec
doesn't document a `typing` event at all — I named my client events
`typing:start`/`typing:stop` to match the existing `message:*`/
`conversation:*` convention, as a best guess. If the backend doesn't emit or
listen for those exact names, everything else in the app is unaffected; the
indicator would just never light up until the real event names are
confirmed.

## How I used AI tools

I used Claude (Anthropic) throughout this assignment, conversationally,
across the whole build — not as a one-shot generator. Roughly, in the order
I actually used it:

1. **API documentation.** I gave it the Swagger UI screenshots (the spec
   itself doesn't expose a machine-readable JSON endpoint I could fetch
   directly) and had it draft the Markdown documentation. I called out that
   the spec doesn't document response bodies, so the first draft's "inferred"
   response shapes were exactly that — inferred, clearly labeled as such —
   not copied from anywhere real.
2. **Scaffolding.** I had it generate the initial project structure, the
   TanStack Query + Zustand + Socket.IO wiring, the zod schemas, and the
   Tailwind component styling for the whole chat UI and later the landing
   page.
3. **Fixing against the real API.** This is the part I did the most active
   steering on. Once I actually tested the live endpoints myself and the
   responses didn't match what was assumed (see "Issues" above), I fed the
   real JSON back in and had it rebuild the API layer — the `_id`/`data`-
   envelope inconsistencies, the `hasMore` pagination, the minimal
   `POST /conversations` response — around what I'd actually observed,
   rather than the original guesses. I reviewed that diff closely, since
   getting the participant-shape branching (direct vs. group) wrong would
   have silently broken the UI.
4. **Debugging a real runtime crash.** I hit an actual `RangeError: Invalid
   time value` while testing (a timestamp field that didn't parse cleanly),
   pasted the exact error and stack trace back in, and had the date
   formatting utilities rewritten to fail soft instead of crashing the
   screen — that fix is defensive on purpose, not just a patch for the one
   case I happened to hit.
5. **New features.** For the typing indicator, I described the behavior I
   wanted in plain terms and had it implement the socket wiring, the
   auto-clearing "stale typer" timeout, and the UI — then reviewed the event
   naming decision specifically, since I knew that part wasn't in the spec
   and wanted it flagged rather than presented as confirmed.

What I did *not* do: accept the first draft of anything that touched
correctness against the live API without testing it myself first. Every
round of "the real response looks like this, fix it" came from me actually
calling the endpoint, not from assuming the AI's first guess was right. I
also kept the architecture decisions (React Query vs. Zustand split, the
mapper-layer boundary, the route restructuring for the landing page) as
things I directed rather than accepted wholesale — those are the parts of
this write-up I'd defend in an interview without needing to check the code
first.

## What I'd improve with more time

- **Tests.** Nothing here has automated coverage. I'd start with Playwright
  for the send/receive/offline-retry flow specifically, since that's the
  logic most likely to regress silently.
- **Server-verified auth.** The route guard is client-side because the
  token lives in `localStorage`, not a cookie. A cookie-based session would
  let a Next.js middleware protect `/app/*` before first paint instead of
  flashing an empty shell while the client checks.
- **Confirm the remaining unverified endpoints** (`/auth/me`,
  `/users/search`, `POST /messages`, the four group admin-management
  routes, and the actual `typing:*` socket event names) against live calls
  rather than the consistent-so-far assumption I'm currently running on.
- **Virtualize the message list** for very long threads — it currently
  renders every loaded page directly, which is fine for a normal
  conversation but wouldn't hold up at, say, ten thousand messages.
- **Read receipts**, if the API were extended to support them — the typing
  indicator's socket plumbing would extend naturally to a "seen" event.
