"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FieldHint, Input, Label, NativeSelect, Textarea } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { LIMITS, charLength, validateContactForm } from "@/lib/validation";

type Field = "name" | "email" | "topic" | "message";
type Status = { tone: "error" | "success"; text: string; field?: Field } | null;

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("soru");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<Status>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  const invalid = (f: Field) =>
    status?.field === f ? { "aria-invalid": true, "aria-describedby": "c-durum" } : {};

  const show = (next: Status) => {
    setStatus(next);
    // Let the alert render before moving focus to it.
    requestAnimationFrame(() => statusRef.current?.focus());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const validated = validateContactForm({ name, email, topic, message });
    if (!validated.ok) return show({ tone: "error", text: validated.error, field: validated.field });

    setSending(true);
    setStatus(null);
    try {
      const v = validated.value;
      const { error } = await createClient().rpc("submit_contact_message", {
        p_name: v.name,
        p_email: v.email,
        p_topic: v.topic,
        p_message: v.message,
      });
      if (error) {
        // P0001 carries our own Turkish rate-limit text from the RPC; anything else stays generic.
        return show({
          tone: "error",
          text:
            error.code === "P0001"
              ? `${error.message}.`
              : "Mesajın gönderilemedi. Biraz sonra tekrar dene ya da sağdaki adresten yaz.",
        });
      }
      setMessage("");
      show({ tone: "success", text: "Mesajın bize ulaştı. Yanıtı yazdığın e-posta adresine göndeririz." });
    } catch {
      show({ tone: "error", text: "Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene." });
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate aria-labelledby="form-baslik" className="mt-6">
      {status && (
        <Alert id="c-durum" tone={status.tone} ref={statusRef} tabIndex={-1} className="mb-5">
          {status.text}
        </Alert>
      )}
      {/* Locked while sending: success clears the message, which would drop edits made meanwhile. */}
      <fieldset disabled={sending} className="grid min-w-0 gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="c-ad">Adın</Label>
          <Input
            id="c-ad" {...invalid("name")}
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="c-eposta">E-posta adresin</Label>
          <Input
            id="c-eposta" {...invalid("email")}
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="c-konu">Konu</Label>
          <NativeSelect id="c-konu" {...invalid("topic")} value={topic} onChange={(e) => setTopic(e.target.value)}>
            <option value="soru">Soru ya da öneri</option>
            <option value="ev-sahibi">Ev sahibi ve apart iş birliği</option>
            <option value="kvkk">KVKK talebi</option>
            <option value="hata">Sitede hata</option>
          </NativeSelect>
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="c-mesaj">Mesajın</Label>
          <Textarea
            id="c-mesaj"
            rows={5}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            aria-invalid={status?.field === "message" || undefined}
            aria-describedby={status?.field === "message" ? "c-durum c-mesaj-ipucu" : "c-mesaj-ipucu"}
          />
          <FieldHint id="c-mesaj-ipucu">
            En az 10 karakter.{" "}
            <span className="font-mono text-xs tabular-nums">
              {charLength(message)}/{LIMITS.contactMessage}
            </span>
          </FieldHint>
        </div>
        <p className="text-[13px] leading-relaxed text-ink-2 sm:col-span-2">
          Adını, e-postanı ve mesajını yalnızca sana yanıt vermek için saklarız. Ayrıntılar{" "}
          <Link href="/yasal/kvkk" className="text-accent underline hover:text-accent-hover">
            KVKK aydınlatma metninde
          </Link>
          .
        </p>
        <div className="sm:col-span-2">
          <Button type="submit">
            {sending ? "Gönderiliyor…" : "Mesajı gönder"}
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
