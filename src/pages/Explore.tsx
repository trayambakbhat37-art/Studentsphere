import { useState } from "react";
import ExploreTransition from "../components/ExploreTransition";
import LibraryTransition from "../components/LibraryTransition";
import { PillTabs } from "../components/common/Motion";
import { ResourceCard } from "../components/resources/ResourceCard";
import { EmptyState } from "../components/states";
import { ButtonLink } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useSubjects } from "../hooks/useSubjects";
import { useTabTransition } from "../hooks/useTabTransition";
import { types, useResources } from "../services/resourceService";

export function Explore({ library = false }: { library?: boolean }) {
  const s = useResources();
  const { user } = useAuth();
  const subjects = useSubjects();
  const [showTransition, finishTransition] = useTabTransition(
    library ? "libraryTransition" : "exploreTransition",
  );
  const [q, setQ] = useState("");
  const [subject, setSubject] = useState("");
  const [type, setType] = useState("");
  const [sort, setSort] = useState("latest");
  const [tab, setTab] = useState("saved");

  const inLibrary = (r: (typeof s.all)[number]) =>
    !library || (tab === "saved" ? s.saved.includes(r.id) : s.added.some((a) => a.id === r.id));
  const matching = s.all.filter(
    (r) =>
      inLibrary(r) &&
      (!subject || r.subject === subject) &&
      (!type || r.type === type) &&
      `${r.title} ${r.subject} ${r.notes}`.toLowerCase().includes(q.toLowerCase()),
  );
  let list = matching;
  if (sort === "helpful") list = [...list].sort((a, b) => b.helpful - a.helpful);
  const hasItems = s.all.some(inLibrary);

  const field = "rounded-full border border-rule bg-white px-4 py-2 text-sm shadow-sm transition-all duration-300 hover:border-brand focus:shadow-md";

  const emptyAction = library && tab === "saved"
    ? { to: "/explore", label: "Browse resources" }
    : { to: "/upload", label: "Upload a resource" };

  return (
    <div className={`relative min-h-[460px] ${showTransition ? "transition-stage-active" : ""}`}>
      <div className={`space-y-5 transition-opacity duration-300 ${showTransition ? "pointer-events-none max-h-0 overflow-hidden opacity-0" : "opacity-100"}`}>
        <h1 className="text-3xl">{library ? "My library" : "Explore resources"}</h1>
        {library && (
          <div className="flex flex-wrap items-center gap-3">
            <PillTabs options={["saved", "uploads"]} value={tab} onChange={setTab} />
            <ButtonLink to="/saved?tab=posts" quiet>Saved posts</ButtonLink>
          </div>
        )}
        <input
          type="search"
          aria-label="Search resources"
          placeholder="Search topics, notes or lectures…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className={`${field} w-full py-3 focus:bg-white`}
        />
        <div className="flex flex-wrap gap-2">
          <select aria-label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} className={field}>
            <option value="">All subjects</option>
            {subjects.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <select aria-label="Type" value={type} onChange={(e) => setType(e.target.value)} className={field}>
            <option value="">All types</option>
            {types.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <PillTabs options={["latest", "helpful"]} value={sort} onChange={setSort} />
        </div>
        {s.error && (
          <p role="alert" className="rounded-2xl bg-red-50 px-4 py-2 text-sm text-red-700">
            {s.error}
          </p>
        )}
        {s.loading ? (
          <p className="text-sm text-muted">Loading resources…</p>
        ) : !list.length ? (
          <EmptyState title={hasItems ? "No matching resources" : "Nothing here yet"}>
            {hasItems ? (
              <p>Try a different search or filter.</p>
            ) : (
              <ButtonLink to={emptyAction.to}>{emptyAction.label}</ButtonLink>
            )}
          </EmptyState>
        ) : null}
        <div className="grid gap-4 sm:grid-cols-2">
          {list.map((r) => {
            const mine = Boolean(user && r.userId === user.id);
            return (
              <ResourceCard
                key={r.id}
                resource={r}
                saved={s.saved.includes(r.id)}
                liked={s.marked.includes(r.id)}
                mine={mine}
                saving={s.saving.includes(r.id)}
                marking={s.marking.includes(r.id)}
                getFileUrl={s.getFileUrl}
                onToggleSave={() => s.toggleSave(r.id)}
                onToggleHelpful={() => s.toggleHelpful(r.id)}
                onDelete={mine ? () => s.remove(r.id) : undefined}
              />
            );
          })}
        </div>
      </div>
      {library && showTransition && <LibraryTransition onDone={finishTransition} />}
      {!library && showTransition && <ExploreTransition onDone={finishTransition} />}
    </div>
  );
}
