import { Head } from '@inertiajs/react';
import { type FormEvent, useEffect, useRef, useState } from 'react';

import { FolioFooter } from '../components/marketing/FolioFooter';
import { FolioNavbar } from '../components/marketing/FolioNavbar';
import type { MarketingLang } from '../data/folioMarketing';

interface RoadmapItem {
    quarter: string;
    version: string;
    status: 'completed' | 'in-progress' | 'planned';
    title: Record<MarketingLang, string>;
    description: Record<MarketingLang, string>;
    items: Record<MarketingLang, string[]>;
}

const ROADMAP_ITEMS: RoadmapItem[] = [
    {
        quarter: 'Q4 2026',
        version: 'v1.0.0',
        status: 'completed',
        title: {
            en: 'Folio Core Studio, 25+ PDF Tools & Google Auth',
            id: 'Studio Inti Folio, 25+ Alat PDF & Login Google',
        },
        description: {
            en: 'Launched the complete dual-pane PDF studio with 25 built-in tools, Google Sign-In/Sign-Up, PDF Reader, and 1-Hour Auto-Delete.',
            id: 'Meluncurkan studio PDF dual-pane lengkap dengan 25 alat bawaan, Daftar/Masuk dengan Google, PDF Reader, dan Auto-Delete 1 Jam.',
        },
        items: {
            en: [
                'Merge, Split, Rotate, Compress, Convert, OCR & Redact',
                'PDF Text Editor, Digital Signing & Certificate Validation',
                'One-click Sign up & Sign in with Google OAuth + 1-Hour Auto-Delete',
            ],
            id: [
                'Merge, Split, Rotate, Compress, Convert, OCR & Redact',
                'PDF Text Editor, Tanda Tangan Digital & Validasi Sertifikat',
                'Daftar & masuk satu klik dengan Google OAuth + Auto-Delete 1 Jam',
            ],
        },
    },
    {
        quarter: 'Q1 2027',
        version: 'v1.1',
        status: 'in-progress',
        title: {
            en: 'Desktop App (Windows, macOS & Linux)',
            id: 'Aplikasi Desktop (Windows, macOS & Linux)',
        },
        description: {
            en: 'Native offline desktop installers for Windows (.exe), macOS (.dmg), and Linux (.tar.gz) — currently in active development.',
            id: 'Installer desktop native offline untuk Windows (.exe), macOS (.dmg), dan Linux (.tar.gz) — saat ini sedang dalam tahap pengembangan.',
        },
        items: {
            en: [
                'Standalone Windows (.exe) & macOS (.dmg) desktop builds',
                'Linux (.tar.gz / AppImage) native packaging',
                '100% offline local PDF processing with zero dependencies',
            ],
            id: [
                'Build desktop mandiri untuk Windows (.exe) & macOS (.dmg)',
                'Paket native Linux (.tar.gz / AppImage)',
                'Pemrosesan PDF lokal 100% offline tanpa dependensi tambahan',
            ],
        },
    },
    {
        quarter: 'Q2 2027',
        version: 'v1.2',
        status: 'planned',
        title: {
            en: 'Shared Signing & Visual PDF Diff',
            id: 'Tanda Tangan Bersama & Perbandingan Visual PDF',
        },
        description: {
            en: 'Collaborate on contract approvals and inspect page-by-page differences visually.',
            id: 'Kolaborasi persetujuan kontrak dan pemeriksaan perbedaan halaman PDF secara visual.',
        },
        items: {
            en: [
                'Multi-party Shared Signing invitations',
                'Side-by-side visual PDF comparison highlights',
                'Reusable watermark & stamp presets',
            ],
            id: [
                'Undangan tanda tangan bersama multi-pihak',
                'Perbandingan visual PDF berdampingan',
                'Preset watermark & stempel yang dapat disimpan',
            ],
        },
    },
    {
        quarter: 'Q3 2027',
        version: 'v2.0',
        status: 'planned',
        title: {
            en: 'Self-Hostable API & CLI',
            id: 'API & CLI Self-Hostable',
        },
        description: {
            en: 'Run Folio on your own infrastructure with a headless REST API and standalone binary.',
            id: 'Jalankan Folio di infrastruktur Anda sendiri dengan REST API dan binary mandiri.',
        },
        items: {
            en: [
                'Headless PDF processing REST endpoints',
                'Docker image & zero-dependency deployment',
                'Webhook notifications for async document jobs',
            ],
            id: [
                'Endpoint REST pemrosesan PDF headless',
                'Image Docker & deployment tanpa dependensi',
                'Notifikasi webhook untuk job dokumen asinkron',
            ],
        },
    },
];

