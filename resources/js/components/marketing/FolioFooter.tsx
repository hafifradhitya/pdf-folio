import { Link, usePage } from '@inertiajs/react';

import type { MarketingLang } from '../../data/folioMarketing';
import { FolioLogo } from '../stirling/Icons';

interface FolioFooterProps {
    lang?: MarketingLang;
}

const FOOTER_COPY = {
    en: {
        tagline: 'The fast, private PDF & document studio for merging, editing, signing, and organizing your files.',
        builtWith: 'Built with',
        badgeSub: '25+ PDF Tools',
        badgeTitle: 'Folio Studio',
        colProduct: 'Product',
        signup: 'Sign up',
        download: 'Download',
        features: 'Features',
        docs: 'Documentation',
        blog: 'Notes',
        colProject: 'Project',
        openStudio: 'Open Studio',
        roadmap: "What's Next",
        compare: 'Compare',
        philosophy: 'Privacy',
        colAccount: 'Account & Tools',
        login: 'Log in',
        createAccount: 'Create Account',
        reader: 'PDF Reader',
        recentOutputs: 'Recent Outputs',
        copyright: '© 2026 Folio PDF Studio. All rights reserved.',
    },
    id: {
        tagline: 'Studio PDF & dokumen cepat dan privat untuk menggabung, mengedit, menandatangani, dan mengelola file Anda.',
        builtWith: 'Dibuat dengan',
        badgeSub: '25+ Alat PDF',
        badgeTitle: 'Folio Studio',
        colProduct: 'Product',
        signup: 'Daftar',
        download: 'Unduh',
        features: 'Fitur',
        docs: 'Dokumentasi',
        blog: 'Catatan',
        colProject: 'Project',
        openStudio: 'Buka Studio',
        roadmap: 'Rencana',
        compare: 'Bandingkan',
        philosophy: 'Privasi',
        colAccount: 'Akun & Alat',
        login: 'Masuk',
        createAccount: 'Buat Akun',
        reader: 'Pembaca PDF',
        recentOutputs: 'Hasil Terbaru',
        copyright: '© 2026 Folio PDF Studio. Hak cipta dilindungi.',
    },
} as const;

export function FolioFooter({ lang = 'en' }: FolioFooterProps) {
    const { auth } = usePage<{ auth?: { user?: { name: string } | null } }>().props;
    const authUser = auth?.user ?? null;
    const t = FOOTER_COPY[lang];

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <footer className="relative border-t border-zinc-200/80 bg-white text-zinc-600">
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <div className="grid gap-10 md:grid-cols-4">
                    <div className="space-y-4">
                        <Link href="/" className="inline-flex items-center gap-2.5 text-xl tracking-tight text-zinc-900">
                            <FolioLogo className="h-7 w-auto" />
                            <span>
                                <span className="font-bold text-[var(--fd-primary)]">Fol</span>
                                <span className="font-normal text-zinc-900">io</span>
                            </span>
                        </Link>
                        <p className="max-w-xs text-xs leading-relaxed text-zinc-500">{t.tagline}</p>
                        <div className="inline-flex items-center gap-2 text-[11px] text-zinc-500">
                            <span>{t.builtWith}</span>
                            <span className="rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 font-mono font-semibold text-rose-700">
                                v1.0.0
                            </span>
                        </div>
                        <div>
                            <Link
                                href="/register"
                                className="inline-flex items-center gap-2.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-left transition hover:border-rose-200 hover:bg-rose-50/60"
                            >
                                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-600 text-[11px] font-bold text-white">
                                    F
                                </span>
                                <span>
                                    <span className="block text-[9px] font-semibold tracking-wider text-zinc-400 uppercase">
                                        {t.badgeSub}
                                    </span>
                                    <span className="block text-xs font-bold text-zinc-800">{t.badgeTitle}</span>
                                </span>
                            </Link>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-xs font-bold tracking-wider text-zinc-900 uppercase">{t.colProduct}</h3>
                        <ul className="mt-4 space-y-2.5 text-xs">
                            <li>
                                <Link href={authUser ? '/studio' : '/register'} className="transition hover:text-rose-600">
                                    {authUser ? t.openStudio : t.signup}
                                </Link>
                            </li>
                            <li>
                                <Link href="/download" className="transition hover:text-rose-600">
                                    {t.download}
                                </Link>
                            </li>
                            <li>
                                <Link href="/#features" className="transition hover:text-rose-600">
                                    {t.features}
                                </Link>
                            </li>
                            <li>
                                <Link href="/docs" className="transition hover:text-rose-600">
                                    {t.docs}
                                </Link>
                            </li>
                            <li>
                                <Link href="/blog" className="transition hover:text-rose-600">
                                    {t.blog}
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-xs font-bold tracking-wider text-zinc-900 uppercase">{t.colProject}</h3>
                        <ul className="mt-4 space-y-2.5 text-xs">
                            <li>
                                <Link href="/studio" className="transition hover:text-rose-600">
                                    {t.openStudio}
                                </Link>
                            </li>
                            <li>
                                <Link href="/roadmap" className="transition hover:text-rose-600">
                                    {t.roadmap}
                                </Link>
                            </li>
                            <li>
                                <Link href="/#compare" className="transition hover:text-rose-600">
                                    {t.compare}
                                </Link>
                            </li>
                            <li>
                                <Link href="/philosophy" className="transition hover:text-rose-600">
                                    {t.philosophy}
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-xs font-bold tracking-wider text-zinc-900 uppercase">{t.colAccount}</h3>
                        <ul className="mt-4 space-y-2.5 text-xs">
                            <li>
                                <Link href="/login" className="transition hover:text-rose-600">
                                    {t.login}
                                </Link>
                            </li>
                            <li>
                                <Link href="/register" className="transition hover:text-rose-600">
                                    {t.createAccount}
                                </Link>
                            </li>
                            <li>
                                <Link href="/reader" className="transition hover:text-rose-600">
                                    {t.reader}
                                </Link>
                            </li>
                            <li>
                                <Link href="/history" className="transition hover:text-rose-600">
                                    {t.recentOutputs}
                                </Link>
                            </li>
                            <li>
                                <a
                                    href="https://github.com/hafifradhitya/Folio"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="transition hover:text-rose-600"
                                >
                                    GitHub
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="mt-12 border-t border-zinc-200/80 pt-6 text-center text-[11px] text-zinc-400">
                    {t.copyright}
                </div>
            </div>

            <button
                type="button"
                onClick={scrollToTop}
                aria-label="Back to top"
                className="fixed right-5 bottom-5 z-40 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 shadow-md transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
            >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m18 15-6-6-6 6" />
                </svg>
            </button>
        </footer>
    );
}
