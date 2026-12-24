"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { WhatsAppFab } from "./WhatsAppFab";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isPortalWorkspace = pathname === "/member" || pathname === "/admin";

  if (isPortalWorkspace) {
    return <div className="min-h-screen bg-oat text-ink">{children}</div>;
  }

  return (
    <div className="flex min-h-screen flex-col bg-oat text-ink">
      <Navbar />
      <main className="flex-1 min-w-0">{children}</main>
      <Footer />
      <WhatsAppFab />
    </div>
  );
}

