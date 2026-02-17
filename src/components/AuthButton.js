"use client";

import { useEffect, useState } from "react";
import { getBrowserSupabaseClient } from "../lib/supabaseClient";

export default function AuthButton() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const supabase = getBrowserSupabaseClient();

    supabase.auth.getUser().then(({ data }) => {
      setUser(data?.user ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleSignIn = async () => {
    const supabase = getBrowserSupabaseClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
  };

  const handleSignOut = async () => {
    const supabase = getBrowserSupabaseClient();
    await supabase.auth.signOut();
  };

  if (loading) {
    return (
      <span className="text-xs text-slate-400">
        Checking session...
      </span>
    );
  }

  if (!user) {
    return (
      <button
        onClick={handleSignIn}
        className="rounded-md bg-slate-100 px-3 py-1 text-xs font-medium text-slate-900 hover:bg-white transition"
      >
        Sign in with Google
      </button>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-slate-300 max-w-[140px] truncate">
        {user.email}
      </span>
      <button
        onClick={handleSignOut}
        className="rounded-md border border-slate-600 px-3 py-1 text-xs font-medium text-slate-100 hover:bg-slate-800 transition"
      >
        Sign out
      </button>
    </div>
  );
}


