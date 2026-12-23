import { useState } from "react";
import { useSearchParams } from "react-router";
import { PillTabs, Skeleton } from "../components/common/Motion";
import { CreatePostModal } from "../components/posts/CreatePostModal";
import { PostCard } from "../components/posts/PostCard";
import { ResourceCard } from "../components/resources/ResourceCard";
import { EmptyState } from "../components/states";
import { ButtonLink } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useSubjects } from "../hooks/useSubjects";
import { usePosts } from "../services/postService";
import { useResources } from "../services/resourceService";

export function Saved() {
  const { user } = useAuth();
  const store = usePosts();
  const resources = useResources();
  const subjects = useSubjects();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "resources" ? "resources" : "posts";
  const [q, setQ] = useState("");
  const [subject, setSubject] = useState("");
  const [postSort, setPostSort] = useState("trending");
  const [resourceSort, setResourceSort] = useState("latest");
  const [creating, setCreating] = useState(false);

  const savedPosts = store.posts.filter((p) => store.saved.includes(p.id));
  const savedResources = resources.all.filter((r) => resources.saved.includes(r.id));
  const term = q.trim().toLowerCase();

  let posts = savedPosts.filter(
    (p) =>
      (!subject || p.subject === subject) &&
      `${p.title} ${p.body} ${p.subject} ${p.author}`.toLowerCase().includes(term),
  );
  if (postSort === "trending") posts = [...posts].sort((a, b) => b.votes - a.votes);

  let resourceList = savedResources.filter((r) =>
    `${r.title} ${r.subject} ${r.notes} ${r.by}`.toLowerCase().includes(term),
  );
  if (resourceSort === "helpful") resourceList = [...resourceList].sort((a, b) => b.helpful - a.helpful);

  const field =
    "rounded-full border border-rule bg-white px-4 py-2 text-sm shadow-sm transition-all duration-300 hover:border-brand focus:shadow-md";
  const chipBase =
    "rounded-full border px-3.5 py-1.5 text-sm font-medium shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0";
  const activeError = tab === "posts" ? store.error : resources.error;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl">Saved</h1>
          <p className="mt-1 text-sm text-muted">Posts and resources you bookmarked for later.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="inline-flex items-center justify-center rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-ink shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-coral hover:shadow-md active:translate-y-0"
          >
            Create post
          </button>
          <ButtonLink to="/upload" quiet>Share resource</ButtonLink>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <PillTabs
          options={["posts", "resources"]}
          value={tab}
          onChange={(next) => setParams(next === "resources" ? { tab: "resources" } : {}, { replace: true })}
        />
        <span className="text-sm text-muted">
          {savedPosts.length} saved {savedPosts.length === 1 ? "post" : "posts"} · {savedResources.length} saved{" "}
          {savedResources.length === 1 ? "resource" : "resources"}
        </span>
      </div>
      {activeError && (
        <p role="alert" className="rounded-2xl bg-red-50 px-4 py-2 text-sm text-red-700">
          {activeError}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="search"
          aria-label={tab === "posts" ? "Search saved posts" : "Search saved resources"}
          placeholder={tab === "posts" ? "Search saved posts…" : "Search saved resources…"}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className={`${field} min-w-0 flex-1 py-2.5`}
        />
        {tab === "posts" ? (
          <PillTabs options={["trending", "latest"]} value={postSort} onChange={setPostSort} />
        ) : (
          <PillTabs options={["latest", "helpful"]} value={resourceSort} onChange={setResourceSort} />
        )}
      </div>
      {tab === "posts" ? (
        <>
          <div className="flex flex-wrap gap-2">
            {subjects.map((s) => {
              const on = subject === s;
              return (
                <button
                  key={s}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setSubject(on ? "" : s)}
                  className={`${chipBase} ${
                    on ? "border-brand bg-brand text-ink hover:bg-coral" : "border-rule bg-white hover:border-brand hover:bg-wash"
                  }`}
                >
                  {s}
                </button>
              );
            })}
          </div>
          {store.loading ? (
            <Skeleton />
          ) : posts.length ? (
            <div className="space-y-4">
              {posts.map((p) => (
                <div key={p.id} className="rise">
                  <PostCard post={p} store={store} />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title={savedPosts.length ? "No matching saved posts" : "No saved posts yet"}>
              {savedPosts.length ? (
                <p>Try another search or subject.</p>
              ) : (
                <>
                  <p>Tap Save on any post and it will show up here.</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <ButtonLink to="/home">Browse posts</ButtonLink>
                    <ButtonLink to="/saved?tab=resources" quiet>Saved resources</ButtonLink>
                  </div>
                </>
              )}
            </EmptyState>
          )}
        </>
      ) : resources.loading ? (
        <p role="status" className="py-6 text-sm text-muted">
          Loading saved resources…
        </p>
      ) : resourceList.length ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {resourceList.map((r) => {
            const mine = Boolean(user && r.userId === user.id);
            return (
              <ResourceCard
                key={r.id}
                resource={r}
                saved={resources.saved.includes(r.id)}
                liked={resources.marked.includes(r.id)}
                mine={mine}
                saving={resources.saving.includes(r.id)}
                marking={resources.marking.includes(r.id)}
                getFileUrl={resources.getFileUrl}
                onToggleSave={() => resources.toggleSave(r.id)}
                onToggleHelpful={() => resources.toggleHelpful(r.id)}
                onDelete={mine ? () => resources.remove(r.id) : undefined}
              />
            );
          })}
        </div>
      ) : (
        <EmptyState title={savedResources.length ? "No matching saved resources" : "No saved resources yet"}>
          {savedResources.length ? (
            <p>Try another search.</p>
          ) : (
            <>
              <p>Tap Save on any resource and it will appear here.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <ButtonLink to="/explore">Browse resources</ButtonLink>
                <ButtonLink to="/saved?tab=posts" quiet>Saved posts</ButtonLink>
              </div>
            </>
          )}
        </EmptyState>
      )}
      {creating && <CreatePostModal onClose={() => setCreating(false)} onCreate={store.create} />}
    </div>
  );
}
