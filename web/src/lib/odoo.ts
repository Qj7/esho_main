import xmlrpc from "xmlrpc";
import type { MenuItem } from "@/lib/menu";
import "@/lib/env";

export type { MenuItem };
export { groupByCategory } from "@/lib/menu";

interface OdooProduct {
  id: number;
  name: string;
  list_price: number;
  description_sale: string | false;
  public_categ_ids: number[];
  image_128: string | false;
}

export interface TelegramPartnerInput {
  telegramId: number;
  firstName: string;
  lastName?: string;
  username?: string;
  languageCode?: string;
}

interface OdooClient {
  baseUrl: string;
  db: string;
  uid: number;
  apiKey: string;
  object: xmlrpc.Client;
}

function env(key: string): string {
  const aliases: Record<string, string[]> = {
    ODOO_URL: ["ODOO_URL"],
    ODOO_DATABASE: ["ODOO_DATABASE", "ODOO_DB"],
    ODOO_USERNAME: ["ODOO_USERNAME", "ODOO_USER"],
    ODOO_API_KEY: ["ODOO_API_KEY"],
  };
  for (const k of aliases[key] ?? [key]) {
    const v = process.env[k]?.trim().replace(/^["']|["']$/g, "");
    if (v) return v;
  }
  throw new Error(`Missing env: ${key}`);
}

function methodCall<T>(
  client: xmlrpc.Client,
  method: string,
  params: unknown[],
): Promise<T> {
  return new Promise((resolve, reject) => {
    client.methodCall(method, params, (err, value) => {
      if (err) reject(err);
      else resolve(value as T);
    });
  });
}

function executeKW<T>(
  client: OdooClient,
  model: string,
  method: string,
  args: unknown[],
  kwargs: Record<string, unknown> = {},
): Promise<T> {
  return methodCall<T>(client.object, "execute_kw", [
    client.db,
    client.uid,
    client.apiKey,
    model,
    method,
    args,
    kwargs,
  ]);
}

async function getOdooClient(): Promise<OdooClient> {
  const baseUrl = env("ODOO_URL").replace(/\/$/, "");
  const db = env("ODOO_DATABASE");
  const login = env("ODOO_USERNAME");
  const apiKey = env("ODOO_API_KEY");
  const host = new URL(baseUrl).hostname;

  const common = xmlrpc.createSecureClient({
    host,
    port: 443,
    path: "/xmlrpc/2/common",
  });
  const object = xmlrpc.createSecureClient({
    host,
    port: 443,
    path: "/xmlrpc/2/object",
  });

  const uid = await methodCall<number | false>(common, "authenticate", [
    db,
    login,
    apiKey,
    {},
  ]);
  if (!uid) {
    throw new Error("Odoo authentication failed");
  }

  return { baseUrl, db, uid, apiKey, object };
}

function telegramPartnerRef(telegramId: number): string {
  return `tg:${telegramId}`;
}

function partnerDisplayName(input: TelegramPartnerInput): string {
  return [input.firstName, input.lastName].filter(Boolean).join(" ").trim();
}

function partnerComment(input: TelegramPartnerInput): string {
  const parts = [`Telegram ID: ${input.telegramId}`];
  if (input.username) parts.push(`@${input.username}`);
  if (input.languageCode) parts.push(`lang: ${input.languageCode}`);
  return parts.join("\n");
}

/** Find or create res.partner keyed by ref = tg:{telegramId}. */
export async function findOrCreateTelegramPartner(
  input: TelegramPartnerInput,
): Promise<number> {
  const client = await getOdooClient();
  const ref = telegramPartnerRef(input.telegramId);
  const name = partnerDisplayName(input) || `Telegram ${input.telegramId}`;
  const comment = partnerComment(input);

  const existingIds = await executeKW<number[]>(
    client,
    "res.partner",
    "search",
    [[["ref", "=", ref]]],
    { limit: 1 },
  );

  if (existingIds.length > 0) {
    const partnerId = existingIds[0]!;
    await executeKW(client, "res.partner", "write", [
      [partnerId],
      { name, comment },
    ]);
    return partnerId;
  }

  return executeKW<number>(client, "res.partner", "create", [
    {
      name,
      ref,
      comment,
      customer_rank: 1,
      is_company: false,
    },
  ]);
}

export async function fetchMenuItems(): Promise<MenuItem[]> {
  const client = await getOdooClient();

  const products = await executeKW<OdooProduct[]>(
    client,
    "product.template",
    "search_read",
    [[["sale_ok", "=", true], ["is_published", "=", true]]],
    {
      fields: [
        "name",
        "list_price",
        "description_sale",
        "public_categ_ids",
        "image_128",
      ],
      order: "name asc",
      limit: 500,
    },
  );

  const catIds = [
    ...new Set(products.flatMap((p) => p.public_categ_ids ?? [])),
  ];
  const catNames = new Map<number, string>();

  if (catIds.length > 0) {
    const categories = await executeKW<{ id: number; name: string }[]>(
      client,
      "product.public.category",
      "read",
      [catIds],
      { fields: ["name"] },
    );
    for (const c of categories) {
      catNames.set(c.id, c.name);
    }
  }

  return products.map((p) => {
    const cats = p.public_categ_ids ?? [];
    const category =
      cats.map((id) => catNames.get(id)).filter(Boolean)[0] || "Прочее";

    return {
      id: p.id,
      name: p.name,
      price: p.list_price,
      description: p.description_sale || "",
      category,
      imageUrl: p.image_128
        ? `${client.baseUrl}/web/image/product.template/${p.id}/image_512`
        : "",
    };
  });
}
