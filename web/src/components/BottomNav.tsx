"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ClipboardList, ShoppingBag, UserRound, UtensilsCrossed } from "lucide-react";
import { useCart } from "@/lib/cart";

const TABS = [
  { href: "/", label: "Меню", icon: UtensilsCrossed },
  { href: "/orders", label: "Заказы", icon: ClipboardList },
  { href: "/account", label: "Аккаунт", icon: UserRound },
  { href: "/cart", label: "Корзина", icon: ShoppingBag },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const { itemCount, ready, addedPulse } = useCart();
  const [wiggle, setWiggle] = useState(false);

  useEffect(() => {
    if (addedPulse === 0) return;
    setWiggle(false);
    const id = requestAnimationFrame(() => setWiggle(true));
    return () => cancelAnimationFrame(id);
  }, [addedPulse]);

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 border-t border-stone-200/80 bg-white/95 backdrop-blur-md"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="mx-auto flex h-16 max-w-lg items-stretch justify-around px-2">
        {TABS.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/"
              ? pathname === "/"
              : pathname === href || pathname.startsWith(`${href}/`);
          const isCart = href === "/cart";
          const showBadge = isCart && ready && itemCount > 0;

          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                className={`relative flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition ${
                  active ? "text-orange-600" : "text-stone-400 hover:text-stone-600"
                }`}
              >
                <span
                  className={`relative inline-flex ${
                    isCart && wiggle ? "animate-cart-wiggle" : ""
                  }`}
                  onAnimationEnd={() => {
                    if (isCart) setWiggle(false);
                  }}
                >
                  <Icon
                    className="size-5"
                    strokeWidth={active ? 2.4 : 1.8}
                    absoluteStrokeWidth
                  />
                  {showBadge ? (
                    <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-semibold text-white">
                      {itemCount > 99 ? "99+" : itemCount}
                    </span>
                  ) : null}
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
