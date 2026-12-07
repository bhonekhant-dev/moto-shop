"use client";

import { EmptyState } from "@/components/ui";
import { useShop } from "@/components/shop-provider";

export default function NotFound() {
  const { t } = useShop();
  return (
    <EmptyState
      title={t("notFoundTitle")}
      body={t("notFoundBody")}
      action={{ href: "/", label: t("backHome") }}
    />
  );
}
