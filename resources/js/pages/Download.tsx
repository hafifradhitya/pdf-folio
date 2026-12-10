import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

import { FolioFooter } from '../components/marketing/FolioFooter';
import { FolioNavbar } from '../components/marketing/FolioNavbar';
import type { MarketingLang } from '../data/folioMarketing';

const DOWNLOAD_COPY = {
    en: {
        title: 'Download Folio',
        subtitle:
            'Desktop installers for Windows, macOS, and Linux are currently in development. Meanwhile, all 25+ PDF tools are ready in Folio Web Studio.',
        statusPill: 'Desktop Apps:',
        statusBadge: 'In Development',
        releaseTitle: 'v1.0.0 — Web Studio & Google OAuth Release',
        latestBadge: 'LATEST RELEASE',
        releaseMeta: 'v1.0.0 · Released Dec 2026',
        winTitle: 'Windows',
        winSub: 'Desktop installer (.exe) — In Development',
        linuxTitle: 'macOS & Linux',
        linuxSub: 'Desktop packages (.dmg / .tar.gz) — In Development',
        sourceTitle: 'Source Code',
        sourceSub: 'View repository on GitHub',
        comingSoon: 'Coming soon',
        openWebTitle: 'Use Folio right now in your browser',
        openWebDesc: 'No installation needed — access all 25+ PDF tools, Reader, and Google Sign-In immediately.',
        openStudio: 'Open Web Studio',
        viewRoadmap: 'View Roadmap',
    },
    id: {
        title: 'Download Folio',
        subtitle:
            'Installer desktop untuk Windows, macOS, dan Linux saat ini masih dalam tahap pengembangan. Sementara itu, semua 25+ alat PDF sudah siap dipakai di Folio Web Studio.',
        statusPill: 'Aplikasi Desktop:',
        statusBadge: 'Dalam Pengembangan',
        releaseTitle: 'v1.0.0 — Rilis Web Studio & Login Google',
        latestBadge: 'RILIS TERBARU',
        releaseMeta: 'v1.0.0 · Rilis Des 2026',
        winTitle: 'Windows',
        winSub: 'Installer desktop (.exe) — Dalam Pengembangan',
        linuxTitle: 'macOS & Linux',
        linuxSub: 'Paket desktop (.dmg / .tar.gz) — Dalam Pengembangan',
        sourceTitle: 'Source Code',
        sourceSub: 'Lihat repositori di GitHub',
        comingSoon: 'Segera hadir',
        openWebTitle: 'Gunakan Folio langsung dari browser Anda',
        openWebDesc: 'Tanpa instalasi — akses langsung 25+ alat PDF, Reader, dan Login Google.',
        openStudio: 'Buka Web Studio',
        viewRoadmap: 'Lihat Roadmap',
    },
} as const;

