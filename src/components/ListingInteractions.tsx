"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  LIMITS,
  cleanText,
  isUuid,
  sanitizePhone,
  toWhatsAppNumber,
  validateRating,
} from "@/lib/validation";

interface ReviewRow {
  id: string;
  rating: number;
  comment: string;
  created_at: string;
}

const REVIEWS_LIMIT = 50;

export function ListingInteractions({
  listingId,
  contactPhone,
}: {
  listingId: string;
  contactPhone: string;
}) {
  const validId = isUuid(listingId);
  const [userId, setUserId] = useState<string | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteBusy, setFavoriteBusy] = useState(false);
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reporting, setReporting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const telPhone = sanitizePhone(contactPhone);
  const whatsappPhone = toWhatsAppNumber(contactPhone);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!active) return;
      setUserId(user?.id ?? null);

      if (!validId) return;

      const [reviewRes, favRes] = await Promise.all([
        supabase
          .from("reviews")
          .select("id, rating, comment, created_at")
          .eq("listing_id", listingId)
          .order("created_at", { ascending: false })
          .limit(REVIEWS_LIMIT),
        user
          ? supabase
              .from("favorites")
              .select("listing_id")
              .eq("user_id", user.id)
              .eq("listing_id", listingId)
              .maybeSingle()
          : null,
      ]);
      if (!active) return;

      if (reviewRes.error) {
        setNotice("Yorumlar yüklenemedi. Sayfayı yenileyip tekrar dene.");
      } else {
        setReviews((reviewRes.data ?? []) as ReviewRow[]);
      }
      if (favRes && !favRes.error) setIsFavorite(Boolean(favRes.data));
    }

    load().catch(() => {
      if (active) setNotice("Bağlantı hatası: etkileşimler yüklenemedi.");
    });
    return () => {
      active = false;
    };
  }, [listingId, validId]);

  const toggleFavorite = async () => {
    setNotice(null);
    if (!userId) {
      setNotice("Favorilere eklemek için önce giriş yapmalısın.");
      return;
    }
    if (!validId || favoriteBusy) return;

    setFavoriteBusy(true);
    try {
      const supabase = createClient();
      if (isFavorite) {
        const { error } = await supabase
          .from("favorites")
          .delete()
          .eq("user_id", userId)
          .eq("listing_id", listingId);
        if (error) throw error;
        setIsFavorite(false);
      } else {
        const { error } = await supabase
          .from("favorites")
          .insert({ user_id: userId, listing_id: listingId });
        // 23505 = already a favorite (e.g. another tab); the end state is the same.
        if (error && error.code !== "23505") throw error;
        setIsFavorite(true);
      }
    } catch {
      setNotice("Favori güncellenemedi. Lütfen tekrar dene.");
    } finally {
      setFavoriteBusy(false);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    if (!userId) {
      setNotice("Şikayet göndermek için giriş yapmalısın.");
      return;
    }
    if (reporting || !validId) return;
    const reason = cleanText(reportReason, "Şikayet nedeni", LIMITS.reason);
    if (!reason.ok) {
      setNotice(reason.error);
      return;
    }

    setReporting(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("listing_reports").insert({
        listing_id: listingId,
        user_id: userId,
        reason: reason.value,
      });

      if (error) {
        setNotice("Şikayet gönderilemedi. Lütfen tekrar dene.");
      } else {
        setReportOpen(false);
        setReportReason("");
        setNotice("Bildirimin alındı, yönetim ekibimiz inceleyecektir.");
      }
    } catch {
      setNotice("Bağlantı hatası: şikayet gönderilemedi.");
    } finally {
      setReporting(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || submitting || !validId) return;
    setNotice(null);

    const text = cleanText(comment, "Yorum", LIMITS.comment);
    const stars = validateRating(rating);
    if (!text.ok) {
      setNotice(text.error);
      return;
    }
    if (!stars.ok) {
      setNotice(stars.error);
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("reviews")
        .insert({
          listing_id: listingId,
          user_id: userId,
          rating: stars.value,
          comment: text.value,
        })
        .select("id, rating, comment, created_at")
        .single();

      if (error || !data) {
        setNotice("Yorum eklenemedi. Lütfen tekrar dene.");
      } else {
        setReviews((prev) => [data as ReviewRow, ...prev]);
        setComment("");
      }
    } catch {
      setNotice("Bağlantı hatası: yorum gönderilemedi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-8 space-y-6">
      {/* Hızlı İletişim & Aksiyon Barı */}
      <div className="flex flex-wrap items-center gap-2.5">
        {telPhone && (
          <>
        <a
          href={`tel:${telPhone}`}
          className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800"
        >
          Telefonla Ara
        </a>
        <a
          href={`https://wa.me/${whatsappPhone}`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
        >
          WhatsApp&apos;tan Yaz
        </a>
          </>
        )}
        <button
          type="button"
          onClick={toggleFavorite}
          disabled={favoriteBusy}
          aria-pressed={isFavorite}
          className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
            isFavorite
              ? "bg-rose-600 text-white hover:bg-rose-700"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          {isFavorite ? "Favorilerden Çıkar" : "Favorilere Kaydet"}
        </button>
        <button
          type="button"
          onClick={() => setReportOpen((prev) => !prev)}
          className="ml-auto rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
        >
          İlanı Şikayet Et
        </button>
      </div>

      {reportOpen && (
        <form
          onSubmit={handleReportSubmit}
          className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4"
        >
          <p className="text-xs font-bold text-rose-800">
            Şüpheli veya uygunsuz ilan bildirimi
          </p>
          <textarea
            required
            rows={2}
            value={reportReason}
            maxLength={LIMITS.reason}
            onChange={(e) => setReportReason(e.target.value)}
            placeholder="Şikayet nedenini kısaca yaz (ör. yanlış fiyat, kapora talebi, sahte ilan)..."
            className="mt-2 w-full rounded-xl border border-rose-200 bg-white px-3 py-2 text-sm focus:outline-none"
          />
          <div className="mt-2 flex gap-2">
            <button
              type="submit"
              disabled={reporting}
              className="rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
            >
              {reporting ? "Gönderiliyor..." : "Bildirimi Gönder"}
            </button>
            <button
              type="button"
              onClick={() => setReportOpen(false)}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600"
            >
              Vazgeç
            </button>
          </div>
        </form>
      )}

      {notice && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-800">
          {notice}
        </p>
      )}

      <div className="border-t border-slate-200 pt-6">
        <h2 className="text-base font-bold text-slate-900">
          Öğrenci Yorumları ({reviews.length})
        </h2>

        {userId ? (
          <form onSubmit={handleReviewSubmit} className="mt-4 space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-600">Puanın:</span>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className={`rounded-lg px-2 py-1 text-xs font-semibold transition ${
                    star <= rating
                      ? "bg-amber-100 text-amber-800"
                      : "bg-slate-100 text-slate-400"
                  }`}
                >
                  ★ {star}
                </button>
              ))}
            </div>
            <textarea
              required
              rows={3}
              value={comment}
              maxLength={LIMITS.comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Bu ev, yurt veya iş yeri hakkındaki deneyimini paylaş..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
            >
              {submitting ? "Gönderiliyor..." : "Yorum Gönder"}
            </button>
          </form>
        ) : (
          <p className="mt-2 text-sm text-slate-500">
            Yorum ve puan bırakmak için{" "}
            <Link
              href={`/giris?next=${encodeURIComponent(`/ilan/${listingId}`)}`}
              className="font-semibold text-slate-900 underline">
              giriş yap
            </Link>
            .
          </p>
        )}

        <div className="mt-6 space-y-3">
          {reviews.length === 0 ? (
            <p className="text-sm text-slate-400">Henüz yorum yapılmamış.</p>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-4"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-amber-600">
                    {"★".repeat(rev.rating)} ({rev.rating}/5)
                  </span>
                  <span className="text-slate-400">
                    {new Date(rev.created_at).toLocaleDateString("tr-TR")}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-700">{rev.comment}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
