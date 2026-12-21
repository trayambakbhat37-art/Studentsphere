import { Bookmark, FileText, ThumbsUp } from "lucide-react";
import { useState } from "react";
import { PillTabs } from "../components/common/Motion";
import { EmptyState } from "../components/states";
import { ButtonLink } from "../components/ui";
import { useSubjects } from "../hooks/useSubjects";
import { types, useResources } from "../services/resourceService";

export function Explore({ library = false }: { library?: boolean }) {
  const s = useResources();
  const subjects = useSubjects();
  const [q, setQ] = useState("");
  const [subject, setSubject] = useState("");
  const [type, setType] = useState("");
  const [sort, setSort] = useState("latest");
  const [tab, setTab] = useState("saved");
  const [open, setOpen] = useState("");
  const [fileError, setFileError] = useState("");

  let list = s.all.filter(
    (r) =>
      (!library || (tab === "saved" ? s.saved.includes(r.id) : s.added.some((a) => a.id === r.id))) &&
      (!subject || r.subject === subject) &&
      (!type || r.type === type) &&
      `${r.title} ${r.subject} ${r.notes}`.toLowerCase().includes(q.toLowerCase())
  );
  if (sort === "helpful") list = [...list].sort((a, b) => b.helpful - a.helpful);

  const field = "rounded-full border border-rule bg-white px-4 py-2 text-sm";
  const chip = "flex items-center gap-1.5 rounded-full bg-wash px-3 py-1.5 text-sm";

  async function openStoredFile(filePath: string) {
    setFileError("");
    try {
      const signedUrl = await s.getFileUrl(filePath);
      window.open(signedUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      setFileError(err instanceof Error ? err.message : "Could not open file.");
    }
  }

  return (
    <div className="space-y-5">
      <h1 className="text-3xl">{library ? "My library" : "Explore resources"}</h1>
      {library && (
        <div className="flex flex-wrap items-center gap-3">
          <PillTabs options={["saved", "uploads"]} value={tab} onChange={setTab} />
          <ButtonLink to="/saved" quiet>Saved posts</ButtonLink>
        </div>
      )}
      <input
        type="search"
        aria-label="Search resources"
        placeholder="Search topics, notes or lectures…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className={`${field} w-full py-3`}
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
      {(s.error || fileError) && (
        <p role="alert" className="text-sm text-red-600">
          {s.error || fileError}
        </p>
      )}
      {s.loading ? (
        <p className="text-sm text-muted">Loading resources…</p>
      ) : !list.length ? (
        <EmptyState title="Nothing here yet">
          <ButtonLink to={library && tab === "uploads" ? "/upload" : "/explore"}>
            {library && tab === "uploads" ? "Upload a resource" : "Browse resources"}
          </ButtonLink>
        </EmptyState>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        {list.map((r) => {
          const kept = s.saved.includes(r.id);
          const liked = s.marked.includes(r.id);
          return (
            <article key={r.id} className="rise lift overflow-hidden rounded-2xl bg-white">
              <div className="flex h-24 items-end justify-between bg-linear-to-br from-brand to-sun p-4">
                <FileText size={36} aria-hidden />
                <span className="rounded-full bg-white px-3 py-1 text-xs">{r.type}</span>
              </div>
              <div className="p-4">
                <h2 className="text-lg">{r.title}</h2>
                <p className="text-sm text-muted">
                  {r.subject}, shared by {r.by}
                </p>
                {open === r.id && (
                  <div className="rise mt-3 rounded-xl bg-wash p-3 text-sm">
                    <p>{r.notes || "No description."}</p>
                    {r.url && (
                      <a href={r.url} target="_blank" rel="noopener noreferrer" className="mt-2 block text-deep underline">
                        Open link
                      </a>
                    )}
                    {r.filePath && (
                      <button
                        type="button"
                        onClick={() => void openStoredFile(r.filePath!)}
                        className="mt-2 block text-deep underline"
                      >
                        Open / download file
                      </button>
                    )}
                  </div>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    className="rounded-full bg-brand px-4 py-1.5 text-sm font-medium"
                    aria-expanded={open === r.id}
                    onClick={() => setOpen(open === r.id ? "" : r.id)}
                  >
                    {open === r.id ? "Close" : "View"}
                  </button>
                  <button className={chip} aria-pressed={liked} onClick={() => void s.toggleHelpful(r.id)}>
                    <ThumbsUp size={14} className={liked ? "fill-brand" : ""} />
                    {r.helpful + (liked ? 1 : 0)}
                    <span className="sr-only">helpful</span>
                  </button>
                  <button className={chip} aria-pressed={kept} onClick={() => void s.toggleSave(r.id)}>
                    <Bookmark size={14} className={kept ? "fill-brand" : ""} />
                    {kept ? "Saved" : "Save"}
                  </button>
                  {library && tab === "uploads" && (
                    <button
                      className={chip}
                      onClick={() => {
                        if (window.confirm("Delete this resource?")) void s.remove(r.id);
                      }}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
