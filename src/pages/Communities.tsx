import { BookOpen, Clapperboard, ExternalLink, Lock, Play, Unlock } from "lucide-react";
import { useState } from "react";
import CommunityTransition from "../components/CommunityTransition";
import { getCommunityVideos, type VideoLesson } from "../data/communityVideos";
import { communities as subjectIcons } from "../data/subjects";
import { useTabTransition } from "../hooks/useTabTransition";
import { useCommunities, type CommunityItem } from "../services/communityService";

const subjectVisualNames: Record<string, string> = {
  Engineering: "Mechanical Engineering",
};

function visualFor(community: CommunityItem, index: number) {
  const preferred = subjectVisualNames[community.subjectName] ?? community.subjectName;
  return (
    subjectIcons.find((visual) => visual.name.toLowerCase() === preferred.toLowerCase()) ??
    subjectIcons[index % subjectIcons.length]
  );
}

function LockedVideos({ communityName, videos }: { communityName: string; videos: VideoLesson[] }) {
  return (
    <div className="rise rounded-3xl bg-ink p-4 text-white">
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/10 text-sun">
          <Lock size={17} aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="font-serif text-sm font-semibold">{videos.length} video lessons inside</p>
          <p className="text-xs text-white/70">Join {communityName} to unlock them.</p>
        </div>
      </div>
      <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Video topics unlocked by joining">
        {videos.map((video) => (
          <li
            key={video.id}
            className="inline-flex max-w-full items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white/80"
          >
            <Lock size={10} className="shrink-0" aria-hidden />
            <span className="truncate">{video.title}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CommunityVideos({ videos }: { videos: VideoLesson[] }) {
  const [activeId, setActiveId] = useState(videos[0]?.id ?? "");
  const [playing, setPlaying] = useState(false);
  const active = videos.find((video) => video.id === activeId) ?? videos[0];
  if (!active) return null;

  function play(id: string) {
    setActiveId(id);
    setPlaying(true);
  }

  return (
    <section aria-label="Unlocked video lessons" className="rise rounded-3xl bg-wash/70 p-3">
      <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
        <h3 className="inline-flex items-center gap-1.5 font-serif text-sm font-semibold">
          <Clapperboard size={15} aria-hidden /> Video lessons
        </h3>
        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-deep shadow-sm">
          <Unlock size={11} aria-hidden /> {videos.length} unlocked
        </span>
      </div>

      <div className="relative aspect-video overflow-hidden rounded-2xl bg-ink shadow-sm">
        {playing ? (
          <iframe
            key={active.id}
            src={`https://www.youtube-nocookie.com/embed/${active.id}?autoplay=1&rel=0&playsinline=1`}
            title={active.title}
            className="absolute inset-0 size-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play video: ${active.title}`}
            className="group absolute inset-0 size-full text-left"
          >
            <img
              src={`https://i.ytimg.com/vi/${active.id}/hqdefault.jpg`}
              alt=""
              loading="lazy"
              className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <span
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent"
            />
            <span
              aria-hidden
              className="absolute top-1/2 left-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-brand text-ink shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:bg-coral"
            >
              <Play size={22} fill="currentColor" />
            </span>
            <span className="absolute right-2 bottom-2 rounded-full bg-ink/80 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
              {active.duration}
            </span>
          </button>
        )}
      </div>

      <div className="mt-2 flex items-start justify-between gap-2 px-1">
        <div className="min-w-0">
          <p className="text-sm leading-snug font-semibold">{active.title}</p>
          <p className="mt-0.5 text-xs text-muted">
            {active.series} · {active.duration}
          </p>
        </div>
        <a
          href={`https://www.youtube.com/watch?v=${active.id}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-medium shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-peach hover:shadow-md"
        >
          YouTube <ExternalLink size={11} aria-hidden />
        </a>
      </div>

      <ul className="mt-2 space-y-1" aria-label="Video playlist">
        {videos.map((video, index) => {
          const isActive = video.id === active.id;
          return (
            <li key={video.id}>
              <button
                type="button"
                aria-current={isActive ? "true" : undefined}
                onClick={() => play(video.id)}
                className={`flex w-full items-center gap-2 rounded-full p-1.5 pr-3 text-left transition-all duration-300 ${
                  isActive ? "bg-white shadow-sm" : "hover:bg-white/70"
                }`}
              >
                <span
                  className={`relative h-10 w-16 shrink-0 overflow-hidden rounded-full ${
                    isActive ? "ring-2 ring-brand" : ""
                  }`}
                >
                  <img
                    src={`https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`}
                    alt=""
                    loading="lazy"
                    className="size-full object-cover"
                  />
                  <span aria-hidden className="absolute inset-0 grid place-items-center bg-ink/25 text-white">
                    <Play size={13} fill="currentColor" />
                  </span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block truncate text-xs font-semibold ${isActive ? "text-deep" : ""}`}>
                    {video.title}
                  </span>
                  <span className="block truncate text-[11px] text-muted">
                    {video.channel} · {video.duration}
                  </span>
                </span>
                <span className={`shrink-0 text-[11px] font-semibold ${isActive ? "text-deep" : "text-muted"}`}>
                  {isActive && playing ? "Playing" : index + 1}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Communities() {
  const { communities, loading, error, toggleJoin } = useCommunities();
  const [pending, setPending] = useState("");
  const [showCommunityTransition, finishCommunityTransition] = useTabTransition("communityTransition");

  async function toggle(communityId: string, joined: boolean) {
    if (pending) return;
    setPending(communityId);
    try {
      await toggleJoin(communityId, joined);
    } finally {
      setPending("");
    }
  }

  return (
    <div className={`relative min-h-[460px] ${showCommunityTransition ? "transition-stage-active" : ""}`}>
      <div className={`transition-opacity duration-300 ${showCommunityTransition ? "pointer-events-none max-h-0 overflow-hidden opacity-0" : "opacity-100"}`}>
        <h1 className="text-3xl">Communities</h1>
        <p className="mt-1 text-muted">Join subject groups to connect with peers and unlock video lessons.</p>
        {error && (
          <p role="alert" className="mt-2 rounded-2xl bg-red-50 px-4 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
        {loading ? (
          <p className="mt-6 text-sm text-muted">Loading communities…</p>
        ) : (
          <div className="mt-6 grid items-start gap-4 sm:grid-cols-2">
            {communities.map((community, index) => {
              const visual = visualFor(community, index);
              const Icon = visual?.Icon ?? BookOpen;
              const tone = visual?.tone ?? "bg-brand";
              const dark = tone === "bg-brand" || tone === "bg-ink";
              const videos = getCommunityVideos(community);
              return (
                <article key={community.id} className="lift flex flex-col overflow-hidden rounded-3xl bg-white">
                  <div
                    className={`relative flex h-24 items-center justify-between overflow-hidden p-4 ${
                      dark ? "text-white" : "text-ink"
                    } ${tone}`}
                  >
                    <span
                      aria-hidden
                      className="pointer-events-none absolute -top-10 -right-6 size-28 rounded-full bg-white/20"
                    />
                    <span
                      className={`relative inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium shadow-sm ${
                        dark ? "bg-white/15 text-white" : "bg-white/50 text-ink"
                      }`}
                    >
                      <Icon size={14} aria-hidden /> {community.subjectName}
                    </span>
                    <Icon size={52} aria-hidden className="relative opacity-90" />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h2 className="text-lg">{community.name}</h2>
                    <p className="text-sm text-muted">{community.description}</p>
                    <div className="mt-3 flex items-center justify-between gap-2 text-sm">
                      <span>
                        {community.members} {community.members === 1 ? "member" : "members"}
                      </span>
                      <button
                        type="button"
                        aria-pressed={community.joined}
                        aria-busy={pending === community.id}
                        disabled={pending === community.id}
                        onClick={() => void toggle(community.id, community.joined)}
                        className={`inline-flex min-w-20 items-center justify-center rounded-full px-4 py-1.5 text-sm font-medium shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 disabled:cursor-wait disabled:opacity-60 ${
                          community.joined
                            ? "bg-wash text-ink hover:bg-peach"
                            : "bg-brand text-ink hover:bg-coral"
                        }`}
                      >
                        {pending === community.id ? "…" : community.joined ? "Leave" : "Join"}
                      </button>
                    </div>

                    {videos.length > 0 && (
                      <div className="mt-4 flex flex-1 flex-col justify-end">
                        <div key={community.joined ? "unlocked" : "locked"}>
                          {community.joined ? (
                            <CommunityVideos videos={videos} />
                          ) : (
                            <LockedVideos communityName={community.name} videos={videos} />
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
      {showCommunityTransition && <CommunityTransition onDone={finishCommunityTransition} />}
    </div>
  );
}
