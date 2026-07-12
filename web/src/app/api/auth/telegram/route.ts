import { NextResponse } from "next/server";
import "@/lib/env";
import {
  createSessionToken,
  setSessionCookie,
  type SessionUser,
} from "@/lib/auth/session";
import { validateTelegramInitData } from "@/lib/auth/telegram";
import { findOrCreateTelegramPartner } from "@/lib/odoo";

export const runtime = "nodejs";

interface TelegramAuthBody {
  initData?: unknown;
}

async function toSessionUser(user: {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  photo_url?: string;
  is_premium?: boolean;
}): Promise<SessionUser> {
  const odooPartnerId = await findOrCreateTelegramPartner({
    telegramId: user.id,
    firstName: user.first_name,
    lastName: user.last_name,
    username: user.username,
    languageCode: user.language_code,
  });

  return {
    id: user.id,
    firstName: user.first_name,
    lastName: user.last_name,
    username: user.username,
    languageCode: user.language_code,
    photoUrl: user.photo_url,
    isPremium: user.is_premium,
    odooPartnerId,
  };
}

export async function POST(request: Request) {
  let body: TelegramAuthBody;
  try {
    body = (await request.json()) as TelegramAuthBody;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  const initData = typeof body.initData === "string" ? body.initData : "";
  if (!initData) {
    return NextResponse.json(
      { ok: false, error: "initData is required" },
      { status: 400 },
    );
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken) {
    return NextResponse.json(
      { ok: false, error: "TELEGRAM_BOT_TOKEN is not configured" },
      { status: 500 },
    );
  }

  try {
    const validated = validateTelegramInitData(initData, botToken);
    const user = await toSessionUser(validated.user);
    const token = await createSessionToken(user);
    await setSessionCookie(token);

    return NextResponse.json({ ok: true, user });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Telegram authentication failed";
    const isOdoo =
      message.includes("Odoo") ||
      message.includes("XML-RPC") ||
      message.includes("ECONNREFUSED") ||
      message.includes("getaddrinfo");
    return NextResponse.json(
      { ok: false, error: message },
      { status: isOdoo ? 502 : 401 },
    );
  }
}
