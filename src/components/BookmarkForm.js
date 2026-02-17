"use client";

import { useState } from "react";
import { getBrowserSupabaseClient } from "../lib/supabaseClient";

export default function BookmarkForm({ user, onSuccess }) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !url.trim()) {
      setError("Title and URL are required.");
      return;
    }

    try {
      setLoading(true);
      const supabase = getBrowserSupabaseClient();

      const { error: insertError } = await supabase.from("Bookmarks").insert({
        title: title.trim(),
        url: url.trim(),
        user_id: user.id,
      });

      if (insertError) {
        console.error(insertError);
        setError("Failed to add bookmark. Please try again.");
        return;
      }

      setTitle("");
      setUrl("");
      
      // Call onSuccess callback if provided
      if (onSuccess) {
        onSuccess();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border border-slate-800 bg-slate-900/40 p-4">
      <h3 className="text-sm font-semibold text-slate-100">Add a new bookmark</h3>
      <div className="space-y-2">
        <label className="block text-xs text-slate-400">
          Title
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-sky-500"
            placeholder="e.g. Supabase Docs"
          />
        </label>
        <label className="block text-xs text-slate-400">
          URL
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-sky-500"
            placeholder="https://supabase.com/docs"
          />
        </label>
      </div>
      {error && <p className="text-xs text-red-400">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center justify-center rounded-md bg-sky-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-400 disabled:opacity-60"
      >
        {loading ? "Adding..." : "Add bookmark"}
      </button>
    </form>
  );
}


