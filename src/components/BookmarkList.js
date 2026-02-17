"use client";

export default function BookmarkList({ bookmarks, onDelete, loading }) {
  if (loading) {
    return (
      <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-4 text-sm text-slate-300">
        Loading bookmarks...
      </div>
    );
  }

  if (!bookmarks.length) {
    return (
      <div className="rounded-lg border border-dashed border-slate-800 bg-slate-900/30 p-4 text-sm text-slate-400">
        No bookmarks yet. Add your first one above.
      </div>
    );
  }

  return (
    <ul className="space-y-2">
      {bookmarks.map((b) => (
        <li
          key={b.id}
          className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/40 px-3 py-2"
        >
          <div className="min-w-0">
            <a
              href={b.url}
              target="_blank"
              rel="noreferrer"
              className="block truncate text-sm font-medium text-sky-400 hover:underline"
            >
              {b.title}
            </a>
            <p className="truncate text-xs text-slate-400">{b.url}</p>
          </div>
          <button
            onClick={() => onDelete(b.id)}
            className="ml-3 rounded-md border border-red-500/60 px-2 py-1 text-[11px] font-medium text-red-300 hover:bg-red-500/10"
          >
            Delete
          </button>
        </li>
      ))}
    </ul>
  );
}


