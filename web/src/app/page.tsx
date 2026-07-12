import { Suspense } from "react";
import { fetchMenuItems } from "@/lib/odoo";
import { MenuPage } from "@/components/MenuPage";
import { MenuSkeleton } from "@/components/MenuSkeleton";

export const dynamic = "force-dynamic";

async function MenuLoader() {
  const items = await fetchMenuItems();
  return <MenuPage items={items} />;
}

export default function Home() {
  return (
    <Suspense fallback={<MenuSkeleton />}>
      <MenuLoader />
    </Suspense>
  );
}
