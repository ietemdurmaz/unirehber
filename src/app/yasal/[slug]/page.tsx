import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageIntro } from "@/app/_ui/PageIntro";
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
    <>
      <PageIntro title={doc.title}>
        <span className="font-mono text-sm">Son güncelleme: {doc.updatedAt}</span>
      </PageIntro>
      <div className="shell grid lg:grid-cols-12">
        <article className="min-w-0 py-10 lg:col-span-8 lg:border-r lg:border-line lg:py-14 lg:pr-8">
          <div className="max-w-[65ch] space-y-8">
            {doc.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-lg text-ink">{section.heading}</h2>
                <p className="mt-2 text-base leading-relaxed text-ink-2">{section.body}</p>
              </section>
            ))}
          </div>
        </article>

        <nav aria-label="Yasal metinler" className="border-t border-line py-8 lg:col-span-4 lg:border-t-0 lg:py-14 lg:pl-8">
          <div className="lg:sticky lg:top-24">
            <h2 className="text-[13px] font-medium tracking-normal text-ink-2">Yasal metinler</h2>
            <ul className="mt-2 space-y-0.5">
              {Object.values(LEGAL_DOCS).map((item) => {
                const current = item.slug === doc.slug;
                return (
                  <li key={item.slug}>
                    <Link
                      href={`/yasal/${item.slug}`}
                      aria-current={current ? "page" : undefined}
                      className={`flex min-h-9 items-center rounded-md px-2.5 max-lg:min-h-11 text-sm transition-colors ${
                        current ? "bg-paper-3 font-medium text-ink" : "text-ink-2 hover:bg-paper-3 hover:text-ink"
                      }`}
                    >
                      {item.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>
      </div>
    </>
  );
}
