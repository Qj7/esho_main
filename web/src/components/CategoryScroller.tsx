"use client";

interface CategoryScrollerProps {
  categories: string[];
  active: string;
  onSelect: (category: string) => void;
}

export function CategoryScroller({
  categories,
  active,
  onSelect,
}: CategoryScrollerProps) {
  return (
    <div className="-mx-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <ul className="flex w-max gap-5 px-4">
        {categories.map((category) => {
          const selected = category === active;

          return (
            <li key={category} className="shrink-0">
              <button
                type="button"
                onClick={() => onSelect(category)}
                className={`relative pb-2 text-sm transition ${
                  selected
                    ? "font-semibold text-orange-500"
                    : "font-medium text-stone-400"
                }`}
              >
                {category}
                {selected ? (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-orange-500" />
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
