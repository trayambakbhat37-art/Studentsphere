import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { ProgressButton } from "../components/common/Motion";
import { communities } from "../data/subjects";
import { useAuth } from "../hooks/useAuth";
import { useProfile } from "../hooks/useProfile";
import { authService } from "../services/authService";
import { profileService } from "../services/profileService";

const fields = [
  ["first", "First name"],
  ["last", "Last name"],
  ["username", "Username"],
  ["email", "Email"],
  ["college", "College"],
  ["course", "Course / branch"],
  ["semester", "Semester (1–8)"],
] as const;

type FormState = Record<string, string>;

export function ProfileForm({ register = false }: { register?: boolean }) {
  const { user } = useAuth();
  const { profile, loading } = useProfile();
  const [data, setData] = useState<FormState>({});
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [photo, setPhoto] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const go = useNavigate();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (register || !profile) return;
    const parts = (profile.full_name || "").trim().split(/\s+/);
    setData({
      first: parts[0] || "",
      last: parts.slice(1).join(" ") || "",
      username: profile.username || "",
      email: user?.email || "",
      college: profile.college || "",
      course: profile.course || "",
      semester: profile.semester || "",
      bio: profile.bio || "",
      interests: (profile.interests || []).join("|"),
    });
    if (profile.avatar_url) setPhoto(profile.avatar_url);
  }, [profile, register, user?.email]);

  useEffect(() => {
    return () => {
      if (photo.startsWith("blob:")) URL.revokeObjectURL(photo);
    };
  }, [photo]);

  const set = (k: string, v: string) => {
    setData((d) => ({ ...d, [k]: v }));
    setMessage("");
    setError("");
  };

  const done = Math.round((fields.filter(([k]) => data[k]?.trim()).length / fields.length) * 100);
  const inputBase =
    "mt-1 w-full bg-wash px-4 py-2.5 transition-all duration-300 focus:bg-white focus:shadow-md user-invalid:outline-2 user-invalid:outline-red-600";
  const input = `${inputBase} rounded-full`;
  const areaInput = `${inputBase} rounded-2xl`;

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setError("");
    setMessage("");

    const f = new FormData(e.currentTarget);
    if (register && f.get("password") !== f.get("confirm")) {
      setError("Passwords don’t match.");
      return;
    }

    setBusy(true);
    try {
      let targetUserId = user?.id;
      let hasSession = Boolean(user);

      if (register) {
        const email = (data.email || "").trim();
        const password = String(f.get("password") || "");
        const username = (data.username || "").trim();
        if (await profileService.isUsernameTaken(username)) {
          setError("That username is taken. Please choose another.");
          setBusy(false);
          return;
        }
        // The database uses these details to create the profile.
        const { data: signUpData, error: signUpError } = await authService.signUp(email, password, {
          username,
          full_name: `${(data.first || "").trim()} ${(data.last || "").trim()}`.trim(),
          college: (data.college || "").trim(),
          course: (data.course || "").trim(),
          semester: (data.semester || "").trim(),
          bio: (data.bio || "").trim(),
          interests: (data.interests ?? "").split("|").filter(Boolean),
        });
        if (signUpError) {
          setError(signUpError.message);
          setBusy(false);
          return;
        }
        targetUserId = signUpData.user?.id;
        hasSession = Boolean(signUpData.session);
        if (!targetUserId) {
          setError("Account creation failed. Please try again.");
          setBusy(false);
          return;
        }
      }

      if (!targetUserId) {
        setError("You must be signed in to save your profile.");
        setBusy(false);
        return;
      }

      let avatarUrl = photo && !photo.startsWith("blob:") ? photo : null;
      if (avatarFile && hasSession) {
        avatarUrl = await profileService.uploadAvatar(targetUserId, avatarFile);
      }

      const fullName = `${(data.first || "").trim()} ${(data.last || "").trim()}`.trim();
      const interests = (data.interests ?? "").split("|").filter(Boolean);

      if (hasSession) {
        const { error: upsertError } = await profileService.upsertProfile({
          id: targetUserId,
          username: (data.username || "").trim(),
          full_name: fullName,
          avatar_url: avatarUrl,
          college: (data.college || "").trim(),
          course: (data.course || "").trim(),
          semester: (data.semester || "").trim(),
          bio: (data.bio || "").trim(),
          interests,
        });
        if (upsertError) {
          setError(upsertError.message);
          setBusy(false);
          return;
        }
      }

      if (avatarFile && avatarUrl) {
        setAvatarFile(null);
        setPhoto(avatarUrl);
      }
      setBusy(false);
      if (register) {
        if (hasSession) {
          go("/home", { replace: true });
        } else {
          setMessage("Account created! Please check your email to confirm your address, then log in. You can add your photo from the Profile page.");
        }
      } else {
        setMessage("Profile saved.");
      }
    } catch (err) {
      setBusy(false);
      setError(err instanceof Error ? err.message : "Failed to save profile.");
    }
  }

  if (!register && loading) {
    return <p className="my-8 text-sm text-muted">Loading profile…</p>;
  }

  return (
    <div className="my-8 grid overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-[6rem_1fr]">
      <div aria-hidden className="h-4 bg-linear-to-b from-sky to-brand md:h-auto" />
      <form onSubmit={submit} className="p-5 sm:p-10">
        <h1 className="text-3xl">{register ? "Create your profile" : "Edit profile"}</h1>
        <p className="mt-2 text-sm text-muted">Profile {done}% complete.</p>
        <progress value={done} max={100} className="h-2 w-full accent-brand" />
        <label className="my-5 flex cursor-pointer items-center gap-4">
          {photo ? (
            <img src={photo} alt="Preview" className="size-24 rounded-full object-cover shadow-sm" />
          ) : (
            <span className="grid size-24 place-items-center rounded-full bg-sky text-3xl font-bold">
              {data.first?.[0]?.toUpperCase() || "+"}
            </span>
          )}
          <span className="text-sm">
            Profile picture
            <span className="mt-2 inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-medium text-ink shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-coral hover:shadow-md focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-deep">
              {photo ? "Change photo" : "Choose photo"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file && (!/^image\/(png|jpeg|webp|gif)$/.test(file.type) || file.size > 5 * 1024 * 1024)) {
                    setError("Choose a PNG, JPG, WebP or GIF up to 5 MB.");
                  } else if (file) {
                    setError("");
                    setAvatarFile(file);
                    setPhoto(URL.createObjectURL(file));
                  }
                  e.target.value = "";
                }}
              />
            </span>
            <span className="mt-1.5 block text-xs text-muted">PNG, JPG, WebP or GIF up to 5 MB</span>
          </span>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map(([k, label]) => (
            <label key={k} className="text-sm font-medium">
              {label}
              <input
                required
                disabled={!register && k === "email"}
                value={data[k] ?? ""}
                onChange={(e) => set(k, e.target.value)}
                className={input}
                type={k === "email" ? "email" : k === "semester" ? "number" : "text"}
                min={1}
                max={8}
              />
            </label>
          ))}
          {register &&
            ["password", "confirm"].map((k) => (
              <label key={k} className="text-sm font-medium">
                {k === "password" ? "Password (8+ characters)" : "Confirm password"}
                <input name={k} type="password" required minLength={8} autoComplete="new-password" className={input} />
              </label>
            ))}
        </div>
        <fieldset className="mt-5">
          <legend className="text-sm font-medium">Academic interests</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {communities.map(({ name }) => {
              const list = (data.interests ?? "").split("|").filter(Boolean);
              const on = list.includes(name);
              return (
                <button
                  type="button"
                  key={name}
                  aria-pressed={on}
                  onClick={() =>
                    set("interests", (on ? list.filter((x) => x !== name) : [...list, name]).join("|"))
                  }
                  className={`rounded-full px-3.5 py-1.5 text-sm font-medium shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 ${
                    on ? "bg-brand text-ink hover:bg-coral" : "bg-wash hover:bg-peach"
                  }`}
                >
                  {name}
                </button>
              );
            })}
          </div>
        </fieldset>
        <label className="mt-5 block text-sm font-medium">
          Short bio
          <textarea maxLength={300} value={data.bio ?? ""} onChange={(e) => set("bio", e.target.value)} className={areaInput} />
        </label>
        <div className="mt-5">
          <ProgressButton busy={busy} label={register ? "Create profile" : "Save changes"} busyLabel={register ? "Creating…" : "Saving…"} />
        </div>
        {error && <p role="alert" className="mt-2 rounded-2xl bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}
        {message && <p role="status" className="mt-2 text-sm text-deep">{message}</p>}
      </form>
    </div>
  );
}
