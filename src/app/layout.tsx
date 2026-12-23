import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/data/site";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin", "latin-ext"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "latin-ext"],
});

const DEFAULT_TITLE = "ÜniAlo: kampüsüne yakın ev, oda ve ev arkadaşı";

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
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  colorScheme: "light dark",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={`${geist.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-paper text-ink">
        <a
          href="#icerik"
          className="sr-only rounded-md bg-accent px-4 py-3 font-medium text-paper focus:not-sr-only focus:fixed focus:left-3 focus:top-[calc(0.75rem+env(safe-area-inset-top,0px))] focus:z-50"
        >
          İçeriğe geç
        </a>
        <Suspense fallback={<div className="h-[calc(var(--nav-h)+1px)] border-b border-line bg-paper" />}>
          <Navbar />
        </Suspense>
        <main id="icerik" tabIndex={-1} className="relative flex-1 focus:outline-none">
          {/* Page rails run the full height of short pages too; bands draw the same lines on top. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-full max-w-6xl -translate-x-1/2 border-x border-line lg:block"
          />
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
