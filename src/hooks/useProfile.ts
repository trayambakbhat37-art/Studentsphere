import { useCallback, useEffect, useState } from "react";
import { useAuth } from "./useAuth";
import { profileService, type ProfileRecord } from "../services/profileService";

export function useProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<ProfileRecord | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await profileService.getProfile(user.id);
    setProfile(data ?? null);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { profile, loading, refresh, setProfile };
}