export default function Download() {
    const [lang, setLang] = useState<MarketingLang>('en');
    const copy = DOWNLOAD_COPY[lang];

    return (
        <>
            <Head title={`${copy.title} — Folio`} />
            <div className="flex min-h-screen flex-col bg-white text-zinc-900">
                <FolioNavbar
                    lang={lang}
                    onToggleLang={() => setLang((prev) => (prev === 'en' ? 'id' : 'en'))}
                    activePath="/download"
                />

                <main className="mx-auto w-full max-w-5xl flex-grow px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
                    {/* Header */}
                    <div className="text-center">
                        <h1
                            style={{ fontFamily: 'var(--font-display)' }}
                            className="text-4xl font-[900] tracking-[-0.03em] text-zinc-900 sm:text-5xl"
                        >
                            {copy.title}
                        </h1>
                        <p className="mx-auto mt-4 max-w-2xl text-[16px] leading-relaxed text-zinc-500">
                            {copy.subtitle}
                        </p>

                        <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-5 py-2 text-xs text-zinc-600 shadow-xs">
                            <span className="h-2 w-2 rounded-full bg-amber-500" />
                            <span>{copy.statusPill}</span>
                            <strong className="text-zinc-900">{copy.statusBadge}</strong>
                        </div>
                    </div>

                    {/* Release Card */}
                    <div className="mt-14 overflow-hidden rounded-2xl border border-rose-200/90 bg-white shadow-sm">
                        <div className="border-b border-zinc-100 bg-zinc-50/70 px-6 py-5 sm:px-8">
                            <div className="flex flex-wrap items-center gap-3">
                                <h2 className="text-lg font-bold text-zinc-900 sm:text-xl">
                                    {copy.releaseTitle}
                                </h2>
                                <span
                                    style={{ backgroundImage: 'var(--fd-gradient-cta)' }}
                                    className="rounded-full px-3 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase"
                                >
                                    {copy.latestBadge}
                                </span>
                            </div>
                            <div className="mt-1 text-xs text-zinc-400">{copy.releaseMeta}</div>
                        </div>

                        <div className="grid gap-4 p-6 sm:grid-cols-3 sm:p-8">
                            {/* Windows */}
                            <div className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-zinc-50/50 p-4">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-500">
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4">
                                                <rect width="20" height="14" x="2" y="3" rx="2" />
                                                <path d="M8 21h8M12 17v4" />
                                            </svg>
                                        </div>
                                        <div>
                                            <div className="text-sm font-bold text-zinc-900">{copy.winTitle}</div>
                                            <div className="text-[11px] text-zinc-500">{copy.winSub}</div>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <span className="inline-flex w-full justify-center rounded-lg border border-dashed border-zinc-300 bg-white py-2 text-[11px] font-semibold text-zinc-400">
                                        {copy.comingSoon}
                                    </span>
                                </div>
                            </div>

                            {/* macOS & Linux */}
                            <div className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-zinc-50/50 p-4">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-500">
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4">
                                                <polyline points="4 17 10 11 4 5" />
                                                <line x1="12" x2="20" y1="19" y2="19" />
                                            </svg>
                                        </div>
                                        <div>
                                            <div className="text-sm font-bold text-zinc-900">{copy.linuxTitle}</div>
                                            <div className="text-[11px] text-zinc-500">{copy.linuxSub}</div>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <span className="inline-flex w-full justify-center rounded-lg border border-dashed border-zinc-300 bg-white py-2 text-[11px] font-semibold text-zinc-400">
                                        {copy.comingSoon}
                                    </span>
                                </div>
                            </div>

                            {/* Source Code */}
                            <a
                                href="https://github.com/hafifradhitya/Folio"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-rose-300 hover:bg-rose-50/40"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-[var(--fd-primary)]">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4">
                                            <polyline points="16 18 22 12 16 6" />
                                            <polyline points="8 6 2 12 8 18" />
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-sm font-bold text-zinc-900">{copy.sourceTitle}</div>
                                        <div className="text-[11px] text-zinc-500">{copy.sourceSub}</div>
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <span className="inline-flex w-full justify-center rounded-lg border border-rose-200 bg-rose-50 py-2 text-[11px] font-bold text-[var(--fd-primary)]">
                                        GitHub →
                                    </span>
                                </div>
                            </a>
                        </div>
                    </div>

                    {/* Web Studio CTA Banner */}
                    <div className="mt-8 flex flex-col items-center justify-between gap-5 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-6 sm:flex-row sm:p-8">
                        <div>
                            <h3 className="text-base font-extrabold text-zinc-900">{copy.openWebTitle}</h3>
                            <p className="mt-1 text-xs text-zinc-500">{copy.openWebDesc}</p>
                        </div>
                        <div className="flex shrink-0 flex-wrap gap-3">
                            <Link
                                href="/roadmap"
                                className="rounded-xl border border-zinc-200 bg-white px-5 py-2.5 text-xs font-semibold text-zinc-700 transition hover:border-rose-300 hover:text-[var(--fd-primary)]"
                            >
                                {copy.viewRoadmap}
                            </Link>
                            <Link
                                href="/studio"
                                style={{
                                    backgroundImage: 'var(--fd-gradient-cta)',
                                    boxShadow: 'var(--fd-shadow-btn)',
                                }}
                                className="rounded-xl px-5 py-2.5 text-xs font-bold text-white transition hover:brightness-110"
                            >
                                {copy.openStudio} →
                            </Link>
                        </div>
                    </div>
                </main>

                <FolioFooter lang={lang} />
            </div>
        </>
    );
}
