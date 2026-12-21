import { supabase } from "../lib/supabase";

export const authService = {
  async signUp(email: string, password: string, profile: Record<string, unknown>) {
    return supabase.auth.signUp({
      email,
      password,
      options: {
        data: profile,
        emailRedirectTo: `${window.location.origin}/home`,
      },
    });
  },

  async signIn(email: string, password: string) {
    return supabase.auth.signInWithPassword({ email, password });
  },

  async signOut() {
    return supabase.auth.signOut();
  },

  async resetPassword(email: string) {
    return supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
  },

  async updatePassword(password: string) {
    return supabase.auth.updateUser({ password });
  },

  async getSession() {
    return supabase.auth.getSession();
  },
};
