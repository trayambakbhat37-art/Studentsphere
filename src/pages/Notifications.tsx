import { useNavigate } from "react-router";
import { EmptyState } from "../components/states";
import { useNotifications } from "../services/notificationService";

export function Notifications() {
  const { items, loading, error, markRead, markAllRead } = useNotifications();
  const go = useNavigate();
  const allRead = items.length === 0 || items.every((i) => i.isRead);

  return (
    <div className="max-w-xl space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl">Notifications</h1>
        <button
          disabled={allRead}
          onClick={() => void markAllRead()}
          className="rounded-full bg-brand px-4 py-2 text-sm disabled:opacity-50"
        >
          Mark all read
        </button>
      </div>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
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
              onClick={async () => {
                if (!n.isRead) await markRead(n.id);
                go("/home");
              }}
              className={`lift block w-full rounded-2xl p-4 text-left ${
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
