"use client";

import Link from "next/link";
import { useState } from "react";

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-bold text-slate-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-extrabold text-white">
            UR
          </span>
          <span className="text-lg tracking-tight">UniRehber</span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
          <Link href="/barinma" className="transition hover:text-indigo-600">
            Kiralık Ev &amp; Yurt
          </Link>
          <Link href="/is-ilanlari" className="transition hover:text-indigo-600">
            Part-Time İşler
          </Link>
          <Link href="/ilan-ekle" className="transition hover:text-indigo-600">
            İlan Ekle
          </Link>
          <Link href="/admin" className="transition hover:text-indigo-600">
            Yönetim Paneli
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/giris"
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            Giriş Yap
          </Link>
          <Link
            href="/kayit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Hesap Oluştur
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Menüyü aç veya kapat"
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 md:hidden"
        >
          {menuOpen ? "Kapat" : "Menü"}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium text-slate-700">
            <Link href="/barinma" onClick={() => setMenuOpen(false)}>
              Kiralık Ev &amp; Yurt
            </Link>
            <Link href="/is-ilanlari" onClick={() => setMenuOpen(false)}>
              Part-Time İşler
            </Link>
            <Link href="/#pilot-sehirler" onClick={() => setMenuOpen(false)}>
              Pilot Şehirler
            </Link>
            <div className="mt-2 flex gap-2 border-t border-slate-100 pt-3">
              <Link
                href="/giris"
                onClick={() => setMenuOpen(false)}
                className="flex-1 rounded-lg border border-slate-200 py-2 text-center text-slate-700"
              >
                Giriş Yap
              </Link>
              <Link
                href="/kayit"
                onClick={() => setMenuOpen(false)}
                className="flex-1 rounded-lg bg-indigo-600 py-2 text-center font-semibold text-white"
              >
                Hesap Oluştur
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
