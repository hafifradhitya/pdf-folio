import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

import { FolioFooter } from '../components/marketing/FolioFooter';
import { FolioNavbar } from '../components/marketing/FolioNavbar';
import { DOC_ARTICLES, DOC_SECTIONS, type MarketingLang } from '../data/folioMarketing';

interface DocsProps {
    slug?: string;
}

export default function Docs({ slug = '01-what-is-folio' }: DocsProps) {
    const [lang, setLang] = useState<MarketingLang>('en');
    const article = DOC_ARTICLES[slug] ?? DOC_ARTICLES['01-what-is-folio'];

    return (
        <>
            <Head title={`${article.title} — Folio Docs`} />
            <div className="min-h-screen bg-white text-zinc-900">
                <FolioNavbar
                    lang={lang}
                    onToggleLang={() => setLang((prev) => (prev === 'en' ? 'id' : 'en'))}
                    activePath="/docs"
                />

                <main className="mx-auto grid max-w-6xl gap-10 px-6 py-12 md:grid-cols-12">
                    {/* Left Docs Sidebar */}
                    <aside className="md:col-span-3">
                        <div className="sticky top-24 space-y-6">
                            {DOC_SECTIONS.map((group) => (
                                <div key={group.group}>
                                    <div className="text-[10px] font-bold tracking-wider text-zinc-400 uppercase">
                                        {group.group}
                                    </div>
                                    <ul className="mt-2.5 space-y-1">
                                        {group.items.map((item) => {
                                            const active = item.slug === article.slug;
                                            return (
                                                <li key={item.slug}>
                                                    <Link
                                                        href={`/docs/${item.slug}`}
                                                        className={`block rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                                                            active
                                                                ? 'bg-rose-50 font-bold text-rose-700'
                                                                : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'
                                                        }`}
                                                    >
                                                        {item.title}
                                                    </Link>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </aside>

                    {/* Main Doc Content */}
                    <article className="md:col-span-9">
                        <div className="rounded-3xl border border-zinc-200/90 bg-white p-8 shadow-xs">
                            <span className="inline-flex rounded-full border border-rose-200 bg-rose-50 px-3 py-0.5 text-[10px] font-bold tracking-wider text-rose-700 uppercase">
                                Documentation
                            </span>
                            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-zinc-900">
                                {article.title}
                            </h1>
                            <p className="mt-2 text-sm text-zinc-500">{article.subtitle}</p>

                            <div className="mt-8 space-y-7 border-t border-zinc-100 pt-7">
                                {article.sections.map((sec) => (
                                    <section key={sec.heading}>
                                        <h2 className="text-lg font-bold text-zinc-900">{sec.heading}</h2>
                                        <div className="mt-2.5 space-y-3 text-sm leading-relaxed text-zinc-600">
                                            {sec.paragraphs.map((p) => (
                                                <p key={p}>{p}</p>
                                            ))}
                                        </div>
                                        {sec.bullets && (
                                            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-zinc-600">
                                                {sec.bullets.map((b) => (
                                                    <li key={b}>{b}</li>
                                                ))}
                                            </ul>
                                        )}
                                    </section>
                                ))}
                            </div>

                            {article.nextSlug && article.nextTitle && (
                                <div className="mt-10 border-t border-zinc-100 pt-7">
                                    <h3 className="text-base font-bold text-zinc-900">Next Steps</h3>
                                    <p className="mt-1.5 text-sm text-zinc-600">
                                        Continue to{' '}
                                        <Link
                                            href={`/docs/${article.nextSlug}`}
                                            className="font-bold text-rose-600 underline decoration-rose-300 underline-offset-4 hover:text-rose-700"
                                        >
                                            {article.nextTitle}
                                        </Link>{' '}
                                        to learn more about using Folio.
                                    </p>
                                </div>
                            )}
                        </div>
                    </article>
                </main>

                <FolioFooter lang={lang} />
            </div>
        </>
    );
}
