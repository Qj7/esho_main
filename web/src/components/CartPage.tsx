"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/lib/cart";

function formatPrice(price: number): string {
  return new Intl.NumberFormat("ru-RU", {
    maximumFractionDigits: 0,
  }).format(price);
}

export function CartPage() {
  const { items, ready, total, setQuantity, removeItem, clear } = useCart();

  if (!ready) {
    return (
      <div className="mx-auto min-h-screen max-w-lg bg-white px-4 pb-24 pt-6">
        <h1 className="text-2xl font-bold text-stone-900">Корзина</h1>
        <p className="mt-6 text-sm text-stone-400">Загрузка...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-lg bg-white px-4 pb-24 pt-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-stone-900">Корзина</h1>
        {items.length > 0 ? (
          <button
            type="button"
            onClick={clear}
            className="text-sm font-medium text-stone-400 transition hover:text-orange-600"
          >
            Очистить
          </button>
        ) : null}
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-200 bg-stone-50 px-6 py-12 text-center">
          <p className="text-sm text-stone-500">Корзина пуста</p>
          <Link
            href="/"
            className="mt-4 inline-flex rounded-full bg-orange-500 px-4 py-2 text-sm font-semibold text-white"
          >
            Перейти в меню
          </Link>
        </div>
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex gap-3 rounded-2xl border border-stone-100 bg-white p-3 shadow-[0_8px_24px_rgba(28,25,23,0.04)]"
              >
                <div className="relative size-[4.5rem] shrink-0 overflow-hidden rounded-xl bg-stone-100">
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      className="object-cover"
                      sizes="72px"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xl text-stone-300">
                      🍽
                    </div>
                  )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="truncate text-sm font-semibold text-stone-900">
                      {item.name}
                    </h2>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Удалить ${item.name}`}
                      className="text-stone-300 transition hover:text-red-500"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  <p className="mt-1 text-sm font-bold text-orange-600">
                    {formatPrice(item.price * item.quantity)} ₫
                  </p>
                  <div className="mt-auto flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setQuantity(item.id, item.quantity - 1)}
                      className="flex size-8 items-center justify-center rounded-full bg-stone-100 text-stone-700"
                      aria-label="Уменьшить"
                    >
                      <Minus className="size-3.5" strokeWidth={2.5} />
                    </button>
                    <span className="min-w-6 text-center text-sm font-semibold text-stone-900">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity(item.id, item.quantity + 1)}
                      className="flex size-8 items-center justify-center rounded-full bg-orange-500 text-white"
                      aria-label="Увеличить"
                    >
                      <Plus className="size-3.5" strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-6 rounded-2xl bg-stone-50 p-4">
            <div className="flex items-center justify-between text-sm text-stone-500">
              <span>Итого</span>
              <span className="text-lg font-bold text-stone-900">
                {formatPrice(total)} ₫
              </span>
            </div>
            <button
              type="button"
              className="mt-4 w-full rounded-2xl bg-orange-500 py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(234,88,12,0.28)] transition active:scale-[0.99]"
            >
              Оформить заказ
            </button>
            <p className="mt-2 text-center text-[11px] text-stone-400">
              Корзина сохраняется в сессии браузера, пока вы не вошли в аккаунт
            </p>
          </div>
        </>
      )}
    </div>
  );
}
