import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LEGAL_DOCS } from "@/data/legalDocs";

type Props = { params: Promise<{ slug: string }> };

function getDoc(slug: string) {
  return Object.hasOwn(LEGAL_DOCS, slug) ? LEGAL_DOCS[slug] : undefined;
}

export function generateStaticParams() {
  return Object.keys(LEGAL_DOCS).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const doc = getDoc((await params).slug);
  return doc ? { title: doc.title } : {};
}

export default async function YasalSayfa({ params }: Props) {
  const { slug } = await params;
  const doc = getDoc(slug);

  if (!doc) {
    notFound();
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_16rem] lg:py-14">
      <article className="max-w-[65ch]">
        <h1 className="font-display text-[clamp(2.25rem,5vw,3.5rem)] text-ink">{doc.title}</h1>
        <p className="mt-3 text-ink-3">Son güncelleme: {doc.updatedAt}</p>

        <div className="mt-8 space-y-8">
          {doc.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-xl font-semibold text-ink">{section.heading}</h2>
              <p className="mt-2 text-lg leading-relaxed text-ink-2">{section.body}</p>
            </section>
          ))}
        </div>
      </article>

      <nav aria-label="Yasal metinler" className="lg:sticky lg:top-24 lg:self-start">
        <h2 className="font-semibold text-ink">Yasal metinler</h2>
        <ul className="mt-3 border-t-2 border-ink">
          {Object.values(LEGAL_DOCS).map((item) => {
            const current = item.slug === doc.slug;
            return (
              <li key={item.slug} className="border-b border-line">
                <Link
                  href={`/yasal/${item.slug}`}
                  aria-current={current ? "page" : undefined}
                  className={`flex min-h-11 items-center py-2 ${
                    current ? "font-semibold text-ink" : "text-ink-2 hover:text-ink hover:underline"
                  }`}
                >
                  {current && (
                    <span aria-hidden="true" className="mr-2 h-2.5 w-2.5 shrink-0 rounded-sm bg-placard ring-1 ring-ink" />
                  )}
                  {item.title}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
