"use client";

import { useEffect, useState } from "react";
import { getBrowserSupabaseClient } from "../lib/supabaseClient";
import BookmarkForm from "./BookmarkForm";
import BookmarkList from "./BookmarkList";

export default function BookmarksClient() {
  const [user, setUser] = useState(null);
  const [bookmarks, setBookmarks] = useState([]);
  const [loadingUser, setLoadingUser] = useState(true);
  const [loadingBookmarks, setLoadingBookmarks] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const supabase = getBrowserSupabaseClient();
    let cleanupRealtime = null;

    const fetchBookmarks = async (supabaseClient, currentUser) => {
      setLoadingBookmarks(true);
      setError(null);

      const { data, error: fetchError } = await supabaseClient
        .from("Bookmarks")
        .select("*")
        .eq("user_id", currentUser.id)
        .order("created_at", { ascending: false });

      if (fetchError) {
        console.error(fetchError);
        setError(`Failed to load bookmarks: ${fetchError.message}`);
        setBookmarks([]);
      } else {
        setBookmarks(data || []);
      }

      setLoadingBookmarks(false);
    };

    const setupRealtime = (supabaseClient, currentUser) => {
      const channel = supabaseClient
        .channel(`bookmarks-realtime-${currentUser.id}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "Bookmarks",
            filter: `user_id=eq.${currentUser.id}`,
          },
          (payload) => {
            // Handle realtime events
            if (payload.eventType === "INSERT") {
              setBookmarks((prev) => [payload.new, ...prev]);
            } else if (payload.eventType === "DELETE") {
              setBookmarks((prev) =>
                prev.filter((b) => b.id !== payload.old.id)
              );
            } else if (payload.eventType === "UPDATE") {
              setBookmarks((prev) =>
                prev.map((b) => (b.id === payload.new.id ? payload.new : b))
              );
            }
          }
        )
        .subscribe();

      return () => {
        supabaseClient.removeChannel(channel);
      };
    };

    const init = async () => {
      setLoadingUser(true);
      const { data, error: userError } = await supabase.auth.getUser();

      if (userError) {
        console.error(userError);
        setError("Failed to load user session.");
        setLoadingUser(false);
        return;
      }

      const currentUser = data?.user ?? null;
      setUser(currentUser);
      setLoadingUser(false);

      if (!currentUser) {
        setLoadingBookmarks(false);
        return;
      }

      await fetchBookmarks(supabase, currentUser);
      cleanupRealtime = setupRealtime(supabase, currentUser);
    };

    init();

    return () => {
      if (cleanupRealtime) {
        cleanupRealtime();
      }
    };
  }, []);

  const handleDelete = async (id) => {
    if (!user) return;
    const supabase = getBrowserSupabaseClient();

    const { error: deleteError } = await supabase
      .from("Bookmarks")
      .delete()
      .eq("id", id);

    if (deleteError) {
      console.error(deleteError);
      setError("Failed to delete bookmark.");
      return;
    }

    // Realtime will also handle this, but we update optimistically
    setBookmarks((prev) => prev.filter((b) => b.id !== id));
  };

  if (loadingUser) {
    return <p className="text-sm text-slate-300">Checking session...</p>;
  }

  if (!user) {
    return (
      <div className="space-y-2">
        <p className="text-sm text-slate-300">
          You need to be signed in to manage bookmarks.
        </p>
        <p className="text-xs text-slate-500">
          Use the <span className="font-semibold">Sign in with Google</span> button in the header.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <p className="text-xs text-red-400 bg-red-950/40 border border-red-900/60 rounded-md px-3 py-2">
          {error}
        </p>
      )}
      <BookmarkForm 
        user={user} 
        onSuccess={async () => {
          // Refresh bookmarks after successful insert (realtime should handle it, but this is a fallback)
          const supabase = getBrowserSupabaseClient();
          setLoadingBookmarks(true);
          const { data, error: fetchError } = await supabase
            .from("Bookmarks")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false });
          
          if (!fetchError && data) {
            setBookmarks(data);
          }
          setLoadingBookmarks(false);
        }}
      />
      <BookmarkList
        bookmarks={bookmarks}
        onDelete={handleDelete}
        loading={loadingBookmarks}
      />
    </div>
  );
}


