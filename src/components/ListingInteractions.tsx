"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Label, Textarea } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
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

type Notice = { tone: "error" | "success" | "info"; text: string } | null;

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
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reporting, setReporting] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  const telPhone = sanitizePhone(contactPhone);
  const whatsappPhone = toWhatsAppNumber(contactPhone);
  const loginHref = `/giris?next=${encodeURIComponent(`/ilan/${listingId}`)}`;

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
        setNotice({ tone: "error", text: "Yorumlar yüklenemedi. Sayfayı yenileyip tekrar dene." });
      } else {
        setReviews((reviewRes.data ?? []) as ReviewRow[]);
      }
      if (favRes && !favRes.error) setIsFavorite(Boolean(favRes.data));
    }

    load()
      .catch(() => {
        if (active) setNotice({ tone: "error", text: "Bağlantı kurulamadı; yorumlar ve favori durumu yüklenemedi." });
      })
      .finally(() => {
        if (active) setReviewsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [listingId, validId]);

  const toggleFavorite = async () => {
    setNotice(null);
    if (!userId || !validId || favoriteBusy) return;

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
      setNotice({ tone: "error", text: "Favori güncellenemedi. Tekrar dene." });
    } finally {
      setFavoriteBusy(false);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    if (!userId || reporting || !validId) return;
    const reason = cleanText(reportReason, "Bildirim nedeni", LIMITS.reason);
    if (!reason.ok) return setNotice({ tone: "error", text: reason.error });
    if (reason.value.length < 3) {
      return setNotice({ tone: "error", text: "Bildirim nedeni en az 3 karakter olmalı." });
    }

    setReporting(true);
    try {
      const { error } = await createClient().from("listing_reports").insert({
        listing_id: listingId,
        user_id: userId,
        reason: reason.value,
      });

      if (error) {
        setNotice({
          tone: "error",
          text:
            error.code === "23505"
              ? "Bu ilan için açık bir bildirimin zaten var."
              : "Bildirim gönderilemedi. Tekrar dene.",
        });
      } else {
        setReportOpen(false);
        setReportReason("");
        setNotice({ tone: "success", text: "Bildirimin alındı. Ekibimiz ilanı inceleyecek." });
      }
    } catch {
      setNotice({ tone: "error", text: "Bağlantı kurulamadı; bildirim gönderilemedi." });
    } finally {
      setReporting(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || submitting || !validId) return;
    setNotice(null);

    const stars = validateRating(rating);
    if (!stars.ok) return setNotice({ tone: "error", text: "Bir puan seç (1 ile 5 arası)." });
    const text = cleanText(comment, "Yorum", LIMITS.comment);
    if (!text.ok) return setNotice({ tone: "error", text: text.error });

    setSubmitting(true);
    try {
      const { data, error } = await createClient()
        .from("reviews")
        .insert({ listing_id: listingId, user_id: userId, rating: stars.value, comment: text.value })
        .select("id, rating, comment, created_at")
        .single();

      if (error || !data) {
        setNotice({
          tone: "error",
          text:
            error?.code === "23505"
              ? "Bu ilana zaten yorum yazmışsın."
              : "Yorum eklenemedi. Tekrar dene.",
        });
      } else {
        setReviews((prev) => [data as ReviewRow, ...prev]);
        setComment("");
        setRating(0);
        setNotice({ tone: "success", text: "Yorumun eklendi." });
      }
    } catch {
      setNotice({ tone: "error", text: "Bağlantı kurulamadı; yorum gönderilemedi." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-2">
        {telPhone && (
          <>
            <a href={`tel:${telPhone}`} className={buttonVariants()}>
              Ara
            </a>
            <a
              href={`https://wa.me/${whatsappPhone}`}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "outline" })}
            >
              WhatsApp
            </a>
          </>
        )}
        {userId ? (
          <Button
            variant="outline"
            onClick={toggleFavorite}
            disabled={favoriteBusy}
            aria-pressed={isFavorite}
            className="col-span-2"
          >
            {isFavorite ? "Favorilerden çıkar" : "Favorilere ekle"}
          </Button>
        ) : (
          <Link href={loginHref} className={cn(buttonVariants({ variant: "outline" }), "col-span-2")}>
            Favorilere eklemek için giriş yap
          </Link>
        )}
      </div>

      {notice && <Alert tone={notice.tone}>{notice.text}</Alert>}

      <div className="border-t border-line pt-4">
        {userId ? (
          <Button
            variant="link"
            onClick={() => setReportOpen((prev) => !prev)}
            aria-expanded={reportOpen}
            aria-controls="ilan-bildir"
            className="text-danger hover:text-danger"
          >
            İlanı bildir
          </Button>
        ) : (
          <p className="text-sm text-ink-2">
            Şüpheli bir ilan mı?{" "}
            <Link href={loginHref} className="text-accent underline">
              Giriş yapıp bildir
            </Link>
          </p>
        )}

        {reportOpen && (
          <form id="ilan-bildir" onSubmit={handleReportSubmit} className="mt-3 space-y-3">
            <Label htmlFor="bildir-neden">Neden bildiriyorsun?</Label>
            <Textarea
              id="bildir-neden"
              rows={3}
              value={reportReason}
              maxLength={LIMITS.reason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Örnek: evi görmeden kapora istedi, fiyat yanlış"
            />
            <div className="flex gap-2">
              <Button type="submit" variant="danger" size="sm" disabled={reporting}>
                {reporting ? "Gönderiliyor…" : "Bildirimi gönder"}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setReportOpen(false)}>
                Vazgeç
              </Button>
            </div>
          </form>
        )}
      </div>

      <section aria-labelledby="yorumlar" className="border-t border-line pt-5">
        <h2 id="yorumlar" className="text-base text-ink">
          Öğrenci yorumları{" "}
          {!reviewsLoading && <span className="font-mono text-sm font-normal tabular-nums text-ink-2">{reviews.length}</span>}
        </h2>

        {userId ? (
          <form onSubmit={handleReviewSubmit} className="mt-4 space-y-3">
            <fieldset>
              <legend className="mb-1.5 text-sm font-medium text-ink">Puanın</legend>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <label key={n} className="relative">
                    <input
                      type="radio"
                      name="puan"
                      value={n}
                      checked={rating === n}
                      onChange={() => setRating(n)}
                      className="peer sr-only"
                    />
                    <span className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-line-strong font-mono text-sm tabular-nums text-ink hover:bg-paper-3 peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                      {n}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div>
              <Label htmlFor="yorum">Yorumun</Label>
              <Textarea
                id="yorum"
                rows={3}
                value={comment}
                maxLength={LIMITS.comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Bu ev ya da işyeri hakkındaki deneyimin"
              />
            </div>
            <Button type="submit" variant="ink" size="sm" disabled={submitting}>
              {submitting ? "Gönderiliyor…" : "Yorumu gönder"}
            </Button>
          </form>
        ) : (
          <p className="mt-2 text-sm text-ink-2">
            Yorum yazmak için{" "}
            <Link href={loginHref} className="text-accent underline">
              giriş yap
            </Link>
            .
          </p>
        )}

        {reviewsLoading ? (
          <p role="status" className="mt-4 text-sm text-ink-2">
            Yorumlar yükleniyor…
          </p>
        ) : reviews.length === 0 ? (
          <p className="mt-4 text-sm text-ink-2">Henüz yorum yok.</p>
        ) : (
          <ul className="mt-4 border-t border-line">
            {reviews.map((rev) => (
              <li key={rev.id} className="border-b border-line py-3">
                <p className="flex justify-between font-mono text-xs text-ink-2">
                  <span className="tabular-nums">Puan {rev.rating}/5</span>
                  <span className="tabular-nums">{new Date(rev.created_at).toLocaleDateString("tr-TR")}</span>
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink">{rev.comment}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
