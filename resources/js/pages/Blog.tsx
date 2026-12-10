import { Head, Link } from '@inertiajs/react';
import { useMemo, useState } from 'react';

import { FolioFooter } from '../components/marketing/FolioFooter';
import { FolioNavbar } from '../components/marketing/FolioNavbar';
import { StudioPreviewCard } from '../components/marketing/StudioPreviewCard';
import { BLOG_ARTICLES, type MarketingLang } from '../data/folioMarketing';

interface BlogProps {
    slug?: string | null;
}

const CATEGORIES = ['All', 'Blog', 'Updates', 'Engineering', 'Milestone'];

export default function Blog({ slug = null }: BlogProps) {
    const [lang, setLang] = useState<MarketingLang>('en');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [query, setQuery] = useState('');
    const [copied, setCopied] = useState(false);

    const activeArticle = slug ? BLOG_ARTICLES.find((a) => a.slug === slug) ?? BLOG_ARTICLES[0] : null;
    const featuredArticle = BLOG_ARTICLES.find((a) => a.featured) ?? BLOG_ARTICLES[0];

    const filteredArticles = useMemo(() => {
        return BLOG_ARTICLES.filter((article) => {
            const matchesCat = selectedCategory === 'All' || article.tags.includes(selectedCategory);
            const q = query.trim().toLowerCase();
            const matchesQuery =
                !q ||
                article.title.toLowerCase().includes(q) ||
                article.excerpt.toLowerCase().includes(q);
            return matchesCat && matchesQuery;
        });
    }, [selectedCategory, query]);

    const handleCopyLink = () => {
        if (typeof window !== 'undefined' && navigator.clipboard) {
            navigator.clipboard.writeText(window.location.href).catch(() => {});
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        }
    };

    return (
        <>
            <Head title={activeArticle ? `${activeArticle.title} — Folio Notes` : 'Folio Notes — Guides & Updates'} />
            <div className="min-h-screen bg-white text-zinc-900">
                <FolioNavbar
                    lang={lang}
                    onToggleLang={() => setLang((prev) => (prev === 'en' ? 'id' : 'en'))}
                    activePath="/blog"
                />

                {activeArticle ? (
                    <main className="mx-auto max-w-6xl px-6 py-12 sm:py-16">
                        <Link
                            href="/blog"
                            className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 transition-colors hover:text-zinc-900"
                        >
                            <span aria-hidden="true">←</span>
                            <span>Back to notes</span>
                        </Link>

                        <div className="mt-7 grid gap-12 lg:grid-cols-12">
                            <article className="lg:col-span-8">
                                <div className="flex flex-wrap gap-2">
                                    {activeArticle.tags.map((tag) => (
                                        <span
                                            key={tag}
                                            className="rounded-full border border-rose-200 bg-rose-50 px-3 py-0.5 text-[10px] font-bold tracking-wider text-rose-600 uppercase"
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>

                                <h1
                                    style={{ fontFamily: 'var(--font-display)' }}
                                    className="mt-4 text-3xl leading-tight font-[800] tracking-tight text-zinc-900 sm:text-4xl"
                                >
                                    {activeArticle.title}
                                </h1>

                                <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-zinc-500">
                                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--fd-primary)] text-[10px] font-bold text-white">
                                        FT
                                    </span>
                                    <span className="font-semibold text-zinc-800">
                                        {activeArticle.author} ({activeArticle.authorRole})
                                    </span>
                                    <span className="text-zinc-400">{activeArticle.date}</span>
                                    <span className="inline-flex items-center gap-1 text-zinc-400">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-3.5 w-3.5">
                                            <circle cx="12" cy="12" r="10" />
                                            <path d="M12 6v6l4 2" />
                                        </svg>
                                        <span>{activeArticle.readTime}</span>
                                    </span>
                                </div>

                                <div className="mt-8">
                                    <StudioPreviewCard title="Blog" compact />
                                </div>

                                <div className="mt-10 space-y-8">
                                    {activeArticle.sections.map((section) => (
                                        <section key={section.id} id={section.id} className="scroll-mt-24">
                                            <h2 className="border-b border-zinc-200 pb-2 text-xl font-bold text-zinc-900">
                                                {section.heading}
                                            </h2>
                                            <div className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-600">
                                                {section.paragraphs.map((p) => (
                                                    <p key={p}>{p}</p>
                                                ))}
                                            </div>
                                            {section.bullets && (
                                                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-zinc-600">
                                                    {section.bullets.map((b) => (
                                                        <li key={b}>{b}</li>
                                                    ))}
                                                </ul>
                                            )}
                                        </section>
                                    ))}
                                </div>

                                <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200 pt-6">
                                    <span className="text-xs font-medium text-zinc-500">Share this article:</span>
                                    <button
                                        type="button"
                                        onClick={handleCopyLink}
                                        className="cursor-pointer rounded-full border border-zinc-200 bg-zinc-50 px-4 py-1.5 text-xs font-semibold text-zinc-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                                    >
                                        {copied ? 'Copied!' : 'Copy Link'}
                                    </button>
                                </div>
                            </article>

                            <aside className="hidden lg:col-span-4 lg:block">
                                <div className="sticky top-28 pl-4">
                                    <div className="text-[11px] font-bold tracking-wider text-zinc-900 uppercase">
                                        ON THIS PAGE
                                    </div>
                                    <ul className="mt-4 space-y-2.5 text-xs">
                                        {activeArticle.sections.map((section) => (
                                            <li key={section.id}>
                                                <a
                                                    href={`#${section.id}`}
                                                    className="block text-zinc-500 transition-colors hover:text-[var(--fd-primary)]"
                                                >
                                                    {section.heading}
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </aside>
                        </div>
                    </main>
                ) : (
                    <main className="mx-auto max-w-6xl px-6 py-14">
                        <div className="text-center">
                            <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 sm:text-5xl">
                                Folio <span className="text-rose-600">Notes</span>
                            </h1>
                            <p className="mx-auto mt-3 max-w-lg text-sm text-zinc-500">
                                Practical PDF workflows, security notes, and release updates from the Folio team.
                            </p>
                        </div>

                        {/* Filter & Search Bar */}
                        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
                            <div className="flex flex-wrap gap-2">
                                {CATEGORIES.map((cat) => (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() => setSelectedCategory(cat)}
                                        className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                                            selectedCategory === cat
                                                ? 'bg-rose-600 text-white shadow-sm'
                                                : 'border border-zinc-200 bg-white text-zinc-600 hover:border-rose-200 hover:text-rose-600'
                                        }`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>

                            <input
                                type="search"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search articles..."
                                className="w-full rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2 text-xs text-zinc-800 outline-none transition focus:border-rose-300 focus:bg-white sm:w-64"
                            />
                        </div>

                        {/* Featured Article */}
                        <Link
                            href={`/blog/${featuredArticle.slug}`}
                            className="group mt-8 grid overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-xs transition hover:border-rose-200 hover:shadow-md md:grid-cols-12"
                        >
                            <div className="p-4 md:col-span-7">
                                <StudioPreviewCard title="Blog" compact />
                            </div>
                            <div className="flex flex-col justify-center p-6 md:col-span-5">
                                <div className="flex flex-wrap gap-1.5">
                                    <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-bold text-white uppercase">
                                        Featured
                                    </span>
                                    {featuredArticle.tags.map((tag) => (
                                        <span
                                            key={tag}
                                            className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[10px] font-semibold text-rose-700"
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                                <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-zinc-900 transition group-hover:text-rose-600">
                                    {featuredArticle.title}
                                </h2>
                                <p className="mt-3 text-xs leading-relaxed text-zinc-500">
                                    {featuredArticle.excerpt}
                                </p>
                                <div className="mt-5 flex items-center gap-2.5 text-xs text-zinc-400">
                                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white">
                                        FT
                                    </span>
                                    <span className="font-semibold text-zinc-700">{featuredArticle.author}</span>
                                    <span>·</span>
                                    <span>{featuredArticle.date}</span>
                                </div>
                            </div>
                        </Link>

                        {/* Article Grid */}
                        <div className="mt-10 grid gap-6 md:grid-cols-3">
                            {filteredArticles.map((article) => (
                                <Link
                                    key={article.slug}
                                    href={`/blog/${article.slug}`}
                                    className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-rose-200 hover:shadow-md"
                                >
                                    <div className="p-3 pb-0">
                                        <StudioPreviewCard title="Blog" compact />
                                    </div>
                                    <div className="flex flex-1 flex-col p-5">
                                        <div className="flex flex-wrap gap-1.5">
                                            {article.tags.map((tag) => (
                                                <span
                                                    key={tag}
                                                    className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[10px] font-semibold text-rose-700"
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                        <h3 className="mt-3 text-base font-bold text-zinc-900 transition group-hover:text-rose-600">
                                            {article.title}
                                        </h3>
                                        <p className="mt-2 flex-1 text-xs leading-relaxed text-zinc-500">
                                            {article.excerpt}
                                        </p>
                                        <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-[11px] text-zinc-400">
                                            <span>{article.date}</span>
                                            <span className="font-semibold text-rose-600">Read article →</span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </main>
                )}

                <FolioFooter lang={lang} />
            </div>
        </>
    );
}