export default function Roadmap() {
    const [lang, setLang] = useState<MarketingLang>('en');
    const [email, setEmail] = useState('');
    const [subscribed, setSubscribed] = useState(false);
    const [lineProgress, setLineProgress] = useState(0);
    const timelineRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const updateLine = () => {
            if (!timelineRef.current) return;
            const rect = timelineRef.current.getBoundingClientRect();
            const viewportMid = window.innerHeight * 0.55;
            const ratio = (viewportMid - rect.top) / rect.height;
            setLineProgress(Math.min(1, Math.max(0, ratio)));
        };
        updateLine();
        window.addEventListener('scroll', updateLine, { passive: true });
        window.addEventListener('resize', updateLine, { passive: true });
        return () => {
            window.removeEventListener('scroll', updateLine);
            window.removeEventListener('resize', updateLine);
        };
    }, []);

    const handleSubscribe = (e: FormEvent) => {
        e.preventDefault();
        if (!email.trim()) return;
        setSubscribed(true);
        setEmail('');
    };

    const copy =
        lang === 'id'
            ? {
                  eyebrow: 'RENCANA KE DEPAN',
                  title: 'Rencana Pengembangan',
                  subtitle: 'Gambaran transparan tentang fitur yang sedang kami bangun dan hadir berikutnya di Folio.',
                  status: { completed: 'Selesai', 'in-progress': 'Sedang Dikerjakan', planned: 'Direncanakan' },
                  waitlistTitle: 'Gabung Waitlist',
                  waitlistDesc: 'Dapatkan notifikasi saat Folio v2.0 dan fitur otomasi PDF terbaru siap digunakan.',
                  placeholder: 'Masukkan alamat email Anda...',
                  subscribe: 'Subscribe',
                  subscribedMsg: 'Terima kasih! Email Anda telah terdaftar di waitlist Folio.',
              }
            : {
                  eyebrow: "WHAT'S NEXT",
                  title: "What's Next for Folio",
                  subtitle: "A transparent look at what we're building now and what's coming next for Folio.",
                  status: { completed: 'Completed', 'in-progress': 'In Progress', planned: 'Planned' },
                  waitlistTitle: 'Join the Waitlist',
                  waitlistDesc: 'Get notified the moment Folio v2.0 and upcoming PDF automation tools are ready.',
                  placeholder: 'Enter your email address...',
                  subscribe: 'Subscribe',
                  subscribedMsg: "You're on the waitlist! We'll notify you on release.",
              };

    return (
        <>
            <Head title={`${copy.title} — Folio`} />
            <div className="flex min-h-screen flex-col bg-white text-zinc-900">
                <FolioNavbar
                    lang={lang}
                    onToggleLang={() => setLang((prev) => (prev === 'en' ? 'id' : 'en'))}
                    activePath="/roadmap"
                />

                <main className="mx-auto w-full max-w-5xl flex-grow px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
                    {/* Header */}
                    <div className="mb-20 text-center">
                        <span className="mb-4 block text-[12px] font-bold tracking-widest text-[var(--fd-primary)] uppercase">
                            {copy.eyebrow}
                        </span>
                        <h1 className="mb-6 text-4xl font-[800] tracking-tight text-zinc-900 sm:text-5xl">
                            {copy.title}
                        </h1>
                        <p className="mx-auto max-w-2xl text-[18px] leading-relaxed text-zinc-500">
                            {copy.subtitle}
                        </p>
                    </div>

                    {/* Timeline */}
                    <div ref={timelineRef} className="relative mx-auto max-w-4xl py-8">
                        <div className="absolute top-0 bottom-0 left-6 w-[2px] -translate-x-1/2 bg-zinc-200 md:left-1/2" />
                        <div
                            className="absolute top-0 bottom-0 left-6 z-0 w-[2px] origin-top -translate-x-1/2 bg-gradient-to-b from-[#E11D48] via-[#F97316] to-[#F59E0B] transition-transform duration-100 md:left-1/2"
                            style={{ transform: `scaleY(${lineProgress})` }}
                        />

                        <div className="relative space-y-14">
                            {ROADMAP_ITEMS.map((item, idx) => {
                                const isEven = idx % 2 === 0;
                                const badgeClass =
                                    item.status === 'completed'
                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                        : item.status === 'in-progress'
                                          ? 'border-rose-200 bg-rose-50 text-rose-700'
                                          : 'border-zinc-200 bg-zinc-50 text-zinc-600';
                                const dotClass =
                                    item.status === 'completed'
                                        ? 'border-emerald-500 bg-emerald-50 text-emerald-600'
                                        : item.status === 'in-progress'
                                          ? 'border-rose-500 bg-rose-50 text-rose-600'
                                          : 'border-zinc-300 bg-white text-zinc-400';

                                return (
                                    <div
                                        key={item.version}
                                        className={`relative flex flex-col items-start md:flex-row md:justify-between ${
                                            !isEven ? 'md:flex-row-reverse' : ''
                                        }`}
                                    >
                                        {/* Center Node */}
                                        <div className="absolute top-6 left-6 z-10 -translate-x-1/2 -translate-y-1/2 md:left-1/2">
                                            <div
                                                className={`flex h-9 w-9 items-center justify-center rounded-full border-2 shadow-sm ${dotClass}`}
                                            >
                                                {item.status === 'completed' ? (
                                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="h-4 w-4">
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M20 6 9 17l-5-5" />
                                                    </svg>
                                                ) : item.status === 'in-progress' ? (
                                                    <span className="h-2.5 w-2.5 rounded-full bg-rose-600" />
                                                ) : (
                                                    <span className="h-2 w-2 rounded-full bg-zinc-300" />
                                                )}
                                            </div>
                                        </div>

                                        {/* Quarter Pill (Desktop opposite side) */}
                                        <div
                                            className={`hidden w-[calc(50%-3rem)] pt-3 md:block ${
                                                isEven ? 'text-right' : 'text-left'
                                            }`}
                                        >
                                            <span className="inline-block rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-1 text-xs font-bold tracking-wider text-zinc-700 uppercase">
                                                {item.quarter} · {item.version}
                                            </span>
                                        </div>

                                        {/* Content Card */}
                                        <div className="ml-14 w-[calc(100%-3.5rem)] rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-xs transition hover:border-rose-300 hover:shadow-md md:ml-0 md:w-[calc(50%-3rem)]">
                                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                                <span
                                                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badgeClass}`}
                                                >
                                                    {copy.status[item.status]}
                                                </span>
                                                <span className="text-xs font-semibold text-zinc-400 md:hidden">
                                                    {item.quarter} · {item.version}
                                                </span>
                                            </div>

                                            <h2 className="text-lg font-bold text-zinc-900">
                                                {item.title[lang]}
                                            </h2>
                                            <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
                                                {item.description[lang]}
                                            </p>

                                            <ul className="mt-4 space-y-1.5 border-t border-zinc-100 pt-3 text-xs text-zinc-600">
                                                {item.items[lang].map((bullet) => (
                                                    <li key={bullet} className="flex items-start gap-2">
                                                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--fd-primary)]" />
                                                        <span>{bullet}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Join the Waitlist Card */}
                    <div className="mx-auto mt-20 max-w-2xl rounded-3xl border border-zinc-200/90 bg-zinc-50/70 p-8 text-center shadow-xs sm:p-10">
                        <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900">
                            {copy.waitlistTitle}
                        </h2>
                        <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-zinc-500">
                            {copy.waitlistDesc}
                        </p>

                        {subscribed ? (
                            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-xs font-semibold text-emerald-700">
                                <span>✓</span>
                                <span>{copy.subscribedMsg}</span>
                            </div>
                        ) : (
                            <form
                                onSubmit={handleSubscribe}
                                className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row"
                            >
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder={copy.placeholder}
                                    className="flex-1 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-xs text-zinc-900 outline-none transition focus:border-[var(--fd-primary)] focus:ring-2 focus:ring-rose-500/15"
                                />
                                <button
                                    type="submit"
                                    style={{
                                        backgroundImage: 'var(--fd-gradient-cta)',
                                        boxShadow: 'var(--fd-shadow-btn)',
                                    }}
                                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-6 py-3 text-xs font-bold text-white transition hover:brightness-110"
                                >
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-3.5 w-3.5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="m22 2-7 20-4-9-9-4Z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M22 2 11 13" />
                                    </svg>
                                    <span>{copy.subscribe}</span>
                                </button>
                            </form>
                        )}
                    </div>
                </main>

                <FolioFooter lang={lang} />
            </div>
        </>
    );
}
