import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

// Dashboard sidebar: most helpful resources and most active sharers, from the latest 500 uploads.
export function useHighlights() {
  const [resources, setResources] = useState<string[][]>([]);
  const [contributors, setContributors] = useState<string[][]>([]);

  useEffect(() => {
    void supabase
      .from("resources")
      .select("title, user_id, profiles:user_id (username), subjects:subject_id (name), resource_helpful (user_id)")
      .order("created_at", { ascending: false })
      .limit(500)
      .then(({ data }) => {
        const rows = (data ?? []) as any[];
        const helpful = [...rows].sort((a, b) => b.resource_helpful.length - a.resource_helpful.length);
        setResources(helpful.slice(0, 3).map((r) => [r.title, r.subjects?.name || "General"]));

        const byUser = new Map<string, { name: string; count: number }>();
        for (const r of rows) {
          const entry = byUser.get(r.user_id) ?? { name: r.profiles?.username || "student", count: 0 };
          entry.count += 1;
          byUser.set(r.user_id, entry);
        }
        const top = [...byUser.values()].sort((a, b) => b.count - a.count).slice(0, 3);
        setContributors(top.map((u) => [u.name, `${u.count} ${u.count === 1 ? "resource" : "resources"} shared`]));
      });
  }, []);

  return { resources, contributors };
}
