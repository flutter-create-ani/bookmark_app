import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { SignIn } from "./SignIn";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/bookmarks");
  }

  const { error } = await searchParams;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4 dark:bg-zinc-950">
      <main className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h1 className="mb-2 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
          Smart Bookmark
        </h1>
        <p className="mb-6 text-zinc-600 dark:text-zinc-400">
          Save and manage your bookmarks. Sign in with Google to get started.
        </p>
        {error === "auth" && (
          <p className="mb-3 text-sm text-amber-600 dark:text-amber-400">
            Sign-in was cancelled or failed. Please try again.
          </p>
        )}
        <SignIn />
      </main>
    </div>
  );
}
