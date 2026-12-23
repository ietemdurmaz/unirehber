"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  FieldError,
  FieldHint,
  Input,
  Label,
  NativeSelect,
  Textarea,
  errorProps,
  focusFirstInvalid,
} from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { useUnsavedWarning } from "@/lib/useUnsavedWarning";
import { LIMITS, charLength, validateContactForm } from "@/lib/validation";

type Field = "name" | "email" | "topic" | "message";
type Status = { tone: "error" | "success"; text: string } | null;

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("soru");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<Status>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const [fieldError, setFieldError] = useState<{ field: Field; text: string } | null>(null);
  const [dirty, setDirty] = useState(false);
  useUnsavedWarning(dirty);

  const errorOf = (f: Field) => (fieldError?.field === f ? fieldError.text : undefined);

  const show = (next: Status) => {
    setStatus(next);
    // Let the alert render before moving focus to it.
    requestAnimationFrame(() => statusRef.current?.focus());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const validated = validateContactForm({ name, email, topic, message });
    if (!validated.ok && validated.field) {
      setStatus(null);
      setFieldError({ field: validated.field, text: validated.error });
      return focusFirstInvalid(e.currentTarget as HTMLFormElement);
    }
    setFieldError(null);
    if (!validated.ok) return show({ tone: "error", text: validated.error });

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
              : "Mesajın gönderilemedi. Biraz sonra tekrar dene ya da bu sayfadaki adresten yaz.",
        });
      }
      setMessage("");
      setDirty(false);
      show({ tone: "success", text: "Mesajın bize ulaştı. Yanıtı yazdığın e-posta adresine göndeririz." });
    } catch {
      show({ tone: "error", text: "Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene." });
    } finally {
      setSending(false);
    }
  };

  return (
    <form
      method="post"
      onSubmit={handleSubmit}
      onChange={() => setDirty(true)}
      noValidate
      aria-labelledby="form-baslik"
      className="mt-6"
    >
      {status && (
        <Alert tone={status.tone} ref={statusRef} tabIndex={-1} className="mb-5">
          {status.text}
        </Alert>
      )}
      {/* Locked while sending: success clears the message, which would drop edits made meanwhile. */}
      <fieldset disabled={sending} className="grid min-w-0 gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="c-ad">Adın</Label>
          <Input
            id="c-ad"
            name="name"
            autoComplete="name"
            required
            maxLength={LIMITS.name}
            {...errorProps("c-ad", errorOf("name"))}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <FieldError id="c-ad">{errorOf("name")}</FieldError>
        </div>
        <div>
          <Label htmlFor="c-eposta">E-posta adresin</Label>
          <Input
            id="c-eposta"
            name="email"
            type="email"
            inputMode="email"
            spellCheck={false}
            autoCapitalize="none"
            {...errorProps("c-eposta", errorOf("email"))}
            autoComplete="email"
            required
            maxLength={254}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <FieldError id="c-eposta">{errorOf("email")}</FieldError>
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="c-konu">Konu</Label>
          <NativeSelect
            id="c-konu"
            name="topic"
            autoComplete="off"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            {...errorProps("c-konu", errorOf("topic"))}
          >
            <option value="soru">Soru ya da öneri</option>
            <option value="ev-sahibi">Ev sahibi ve apart iş birliği</option>
            <option value="kvkk">KVKK talebi</option>
            <option value="hata">Sitede hata</option>
          </NativeSelect>
          <FieldError id="c-konu">{errorOf("topic")}</FieldError>
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="c-mesaj">Mesajın</Label>
          <Textarea
            id="c-mesaj"
            name="message"
            autoComplete="off"
            rows={5}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            {...errorProps("c-mesaj", errorOf("message"), "c-mesaj-ipucu")}
          />
          <FieldError id="c-mesaj">{errorOf("message")}</FieldError>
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
          <Button type="submit" loading={sending}>
            Mesajı gönder
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
