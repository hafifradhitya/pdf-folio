import { Link, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

import type { MarketingLang } from '../../data/folioMarketing';
import { FolioLogo } from '../stirling/Icons';
import { ScrollProgressBar } from './ScrollProgressBar';

interface FolioNavbarProps {
    lang: MarketingLang;
    onToggleLang?: () => void;
    activePath?: string;
}

export function FolioNavbar({ lang, onToggleLang, activePath = '/' }: FolioNavbarProps) {
    const { auth } = usePage<{ auth?: { user?: { name: string; email: string } | null } }>().props;
    const authUser = auth?.user ?? null;
    const [isOpen, setIsOpen] = useState(false);
    const [isMegaOpen, setIsMegaOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [stars, setStars] = useState<number>(1);
    const megaMenuRef = useRef<HTMLDivElement>(null);
    const gripButtonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        fetch('https://api.github.com/repos/hafifradhitya/Folio')
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => {
                if (data && typeof data.stargazers_count === 'number') {
                    setStars(data.stargazers_count);
                }
            })
            .catch(() => {});
    }, []);

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 5);
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;
            if (
                megaMenuRef.current &&
                !megaMenuRef.current.contains(target) &&
                gripButtonRef.current &&
                !gripButtonRef.current.contains(target)
            ) {
                setIsMegaOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const labels =
        lang === 'id'
            ? {
                  features: 'Fitur',
                  docs: 'Panduan',
                  philosophy: 'Privasi',
                  roadmap: 'Rencana',
                  download: 'Unduh',
                  blog: 'Catatan',
                  signup: 'Sign up',
                  openStudio: 'Buka Studio',
              }
            : {
                  features: 'Features',
                  docs: 'Docs',
                  philosophy: 'Privacy',
                  roadmap: "What's Next",
                  download: 'Download',
                  blog: 'Notes',
                  signup: 'Sign up',
                  openStudio: 'Open Studio',
              };

    return (
        <>
            <ScrollProgressBar />
            <header
                className={`sticky top-0 z-50 w-full transition-all duration-300 ${
                    isScrolled ? 'pointer-events-none px-4 py-4' : 'px-0 py-0'
                }`}
            >
            <nav
                className={`pointer-events-auto relative mx-auto border backdrop-blur-lg transition-all duration-300 ${
                    isScrolled
                        ? 'h-[60px] max-w-5xl rounded-full border-zinc-200/90 bg-white/85 shadow-xl shadow-zinc-900/10'
                        : 'h-16 w-full max-w-none rounded-none border-x-0 border-t-0 border-zinc-200/80 bg-white/90'
                }`}
            >
                <div
                    className={`flex h-full items-center justify-between transition-all duration-300 ${
                        isScrolled ? 'px-6' : 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'
                    }`}
                >
                    {/* Left: Logo */}
                    <div className="flex-shrink-0">
                        <Link href="/" className="flex items-center gap-2.5 text-xl tracking-tight text-zinc-900">
                            <FolioLogo className="h-6 w-auto" />
                            <span className="tracking-tight">
                                <span className="font-bold text-[var(--fd-primary)]">Fol</span>
                                <span className="font-normal text-zinc-900">io</span>
                            </span>
                        </Link>
                    </div>

                    {/* Center: Links */}
                    <div className="hidden items-center space-x-8 md:flex">
                        <Link
                            href="/#features"
                            className="text-[14px] font-medium text-zinc-600 transition-colors hover:text-[var(--fd-primary)]"
                        >
                            {labels.features}
                        </Link>
                        <Link
                            href="/docs"
                            className={`text-[14px] font-medium transition-colors hover:text-[var(--fd-primary)] ${
                                activePath.startsWith('/docs') ? 'font-semibold text-[var(--fd-primary)]' : 'text-zinc-600'
                            }`}
                        >
                            {labels.docs}
                        </Link>
                        <Link
                            href="/philosophy"
                            className={`text-[14px] font-medium transition-colors hover:text-[var(--fd-primary)] ${
                                activePath.startsWith('/philosophy') ? 'font-semibold text-[var(--fd-primary)]' : 'text-zinc-600'
                            }`}
                        >
                            {labels.philosophy}
                        </Link>
                        <Link
                            href="/roadmap"
                            className={`text-[14px] font-medium transition-colors hover:text-[var(--fd-primary)] ${
                                activePath.startsWith('/roadmap') ? 'font-semibold text-[var(--fd-primary)]' : 'text-zinc-600'
                            }`}
                        >
                            {labels.roadmap}
                        </Link>
                        <Link
                            href="/download"
                            className={`text-[14px] font-medium transition-colors hover:text-[var(--fd-primary)] ${
                                activePath.startsWith('/download') ? 'font-semibold text-[var(--fd-primary)]' : 'text-zinc-600'
                            }`}
                        >
                            {labels.download}
                        </Link>
                        <Link
                            href="/blog"
                            className={`text-[14px] font-medium transition-colors hover:text-[var(--fd-primary)] ${
                                activePath.startsWith('/blog') ? 'font-semibold text-[var(--fd-primary)]' : 'text-zinc-600'
                            }`}
                        >
                            {labels.blog}
                        </Link>
                    </div>

                    {/* Right: Actions */}
                    <div className="hidden items-center space-x-3 md:flex">
                        <button
                            ref={gripButtonRef}
                            type="button"
                            onClick={() => setIsMegaOpen((prev) => !prev)}
                            title="More Menu"
                            className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-all ${
                                isMegaOpen
                                    ? 'bg-rose-50 text-[var(--fd-primary)]'
                                    : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900'
                            }`}
                        >
                            <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                                <circle cx="5" cy="5" r="1.7" />
                                <circle cx="12" cy="5" r="1.7" />
                                <circle cx="19" cy="5" r="1.7" />
                                <circle cx="5" cy="12" r="1.7" />
                                <circle cx="12" cy="12" r="1.7" />
                                <circle cx="19" cy="12" r="1.7" />
                                <circle cx="5" cy="19" r="1.7" />
                                <circle cx="12" cy="19" r="1.7" />
                                <circle cx="19" cy="19" r="1.7" />
                            </svg>
                        </button>

                        <div className="h-5 w-px bg-zinc-200" />

                        <button
                            type="button"
                            onClick={onToggleLang}
                            title={lang === 'en' ? 'Switch to Indonesian' : 'Switch to English'}
                            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-xs font-bold text-zinc-700 uppercase transition-all hover:border-rose-300 hover:bg-rose-50 hover:text-[var(--fd-primary)]"
                        >
                            {lang}
                        </button>

                        <a
                            href="https://github.com/hafifradhitya/Folio"
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Folio on GitHub"
                            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 text-xs font-semibold text-zinc-700 transition-all hover:border-rose-300 hover:bg-rose-50 hover:text-[var(--fd-primary)]"
                        >
                            <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                                <path
                                    fillRule="evenodd"
                                    clipRule="evenodd"
                                    d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
                                />
                            </svg>
                            <span>{stars}</span>
                        </a>

                        {authUser ? (
                            <Link
                                href="/studio"
                                style={{ backgroundImage: 'var(--fd-gradient-cta)', boxShadow: 'var(--fd-shadow-btn)' }}
                                className="inline-flex h-9 items-center gap-1.5 rounded-full px-5 text-[13px] font-semibold text-white transition-all hover:brightness-110"
                            >
                                <span>{labels.openStudio}</span>
                                <span aria-hidden="true">→</span>
                            </Link>
                        ) : (
                            <Link
                                href="/register"
                                style={{ backgroundImage: 'var(--fd-gradient-cta)', boxShadow: 'var(--fd-shadow-btn)' }}
                                className="inline-flex h-9 items-center rounded-full px-5 text-[13px] font-semibold text-white transition-all hover:brightness-110"
                            >
                                {labels.signup}
                            </Link>
                        )}
                    </div>

                    {/* Mobile actions: EN/ID + hamburger */}
                    <div className="flex items-center gap-2 md:hidden">
                        <button
                            type="button"
                            onClick={onToggleLang}
                            title={lang === 'en' ? 'Switch to Indonesian' : 'Switch to English'}
                            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-xs font-bold text-zinc-700 uppercase transition hover:border-rose-300 hover:text-[var(--fd-primary)]"
                        >
                            {lang}
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsOpen((prev) => !prev)}
                            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-zinc-700 hover:bg-zinc-100"
                            aria-label="Toggle Menu"
                        >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5">
                                {isOpen ? (
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                ) : (
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                                )}
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Mobile Dropdown */}
                {isOpen && (
                    <div className="border-t border-zinc-200/80 bg-white px-5 pt-4 pb-6 shadow-xl md:hidden">
                        <div className="flex flex-col space-y-4 text-[15px] font-bold text-zinc-900">
                            <Link href="/#features" onClick={() => setIsOpen(false)} className="hover:text-[var(--fd-primary)]">
                                {labels.features}
                            </Link>
                            <Link href="/docs" onClick={() => setIsOpen(false)} className="hover:text-[var(--fd-primary)]">
                                {labels.docs}
                            </Link>
                            <Link href="/philosophy" onClick={() => setIsOpen(false)} className="hover:text-[var(--fd-primary)]">
                                {labels.philosophy}
                            </Link>
                            <Link href="/roadmap" onClick={() => setIsOpen(false)} className="hover:text-[var(--fd-primary)]">
                                {labels.roadmap}
                            </Link>
                            <Link href="/download" onClick={() => setIsOpen(false)} className="hover:text-[var(--fd-primary)]">
                                {labels.download}
                            </Link>
                            <Link href="/blog" onClick={() => setIsOpen(false)} className="hover:text-[var(--fd-primary)]">
                                {labels.blog}
                            </Link>
                        </div>

                        <div className="my-5 border-t border-zinc-200/80" />

                        <div className="flex flex-col space-y-3.5 text-[14px] font-medium text-zinc-500">
                            <Link href="/#compare" onClick={() => setIsOpen(false)} className="hover:text-[var(--fd-primary)]">
                                Compare
                            </Link>
                            <Link href="/studio" onClick={() => setIsOpen(false)} className="hover:text-[var(--fd-primary)]">
                                PDF Studio
                            </Link>
                            <Link href="/reader" onClick={() => setIsOpen(false)} className="hover:text-[var(--fd-primary)]">
                                PDF Reader
                            </Link>
                            <Link href="/history" onClick={() => setIsOpen(false)} className="hover:text-[var(--fd-primary)]">
                                Recent Outputs
                            </Link>
                            <Link href="/login" onClick={() => setIsOpen(false)} className="hover:text-[var(--fd-primary)]">
                                Log in
                            </Link>
                        </div>

                        <div className="mt-6 flex flex-col gap-3">
                            <a
                                href="https://github.com/hafifradhitya/Folio"
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => setIsOpen(false)}
                                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 py-3 text-sm font-semibold text-zinc-800 transition hover:border-rose-300 hover:bg-rose-50/50"
                            >
                                <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                                    <path
                                        fillRule="evenodd"
                                        clipRule="evenodd"
                                        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
                                    />
                                </svg>
                                <span>GitHub ({stars})</span>
                            </a>
                            {authUser ? (
                                <Link
                                    href="/studio"
                                    onClick={() => setIsOpen(false)}
                                    style={{
                                        backgroundImage: 'var(--fd-gradient-cta)',
                                        boxShadow: 'var(--fd-shadow-btn)',
                                    }}
                                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl py-3 text-sm font-bold text-white transition hover:brightness-110"
                                >
                                    <span>{labels.openStudio}</span>
                                    <span aria-hidden="true">→</span>
                                </Link>
                            ) : (
                                <Link
                                    href="/register"
                                    onClick={() => setIsOpen(false)}
                                    style={{
                                        backgroundImage: 'var(--fd-gradient-cta)',
                                        boxShadow: 'var(--fd-shadow-btn)',
                                    }}
                                    className="inline-flex w-full items-center justify-center rounded-xl py-3 text-sm font-bold text-white transition hover:brightness-110"
                                >
                                    {labels.signup}
                                </Link>
                            )}
                        </div>
                    </div>
                )}
            </nav>

            {/* Full-width solid More Menu (spans left-to-right across full viewport) */}
            {isMegaOpen && (
                <div
                    ref={megaMenuRef}
                    className="pointer-events-auto absolute top-full right-0 left-0 z-50 w-full border-y border-zinc-200 bg-white shadow-2xl shadow-zinc-900/10"
                >
                    <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6 lg:grid-cols-5 lg:px-8">
                        {[
                            {
                                href: '/studio',
                                title: lang === 'id' ? 'Studio PDF' : 'PDF Studio',
                                desc:
                                    lang === 'id'
                                        ? 'Semua 25+ alat PDF dalam satu workspace'
                                        : 'All 25+ PDF tools in one fast workspace',
                                icon: (
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4">
                                        <path d="m12 2 10 5-10 5L2 7l10-5Z" />
                                        <path d="m2 12 10 5 10-5" />
                                        <path d="m2 17 10 5 10-5" />
                                    </svg>
                                ),
                            },
                            {
                                href: '/reader',
                                title: lang === 'id' ? 'Pembaca PDF' : 'PDF Reader',
                                desc:
                                    lang === 'id'
                                        ? 'Pratinjau dokumen & pustaka PDF lokal'
                                        : 'Fast document preview & local PDF library',
                                icon: (
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4">
                                        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                                        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                                    </svg>
                                ),
                            },
                            {
                                href: '/#compare',
                                title: lang === 'id' ? 'Perbandingan' : 'Compare',
                                desc:
                                    lang === 'id'
                                        ? 'Folio vs Acrobat, iLovePDF & lainnya'
                                        : 'Folio vs Acrobat, iLovePDF & others',
                                icon: (
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4">
                                        <path d="m16 3 4 4-4 4" />
                                        <path d="M20 7H4" />
                                        <path d="m8 21-4-4 4-4" />
                                        <path d="M4 17h16" />
                                    </svg>
                                ),
                            },
                            {
                                href: '/history',
                                title: lang === 'id' ? 'Hasil Terbaru' : 'Recent Outputs',
                                desc:
                                    lang === 'id'
                                        ? 'Unduh & kelola hasil pemrosesan PDF'
                                        : 'Download & manage processed PDFs',
                                icon: (
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4">
                                        <circle cx="12" cy="12" r="10" />
                                        <polyline points="12 6 12 12 16 14" />
                                    </svg>
                                ),
                            },
                            {
                                href: authUser ? '/studio' : '/login',
                                title: authUser
                                    ? authUser.name
                                    : lang === 'id'
                                      ? 'Masuk Akun'
                                      : 'Sign In',
                                desc: authUser
                                    ? lang === 'id'
                                        ? 'Masuk ke Folio PDF Studio Anda'
                                        : 'Jump into your Folio PDF Studio'
                                    : lang === 'id'
                                      ? 'Masuk dengan email atau Google OAuth'
                                      : 'Sign in with email or Google OAuth',
                                icon: (
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4">
                                        <circle cx="12" cy="8" r="4" />
                                        <path d="M20 21a8 8 0 0 0-16 0" />
                                    </svg>
                                ),
                            },
                        ].map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setIsMegaOpen(false)}
                                className="group flex flex-col items-start rounded-2xl p-3 transition hover:bg-rose-50/50"
                            >
                                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-600 transition group-hover:border-rose-200 group-hover:bg-rose-50 group-hover:text-[var(--fd-primary)]">
                                    {item.icon}
                                </div>
                                <div className="text-sm font-bold text-zinc-900 transition group-hover:text-[var(--fd-primary)]">
                                    {item.title}
                                </div>
                                <div className="mt-1 text-xs leading-relaxed text-zinc-500">{item.desc}</div>
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </header>
        </>
    );
}
