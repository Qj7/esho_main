#!/usr/bin/env python3
"""Fetch the list of dishes (products) published on the Odoo website.

Uses the same XML-RPC pattern as the working CityBike example:
    common.authenticate(db, login, api_key, {})  -> uid
    object.execute_kw(db, uid, api_key, model, method, args, kwargs)
"""

import sys
import xmlrpc.client
from pathlib import Path


def load_env():
    env_path = Path(__file__).resolve().parent.parent / ".env"
    env = {}
    with env_path.open() as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                key, value = line.split("=", 1)
                env[key.strip()] = value.strip().strip('"').strip("'")
    return env


def main():
    env = load_env()
    url = env["ODOO_URL"].rstrip("/")
    db = env.get("ODOO_DATABASE") or env.get("ODOO_DB")
    login = env.get("ODOO_USERNAME") or env.get("ODOO_USER")
    api_key = env["ODOO_API_KEY"]

    common = xmlrpc.client.ServerProxy(f"{url}/xmlrpc/2/common", allow_none=True)
    print(f"Odoo version: {common.version()['server_version']}")

    uid = common.authenticate(db, login, api_key, {})
    if not uid:
        print(f"Authentication failed (uid={uid}). db={db!r} login={login!r}")
        sys.exit(1)
    print(f"Connected, uid={uid}\n")

    models = xmlrpc.client.ServerProxy(f"{url}/xmlrpc/2/object", allow_none=True)

    dishes = models.execute_kw(
        db, uid, api_key,
        "product.template", "search_read",
        [[["sale_ok", "=", True], ["is_published", "=", True]]],
        {
            "fields": ["name", "list_price", "public_categ_ids", "is_published"],
            "order": "name asc",
            "limit": 1000,
        },
    )

    # Resolve public category names for grouping.
    cat_ids = sorted({cid for d in dishes for cid in d.get("public_categ_ids", [])})
    cat_names = {}
    if cat_ids:
        for c in models.execute_kw(
            db, uid, api_key,
            "product.public.category", "read",
            [cat_ids], {"fields": ["name"]},
        ):
            cat_names[c["id"]] = c["name"]

    print(f"Всего товаров (sale_ok): {len(dishes)}\n")
    grouped = {}
    for d in dishes:
        cats = d.get("public_categ_ids") or []
        label = ", ".join(cat_names.get(c, str(c)) for c in cats) if cats else "Без категории"
        grouped.setdefault(label, []).append(d)

    for label in sorted(grouped):
        print(f"== {label} ==")
        for d in grouped[label]:
            pub = "" if d.get("is_published") else "  [не опубликован]"
            print(f"  - {d['name']} — {d['list_price']:.2f}{pub}")
        print()


if __name__ == "__main__":
    main()
