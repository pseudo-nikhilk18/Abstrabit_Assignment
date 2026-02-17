import Link from "next/link";

export default function HomePage() {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Welcome to Smart Bookmarks</h2>
      <p className="text-slate-300">
        A simple bookmark manager with real-time updates. Sign in with Google to get started.
      </p>
      <Link
        href="/bookmarks"
        className="inline-flex items-center justify-center rounded-md bg-sky-500 px-4 py-2 text-sm font-medium text-white hover:bg-sky-400 transition-colors"
      >
        Go to Bookmarks →
      </Link>
    </div>
  );
}
