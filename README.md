# Mini Auth + API Key Service (Express)

Lightweight demo showing JWT-based user login and API-key-based service access in one Express app. Uses in-memory storage for users and API keys; swap these out for a database in production.

## Setup
- `npm install`
- Set env vars as needed:
  - `PORT` (default 3000)
  - `JWT_SECRET` (change this in anything but local dev)
  - `JWT_EXPIRES_IN` (default `1h`)
  - `API_KEY_TTL_HOURS` default `24` (set to `0` for non-expiring keys)
- Run: `npm start` (or `npm run dev` with nodemon)

## Project structure
- `src/server.js` — boots the HTTP server
- `src/app.js` — Express app wiring and routes
- `src/routes/` — auth, key management, and protected routes
- `src/middleware/auth.js` — detects bearer vs API key and enforces access
- `src/store.js` — in-memory user/key storage (swap for a DB in production)
- `src/utils/` — helpers for ids, time, and API key hashing

## Flow
1) Sign up  
```sh
curl -X POST http://localhost:3000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"secret"}'
```

2) Log in for a JWT  
```sh
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"secret"}'
# => { "token": "...", "expiresIn": "1h" }
```

3) Create an API key (requires bearer token)  
```sh
curl -X POST http://localhost:3000/keys/create \
  -H "Authorization: Bearer YOUR_JWT" \
  -H "Content-Type: application/json" \
  -d '{"name":"service-a","expiresInHours":12}'
# => { "apiKey": "RAW-KEY-VALUE", "expiresAt": "...", "id": "key_..." }
```

4) Call protected routes  
- User access:  
  `curl -H "Authorization: Bearer YOUR_JWT" http://localhost:3000/protected/user`
- Service access (API key):  
  `curl -H "x-api-key: RAW-KEY-VALUE" http://localhost:3000/protected/service`
  (You can also send `Authorization: ApiKey RAW-KEY-VALUE`.)

5) Revoke a key (requires bearer token)  
```sh
curl -X POST http://localhost:3000/keys/revoke \
  -H "Authorization: Bearer YOUR_JWT" \
  -H "Content-Type: application/json" \
  -d '{"id":"key_..."}'
```

## What it does
- Detects and authenticates either `Bearer <jwt>` or an API key header on each protected route.
- JWT middleware attaches `req.auth.type = 'user'`; API key middleware attaches `req.auth.type = 'service'`.
- API keys are generated randomly, stored as SHA-256 hashes, and checked for expiry (`expiresAt`) or revocation before allowing access.
- Demo protected routes:
  - `/protected/user` — bearer-only
  - `/protected/service` — API-key-only
  - `/protected/either` — accepts either credential type

## Notes
- Storage is in-memory only; restart wipes users/keys. Replace `users`/`apiKeys` arrays with real persistence for any non-demo usage.
- Always set a strong `JWT_SECRET` in real deployments; consider rotating both JWT secrets and API keys over time.
