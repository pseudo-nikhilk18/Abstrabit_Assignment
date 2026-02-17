"use client";

import BookmarksClient from "../../components/BookmarksClient";

export default function BookmarksPage() {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">Your Bookmarks</h2>
      <p className="text-slate-300 text-sm">
        Add, view, and delete your personal bookmarks. Changes sync in real-time across tabs.
      </p>
      <BookmarksClient />
    </div>
  );
}

