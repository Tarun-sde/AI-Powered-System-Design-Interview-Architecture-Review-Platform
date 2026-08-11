ADR-002: Short-lived JWT access token + rotating opaque refresh cookie

Context

The frontend is a SPA on the same origin as the API in dev and behind one host
in prod. Sessions must survive a Render free-tier dyno restart (8-hour dynos),
so "keep the session in memory" is not an option. A JWT alone can't be revoked;
a long-lived one in `localStorage` is readable by any XSS.

Decision

Two tokens with different jobs.

Access token: JWT, `{ sub, email }`, 15-minute TTL, returned in the response
body and sent as `Authorization: Bearer`. Never persisted by the backend.

Refresh token: 32 random bytes, base64url, opaque — no claims, nothing to
forge. Delivered as an `httpOnly` cookie scoped to `path=/api/auth`, `sameSite:
lax`, `secure` driven by `COOKIE_SECURE` so dev over http still works. Stored
only as a SHA-256 hash (`refresh_tokens.token_hash`), so a database dump does
not yield usable tokens. SHA-256 rather than argon2 here: the input is already
256 bits of entropy, so there is nothing to brute-force and the hash sits on the
hot refresh path.

Every refresh rotates: the presented row gets `rotated_at`, a new token is
issued into the same `family_id`. Presenting an already-rotated token means the
cookie leaked — the entire family is revoked, which logs out both the thief and
the victim rather than leaving a live parallel session.

Login against an unknown email verifies a memoized dummy argon2 hash, so a
wrong-email response costs the same as a wrong-password one.

Alternatives considered

- Access token only, long TTL — no revocation, and XSS-readable if stored where
  JS can reach it.
- Non-rotating refresh token — a stolen cookie stays valid for its full 30 days
  and nothing in the system can notice the theft.
- Server-side sessions in Postgres — a DB read on every request instead of every
  15 minutes, for revocation this design already has.

Consequences

+ Stolen access token expires in 15 minutes; stolen refresh token is detected on
  first reuse and takes its whole family down.
+ Refresh cookie is unreachable from JS and is not sent to non-auth routes.
+ Verified end to end: rotation issues a new cookie, replaying the old one 401s,
  and the rotated-into token 401s afterwards because the family was revoked.
- A stolen-then-detected family logs the real user out. Correct, but it is a
  support question the first time it happens.
- `refresh_tokens` grows until something prunes expired rows. No cron yet —
  add one when the row count is worth the job.
