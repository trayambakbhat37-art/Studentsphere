import { useNavigate } from "react-router";
import { EmptyState } from "../components/states";
import { useNotifications } from "../services/notificationService";

export function Notifications() {
  const { items, loading, error, markRead, markAllRead } = useNotifications();
  const go = useNavigate();
  const allRead = items.length === 0 || items.every((i) => i.isRead);

  return (
    <div className="max-w-xl space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-3xl">Notifications</h1>
        <button
          type="button"
          disabled={allRead}
          onClick={() => void markAllRead()}
          className="rounded-full bg-brand px-4 py-2 text-sm font-medium text-ink shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-coral hover:shadow-md active:translate-y-0 disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:bg-brand disabled:hover:shadow-sm"
        >
          Mark all read
        </button>
      </div>
      {error && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}
      {loading ? (
        <p className="text-sm text-muted">Loading notifications…</p>
      ) : items.length === 0 ? (
        <EmptyState title="No notifications yet">Activity on your posts will appear here.</EmptyState>
      ) : (
        items.map((n) => {
          const text =
            n.type === "comment"
              ? `${n.actorName} commented on your post`
              : `${n.actorName} interacted with your content`;
          return (
            <button
              key={n.id}
              type="button"
              onClick={async () => {
                if (!n.isRead) await markRead(n.id);
                go("/home");
              }}
              className={`lift block w-full rounded-3xl p-4 text-left ${
                n.isRead ? "bg-white text-muted" : "bg-peach font-medium"
              }`}
            >
              {text}
              <span className="block text-xs">{n.isRead ? "Read" : "New"}</span>
            </button>
          );
        })
      )}
    </div>
  );
}
