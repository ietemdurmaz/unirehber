import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { Navbar } from "@/components/Navbar";
import { PilotBanner } from "@/components/PilotBanner";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/data/site";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  // optional: the condensed display face has no width-matched fallback, so a late swap would reflow headings.
  display: "optional",
});

const DEFAULT_TITLE = "UniRehber: öğrenciler için ev, yurt ve part-time iş";

export const metadata: Metadata = {
  metadataBase: SITE_URL,
  applicationName: SITE_NAME,
  title: { default: DEFAULT_TITLE, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  // Only page-independent fields here; title and description fall through from each page.
  openGraph: { type: "website", locale: "tr_TR", siteName: SITE_NAME },
  twitter: { card: "summary" },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#17140f",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={`${archivo.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-paper pb-[calc(4rem+env(safe-area-inset-bottom))] text-ink lg:pb-0">
        <a
          href="#icerik"
          className="sr-only rounded-sm bg-placard px-4 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50"
        >
          İçeriğe geç
        </a>
        <PilotBanner />
        <Suspense fallback={<div className="h-16 border-b border-line bg-surface" />}>
          <Navbar />
        </Suspense>
        <main id="icerik" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <Footer />
        <Suspense fallback={null}>
          <MobileBottomNav />
        </Suspense>
      </body>
    </html>
  );
}
