import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Poppins, Cormorant_Garamond } from "next/font/google";
import { LanguageProvider } from "@/lib/i18n/context";
import { AuthProvider } from "@/components/layout/AuthContext";
import { AppShell } from "@/components/layout/AppShell";
import type { Lang } from "@/lib/types";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PilatesLab | Boutique Reformer Pilates, Yoga & Thermal Recovery",
  description:
    "Move with Precision. Recover with Intention. Small group light oak Reformer Pilates, Mindful Yoga, and private Nordic Japandi Infrared Sauna & Cold Plunge in Senopati, Jakarta.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const langCookie = cookieStore.get("pilateslab_lang")?.value;
  const initialLang: Lang = langCookie === "id" ? "id" : "en";

  return (
    <html
      lang={initialLang}
      className={`${poppins.variable} ${cormorant.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans bg-oat text-ink antialiased">
        <LanguageProvider initialLang={initialLang}>
          <AuthProvider>
            <AppShell>{children}</AppShell>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}

