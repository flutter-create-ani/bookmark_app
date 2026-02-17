"use client";

import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import type { Bookmark } from "@/types/database";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const REFRESH_EVENT = "bookmarks-refresh";

async function fetchBookmarks(
  supabase: ReturnType<typeof createClient>,
  userId: string
): Promise<Bookmark[]> {
  const { data } = await supabase
    .from("bookmarks")
    .select("id, user_id, title, url, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  return data ?? [];
}

export function BookmarksClient({
  user,
  initialBookmarks,
}: {
  user: User;
  initialBookmarks: Bookmark[];
}) {
  const router = useRouter();
  const supabase = createClient();
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(initialBookmarks);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Broadcast channel: all tabs for this user subscribe; when one tab adds/deletes, it broadcasts and others refetch
  useEffect(() => {
    const channel = supabase
      .channel(`bookmarks:${user.id}`)
      .on("broadcast", { event: REFRESH_EVENT }, async () => {
        const data = await fetchBookmarks(supabase, user.id);
        setBookmarks(data);
      })
      .subscribe();

    channelRef.current = channel;
    return () => {
      channelRef.current = null;
      supabase.removeChannel(channel);
    };
  }, [user.id]);

  function broadcastRefresh() {
    channelRef.current?.send({
      type: "broadcast",
      event: REFRESH_EVENT,
      payload: {},
    });
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const trimmedTitle = title.trim();
    const trimmedUrl = url.trim();
    if (!trimmedTitle || !trimmedUrl) {
      setError("Title and URL are required.");
      return;
    }
    try {
      new URL(trimmedUrl);
    } catch {
      setError("Please enter a valid URL.");
      return;
    }
    setLoading(true);
    const { error: insertError } = await supabase.from("bookmarks").insert({
      user_id: user.id,
      title: trimmedTitle,
      url: trimmedUrl,
    });
    setLoading(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }
    setTitle("");
    setUrl("");
    const next = await fetchBookmarks(supabase, user.id);
    setBookmarks(next);
    broadcastRefresh();
  }

  async function handleDelete(id: string) {
    await supabase.from("bookmarks").delete().eq("id", id).eq("user_id", user.id);
    const next = await fetchBookmarks(supabase, user.id);
    setBookmarks(next);
    broadcastRefresh();
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/");
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold">Smart Bookmark</h1>
          <div className="flex items-center gap-3">
            <span className="text-sm text-zinc-500 dark:text-zinc-400 truncate max-w-[180px]">
              {user.email}
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              className="text-sm px-3 py-1.5 rounded-md bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        <form onSubmit={handleAdd} className="mb-8 space-y-3">
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <input
            type="url"
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {error && (
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium"
          >
            {loading ? "Adding…" : "Add bookmark"}
          </button>
        </form>

        <section>
          <h2 className="text-lg font-medium mb-4">Your bookmarks</h2>
          {bookmarks.length === 0 ? (
            <p className="text-zinc-500 dark:text-zinc-400">
              No bookmarks yet. Add one above.
            </p>
          ) : (
            <ul className="space-y-2">
              {bookmarks.map((b) => (
                <li
                  key={b.id}
                  className="flex items-center justify-between gap-3 py-3 px-4 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
                >
                  <div className="min-w-0 flex-1">
                    <a
                      href={b.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-blue-600 dark:text-blue-400 hover:underline truncate block"
                    >
                      {b.title}
                    </a>
                    <a
                      href={b.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-zinc-500 dark:text-zinc-400 truncate block"
                    >
                      {b.url}
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(b.id)}
                    className="shrink-0 px-3 py-1.5 text-sm rounded-md text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950"
                    aria-label={`Delete ${b.title}`}
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
