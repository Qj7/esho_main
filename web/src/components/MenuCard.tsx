"use client";

import Image from "next/image";
import { Plus } from "lucide-react";
import { useCart } from "@/lib/cart";

interface MenuCardProps {
  id: number;
  name: string;
  price: number;
  description: string;
  imageUrl: string;
  variant?: "grid" | "scroll";
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat("ru-RU", {
    maximumFractionDigits: 0,
  }).format(price);
}

export function MenuCard({
  id,
  name,
  price,
  description,
  imageUrl,
  variant = "scroll",
}: MenuCardProps) {
  const { addItem } = useCart();

  const onAdd = () => {
    addItem({ id, name, price, imageUrl });
  };

  if (variant === "scroll") {
    return (
      <article className="flex w-[9.5rem] shrink-0 flex-col items-center rounded-2xl border border-stone-100 bg-white p-3 shadow-[0_8px_24px_rgba(28,25,23,0.04)]">
        <div className="relative mb-3 size-24 overflow-hidden rounded-full bg-stone-100">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={name}
              fill
              className="object-cover"
              sizes="96px"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-2xl text-stone-300">
              🍽
            </div>
          )}
        </div>
        <h3 className="line-clamp-2 min-h-[2.5rem] text-center text-sm font-semibold leading-snug text-stone-900">
          {name}
        </h3>
        <div className="mt-2 flex w-full items-center justify-between gap-2">
          <p className="text-sm font-bold text-orange-600">
            {formatPrice(price)} ₫
          </p>
          <button
            type="button"
            onClick={onAdd}
            aria-label={`Добавить ${name} в корзину`}
            className="flex size-8 items-center justify-center rounded-full bg-orange-500 text-white shadow-sm transition active:scale-95"
          >
            <Plus className="size-4" strokeWidth={2.5} />
          </button>
        </div>
      </article>
    );
  }

  return (
    <article className="flex gap-3 rounded-2xl border border-stone-100 bg-white p-3 shadow-[0_8px_24px_rgba(28,25,23,0.04)]">
      <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-stone-100">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={name}
            fill
            className="object-cover"
            sizes="80px"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xl text-stone-300">
            🍽
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <h3 className="truncate text-sm font-semibold text-stone-900">{name}</h3>
        {description ? (
          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-stone-400">
            {description}
          </p>
        ) : null}
        <div className="mt-auto flex items-center justify-between pt-2">
          <p className="text-sm font-bold text-orange-600">
            {formatPrice(price)} ₫
          </p>
          <button
            type="button"
            onClick={onAdd}
            aria-label={`Добавить ${name} в корзину`}
            className="flex size-8 items-center justify-center rounded-full bg-orange-500 text-white shadow-sm transition active:scale-95"
          >
            <Plus className="size-4" strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </article>
  );
}
