export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-widest text-teal">
        Paddock Diary · iskelet
      </p>
      <h1 className="font-display text-6xl font-extrabold uppercase leading-none">
        Padok Günlüğü
      </h1>
      <p className="max-w-xl text-lg text-muted">
        Her yarış haftası, tek sayfada. Bu sayfa geçici: 1. aşamada yerini
        sezon takvimi ve yarış haftası sayfaları alacak.
      </p>
      <div className="flex gap-3">
        <span className="h-2 w-16 rounded-full bg-red" />
        <span className="h-2 w-16 rounded-full bg-amber" />
        <span className="h-2 w-16 rounded-full bg-teal" />
      </div>
    </main>
  );
}
