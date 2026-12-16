import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/app/_ui/PageIntro";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input, Label, NativeSelect, Textarea } from "@/components/ui/input";
import { COMPANY } from "@/data/site";

export const metadata: Metadata = {
  title: "İletişim",
  description: "Soru, öneri, KVKK talebi ya da şüpheli ilan bildirimi için ÜniAlo'ya ulaş.",
};

export default function IletisimPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <PageIntro title="İletişim">
        Soru, öneri, iş birliği ya da KVKK talebi için yaz. Şüpheli bir ilanı, ilan sayfasındaki
        “İlanı bildir” bağlantısıyla iletmen daha hızlı sonuç verir.
      </PageIntro>

      <div className="grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
        <section aria-labelledby="form-baslik" className="border-t border-ink pt-6">
          <h2 id="form-baslik" className="text-2xl font-bold text-ink">
            İletişim formu
          </h2>
          <Alert tone="info" className="mt-4">
            Bu form henüz mesaj iletmiyor; mesajları saklayacak altyapı hazır olunca açılacak. O
            zamana kadar bize sağdaki adresten ulaş.
          </Alert>
          <form aria-describedby="form-baslik" className="mt-6">
            <fieldset disabled className="grid gap-5 sm:grid-cols-2">
              <legend className="sr-only">İletişim formu (kapalı)</legend>
              <div>
                <Label htmlFor="c-ad">Adın</Label>
                <Input id="c-ad" autoComplete="name" />
              </div>
              <div>
                <Label htmlFor="c-eposta">E-posta adresin</Label>
                <Input id="c-eposta" type="email" autoComplete="email" />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="c-konu">Konu</Label>
                <NativeSelect id="c-konu" defaultValue="soru">
                  <option value="soru">Soru ya da öneri</option>
                  <option value="ev-sahibi">Ev sahibi ve apart iş birliği</option>
                  <option value="kvkk">KVKK talebi</option>
                  <option value="hata">Sitede hata</option>
                </NativeSelect>
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="c-mesaj">Mesajın</Label>
                <Textarea id="c-mesaj" rows={5} />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit">Form henüz kapalı</Button>
              </div>
            </fieldset>
          </form>
        </section>

        <section aria-labelledby="adres-baslik" className="border-t border-ink pt-6">
          <h2 id="adres-baslik" className="text-2xl font-bold text-ink">
            Doğrudan ulaşım
          </h2>
          <dl className="mt-4 grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 gap-y-3 text-[15px]">
            <dt className="text-ink-2">E-posta</dt>
            <dd className="text-ink">{COMPANY.email}</dd>
            <dt className="text-ink-2">Telefon</dt>
            <dd className="text-ink">{COMPANY.phone}</dd>
            <dt className="text-ink-2">KEP</dt>
            <dd className="text-ink">{COMPANY.kep}</dd>
            <dt className="text-ink-2">Adres</dt>
            <dd className="text-ink">{COMPANY.address}</dd>
          </dl>
          <p className="mt-6 border-t border-line pt-4 text-[15px] leading-relaxed text-ink-2">
            Ev sahibi ya da apart olarak ilan vermek istiyorsan{" "}
            <Link href="/ev-sahipleri#basvuru" className="text-accent underline">
              başvuru formunu
            </Link>{" "}
            kullan.
          </p>
        </section>
      </div>
    </div>
  );
}
