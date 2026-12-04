---
inclusion: fileMatch
fileMatchPattern: "src/app/api/**"
---
# Security Checklist (API + uploads)

- Every handler: get session -> check role/ownership -> Zod-validate body/query -> call service.
- Never accept `role`, `reporterId`, `status` (except through the transition endpoint), or `referenceCode` from the client.
- Passwords: bcryptjs hash. Session: httpOnly, sameSite=lax cookie, JWT secret from `.env` (`SESSION_SECRET`). Commit `.env.example`, not `.env`.
- Uploads: allow only png/jpg/webp/txt/eml; max 5 MB; check MIME + extension server-side; random `storageKey` filename; store outside `public/`; serve via authorized route with `Content-Disposition` + `X-Content-Type-Options: nosniff`. Never render uploaded HTML or execute files. Sanitize `originalName` before display.
- CyberSignal text (URLs, senders, descriptions): render as escaped text, never `dangerouslySetInnerHTML`, never auto-link/auto-open URLs. Show warning: never upload passwords, OTPs, recovery codes, private keys, or sensitive documents.
- Return `{ error: { code, message } }`; no stack traces. Paginate lists (default 20, max 100).
