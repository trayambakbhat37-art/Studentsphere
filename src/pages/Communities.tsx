import { BookOpen } from "lucide-react";
import { communities as subjectIcons } from "../data/subjects";
import { useCommunities } from "../services/communityService";

export function Communities() {
  const { communities, loading, error, toggleJoin } = useCommunities();

  return (
    <>
      <h1 className="text-3xl">Communities</h1>
      <p className="mt-1 text-muted">Join subject groups to connect with peers.</p>
      {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
      {loading ? (
        <p className="mt-6 text-sm text-muted">Loading communities…</p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {communities.map((c, idx) => {
            const visual = subjectIcons[idx % subjectIcons.length];
            const Icon = visual?.Icon ?? BookOpen;
            const tone = visual?.tone ?? "bg-brand";
            return (
              <article
                key={c.id}
                className="overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className={`flex h-20 justify-end p-4 text-white ${tone}`}>
                  <Icon size={44} aria-hidden />
                </div>
                <div className="p-4">
                  <h2 className="text-lg">{c.name}</h2>
                  <p className="text-sm text-muted">{c.description}</p>
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span>{c.members} members</span>
                    <button
                      aria-pressed={c.joined}
                      onClick={() => void toggleJoin(c.id, c.joined)}
                      className={`rounded-full px-4 py-1.5 font-medium ${c.joined ? "bg-wash" : "bg-brand text-ink"}`}
                    >
                      {c.joined ? "Leave" : "Join"}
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
