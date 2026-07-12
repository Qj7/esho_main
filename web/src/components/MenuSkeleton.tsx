import { Search } from "lucide-react";

function CardSkeleton() {
  return (
    <article className="flex w-[9.5rem] shrink-0 flex-col items-center rounded-2xl border border-stone-100 bg-white p-3 shadow-[0_8px_24px_rgba(28,25,23,0.04)]">
      <div className="mb-3 size-24 animate-pulse rounded-full bg-stone-200" />
      <div className="flex min-h-[2.5rem] w-full flex-col items-center gap-1.5">
        <div className="h-3.5 w-4/5 animate-pulse rounded bg-stone-200" />
        <div className="h-3.5 w-3/5 animate-pulse rounded bg-stone-200" />
      </div>
      <div className="mt-2 flex w-full items-center justify-between gap-2">
        <div className="h-4 w-12 animate-pulse rounded bg-stone-200" />
        <div className="size-8 animate-pulse rounded-full bg-stone-200" />
      </div>
    </article>
  );
}

function CategoryRowSkeleton({ cards }: { cards: number }) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="h-6 w-28 animate-pulse rounded bg-stone-200" />
        <div className="h-4 w-8 animate-pulse rounded bg-stone-200" />
      </div>
      <div className="-mx-4 overflow-hidden px-4 pb-1">
        <div className="flex w-max gap-3">
          {Array.from({ length: cards }, (_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function MenuSkeleton() {
  return (
    <div className="mx-auto min-h-screen max-w-lg bg-white pb-24">
      <header className="px-4 pt-5">
        <div className="relative block">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-stone-400" />
          <div className="w-full rounded-2xl border border-stone-200 bg-stone-50 py-3 pl-10 pr-4 text-sm text-stone-400">
            Поиск блюд...
          </div>
        </div>
      </header>

      <section className="mt-5 px-4">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 to-orange-600 p-4 shadow-[0_12px_30px_rgba(234,88,12,0.28)]">
          <div className="flex gap-3">
            <div className="size-24 shrink-0 animate-pulse rounded-2xl bg-white/20" />
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="h-3 w-20 animate-pulse rounded bg-white/25" />
              <div className="mt-2 h-4 w-4/5 animate-pulse rounded bg-white/30" />
              <div className="mt-auto h-8 w-full animate-pulse rounded-full bg-white/35" />
            </div>
          </div>
        </div>
      </section>

      <section className="mt-6 px-4">
        <div className="-mx-4 overflow-hidden">
          <ul className="flex w-max gap-5 px-4">
            {["w-10", "w-16", "w-14", "w-20", "w-12"].map((width, i) => (
              <li key={i} className="shrink-0 pb-2">
                <div
                  className={`h-4 animate-pulse rounded bg-stone-200 ${width}`}
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <main className="mt-6 px-4">
        <div className="flex flex-col gap-7">
          <CategoryRowSkeleton cards={4} />
          <CategoryRowSkeleton cards={3} />
          <CategoryRowSkeleton cards={4} />
        </div>
      </main>
    </div>
  );
}
