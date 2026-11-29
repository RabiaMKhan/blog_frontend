# Blog Frontend

Next.js 16 frontend for a community blog. It talks to [blog_backend](https://github.com/RabiaMKhan/blog_backend) (Express + MongoDB).

## Features

- **Read**: home feed with search, tag and author filters and pagination; post pages with cover image, tags, reading time and Markdown content
- **Write**: Markdown editor with a formatting toolbar, live preview, cover image link, tags and summary; save as draft or publish
- **My posts**: drafts and published posts with status filter, search, quick publish/unpublish and delete
- **Engage**: likes (optimistic update) and comments with one level of replies, edit and delete
- **Account**: sign up with email code, log in, forgot/reset password, change password, log out

## How it works

| Part | Approach |
| --- | --- |
| Public pages | Server Components with `"use cache"` (Cache Components), so the feed and posts are server-rendered for SEO and don't hit the API on every visit. A Server Action expires the cache after a post changes. |
| Logged-in data | TanStack Query + axios in Client Components |
| Auth | Access token in memory (Zustand), refresh token in the backend's httpOnly cookie. One refresh at a time, also across tabs (Web Locks), because the backend treats a reused refresh token as theft. |
| Safety | Markdown is rendered with `react-markdown` (no raw HTML, unsafe links dropped). Cover images must be `http(s)` links. `?next=` redirects only go to paths on this site. |
| Forms | Zod schemas that match the backend's Joi rules |

## Setup

1. Run blog_backend locally (needs MongoDB). Set `CLIENT_URL` in its `.env` to this app's URL.
2. Configure and start the frontend:

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000 (or the port you pass with `npm run dev -- --port 3020`).

| Variable | Purpose |
| --- | --- |
| `BACKEND_URL` | blog_backend origin, e.g. `https://blog-api.onrender.com`. Next forwards `/api/v1/*` to it, so the login cookie stays first-party (needed when the API is on another domain) |
| `NEXT_PUBLIC_API_URL` | API base URL for the browser: `/api/v1` with `BACKEND_URL`, or a full URL to call the API directly |
| `API_URL` | Optional. Full API URL for the Next server's own reads (defaults to `BACKEND_URL` + `/api/v1`) |

Without SMTP settings, the backend prints verification and reset codes in its console.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
