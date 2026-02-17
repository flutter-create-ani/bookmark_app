import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { BookmarksClient } from "./BookmarksClient";

export default async function BookmarksPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  const { data: initialBookmarks } = await supabase
    .from("bookmarks")
    .select("id, user_id, title, url, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <BookmarksClient
      user={user}
      initialBookmarks={initialBookmarks ?? []}
    />
  );
}
