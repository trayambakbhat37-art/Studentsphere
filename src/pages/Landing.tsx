import { FileText, PlayCircle, Search } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { Notebook } from "../components/common/Notebook";
import ReviewSection from "../components/ReviewSection";
import { ButtonLink } from "../components/ui";
import { communities } from "../data/subjects";

const steps = [["Discover", "Search notes and lectures by subject.", "bg-coral"], ["Discuss", "Ask questions and vote on the best answers.", "bg-sun"], ["Contribute", "Share what helped you, so the next student finds it.", "bg-sky"]];

export function Landing() {
  const go = useNavigate();
  return (
    <div className="space-y-20 py-10">
      <section className="grid items-center gap-10 md:grid-cols-2">
        <div>
          <h1 className="text-4xl leading-tight font-bold sm:text-5xl">Your Knowledge. Your Community. Your Growth.</h1>
          <p className="mt-4 text-muted">StudySphere helps college students find study material, ask questions and share what they know.</p>
          <form
            className="mt-6 flex w-full gap-2 rounded-full bg-wash p-2 shadow-sm transition-all duration-300 focus-within:w-full focus-within:shadow-lg sm:w-3/4"
            onSubmit={(e) => {
              e.preventDefault();
              const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
              go(q ? `/home?q=${encodeURIComponent(q)}` : "/home");
            }}
          >
            <input name="q" aria-label="Search" placeholder="Search notes, subjects, lectures…" className="min-w-0 flex-1 bg-transparent px-3" />
            <button
              type="button"
              aria-label="Search"
              className="grid size-10 shrink-0 place-items-center rounded-full bg-coral text-ink shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand hover:shadow-md active:translate-y-0"
            >
              <Search size={18} />
            </button>
          </form>
          <div className="mt-5 flex flex-wrap gap-3"><ButtonLink to="/home">Explore Resources</ButtonLink><ButtonLink to="/register" quiet>Join StudySphere</ButtonLink></div>
        </div>
        <div className="relative grid min-h-96 place-items-center overflow-hidden rounded-3xl bg-wash">
          <span className="absolute -top-10 right-0 size-48 rounded-bl-full bg-coral" />
          <span className="absolute bottom-0 left-0 size-40 rounded-tr-full bg-sun" />
          <span className="absolute right-0 bottom-0 h-44 w-24 rounded-tl-full bg-sky" />
          <div className="relative scale-125"><Notebook name="You" label="Study Notebook" /></div>
          <p className="float absolute top-8 left-4 flex gap-2 rounded-2xl bg-white p-3 text-sm shadow-lg"><FileText className="text-coral" />Laplace revision.pdf</p>
          <p className="float absolute right-4 bottom-8 flex gap-2 rounded-2xl bg-white p-3 text-sm shadow-lg [animation-delay:1.5s]"><PlayCircle className="text-deep" />Wave optics lecture</p>
        </div>
      </section>
      <section id="subjects">
        <h2 className="text-3xl">Popular subjects</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-5">
          {communities.slice(0, 5).map(({ name, Icon, tone }) => (
            <Link key={name} to="/communities" className="lift block rounded-3xl border border-rule bg-white/60 p-4 hover:bg-white">
              <span className={`mb-3 grid size-12 place-items-center rounded-2xl text-white ${tone}`}><Icon /></span>{name}
            </Link>))}
        </div>
      </section>
      <section id="how" className="rounded-3xl bg-peach p-8">
        <h2 className="text-3xl">How StudySphere works</h2>
        <ol className="mt-6 grid gap-6 md:grid-cols-3">
          {steps.map(([t, d, c], i) => <li key={t}><span className={`grid size-10 place-items-center rounded-full font-bold text-ink ${c}`}>{i + 1}</span><h3 className="mt-3 text-xl">{t}</h3><p className="text-ink">{d}</p></li>)}
        </ol>
      </section>
      <ReviewSection />
    </div>
  );
}
