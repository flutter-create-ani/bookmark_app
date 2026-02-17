# Smart Bookmark App

A private bookmark manager with **real-time sync** across tabs. Sign in with Google, add bookmarks (title + URL), and see updates instantly in every open tab without refresh. Built with Next.js (App Router), Supabase (Auth, Database, Realtime), and Tailwind CSS.

---

## Initially I thought…

I thought I would use **WebSockets** for the real-time bookmark list: emit an event whenever I insert, update, or delete data; the backend would consume that event and then store the data in the database. That approach meant a lot of engineering—managing WebSocket connections, event schemas, and sync logic myself.

I then found that **Supabase** provides the whole orchestration for real-time out of the box, similar to Firebase’s Realtime Database. I could rely on Supabase for live updates and keep the app simple. For privacy, I used **Row Level Security (RLS)**, which PostgreSQL (and Supabase) provide—so each user only sees and edits their own bookmarks without extra backend code. For sign-in I used **Supabase OAuth** (Google), so I didn’t have to build or secure auth flows myself.

---

## Basic setup (run the app locally)

Use **Node.js 20** (Next.js 16 requires it). If you use [nvm](https://github.com/nvm-sh/nvm):

```bash
nvm use 20
```

Then install dependencies and start the dev server:

```bash
npm install
npm run dev
```

