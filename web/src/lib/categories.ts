import type { LucideIcon } from "lucide-react";
import {
  BriefcaseBusiness,
  CakeSlice,
  Cookie,
  CupSoda,
  LayoutGrid,
  MoreHorizontal,
  Package,
  Salad,
  Soup,
  UtensilsCrossed,
} from "lucide-react";

export const CATEGORY_ORDER = [
  "Основные блюда",
  "Супы",
  "Салаты",
  "Закуски",
  "Десерты",
  "Напитки",
  "Бизнес ланчи",
  "Полуфабрикаты",
  "Прочее",
] as const;

export type CategoryName = (typeof CATEGORY_ORDER)[number] | string;

export const ALL_CATEGORY = "Все";

interface CategoryMeta {
  icon: LucideIcon;
  accent: string;
  tile: string;
}

const CATEGORY_META: Record<string, CategoryMeta> = {
  [ALL_CATEGORY]: {
    icon: LayoutGrid,
    accent: "text-orange-600",
    tile: "from-orange-50 to-orange-100/80",
  },
  "Основные блюда": {
    icon: UtensilsCrossed,
    accent: "text-amber-700",
    tile: "from-amber-50 to-orange-100/70",
  },
  Супы: {
    icon: Soup,
    accent: "text-sky-700",
    tile: "from-sky-50 to-cyan-100/70",
  },
  Салаты: {
    icon: Salad,
    accent: "text-emerald-700",
    tile: "from-emerald-50 to-lime-100/70",
  },
  Закуски: {
    icon: Cookie,
    accent: "text-yellow-700",
    tile: "from-yellow-50 to-amber-100/70",
  },
  Десерты: {
    icon: CakeSlice,
    accent: "text-pink-700",
    tile: "from-pink-50 to-rose-100/70",
  },
  Напитки: {
    icon: CupSoda,
    accent: "text-violet-700",
    tile: "from-violet-50 to-indigo-100/70",
  },
  "Бизнес ланчи": {
    icon: BriefcaseBusiness,
    accent: "text-stone-700",
    tile: "from-stone-50 to-stone-100",
  },
  Полуфабрикаты: {
    icon: Package,
    accent: "text-teal-700",
    tile: "from-teal-50 to-cyan-100/70",
  },
  Прочее: {
    icon: MoreHorizontal,
    accent: "text-stone-600",
    tile: "from-stone-50 to-neutral-100",
  },
};

const FALLBACK: CategoryMeta = CATEGORY_META["Прочее"];

export function getCategoryMeta(name: string): CategoryMeta {
  return CATEGORY_META[name] ?? FALLBACK;
}

export function sortCategories(names: string[]): string[] {
  return [
    ...CATEGORY_ORDER.filter((c) => names.includes(c)),
    ...names.filter((c) => !CATEGORY_ORDER.includes(c as (typeof CATEGORY_ORDER)[number])),
  ];
}
