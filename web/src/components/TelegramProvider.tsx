"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export interface TelegramUser {
  id: number;
  firstName: string;
  lastName?: string;
  username?: string;
  languageCode?: string;
  photoUrl?: string;
  isPremium?: boolean;
  odooPartnerId: number;
}

type AuthStatus =
  | "idle"
  | "loading"
  | "authenticated"
  | "unauthenticated"
  | "outside";

interface TelegramContextValue {
  status: AuthStatus;
  user: TelegramUser | null;
  error: string | null;
  /** Re-run initData auth (e.g. after session cleared). */
  authenticate: () => Promise<void>;
}

interface AuthSuccessResponse {
  ok: true;
  user: TelegramUser;
}

interface AuthErrorResponse {
  ok: false;
  error?: string;
}

const TelegramContext = createContext<TelegramContextValue | null>(null);

const WEBAPP_POLL_MS = 50;
const WEBAPP_WAIT_MS = 5000;

function waitForWebApp(): Promise<TelegramWebApp | null> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(null);
      return;
    }

    const existing = window.Telegram?.WebApp;
    if (existing) {
      resolve(existing);
      return;
    }

    const started = Date.now();
    const timer = window.setInterval(() => {
      const webApp = window.Telegram?.WebApp;
      if (webApp) {
        window.clearInterval(timer);
        resolve(webApp);
        return;
      }
      if (Date.now() - started >= WEBAPP_WAIT_MS) {
        window.clearInterval(timer);
        resolve(null);
      }
    }, WEBAPP_POLL_MS);
  });
}

async function postTelegramAuth(initData: string): Promise<TelegramUser> {
  const res = await fetch("/api/auth/telegram", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ initData }),
  });

  let payload: AuthSuccessResponse | AuthErrorResponse | null = null;
  try {
    payload = (await res.json()) as AuthSuccessResponse | AuthErrorResponse;
  } catch {
    // ignore parse errors
  }

  if (!res.ok || !payload || !payload.ok) {
    const message =
      payload && "error" in payload && payload.error
        ? payload.error
        : `Telegram auth failed (${res.status})`;
    throw new Error(message);
  }

  return payload.user;
}

export function TelegramProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("idle");
  const [user, setUser] = useState<TelegramUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inFlight = useRef(false);

  const authenticate = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setStatus("loading");
    setError(null);

    try {
      const webApp = await waitForWebApp();

      if (!webApp) {
        setUser(null);
        setStatus("outside");
        return;
      }

      webApp.ready();
      webApp.expand();

      const initData = webApp.initData?.trim() ?? "";
      if (!initData) {
        // Script loaded but no signed payload — opened outside Telegram or incomplete launch.
        setUser(null);
        setStatus("outside");
        return;
      }

      const authenticatedUser = await postTelegramAuth(initData);
      setUser(authenticatedUser);
      setStatus("authenticated");
    } catch (err) {
      setUser(null);
      setStatus("unauthenticated");
      setError(err instanceof Error ? err.message : "Telegram auth failed");
    } finally {
      inFlight.current = false;
    }
  }, []);

  useEffect(() => {
    void authenticate();
  }, [authenticate]);

  const value = useMemo<TelegramContextValue>(
    () => ({ status, user, error, authenticate }),
    [status, user, error, authenticate],
  );

  return (
    <TelegramContext.Provider value={value}>{children}</TelegramContext.Provider>
  );
}

export function useTelegramAuth(): TelegramContextValue {
  const ctx = useContext(TelegramContext);
  if (!ctx) {
    throw new Error("useTelegramAuth must be used within TelegramProvider");
  }
  return ctx;
}
