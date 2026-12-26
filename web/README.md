# Agendai web

The Next.js dashboard (`/dashboard`) and public chat page (`/b/[slug]`).

Requires Node.js 20.9+ and the backend running on port 8000 (see the main README).

```bash
npm install
cp .env.example .env.local   # sets NEXT_PUBLIC_API_URL
npm run dev                  # http://localhost:3000
```

Use port 3000: it is the only origin the backend's CORS settings allow.

- `app/`: routes
- `components/`: shared UI; `components/dashboard/`: dashboard sections
- `lib/api.ts`: typed API client, one function per endpoint
