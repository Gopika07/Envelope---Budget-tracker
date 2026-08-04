# Envelope — a category-based budget tracker

## What this is
Set a monthly income, split it into "envelopes" (categories) with allocated
amounts, log transactions against each one, and see what's left in real time.
Overspending shows in red rather than being blocked, unallocated income sits
in its own bucket, and categories persist while transactions can be reviewed
month by month.

Data is stored in the browser's localStorage. No login, no backend, single
device. That's a deliberate v1 scope decision, not an oversight, see the note
on scope below if you want to extend it.

## Run it locally
```
npm install
npm run dev
```
Opens at http://localhost:5173

## Deploy it for real (so you have a live URL)

**Easiest: Netlify Drop**
1. `npm run build` (creates a `dist/` folder)
2. Go to https://app.netlify.com/drop
3. Drag the `dist/` folder onto the page
4. You get a live URL in seconds. You can claim/rename it after making a free account.

**More durable: Vercel via GitHub**
1. Push this folder to a new GitHub repo
2. Go to https://vercel.com/new, import the repo
3. Vercel auto-detects Vite, click Deploy
4. You get a URL like `envelope-yourname.vercel.app`, and every push to
   `main` auto-redeploys. Better if you plan to keep iterating on it.

Either way, this needs no environment variables or backend setup, it's a
fully static build.

## Scope decisions worth knowing for an interview
- **No accounts/login in v1.** Chose this deliberately to ship in a weekend
  and get something real and live. Multi-user with auth (e.g. Supabase) is
  the natural v2 if this gets traction.
- **Overspending isn't blocked**, categories can go negative and show red.
  Blocking would mean the app refuses to record what actually happened,
  which is worse for a tool meant to reflect reality.
- **Unallocated income is visible as its own bucket** rather than forcing
  full allocation upfront, so partial planning isn't punished.
- **Categories persist across months, transactions don't.** A "groceries"
  envelope with ₹2,000 allocated stays that way until you change it; the
  month switcher lets you look back at past transactions without them
  polluting the current month's numbers.

## Stack
React + TypeScript + Vite + Tailwind CSS v4, lucide-react for icons.
No backend, no auth, no external API calls, so nothing to configure.
