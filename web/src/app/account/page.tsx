"use client";

import { useTelegramAuth } from "@/components/TelegramProvider";

export default function AccountPage() {
  const { status, user, error, authenticate } = useTelegramAuth();

  const displayName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(" ")
    : null;

  return (
    <div className="mx-auto min-h-screen max-w-lg bg-white px-4 pb-24 pt-6">
      <h1 className="text-2xl font-bold text-stone-900">Аккаунт</h1>
      <p className="mt-2 text-sm text-stone-400">
        Профиль, адреса и настройки
      </p>

      <div className="mt-8 rounded-3xl border border-stone-100 bg-stone-50 p-5">
        {status === "loading" || status === "idle" ? (
          <p className="text-sm text-stone-400">Авторизация…</p>
        ) : status === "authenticated" && user ? (
          <>
            <p className="text-sm font-medium text-stone-800">{displayName}</p>
            {user.username ? (
              <p className="mt-1 text-sm text-stone-400">@{user.username}</p>
            ) : (
              <p className="mt-1 text-sm text-stone-400">Telegram ID: {user.id}</p>
            )}
          </>
        ) : status === "outside" ? (
          <>
            <p className="text-sm font-medium text-stone-800">Гость</p>
            <p className="mt-1 text-sm text-stone-400">
              Откройте приложение в Telegram для автоматического входа.
            </p>
          </>
        ) : (
          <>
            <p className="text-sm font-medium text-stone-800">Гость</p>
            <p className="mt-1 text-sm text-stone-400">
              {error ?? "Не удалось авторизоваться через Telegram."}
            </p>
            <button
              type="button"
              onClick={() => void authenticate()}
              className="mt-4 w-full rounded-2xl bg-orange-500 py-3 text-sm font-bold text-white"
            >
              Повторить вход
            </button>
          </>
        )}
      </div>
    </div>
  );
}
