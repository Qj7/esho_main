"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { groupByCategory, type MenuItem } from "@/lib/menu";
import { ALL_CATEGORY, sortCategories } from "@/lib/categories";
import { useCart } from "@/lib/cart";
import { CategoryScroller } from "./CategoryScroller";
import { MenuCard } from "./MenuCard";

interface MenuPageProps {
  items: MenuItem[];
}

export function MenuPage({ items }: MenuPageProps) {
  const { addItem } = useCart();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState(ALL_CATEGORY);

  const grouped = useMemo(() => groupByCategory(items), [items]);
  const categories = useMemo(
    () => sortCategories([...grouped.keys()]),
    [grouped],
  );
  const categoryTabs = useMemo(
    () => [ALL_CATEGORY, ...categories],
    [categories],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      const matchesCategory =
        activeCategory === ALL_CATEGORY || item.category === activeCategory;
      return matchesQuery && matchesCategory;
    });
  }, [items, query, activeCategory]);

  const filteredGrouped = useMemo(
    () => groupByCategory(filtered),
    [filtered],
  );
  const visibleCategories = useMemo(
    () => sortCategories([...filteredGrouped.keys()]),
    [filteredGrouped],
  );

  const featured = items.find((item) => item.imageUrl) ?? items[0];

  return (
    <div className="mx-auto min-h-screen max-w-lg bg-white pb-24">
      <header className="px-4 pt-5">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск блюд..."
            className="w-full rounded-2xl border border-stone-200 bg-stone-50 py-3 pl-10 pr-4 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-orange-300 focus:bg-white focus:ring-2 focus:ring-orange-100"
          />
        </label>
      </header>

      {featured ? (
        <section className="mt-5 px-4">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 to-orange-600 p-4 text-white shadow-[0_12px_30px_rgba(234,88,12,0.28)]">
            <div className="relative z-10 flex gap-3">
              <div className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-white/15 ring-1 ring-white/20">
                {featured.imageUrl ? (
                  <Image
                    src={featured.imageUrl}
                    alt={featured.name}
                    fill
                    className="object-cover"
                    sizes="96px"
                    priority
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-3xl">
                    🍽
                  </div>
                )}
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-orange-100">
                  Блюдо дня
                </p>
                <h2 className="mt-1 truncate text-sm font-bold leading-snug">
                  {featured.name.replace(/^["«„']+|["»“']+$/g, "")}
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    addItem({
                      id: featured.id,
                      name: featured.name,
                      price: featured.price,
                      imageUrl: featured.imageUrl,
                    })
                  }
                  className="mt-auto w-full rounded-full bg-white px-4 py-2 text-xs font-bold text-orange-600 shadow-sm transition active:scale-95"
                >
                  Заказать
                </button>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <section className="mt-6 px-4">
        <CategoryScroller
          categories={categoryTabs}
          active={activeCategory}
          onSelect={setActiveCategory}
        />
      </section>

      <main className="mt-6 px-4">
        {items.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-stone-200 bg-stone-50 p-8 text-center text-sm text-stone-500">
            Нет опубликованных блюд в Odoo.
          </p>
        ) : filtered.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-stone-200 bg-stone-50 p-8 text-center text-sm text-stone-500">
            Ничего не найдено.
          </p>
        ) : activeCategory === ALL_CATEGORY && !query.trim() ? (
          <div className="flex flex-col gap-7">
            {visibleCategories.map((category) => (
              <section key={category}>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h2 className="text-lg font-bold text-stone-900">
                    {category}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className="text-sm font-medium text-stone-400 transition hover:text-orange-600"
                  >
                    Все
                  </button>
                </div>
                <div className="-mx-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  <div className="flex w-max gap-3">
                    {filteredGrouped.get(category)!.map((item) => (
                      <MenuCard
                        key={item.id}
                        id={item.id}
                        name={item.name}
                        price={item.price}
                        description={item.description}
                        imageUrl={item.imageUrl}
                        variant="scroll"
                      />
                    ))}
                  </div>
                </div>
              </section>
            ))}
          </div>
        ) : (
          <section>
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-stone-900">
                {activeCategory === ALL_CATEGORY
                  ? "Результаты"
                  : activeCategory}
              </h2>
              <p className="text-sm text-stone-400">{filtered.length}</p>
            </div>
            <div className="flex flex-col gap-3">
              {filtered.map((item) => (
                <MenuCard
                  key={item.id}
                  id={item.id}
                  name={item.name}
                  price={item.price}
                  description={item.description}
                  imageUrl={item.imageUrl}
                  variant="grid"
                />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
