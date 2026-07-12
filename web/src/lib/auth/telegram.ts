import { createHmac, timingSafeEqual } from "node:crypto";

export interface TelegramInitUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  photo_url?: string;
  is_premium?: boolean;
}

export interface ValidatedTelegramInitData {
  user: TelegramInitUser;
  authDate: number;
  queryId?: string;
}

const MAX_AUTH_AGE_SECONDS = 60 * 60 * 24; // 24h

/**
 * Validates Telegram Mini App initData per
 * https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 */
export function validateTelegramInitData(
  initData: string,
  botToken: string,
): ValidatedTelegramInitData {
  if (!initData.trim()) {
    throw new Error("initData is empty");
  }

  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) {
    throw new Error("initData is missing hash");
  }

  const pairs: string[] = [];
  for (const [key, value] of params.entries()) {
    if (key === "hash") continue;
    pairs.push(`${key}=${value}`);
  }
  pairs.sort();
  const dataCheckString = pairs.join("\n");

  const secretKey = createHmac("sha256", "WebAppData").update(botToken).digest();
  const calculatedHash = createHmac("sha256", secretKey)
    .update(dataCheckString)
    .digest("hex");

  const hashBuffer = Buffer.from(hash, "hex");
  const calculatedBuffer = Buffer.from(calculatedHash, "hex");
  if (
    hashBuffer.length !== calculatedBuffer.length ||
    !timingSafeEqual(hashBuffer, calculatedBuffer)
  ) {
    throw new Error("Invalid initData signature");
  }

  const authDateRaw = params.get("auth_date");
  if (!authDateRaw) {
    throw new Error("initData is missing auth_date");
  }
  const authDate = Number(authDateRaw);
  if (!Number.isFinite(authDate)) {
    throw new Error("Invalid auth_date");
  }

  const ageSeconds = Math.floor(Date.now() / 1000) - authDate;
  if (ageSeconds > MAX_AUTH_AGE_SECONDS) {
    throw new Error("initData has expired");
  }
  if (ageSeconds < -60) {
    throw new Error("initData auth_date is in the future");
  }

  const userRaw = params.get("user");
  if (!userRaw) {
    throw new Error("initData is missing user");
  }

  let user: TelegramInitUser;
  try {
    user = JSON.parse(userRaw) as TelegramInitUser;
  } catch {
    throw new Error("Failed to parse user from initData");
  }

  if (!user?.id || !user.first_name) {
    throw new Error("Invalid user payload in initData");
  }

  return {
    user,
    authDate,
    queryId: params.get("query_id") ?? undefined,
  };
}
