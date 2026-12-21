import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { supabase } from "../lib/supabase";

export interface NotificationItem {
  id: string;
  actorName: string;
  type: string;
  referenceId: string | null;
  isRead: boolean;
  createdAt: string;
}

export function useNotifications() {
  const { user } = useAuth();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchNotifications = useCallback(async () => {
    if (!user) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    const { data, error: fetchErr } = await supabase
      .from("notifications")
      .select(`
        id,
        type,
        reference_id,
        is_read,
        created_at,
        actor:actor_id (username, full_name)
      `)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (fetchErr) {
      setError(fetchErr.message);
      setLoading(false);
      return;
    }

    const mapped: NotificationItem[] = (data ?? []).map((row: any) => {
      const actor = Array.isArray(row.actor) ? row.actor[0] : row.actor;
      return {
        id: row.id,
        actorName: actor?.username || actor?.full_name || "Someone",
        type: row.type,
        referenceId: row.reference_id,
        isRead: row.is_read,
        createdAt: row.created_at,
      };
    });

    setItems(mapped);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    void fetchNotifications();
  }, [fetchNotifications]);

  const markRead = async (id: string) => {
    if (!user) return;
    const { error: updErr } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", id)
      .eq("user_id", user.id);
    if (updErr) setError("Couldn’t mark that as read.");
    else {
      setItems((list) => list.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    }
  };

  const markAllRead = async () => {
    if (!user) return;
    const { error: updErr } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", user.id)
      .eq("is_read", false);
    if (updErr) setError("Couldn’t mark them as read.");
    else {
      setItems((list) => list.map((n) => ({ ...n, isRead: true })));
    }
  };

  return { items, loading, error, markRead, markAllRead, refresh: fetchNotifications };
}
