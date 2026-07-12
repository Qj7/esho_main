import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import Script from "next/script";
import { BottomNav } from "@/components/BottomNav";
import { TelegramProvider } from "@/components/TelegramProvider";
import { CartProvider } from "@/lib/cart";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Esho — Меню",
  description: "Меню ресторана Esho из Odoo",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Telegram WebApp injects --tg-viewport-* on <html> before/during hydrate.
    <html
      lang="ru"
      className={`${manrope.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full bg-white font-sans text-stone-900">
        {/* afterInteractive: avoid mutating <html> before React hydrates */}
        <Script
          src="https://telegram.org/js/telegram-web-app.js"
          strategy="afterInteractive"
        />
        <TelegramProvider>
          <CartProvider>
            {children}
            <BottomNav />
          </CartProvider>
        </TelegramProvider>
      </body>
    </html>
  );
}
