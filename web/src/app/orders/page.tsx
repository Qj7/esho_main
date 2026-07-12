import Link from "next/link";

export default function OrdersPage() {
  return (
    <div className="mx-auto min-h-screen max-w-lg bg-white px-4 pb-24 pt-6">
      <h1 className="text-2xl font-bold text-stone-900">Заказы</h1>
      <p className="mt-2 text-sm text-stone-400">История ваших заказов</p>

      <div className="mt-8 rounded-3xl border border-dashed border-stone-200 bg-stone-50 px-6 py-12 text-center">
        <p className="text-sm text-stone-500">
          История заказов появится после авторизации
        </p>
        <Link
          href="/account"
          className="mt-4 inline-flex rounded-full bg-orange-500 px-4 py-2 text-sm font-semibold text-white"
        >
          Войти в аккаунт
        </Link>
      </div>
    </div>
  );
}
