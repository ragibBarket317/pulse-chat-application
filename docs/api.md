# Chat API Reference

Hand-written reference for the backend used by this project. **Every request and
response below was captured against the live server on 2026-08-22**, not copied
from the supplied specification — the supplied docs were reverse-engineered and
several of their assumptions turned out to be wrong. Deviations are catalogued in
[`../NOTES.md`](../NOTES.md).

| | |
|---|---|
| REST base URL | `https://frontend-task-chatapp.onrender.com/api` |
| Socket.IO origin | `https://frontend-task-chatapp.onrender.com` (root, **not** `/api`) |
| Socket.IO path | `/socket.io/` |
| REST auth | `Authorization: Bearer <jwt>` |
| Socket auth | handshake `auth: { token }` |

---

## Conventions

### Identity field

Documents are Mongo-shaped: the primary key is **`_id`**, not `id`.

> The `message:new` socket event is the one exception — it emits `id`. See
> [Socket.IO](#socketio) and NOTES.md #1.

### Response envelopes

There is no single envelope. Three shapes are in use, so each endpoint below
states its own:

| Shape | Used by |
|---|---|
| bare object | `/auth/*`, `POST /conversations`, `POST /messages`, group mutations |
| `{ "data": [...] }` | `GET /conversations` |
| `{ "messages": [...], "hasMore": bool }` | `GET /conversations/{id}/messages` |
| bare array | `GET /users/search` |

### Error shape

All errors share one envelope:

```json
{ "error": { "message": "Invalid token", "code": "INVALID_TOKEN" } }
```

Validation errors add a `details` array suitable for driving field-level form errors:

```json
{ "error": {
  "message": "Validation failed",
  "code": "VALIDATION_ERROR",
  "details": [ { "path": "participantIds", "message": "a group needs at least 3 members" } ]
} }
```

`code` is normally a string, but MongoDB driver errors leak through with a
**numeric** code (see NOTES.md #6).

| Status | When |
|---|---|
| `400` | validation failure, **and missing `Authorization` header** (`NO_TOKEN`) |
| `401` | malformed/expired token (`INVALID_TOKEN`) |
| `403` | authenticated but not permitted (`FORBIDDEN`) |
| `404` | unknown route (`NOT_FOUND`) |
| `500` | unhandled server error (`SERVER_ERROR`), incl. malformed cursor |

---

## Health

### `GET /health`

Served from the **root origin**, not under `/api`. `GET /api/health` returns 404.

```json
{ "status": "ok" }
```

---

## Authentication

### `POST /auth/login`

Combined login and registration — there is no separate signup endpoint. An
unrecognised `phone` creates an account; a known `phone` logs in.

**Request**

```json
{ "phone": "+15550000101", "name": "Ada Lovelace" }
```

**200**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "_id": "6a886e74e5d6aac97522da1b",
    "name": "Ada Lovelace",
    "phone": "+15550000101",
    "createdAt": "2026-08-21T15:27:48.169Z"
  }
}
```

The JWT carries `sub` (user id), `iat`, and `exp`; observed lifetime is **7 days**.

> Logging in with an existing `phone` but a different `name` **overwrites the
> stored name** — login doubles as a rename. See NOTES.md #8.

### `GET /auth/me`

Restores a session on startup. Returns the **bare user object**, not wrapped in
`{ user: ... }` as `POST /auth/login` does.

**200**

```json
{
  "_id": "6a886e74e5d6aac97522da1b",
  "name": "Ada Lovelace",
  "phone": "+15550000101",
  "createdAt": "2026-08-21T15:27:48.169Z"
}
```

**400** when the header is absent (`NO_TOKEN`) · **401** when the token is invalid
(`INVALID_TOKEN`). A client should treat both as "session is gone".

---

## Users

### `GET /users/search?q=<query>`

Case-insensitive substring match over **`name` only** — despite the name of the
endpoint, phone numbers are never matched (NOTES #12). Returns a **bare array**
(no envelope). The current user is included in results.

```json
[
  { "_id": "6a8824a9e5d6aac97521e264", "name": "Probe Three", "phone": "+8801700000003" }
]
```

Results omit `createdAt`.

> Two traps, both handled client-side in this project:
> - `q=` (empty) is **not** rejected — it returns a listing of users, hard-capped
>   at the 50 oldest (`limit`/`page`/`skip`/`offset` are all ignored). Never
>   issue the request for empty input from the UI.
> - `q` is interpolated into a regular expression **unescaped**, so a leading `+`
>   (i.e. any E.164 phone number) crashes the query with a driver error. Escape
>   regex metacharacters before sending. See NOTES.md #5.

---

## Conversations

### `GET /conversations`

All conversations containing the current user, wrapped in `{ data: [...] }`,
pre-sorted by `updatedAt` descending.

```json
{ "data": [
  {
    "_id": "6a886eaee5d6aac97522dbcf",
    "type": "group",
    "name": "Probe Group",
    "createdBy": "6a886e74e5d6aac97522da1b",
    "admins": ["6a886e74e5d6aac97522da1b"],
    "participants": [
      { "_id": "6a886e74e5d6aac97522da1b", "name": "Renamed Alpha", "phone": "+15550000101" }
    ],
    "lastMessage": {
      "text": "Group probe message two",
      "sender": "6a886e74e5d6aac97522da1b",
      "createdAt": "2026-08-21T15:29:05.228Z"
    },
    "updatedAt": "2026-08-21T15:29:05.463Z"
  }
] }
```

- `type` is `"direct"` or `"group"`.
- **Groups** carry `participants` (populated user objects), `name`, `admins` and
  `createdBy`.
- **Direct conversations** carry `participant` (singular — the *other* user,
  already resolved) and set `participants` to `null`. They have no `name`; the
  client titles them from `participant`. See NOTES #11.
- `lastMessage` is absent on a conversation with no messages, and its `sender` is
  a bare id string.

> **There is no `GET /conversations/{id}`** — it 404s. Single-conversation detail
> must be read out of the list response. See NOTES.md #4.

### `POST /conversations`

Opens (or reopens) a direct conversation. **Idempotent** — calling it twice with
the same `userId` returns the same `_id`, so the client never creates duplicate rows.

**Request**

```json
{ "userId": "6a886e75e5d6aac97522da28" }
```

**200**

```json
{
  "_id": "6a886e8ee5d6aac97522daf2",
  "participants": ["6a886e74e5d6aac97522da1b", "6a886e75e5d6aac97522da28"],
  "createdAt": "2026-08-21T15:28:14.947Z"
}
```

> This response is **not** shaped like a list entry: `participants` are bare id
> strings, and `type`, `updatedAt` and `name` are missing entirely. Writing it
> straight into the conversation-list cache would corrupt that cache; refetch the
> list instead. See NOTES.md #3.

### `POST /conversations/group`

**Request**

```json
{ "name": "Project Team", "participantIds": ["<id>", "<id>"] }
```

**201** — returns a full, list-shaped conversation (populated `participants`,
`type: "group"`, `admins`, `createdAt`, `updatedAt`). The creator is added
automatically and becomes the sole initial admin.

Validation:

| Rule | Error |
|---|---|
| `name` required, non-empty | `400` `name is required` |
| **≥ 3 total members** (so ≥ 2 `participantIds`) | `400` `a group needs at least 3 members` |

### `PATCH /conversations/{id}` — rename

Admins only. Request `{ "name": "Renamed Team" }`. **200** returns the full
updated conversation. Non-admins get `403 Only admins can rename the group`.

### `POST /conversations/{id}/participants` — add members

Admins only. Request `{ "userIds": ["<id>"] }`. **200** returns the full updated
conversation. Non-admins get `403 Only admins can add participants`.

### `DELETE /conversations/{id}/participants/{userId}` — remove member / leave

Admins may remove anyone; any member may pass **their own id** to leave. **200**
returns the full updated conversation.

### `POST /conversations/{id}/admins` — promote

Admins only. Request `{ "userId": "<id>" }`. **200** returns the full updated
conversation with the id appended to `admins`.

> Every group mutation returns the complete conversation, so each one can be
> written directly into the conversation-list cache without a refetch.

---

## Messages

### `GET /conversations/{id}/messages?limit=<n>&before=<messageId>`

**200**

```json
{
  "messages": [
    {
      "_id": "6a88e706e5d6aac97525c81c",
      "conversation": "6a886e8ee5d6aac97522daf2",
      "sender": "6a886e74e5d6aac97522da1b",
      "text": "seq-8",
      "createdAt": "2026-08-22T00:02:14.108Z"
    }
  ],
  "hasMore": true
}
```

- Fields are `conversation` and `sender` — **not** `conversationId` / `senderId`.
- `sender` is a bare id string; resolve names via the conversation's `participants`.
- Messages are returned **newest-first**; reverse before rendering.
- `hasMore` drives `getNextPageParam`.

**Pagination.** `before` takes a **message `_id`** (an ISO timestamp is rejected).
Paging walks backwards through history: pass the `_id` of the **last** (oldest)
item of the page you just received.

> `before` is **inclusive** — the cursor message is repeated as the first item of
> the next page. Pages must be de-duplicated by `_id` when merged. An invalid
> cursor returns **500**, not 400. See NOTES.md #2.

### `POST /messages`

The authoritative send path used by this project.

**Request**

```json
{ "conversationId": "6a886e8ee5d6aac97522daf2", "text": "Hello!" }
```

**200**

```json
{
  "_id": "6a88e8a4e5d6aac97525cd71",
  "conversation": "6a886e8ee5d6aac97522daf2",
  "sender": "6a886e74e5d6aac97522da1b",
  "text": "REST echo test",
  "createdAt": "2026-08-22T00:09:08.365Z"
}
```

Posting to a conversation you do not belong to returns
`403 Not a participant of this conversation`.

> **Empty and whitespace-only text is accepted** (`200`, message persisted with
> `text: ""`). The server performs no validation, so blocking empty messages is
> entirely the client's responsibility. See NOTES.md #9.

---

## Socket.IO

Connect to the **root origin** with the JWT in the handshake:

```ts
io("https://frontend-task-chatapp.onrender.com", { auth: { token } });
```

An invalid token fails the handshake with `connect_error` → `"Invalid token"`.

### Client → server

#### `message:send`

```json
{ "conversationId": "<id>", "text": "Hello!" }
```

The optional acknowledgement returns only `{ "ok": true }` — **it does not return
the created message**, so a socket-only send path has no object to insert into the
cache. This is why this project sends over REST and treats the socket as
receive-only.

Like REST, this path accepts empty text.

### Server → client

#### `message:new`

Fired for **other participants only** — the sender never receives an echo of their
own message, on any transport, including the same user's other tabs.

```json
{
  "id": "6a88e882e5d6aac97525cceb",
  "conversation": "6a886e8ee5d6aac97522daf2",
  "sender": "6a886e74e5d6aac97522da1b",
  "text": "socket probe",
  "createdAt": 1787357314738
}
```

> Two shape breaks from REST, both normalised on receipt by this client:
> - the key is **`id`**, where REST uses `_id`
> - `createdAt` is **epoch milliseconds**, where REST sends an ISO string
>
> See NOTES.md #1.

A message posted over REST *does* broadcast `message:new` to the other
participants, so REST-send + socket-receive delivers real time correctly with no
duplicate risk for the sender. See NOTES.md #10.

#### `conversation:updated`

Payload is a full, **REST-shaped** conversation (uses `_id`, populated
`participants`) — inconsistent with `message:new`. Fires on group create, rename,
member add/remove, and admin promotion.

---

## Endpoint summary

| Method | Path | Auth | Returns |
|---|---|---|---|
| `GET` | `/health` *(root origin)* | – | `{ status }` |
| `POST` | `/auth/login` | – | `{ token, user }` |
| `GET` | `/auth/me` | ✔ | bare `User` |
| `GET` | `/users/search?q=` | ✔ | bare `User[]` |
| `GET` | `/conversations` | ✔ | `{ data: Conversation[] }` |
| `POST` | `/conversations` | ✔ | minimal `Conversation` |
| `POST` | `/conversations/group` | ✔ | full `Conversation` (201) |
| `PATCH` | `/conversations/{id}` | admin | full `Conversation` |
| `POST` | `/conversations/{id}/participants` | admin | full `Conversation` |
| `DELETE` | `/conversations/{id}/participants/{userId}` | admin / self | full `Conversation` |
| `POST` | `/conversations/{id}/admins` | admin | full `Conversation` |
| `GET` | `/conversations/{id}/messages` | ✔ | `{ messages, hasMore }` |
| `POST` | `/messages` | ✔ | `Message` |
