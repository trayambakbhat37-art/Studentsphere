import { FormEvent, ReactNode, useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
// Star icons are part of the requested review card.
// avoid-ai-design-ignore: I3
import { Star, Trash2 } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { supabase } from "../lib/supabase";
import { ErrorState, LoadingState } from "./states";
import ReviewAnimation from "./ReviewAnimation";

type ReviewRow = {
  id: string;
  user_id: string;
  name: string;
  rating: number;
  text: string;
  created_at: string;
};

type Review = {
  id: string;
  userId: string;
  name: string;
  rating: number;
  text: string;
  createdAt: string;
};

function toReview(row: ReviewRow): Review {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    rating: row.rating,
    text: row.text,
    createdAt: row.created_at,
  };
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function Stars({ value }: { value: number }) {
  return (
    <span className="flex gap-0.5" role="img" aria-label={`${value} out of 5 stars`}>
      {/* Shows the rating each student chose, not a decorative five-star row. */}
      {/* avoid-ai-design-ignore: IM5 */}
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={16}
          aria-hidden
          className={n <= value ? "fill-brand text-deep" : "fill-transparent text-ink/25"}
        />
      ))}
    </span>
  );
}

// Grows a row open when it is new and folds it shut when it is leaving.
function Collapse({ isNew, leaving, children }: { isNew: boolean; leaving: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(!isNew);
  useEffect(() => {
    const timer = window.setTimeout(() => setOpen(true), 20);
    return () => window.clearTimeout(timer);
  }, []);
  const shown = open && !leaving;
  return (
    <li
      className={`grid transition-[grid-template-rows,opacity,transform] duration-300 ease-out motion-reduce:transition-none ${
        shown ? "grid-rows-[1fr] translate-x-0 opacity-100" : "grid-rows-[0fr] opacity-0"
      } ${leaving ? "pointer-events-none translate-x-8" : ""}`}
    >
      <div className="overflow-hidden">
        <div className="px-1 py-4">{children}</div>
      </div>
    </li>
  );
}

export default function ReviewSection({ variant = "landing" }: { variant?: "landing" | "home" } = {}) {
  const { user, loading: authLoading } = useAuth();
  const { hash } = useLocation();
  const sectionId = variant === "home" ? "write-review" : "reviews";
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [rating, setRating] = useState(0);
  const [formError, setFormError] = useState("");
  const [listError, setListError] = useState("");
  const [notice, setNotice] = useState("");
  const [posting, setPosting] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [newId, setNewId] = useState("");
  const [leaving, setLeaving] = useState<string[]>([]);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    const { data, error } = await supabase
      .from("reviews")
      .select("id, user_id, name, rating, text, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      setLoadError("Couldn't load reviews right now. Please try again.");
      setLoading(false);
      return;
    }

    setReviews(((data ?? []) as ReviewRow[]).map(toReview));
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  useEffect(() => {
    if (hash !== `#${sectionId}`) return;
    // Wait a frame so the router's scroll restoration does not pull the page back up.
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [hash, sectionId]);

  const average = reviews.length ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : 0;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!user) {
      setFormError("Sign in to post a review.");
      return;
    }
    if (!rating || !name.trim() || !text.trim()) {
      setFormError("Pick a star rating, then add your name and review.");
      return;
    }
    if (posting) return;

    setFormError("");
    setPosting(true);
    const { data, error } = await supabase
      .from("reviews")
      .insert({ user_id: user.id, name: name.trim(), rating, text: text.trim() })
      .select("id, user_id, name, rating, text, created_at")
      .single();
    setPosting(false);

    if (error || !data) {
      setFormError("Couldn't post your review. Please try again.");
      return;
    }

    const review = toReview(data as ReviewRow);
    setNewId(review.id);
    setReviews((list) => [review, ...list]);
    setName("");
    setText("");
    setRating(0);
    setNotice("Review posted.");
  }

  async function remove(id: string) {
    if (!user || deletingId) return;
    if (!window.confirm("Delete this review? This can't be undone.")) return;

    setListError("");
    setDeletingId(id);
    const { error } = await supabase.from("reviews").delete().eq("id", id).eq("user_id", user.id);
    setDeletingId("");
    if (error) {
      setListError("Couldn't delete that review. Please try again.");
      return;
    }

    setLeaving((ids) => [...ids, id]);
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 300;
    window.setTimeout(() => {
      setReviews((list) => list.filter((review) => review.id !== id));
    }, delay);
  }

  let summary = "No reviews have been posted.";
  if (loading) summary = "Loading reviews…";
  else if (loadError && !reviews.length) summary = "Reviews are unavailable right now.";
  else if (reviews.length)
    summary = `${average.toFixed(1)} out of 5 from ${reviews.length} ${reviews.length === 1 ? "review" : "reviews"}`;

  const field =
    "w-full rounded-full border border-rule bg-white px-4 py-2.5 text-ink shadow-sm transition-all duration-300 focus:border-brand focus:shadow-md motion-reduce:transition-none";
  const areaField =
    "w-full rounded-2xl border border-rule bg-white px-4 py-2.5 text-ink shadow-sm transition-all duration-300 focus:border-brand focus:shadow-md motion-reduce:transition-none";
  const primaryButton =
    "inline-flex w-full items-center justify-center rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-ink shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-coral hover:shadow-md active:translate-y-0 disabled:cursor-wait disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:bg-brand disabled:hover:shadow-sm motion-reduce:transition-none";

  return (
    <section id={sectionId} aria-labelledby={`${sectionId}-heading`} className="scroll-mt-6 rounded-3xl bg-white p-5 shadow-sm sm:p-8">
      <div className={variant === "home" ? "" : "grid items-center gap-6 md:grid-cols-2"}>
        <div>
          <h2 id={`${sectionId}-heading`} className={variant === "home" ? "text-2xl" : "text-3xl"}>What students say</h2>
          <p className="mt-2 text-muted">{summary}</p>
        </div>
        {variant === "landing" && (
          <div className="mx-auto w-full max-w-sm">
            <ReviewAnimation />
          </div>
        )}
      </div>

      <div className={`mt-8 grid gap-8 ${variant === "home" ? "md:grid-cols-[minmax(0,18rem)_1fr]" : "md:grid-cols-[320px_1fr]"}`}>
        {authLoading ? (
          <p role="status" className="text-sm text-muted">Checking sign-in…</p>
        ) : user && variant === "home" ? (
          <form onSubmit={submit} className="h-fit space-y-4 rounded-3xl bg-wash p-5">
            <fieldset>
              <legend className="mb-1 font-medium text-ink">Your rating</legend>
              <div className="flex flex-wrap">
                {[1, 2, 3, 4, 5].map((n) => (
                  <label
                    key={n}
                    className="cursor-pointer rounded-full p-1.5 focus-within:ring-2 focus-within:ring-deep"
                  >
                    <input
                      type="radio"
                      name="rating"
                      className="sr-only"
                      checked={rating === n}
                      onChange={() => {
                        setRating(n);
                        setFormError("");
                        setNotice("");
                      }}
                      aria-label={`${n} out of 5 stars`}
                    />
                    <Star
                      size={28}
                      aria-hidden
                      className={`transition duration-200 active:scale-90 motion-reduce:transition-none ${
                        n <= rating ? "scale-110 fill-brand text-deep" : "fill-transparent text-ink/30"
                      }`}
                    />
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="block font-medium text-ink">
              Name
              <input
                className={`${field} mt-1 font-normal`}
                value={name}
                maxLength={40}
                autoComplete="name"
                onChange={(e) => {
                  setName(e.target.value);
                  setFormError("");
                  setNotice("");
                }}
              />
            </label>
            <label className="block font-medium text-ink">
              Review
              <textarea
                className={`${areaField} mt-1 font-normal`}
                rows={4}
                value={text}
                maxLength={400}
                onChange={(e) => {
                  setText(e.target.value);
                  setFormError("");
                  setNotice("");
                }}
              />
            </label>
            <p className="text-right text-xs text-ink/60">{text.length}/400</p>
            {formError && (
              <p role="alert" className="rounded-2xl bg-red-50 px-4 py-2 text-sm text-red-700">
                {formError}
              </p>
            )}
            <button disabled={posting || loading} aria-busy={posting} className={primaryButton}>
              {posting ? "Posting…" : "Post review"}
            </button>
            {notice && <p role="status" className="text-sm text-deep">{notice}</p>}
          </form>
        ) : user ? (
          <div className="h-fit space-y-3 rounded-3xl bg-wash p-5">
            <p className="font-medium text-ink">Write a review from your home page.</p>
            <p className="text-sm text-ink/70">Your review is linked to your StudySphere account.</p>
            <Link to="/home#write-review" className={primaryButton}>
              Write a review
            </Link>
          </div>
        ) : (
          <div className="h-fit space-y-3 rounded-3xl bg-wash p-5">
            <p className="font-medium text-ink">Sign in to post a review.</p>
            <p className="text-sm text-ink/70">Your review is linked to your StudySphere account.</p>
            <Link to="/login" state={{ from: "/home#write-review" }} className={primaryButton}>
              Log in
            </Link>
            <Link
              to="/register"
              className="block rounded-full text-center text-sm font-medium text-deep transition-colors duration-300 hover:underline motion-reduce:transition-none"
            >
              Create an account
            </Link>
          </div>
        )}

        <div className="min-w-0">
          {listError && (
            <p role="alert" className="mb-3 rounded-2xl bg-red-50 px-4 py-2 text-sm text-red-700">
              {listError}
            </p>
          )}
          {loading ? (
            <LoadingState label="Loading reviews" />
          ) : (
            <>
              {loadError && (
                <div className={reviews.length ? "mb-3" : undefined}>
                  <ErrorState message={loadError} onRetry={() => void loadReviews()} />
                </div>
              )}
              {reviews.length ? (
                <ul className="divide-y divide-rule">
                  {reviews.map((review) => (
                    <Collapse key={review.id} isNew={review.id === newId} leaving={leaving.includes(review.id)}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-semibold break-words text-ink">{review.name}</p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-muted">
                            <Stars value={review.rating} />
                            <span>{formatDate(review.createdAt)}</span>
                          </div>
                        </div>
                        {user?.id === review.userId && (
                          <button
                            type="button"
                            onClick={() => void remove(review.id)}
                            disabled={Boolean(deletingId)}
                            aria-busy={deletingId === review.id}
                            aria-label={`Delete review by ${review.name}`}
                            className="grid size-10 shrink-0 place-items-center rounded-full text-muted transition-colors duration-300 hover:bg-red-50 hover:text-red-700 disabled:cursor-wait disabled:opacity-50 motion-reduce:transition-none"
                          >
                            <Trash2 size={18} aria-hidden />
                          </button>
                        )}
                      </div>
                      <p className="mt-2 break-words whitespace-pre-wrap text-ink">{review.text}</p>
                    </Collapse>
                  ))}
                </ul>
              ) : null}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
