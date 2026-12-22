import { BookOpen } from "lucide-react";
import { useState } from "react";
import { communities as subjectIcons } from "../data/subjects";
import { useCommunities } from "../services/communityService";

export function Communities() {
  const { communities, loading, error, toggleJoin } = useCommunities();
  const [pending, setPending] = useState("");

  async function toggle(communityId: string, joined: boolean) {
    if (pending) return;
    setPending(communityId);
    await toggleJoin(communityId, joined);
    setPending("");
  }

  return (
    <>
      <h1 className="text-3xl">Communities</h1>
      <p className="mt-1 text-muted">Join subject groups to connect with peers.</p>
      {error && <p role="alert" className="mt-2 rounded-2xl bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}
      {loading ? (
        <p className="mt-6 text-sm text-muted">Loading communities…</p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {communities.map((c, idx) => {
            const visual = subjectIcons[idx % subjectIcons.length];
            const Icon = visual?.Icon ?? BookOpen;
            const tone = visual?.tone ?? "bg-brand";
            return (
              <article key={c.id} className="lift overflow-hidden rounded-3xl bg-white">
                <div className={`flex h-20 justify-end p-4 text-white ${tone}`}>
                  <Icon size={44} aria-hidden />
                </div>
                <div className="p-4">
                  <h2 className="text-lg">{c.name}</h2>
                  <p className="text-sm text-muted">{c.description}</p>
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span>{c.members} members</span>
                    <button
                      type="button"
                      aria-pressed={c.joined}
                      aria-busy={pending === c.id}
                      disabled={pending === c.id}
                      onClick={() => void toggle(c.id, c.joined)}
                      className={`inline-flex min-w-20 items-center justify-center rounded-full px-4 py-1.5 text-sm font-medium shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 disabled:cursor-wait disabled:opacity-60 ${
                        c.joined ? "bg-wash text-ink hover:bg-peach" : "bg-brand text-ink hover:bg-coral"
                      }`}
                    >
                      {pending === c.id ? "…" : c.joined ? "Leave" : "Join"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
