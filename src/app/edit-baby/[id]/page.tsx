"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

export default function EditBabyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const resolvedParams = use(params);

  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [dueDate, setDueDate] = useState("");

  useEffect(() => {
    async function loadBaby() {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("babies")
        .select("*")
        .eq("id", resolvedParams.id)
        .single();

      if (error || !data) {
        setError("Could not load baby profile.");
      } else {
        setName(data.name);
        setBirthDate(data.birth_date);
        setDueDate(data.due_date || "");
      }
      setIsFetching(false);
    }
    loadBaby();
  }, [resolvedParams.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    const { error: updateError } = await supabase
      .from("babies")
      .update({
        name,
        birth_date: birthDate,
        due_date: dueDate || null,
      })
      .eq("id", resolvedParams.id);

    if (updateError) {
      console.error("Error updating baby:", updateError);
      setError("Failed to update baby profile. Please try again.");
      setIsLoading(false);
    } else {
      router.push("/");
      router.refresh();
    }
  };

  if (isFetching) {
    return (
      <div className="min-h-screen bg-background text-foreground p-6 sm:p-12 flex items-center justify-center">
        <div className="animate-pulse text-primary-500">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-6 sm:p-12">
      <div className="max-w-md mx-auto mt-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight mb-2">
            Edit Baby Profile
          </h1>
          <p className="text-primary-500">
            Update the details for your baby&apos;s timeline.
          </p>
        </div>

        {error && (
          <div className="p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50 border border-red-200">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-6 bg-card p-6 sm:p-8 rounded-2xl shadow-sm border border-border"
        >
          <div>
            <label htmlFor="name" className="block text-sm font-medium mb-1">
              First Name
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border border-border rounded-lg bg-background focus:ring-2 focus:ring-foreground focus:outline-none transition-shadow"
              placeholder="e.g. Leo"
            />
          </div>

          <div>
            <label
              htmlFor="birthDate"
              className="block text-sm font-medium mb-1"
            >
              Birth Date
            </label>
            <input
              id="birthDate"
              type="date"
              required
              min="2010-01-01"
              max="2030-12-31"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full px-4 py-2 border border-border rounded-lg bg-background focus:ring-2 focus:ring-foreground focus:outline-none transition-shadow"
            />
          </div>

          <div>
            <label htmlFor="dueDate" className="block text-sm font-medium mb-1">
              Due Date (Optional)
            </label>
            <p className="text-xs text-primary-400 mb-2">
              Used for calculating adjusted age for premature babies.
            </p>
            <input
              id="dueDate"
              type="date"
              min="2010-01-01"
              max="2030-12-31"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-4 py-2 border border-border rounded-lg bg-background focus:ring-2 focus:ring-foreground focus:outline-none transition-shadow"
            />
          </div>

          <div className="flex gap-4">
             <button
              type="button"
              onClick={() => router.push("/")}
              className="w-full py-3 rounded-lg font-medium border border-border hover:bg-primary-50 transition-colors"
             >
                Cancel
             </button>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-foreground text-background py-3 rounded-lg font-medium hover:scale-[1.02] active:scale-95 transition-transform disabled:opacity-70 flex items-center justify-center gap-2"
            >
              {isLoading && (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
              )}
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
