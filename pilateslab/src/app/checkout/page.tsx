import React, { Suspense } from "react";
import { getSiteConfig } from "@/lib/redis";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const siteConfig = await getSiteConfig();

  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">Loading checkout...</div>}>
      <CheckoutClient plans={siteConfig.plans} />
    </Suspense>
  );
}

