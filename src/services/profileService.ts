import { supabase } from "../lib/supabase";

export interface ProfileRecord {
  id: string;
  username: string;
  full_name: string;
  avatar_url: string | null;
  college: string;
  course: string;
  semester: string;
  bio: string;
  interests: string[];
  created_at?: string;
  updated_at?: string;
}

export const profileService = {
  async getProfile(userId: string) {
    return supabase.from("profiles").select("*").eq("id", userId).maybeSingle<ProfileRecord>();
  },

  async isUsernameTaken(username: string) {
    const { data } = await supabase.from("profiles").select("id").eq("username", username).maybeSingle();
    return Boolean(data);
  },

  async upsertProfile(profile: Omit<ProfileRecord, "created_at" | "updated_at">) {
    return supabase.from("profiles").upsert(profile, { onConflict: "id" }).select().single<ProfileRecord>();
  },

  async uploadAvatar(userId: string, file: File): Promise<string> {
    const ext = file.name.split(".").pop() || "png";
    const path = `${userId}/avatar-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("avatars").upload(path, file, {
      upsert: true,
      contentType: file.type,
    });
    if (error) throw error;
    const { data } = supabase.storage.from("avatars").getPublicUrl(path);
    return data.publicUrl;
  },
};
