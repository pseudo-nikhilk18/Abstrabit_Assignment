## Smart Bookmarks – Assignment Submission

A simple **personal bookmark manager** built with:

- **Next.js App Router** (no Pages Router)
- **Supabase** (Auth, Database, Realtime)
- **Tailwind CSS** for styling

It satisfies the assignment requirements:

- **Google OAuth only** – sign up / log in with Google via Supabase Auth.
- **Add bookmark** – logged-in users can add a bookmark (title + URL).
- **Private per user** – bookmarks are scoped by `user_id` and protected by Supabase Row Level Security.
- **Realtime updates** – bookmark list updates live across multiple tabs using Supabase Realtime.
- **Delete bookmark** – users can delete their own bookmarks.

---

## Tech Stack

- **Frontend / Framework**: Next.js 16 (App Router)
- **Auth / DB / Realtime**: Supabase (PostgreSQL + Auth + Realtime)
- **UI**: React + Tailwind CSS

---

## App Structure (high level)

- `src/app/layout.js` – root layout and header with auth button.
- `src/app/page.js` – landing page with CTA to `/bookmarks`.
- `src/app/bookmarks/page.js` – main bookmarks screen.
- `src/components/AuthButton.js` – Google sign-in/out using Supabase client.
- `src/components/BookmarkForm.js` – add-bookmark form (title + URL).
- `src/components/BookmarkList.js` – list + delete UI.
- `src/components/BookmarksClient.js` – client-side logic: load user, fetch bookmarks, subscribe to realtime.
- `src/lib/supabaseClient.js` – browser Supabase client factory.

Database (Supabase):

- Table: `Bookmarks`
  - `id` (uuid, primary key, default `gen_random_uuid()`)
  - `user_id` (uuid, references `auth.users.id`)
  - `title` (text, not null)
  - `url` (text, not null)
  - `created_at` (timestamptz, default `now()`)

Row Level Security (RLS) policies ensure:

- Users can **select** only rows where `user_id = auth.uid()`.
- Users can **insert** only rows where `user_id = auth.uid()`.
- Users can **delete** only rows where `user_id = auth.uid()`.

Realtime:

- Supabase Realtime is enabled for the `public."Bookmarks"` table via `supabase_realtime` publication.
- Client subscribes to `postgres_changes` for `INSERT`, `UPDATE`, `DELETE` filtered by the current `user_id`.

---

## Running the App Locally

### 1. Prerequisites

- Node.js (LTS)
- npm
- Supabase account
- Google account (for OAuth)

### 2. Install dependencies

From the `smart-bookmarks` folder:

```bash
npm install
```

### 3. Supabase setup

1. Create a new project in Supabase.
2. Go to **Project Settings → API** and copy:
   - `Project URL`
   - `anon` public key
3. Create the `Bookmarks` table (example SQL):

```sql
CREATE TABLE IF NOT EXISTS public."Bookmarks" (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public."Bookmarks" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own bookmarks"
  ON public."Bookmarks"
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own bookmarks"
  ON public."Bookmarks"
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own bookmarks"
  ON public."Bookmarks"
  FOR DELETE
  USING (auth.uid() = user_id);

ALTER PUBLICATION supabase_realtime ADD TABLE public."Bookmarks";
```

### 4. Google OAuth in Supabase

1. In Supabase: **Auth → Providers → Google**.
2. Copy the **Callback URL** shown there.
3. In **Google Cloud Console**:
   - Configure OAuth consent screen (External).
   - Create **OAuth client ID** (Web application).
   - Add the Supabase **Callback URL** as an authorized redirect URI.
   - Copy the **Client ID** and **Client Secret**.
4. Back in Supabase Google provider:
   - Paste **Client ID** and **Client Secret**.
   - Enable provider and save.

### 5. Local environment variables

Create `.env.local` in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

### 6. Start the dev server

```bash
npm run dev
```

Visit `http://localhost:3000`, click **“Go to Bookmarks →”**, then use **“Sign in with Google”** in the header.

---

## Deployment to Vercel

1. **GitHub repo**
   - Initialize git in `smart-bookmarks` if not already:

   ```bash
   git init
   git add .
   git commit -m "Initial Smart Bookmarks implementation"
   ```

   - Create a public GitHub repo and push:

   ```bash
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

2. **Create Vercel project**
   - Go to Vercel, import the GitHub repo.
   - Framework preset: **Next.js**.

3. **Environment variables (Vercel)**
   - In Vercel project settings → Environment Variables:
     - `NEXT_PUBLIC_SUPABASE_URL` – same as local.
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY` – same as local.
   - Redeploy.

4. **Update Google OAuth redirect for production**
   - After first deploy, note your Vercel domain: e.g. `https://smart-bookmarks.vercel.app`.
   - In Supabase **Auth → Providers → Google**, add the **new Supabase Callback URL** that includes your production domain (Supabase will show it).
   - In Google Cloud Console, add the matching callback URL as an authorized redirect URI for the same OAuth client.

5. **Verify**
   - Open the Vercel URL.
   - Sign in with Google.
   - Add / delete bookmarks.
   - Open two tabs to confirm realtime updates.

---

## Problems Encountered & How They Were Solved

- **1. Realtime not working across tabs**  
  - Problem: Changes updated on the current tab but not in another open tab.  
  - Causes:
    - Realtime not initially enabled for the table in Supabase.
    - No fallback refresh after insert.  
  - Solution:
    - Enabled `public."Bookmarks"` in the `supabase_realtime` publication.
    - Subscribed to `postgres_changes` with a per-user channel.
    - Added an `onSuccess` callback in `BookmarkForm` to re-fetch bookmarks after insert as a fallback.

---

## How to Use (Summary)

1. Open the app (local or Vercel URL).
2. Click **“Go to Bookmarks →”**.
3. Use **“Sign in with Google”** in the header.
4. Add bookmarks (title + URL). They will show instantly.
5. Open another tab to the same `/bookmarks` URL:
   - Adding/deleting in one tab updates the other in real time.
6. Click **“Delete”** to remove a bookmark (only your own bookmarks are visible and deletable).

