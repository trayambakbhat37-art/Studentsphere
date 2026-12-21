import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { supabase } from "../lib/supabase";

export interface CommunityItem {
  id: string;
  name: string;
  description: string;
  subjectName: string;
  members: number;
  joined: boolean;
}

export function useCommunities() {
  const { user } = useAuth();
  const [communities, setCommunities] = useState<CommunityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCommunities = useCallback(async () => {
    setLoading(true);
    setError("");
    const { data, error: fetchError } = await supabase
      .from("communities")
      .select(`
        id,
        name,
        description,
        subjects:subject_id (name),
        community_members (user_id)
      `)
      .order("name", { ascending: true });

    if (fetchError) {
      setError(fetchError.message);
      setLoading(false);
      return;
    }

    const mapped: CommunityItem[] = (data ?? []).map((row: any) => {
      const membersList = (row.community_members ?? []) as { user_id: string }[];
      const subject = Array.isArray(row.subjects) ? row.subjects[0] : row.subjects;
      return {
        id: row.id,
        name: row.name,
        description: row.description,
        subjectName: subject?.name || "General",
        members: membersList.length,
        joined: Boolean(user && membersList.some((m) => m.user_id === user.id)),
      };
    });

    setCommunities(mapped);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    void fetchCommunities();
  }, [fetchCommunities]);

  const toggleJoin = async (communityId: string, currentlyJoined: boolean) => {
    if (!user) return;
    setError("");
    const failed = "That didn’t save. Please try again.";
    if (currentlyJoined) {
      const { error: delErr } = await supabase
        .from("community_members")
        .delete()
        .eq("community_id", communityId)
        .eq("user_id", user.id);
      if (delErr) setError(failed);
      else {
        setCommunities((list) =>
          list.map((c) => (c.id === communityId ? { ...c, joined: false, members: Math.max(0, c.members - 1) } : c))
        );
      }
    } else {
      const { error: insErr } = await supabase
        .from("community_members")
        .insert({ community_id: communityId, user_id: user.id });
      if (insErr) setError(failed);
      else {
        setCommunities((list) =>
          list.map((c) => (c.id === communityId ? { ...c, joined: true, members: c.members + 1 } : c))
        );
      }
    }
  };

  return { communities, loading, error, toggleJoin, refresh: fetchCommunities };
}
