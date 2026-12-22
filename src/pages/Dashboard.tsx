import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { Notebook } from "../components/common/Notebook";
import { PillTabs, Skeleton } from "../components/common/Motion";
import { CreatePostModal } from "../components/posts/CreatePostModal";
import { PostCard } from "../components/posts/PostCard";
import { EmptyState } from "../components/states";
import { ButtonLink } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useHighlights } from "../hooks/useHighlights";
import { useProfile } from "../hooks/useProfile";
import { useSubjects } from "../hooks/useSubjects";
import { usePosts } from "../services/postService";

export function Dashboard({ savedOnly = false }: { savedOnly?: boolean }) {
  const { user } = useAuth();
  const { profile } = useProfile();
  const store = usePosts();
  const subjects = useSubjects();
  const { resources, contributors } = useHighlights();
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const firstName = profile?.full_name?.split(/\s+/)[0] || profile?.username || "Student";
  const stats = [
    ["Posts saved", store.saved.length, "bg-coral"],
    ["Posts created", store.posts.filter((p) => p.userId === user?.id).length, "bg-sun"],
    ["Total posts", store.posts.length, "bg-sky"],
    ["Upvotes given", Object.values(store.votes).filter((v) => v === 1).length, "bg-brand"],
  ] as const;
  const [subject, setSubject] = useState("");
  const [sort, setSort] = useState("trending");
  const [creating, setCreating] = useState(false);
  useEffect(() => setQuery(params.get("q") ?? ""), [params]);
  let list = store.posts.filter((p) => (!savedOnly || store.saved.includes(p.id)) && (!subject || p.subject === subject) &&
    `${p.title} ${p.body} ${p.subject}`.toLowerCase().includes(query.toLowerCase()));
  if (sort === "trending") list = [...list].sort((a, b) => b.votes - a.votes);
  return (
    <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_17rem] xl:gap-8">
      <div className="space-y-4">
        {savedOnly ? <h1 className="text-3xl">Saved posts</h1> : <>
          <div className="flex items-center justify-between gap-4 overflow-hidden rounded-3xl bg-peach p-6">
            <div><h1 className="text-3xl">Welcome back, {firstName}</h1><p className="mt-2 text-ink">Pick up a subject or share something that helped you.</p></div>
            <div className="hidden sm:block"><Notebook name={firstName} label="My Notebook" /></div>
          </div>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">{stats.map(([label, n, tone]) => <div key={label} className="rounded-2xl bg-white p-4 shadow-sm"><span className={`block h-1.5 w-8 rounded-full ${tone}`} /><dd className="mt-2 text-2xl font-bold">{n}</dd><dt className="text-sm text-muted">{label}</dt></div>)}</dl>
        </>}
        {store.error && <p role="alert" className="text-sm text-red-600">{store.error}</p>}
        <input type="search" aria-label="Search posts" placeholder="Search posts and subjects" value={query} onChange={(e) => setQuery(e.target.value)} className="w-full rounded-full border border-rule bg-white px-4 py-3 shadow-sm transition-all duration-300 focus:shadow-lg sm:w-2/3 sm:focus:w-full" />
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="inline-flex items-center justify-center rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-ink shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-coral hover:shadow-md active:translate-y-0"
          >
            Create post
          </button>
          <ButtonLink to="/upload" quiet>Share resource</ButtonLink>
          <div className="ml-auto"><PillTabs options={["trending", "latest"]} value={sort} onChange={setSort} /></div>
        </div>
        {store.loading ? <Skeleton /> : list.length ? list.map((p) => <div key={p.id} className="rise"><PostCard post={p} store={store} /></div>)
          : <EmptyState title="No posts to show">{savedOnly ? "Save a post and it will appear here." : "Try another search or subject."}</EmptyState>}
      </div>
      <aside className="mt-10 space-y-6 text-sm xl:mt-0">
        <section><h2 className="mb-2 text-lg">Subjects</h2>
          <div className="flex flex-wrap gap-2">{subjects.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={subject === s}
              onClick={() => setSubject(subject === s ? "" : s)}
              className={`rounded-full border px-3.5 py-1.5 text-sm font-medium shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 ${
                subject === s ? "border-brand bg-brand text-ink hover:bg-coral" : "border-rule bg-white hover:border-brand hover:bg-wash"
              }`}
            >
              {s}
            </button>))}</div>
        </section>
        {[["Helpful resources", resources], ["Top contributors", contributors]].map(([title, rows]) => (
          <section key={title as string}><h2 className="mb-1 text-lg">{title as string}</h2>
            {!(rows as string[][]).length && <p className="border-t border-rule py-2 text-muted">Nothing shared yet.</p>}
            {(rows as string[][]).map(([a, b]) => <p key={a + b} className="border-t border-rule py-2">{a}<span className="block text-muted">{b}</span></p>)}
          </section>))}
      </aside>
      {creating && <CreatePostModal onClose={() => setCreating(false)} onCreate={store.create} />}
    </div>
  );
}
