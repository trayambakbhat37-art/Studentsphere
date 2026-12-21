export function Notebook({ name, label }: { name: string; label: string }) {
  return (
    <div aria-hidden className="float relative h-52 w-40 shrink-0 rotate-3 rounded-r-xl bg-sky pl-5 shadow-xl">
      <span className="absolute inset-y-0 left-0 w-4 bg-brand" />
      <div className="mx-auto mt-7 size-14 rounded-full border-4 border-sun border-t-coral" />
      <p className="mt-3 pr-2 text-center font-serif text-sm font-bold text-ink">{label}</p>
      <p className="mx-3 mt-5 truncate rounded-sm bg-white p-2 text-xs text-ink">Name: <b>{name}</b></p>
    </div>
  );
}
