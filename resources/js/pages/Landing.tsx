import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

import { FolioFooter } from '../components/marketing/FolioFooter';
import { FolioNavbar } from '../components/marketing/FolioNavbar';
import { StudioPreviewCard } from '../components/marketing/StudioPreviewCard';
import { FolioLogo } from '../components/stirling/Icons';
import { BLOG_ARTICLES, HERO_SLIDES, type MarketingLang } from '../data/folioMarketing';

const HERO_TAB_IDS = ['workspace', 'tools', 'compress', 'merge', 'redact', 'security', 'reader'] as const;
const HERO_TAB_LABELS: Record<string, string> = {
    workspace: 'Studio',
    tools: 'Convert',
    compress: 'Compress',
    merge: 'Merge',
    redact: 'Redact',
    security: 'Sign',
    reader: 'Reader',
};
const HERO_TABS = HERO_SLIDES.filter((slide) => (HERO_TAB_IDS as readonly string[]).includes(slide.id));

const COPY = {
    en: {
        heroEyebrow: 'Folio PDF Studio · 25+ Tools',
        heroTitle: 'Edit, sign, and organize PDFs without the clutter.',
        heroSubtitle:
            '25+ fast PDF tools in one private studio. Merge, compress, redact, OCR, and sign with zero ads or watermarks.',
        signUpPrimary: 'Sign up Free',
        openStudio: 'Open Studio',
        trustRust: 'Local Rust Engine',
        trustAutoDelete: '1-Hour Auto-Delete',
        trustClean: 'Zero Ads & Watermarks',
        statsProcessed: '25+ PDF tools ready to use',
        statsPrivacy: '1-Hour Auto-Delete & Ad-Free',
        journalEyebrow: 'FOLIO NOTES',
        journalTitle: 'Guides & Product Notes',
        journalSubtitle: 'Practical workflows, security notes, and updates from the Folio PDF studio.',
        readAllArticles: 'Read all notes',
        readArticle: 'Read note',
        featuresTitle: '25+ PDF tools. Zero clutter.',
        workflowTitle: 'How Folio works in 3 simple steps.',
        workflowSubtitle:
            'No complicated setup or bloated menus. Drop your files, run any of 25+ tools, and download clean PDFs.',
        compareTitle: 'Other PDF sites vs Folio.',
        compareSubtitle:
            'Skip ad-heavy converters and surprise paywalls. See how Folio handles everyday PDF work.',
        ctaEyebrow: 'GET STARTED',
        ctaTitle: 'Your PDF workspace, ready in seconds.',
        ctaSubtitle: 'No watermarks, no paywalls, zero tracking. Ready in your browser.',
        faqTitle: 'Frequently Asked Questions',
        faqSubtitle: 'Everything you need to know about Folio and its privacy-first PDF architecture.',
        bottomCta: 'Create your free Folio account and handle every PDF in one clean studio.',
    },
    id: {
        heroEyebrow: 'Folio PDF Studio · 25+ Alat',
        heroTitle: 'Edit, tanda tangani, dan kelola PDF tanpa ribet.',
        heroSubtitle:
            '25+ alat PDF cepat dalam satu studio privat. Gabung, kompres, redaksi, OCR, dan tanda tangani tanpa iklan atau watermark.',
        signUpPrimary: 'Daftar Gratis',
        openStudio: 'Buka Studio',
        trustRust: 'Engine Rust Lokal',
        trustAutoDelete: 'Auto-Delete 1 Jam',
        trustClean: 'Tanpa Iklan & Watermark',
        statsProcessed: '25+ alat PDF siap pakai',
        statsPrivacy: 'Auto-Delete 1 Jam & Bebas Iklan',
        journalEyebrow: 'CATATAN FOLIO',
        journalTitle: 'Panduan & Catatan Rilis',
        journalSubtitle: 'Alur kerja praktis, catatan keamanan, dan pembaruan terbaru dari studio PDF Folio.',
        readAllArticles: 'Lihat semua catatan',
        readArticle: 'Baca catatan',
        featuresTitle: '25+ alat PDF. Tanpa gangguan.',
        workflowTitle: 'Cara kerja Folio dalam 3 langkah.',
        workflowSubtitle:
            'Tanpa pengaturan rumit. Jatuhkan file Anda, pilih dari 25+ alat PDF, lalu unduh hasilnya dengan aman.',
        compareTitle: 'Situs PDF lain vs Folio.',
        compareSubtitle:
            'Tinggalkan konverter penuh iklan dan paywall mendadak. Lihat perbedaan nyata bekerja di Folio.',
        ctaEyebrow: 'MULAI SEKARANG',
        ctaTitle: 'Workspace PDF Anda, siap dalam hitungan detik.',
        ctaSubtitle: 'Tanpa watermark, tanpa paywall, tanpa pelacakan. Langsung dari browser.',
        faqTitle: 'Pertanyaan yang Sering Diajukan',
        faqSubtitle: 'Semua yang perlu Anda ketahui tentang Folio dan arsitektur PDF yang mengutamakan privasi.',
        bottomCta: 'Buat akun Folio gratis dan selesaikan semua urusan PDF dalam satu studio bersih.',
    },
} as const;

const FEATURES = [
    {
        num: '01',
        span: 'md:col-span-7',
        hasDots: true,
        title: {
            en: 'Private & 1-Hour Auto-Delete',
            id: 'Privat & Auto-Delete 1 Jam',
        },
        description: {
            en: 'Process documents with zero tracking and zero ads. Uploaded and output files are wiped automatically after 1 hour.',
            id: 'Proses dokumen tanpa pelacakan dan tanpa iklan. File unggahan dan hasil terhapus otomatis setelah 1 jam.',
        },
        chips: ['Zero Tracking', 'Auto-Wipe 60m', 'No Watermarks'],
        icon: 'lock',
    },
    {
        num: '02',
        span: 'md:col-span-5',
        hasDots: false,
        title: {
            en: 'The Omnibar (⌘K)',
            id: 'Omnibar Cepat (⌘K)',
        },
        description: {
            en: 'Lightning-fast navigation. Press Cmd/Ctrl+K to instantly search and launch any of the 25+ PDF tools.',
            id: 'Navigasi super cepat. Tekan Cmd/Ctrl+K untuk langsung mencari dan membuka 25+ alat PDF.',
        },
        omnibarPreview: true,
        icon: 'command',
    },
    {
        num: '03',
        span: 'md:col-span-8',
        hasDots: true,
        title: {
            en: '25+ PDF Tools Included',
            id: '25+ Alat PDF Lengkap',
        },
        description: {
            en: 'Merge, Split, Rotate, Compress, Convert, OCR, Redact, and PDF Multi Tool — all built into one cohesive studio.',
            id: 'Merge, Split, Rotate, Compress, Convert, OCR, Redact, dan PDF Multi Tool dalam satu studio terpadu.',
        },
        chips: ['Merge', 'Split', 'Compress', 'Convert', 'OCR', 'Redact', 'Sign', 'Watermark'],
        icon: 'layers',
    },
    {
        num: '04',
        span: 'md:col-span-4',
        hasDots: false,
        title: {
            en: 'Batch & Folder Processing',
            id: 'Proses Massal & Folder',
        },
        description: {
            en: 'Drag and drop multiple PDFs or images anywhere, or process an entire folder in seconds.',
            id: 'Seret banyak PDF atau gambar sekaligus, atau proses satu folder penuh dalam hitungan detik.',
        },
        icon: 'folder',
    },
    {
        num: '05',
        span: 'md:col-span-6',
        hasDots: false,
        title: {
            en: 'PDF Reader & Text Editor',
            id: 'PDF Reader & Text Editor',
        },
        description: {
            en: 'Read documents comfortably, extract PDF text, append new text pages, or edit your Table of Contents cleanly.',
            id: 'Baca dokumen dengan nyaman, ekstrak teks PDF, tambah halaman teks baru, atau edit daftar isi.',
        },
        icon: 'file',
    },
    {
        num: '06',
        span: 'md:col-span-6',
        hasDots: false,
        title: {
            en: 'Digital Signing & Security',
            id: 'Tanda Tangan & Keamanan PDF',
        },
        description: {
            en: 'Sign with Certificate, add Timestamp PDF proofs, lock with AES passwords, watermark, sanitize, and validate signatures.',
            id: 'Tanda tangan sertifikat, tambah Timestamp PDF, kunci password AES, watermark, sanitize, dan validasi tanda tangan.',
        },
        icon: 'shield',
    },
];

const HOW_IT_WORKS_STEPS = [
    {
        step: '01',
        title: { en: 'Drop PDFs or Folders', id: 'Jatuhkan PDF atau Folder' },
        description: {
            en: 'Drag and drop PDFs or images anywhere into your private workspace, or pick a whole folder at once.',
            id: 'Seret dan lepas PDF atau gambar ke workspace privat Anda, atau pilih satu folder sekaligus.',
        },
        icon: 'folder',
    },
    {
        step: '02',
        title: { en: 'Pick Any of 25+ Tools', id: 'Pilih dari 25+ Alat PDF' },
        description: {
            en: 'Merge, split, compress, OCR, redact, edit text, or sign with a certificate in one click.',
            id: 'Gabung, pisah, kompres, OCR, redaksi, edit teks, atau tanda tangani sertifikat dalam satu klik.',
        },
        icon: 'layers',
    },
    {
        step: '03',
        title: { en: 'Download & Auto-Delete in 1h', id: 'Unduh & Hapus Otomatis 1 Jam' },
        description: {
            en: 'Download clean, watermark-free PDFs instantly while temporary files wipe automatically after 1 hour.',
            id: 'Unduh PDF bersih tanpa watermark seketika, sementara file sementara terhapus otomatis setelah 1 jam.',
        },
        icon: 'shield',
    },
];

const COMPARE_ROWS = [
    { label: '25+ PDF tools in one studio', folio: true, folioNote: '', acrobat: false, ilovepdf: true, viewers: false },
    { label: 'No paywalls or watermarks', folio: true, folioNote: '', acrobat: false, ilovepdf: false, viewers: true },
    { label: '1-Hour Auto-Delete', folio: true, folioNote: '', acrobat: false, ilovepdf: true, viewers: false },
    { label: 'Zero ads & zero tracking', folio: true, folioNote: '', acrobat: false, ilovepdf: false, viewers: true },
    { label: 'Built-in Signing & OCR', folio: true, folioNote: '(v1.0)', acrobat: false, ilovepdf: false, viewers: false },
];

const FAQS = [
    {
        q: 'Is Folio really free?',
        a: 'Yes. Folio gives you access to all 25+ PDF tools—including Merge, Split, Compress, OCR, Redact, and Certificate Signing—with no watermarks or hidden paywalls.',
    },
    {
        q: 'How does 1-Hour Auto-Delete work?',
        a: 'Every uploaded file and generated output is automatically wiped after 1 hour. You can also delete any job manually at any time from your Recent Outputs list.',
    },
    {
        q: 'What PDF tools are included in Folio?',
        a: 'Folio includes 25 tools across 5 categories: Recommended (Text Editor, Merge, Split, Rotate, Compare, Compress, Convert, OCR, Redact, Multi Tool), Signing (Certificate, Timestamp, Sign, Shared Signing), Document Security, Verification, and Document Review.',
    },
    {
        q: 'Do I need an account to use the studio?',
        a: 'You can try the studio right away, or click Sign up to create a free account and keep your workspace and document history organized.',
    },
    {
        q: 'Are there any watermarks on exported PDFs?',
        a: 'Never. Unless you explicitly use the Add Watermark tool yourself, Folio never stamps watermarks onto your files.',
    },
];

function FeatureIcon({ type }: { type: string }) {
    const cls = 'h-4 w-4';
    switch (type) {
        case 'lock':
            return (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={cls}>
                    <rect width="18" height="11" x="3" y="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
            );
        case 'command':
            return (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={cls}>
                    <path d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3" />
                </svg>
            );
        case 'layers':
            return (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={cls}>
                    <path d="m12 2 10 5-10 5L2 7l10-5Z" />
                    <path d="m2 12 10 5 10-5" />
                    <path d="m2 17 10 5 10-5" />
                </svg>
            );
        case 'file':
            return (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={cls}>
                    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                    <path d="M14 2v6h6M8 13h8M8 17h6" />
                </svg>
            );
        case 'shield':
            return (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={cls}>
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <path d="m9 12 2 2 4-4" />
                </svg>
            );
        default:
            return (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={cls}>
                    <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />
                </svg>
            );
    }
}

export default function Landing() {
    const { auth } = usePage<{ auth?: { user?: { name: string; email: string } | null } }>().props;
    const authUser = auth?.user ?? null;
    const [lang, setLang] = useState<MarketingLang>('en');
    const [activeSlide, setActiveSlide] = useState(0);
    const [openFaq, setOpenFaq] = useState<number | null>(0);
    const t = COPY[lang];
    const currentSlide = HERO_TABS[activeSlide] ?? HERO_TABS[0];

    useEffect(() => {
        const timer = setTimeout(() => {
            setActiveSlide((prev) => (prev + 1) % HERO_TABS.length);
        }, 5000);
        return () => clearTimeout(timer);
    }, [activeSlide]);

    return (
        <>
            <Head title="Folio — Fast, Private PDF & Document Studio" />
            <div className="min-h-screen bg-[#FFFFFF] text-zinc-900 selection:bg-rose-100 selection:text-rose-900">
                <FolioNavbar
                    lang={lang}
                    onToggleLang={() => setLang((prev) => (prev === 'en' ? 'id' : 'en'))}
                    activePath="/"
                />

                {/* Hero Section */}
                <section className="relative flex min-h-[calc(100vh-64px)] items-center overflow-hidden bg-white px-4 py-12 sm:px-6 lg:px-8">
                    <div className="pointer-events-none absolute inset-x-0 -top-24 -z-10 mx-auto h-96 max-w-4xl rounded-full bg-rose-100/70 blur-3xl" />

                    <div className="mx-auto w-full max-w-7xl">
                        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
                            {/* Left: Clean Folio Editorial Hook */}
                            <div className="z-10 flex flex-col">
                                <div className="mb-4">
                                    <span className="inline-flex items-center gap-2 rounded-full border border-rose-200/80 bg-rose-50/70 px-3 py-1 text-xs font-semibold text-rose-700">
                                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--fd-primary)]" />
                                        <span>{t.heroEyebrow}</span>
                                    </span>
                                </div>

                                <h1
                                    style={{ fontFamily: 'var(--font-display)' }}
                                    className="mb-5 text-4xl leading-[1.08] font-[900] tracking-[-0.035em] text-zinc-900 sm:text-5xl lg:text-[52px]"
                                >
                                    {t.heroTitle}
                                </h1>
                                <p
                                    style={{ fontFamily: 'var(--font-display)' }}
                                    className="mb-8 max-w-lg text-[17px] leading-[1.7] text-zinc-500"
                                >
                                    {t.heroSubtitle}
                                </p>

                                <div className="mb-7 flex flex-col items-start gap-3 sm:flex-row">
                                    {authUser ? (
                                        <>
                                            <Link
                                                href="/studio"
                                                style={{ backgroundImage: 'var(--fd-gradient-cta)', boxShadow: 'var(--fd-shadow-btn)' }}
                                                className="w-full rounded-[10px] px-7 py-3.5 text-center text-[15px] font-semibold text-white transition-all duration-200 hover:brightness-110 sm:w-auto"
                                            >
                                                {t.openStudio} →
                                            </Link>
                                            <Link
                                                href="/reader"
                                                className="flex w-full items-center justify-center gap-2 rounded-[10px] border border-zinc-200 bg-white px-7 py-3.5 text-[15px] font-semibold text-zinc-900 transition-all duration-200 hover:border-[var(--fd-primary)] hover:bg-rose-50/40 sm:w-auto"
                                            >
                                                <span>PDF Reader</span>
                                            </Link>
                                        </>
                                    ) : (
                                        <>
                                            <Link
                                                href="/register"
                                                style={{ backgroundImage: 'var(--fd-gradient-cta)', boxShadow: 'var(--fd-shadow-btn)' }}
                                                className="w-full rounded-[10px] px-7 py-3.5 text-center text-[15px] font-semibold text-white transition-all duration-200 hover:brightness-110 sm:w-auto"
                                            >
                                                {t.signUpPrimary}
                                            </Link>
                                            <Link
                                                href="/studio"
                                                className="flex w-full items-center justify-center gap-2 rounded-[10px] border border-zinc-200 bg-white px-7 py-3.5 text-[15px] font-semibold text-zinc-900 transition-all duration-200 hover:border-[var(--fd-primary)] hover:bg-rose-50/40 sm:w-auto"
                                            >
                                                <span>{t.openStudio}</span>
                                                <span aria-hidden="true">→</span>
                                            </Link>
                                        </>
                                    )}
                                </div>

                                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-zinc-600">
                                    <span className="inline-flex items-center gap-2">
                                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                        <span>{t.trustRust}</span>
                                    </span>
                                    <span className="inline-flex items-center gap-2">
                                        <span className="h-2 w-2 rounded-full bg-[var(--fd-primary)]" />
                                        <span>{t.trustAutoDelete}</span>
                                    </span>
                                    <span className="inline-flex items-center gap-2">
                                        <span className="h-2 w-2 rounded-full bg-zinc-400" />
                                        <span>{t.trustClean}</span>
                                    </span>
                                </div>
                            </div>

                            {/* Right: Rich Crimson Studio Showcase + 1-Row Segmented Tabs */}
                            <div className="relative w-full">
                                <StudioPreviewCard
                                    title={currentSlide.title}
                                    subtitle={currentSlide.subtitle}
                                    badge={currentSlide.badge}
                                    image={currentSlide.image}
                                    activeTool={currentSlide.activeTool}
                                    items={currentSlide.items}
                                    slideKey={activeSlide}
                                    intervalMs={5000}
                                />

                                <div className="mt-4 flex justify-center">
                                    <div className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-zinc-200/90 bg-zinc-100/80 p-1">
                                        {HERO_TABS.map((slide, idx) => {
                                            const isActive = idx === activeSlide;
                                            const label = HERO_TAB_LABELS[slide.id] ?? slide.badge;
                                            return (
                                                <button
                                                    key={slide.id}
                                                    type="button"
                                                    onClick={() => setActiveSlide(idx)}
                                                    aria-label={`Show ${slide.title}`}
                                                    className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition-all duration-200 ${
                                                        isActive
                                                            ? 'bg-[var(--fd-primary)] text-white shadow-xs'
                                                            : 'text-zinc-600 hover:text-zinc-900'
                                                    }`}
                                                >
                                                    {label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Latest from the Blog */}
                <section className="border-t border-zinc-100 bg-zinc-50/60 py-20 sm:py-28">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-[10px] font-bold tracking-wider text-rose-700 uppercase">
                            {t.journalEyebrow}
                        </span>

                        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
                            <div>
                                <h2 className="text-3xl font-extrabold tracking-tight text-zinc-900">
                                    {t.journalTitle}
                                </h2>
                                <p className="mt-1.5 text-sm text-zinc-500">{t.journalSubtitle}</p>
                            </div>
                            <Link
                                href="/blog"
                                className="text-xs font-bold text-rose-600 transition hover:text-rose-700"
                            >
                                {t.readAllArticles} →
                            </Link>
                        </div>

                        <div className="mt-8 grid gap-6 md:grid-cols-3">
                            {BLOG_ARTICLES.slice(0, 3).map((article) => (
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
                                            <span className="font-semibold text-rose-600">
                                                {t.readArticle} →
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Asymmetric Document-Themed Bento Grid */}
                <section id="features" className="bg-white py-24 sm:py-32">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <h2
                            style={{ fontFamily: 'var(--font-display)' }}
                            className="mx-auto max-w-xl text-center text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl"
                        >
                            {t.featuresTitle}
                        </h2>

                        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-12">
                            {FEATURES.map((feat) => (
                                <div
                                    key={feat.num}
                                    style={
                                        feat.hasDots
                                            ? {
                                                  backgroundImage:
                                                      'radial-gradient(rgba(161, 161, 170, 0.25) 1px, transparent 1px)',
                                                  backgroundSize: '16px 16px',
                                              }
                                            : undefined
                                    }
                                    className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl rounded-tr-none border border-zinc-200/90 bg-white p-6 transition-all duration-300 hover:border-rose-300 hover:shadow-lg hover:shadow-rose-900/5 ${feat.span}`}
                                >
                                    {/* Folded paper corner accent */}
                                    <span
                                        aria-hidden="true"
                                        className="pointer-events-none absolute top-0 right-0 h-7 w-7 border-b border-l border-zinc-200/90 bg-zinc-50 transition-colors duration-300 group-hover:border-rose-200 group-hover:bg-rose-50"
                                        style={{ clipPath: 'polygon(0 0, 0 100%, 100% 100%)' }}
                                    />
                                    <span
                                        aria-hidden="true"
                                        className="pointer-events-none absolute top-0 right-0 h-7 w-7 bg-white"
                                        style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%)' }}
                                    />

                                    <div>
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 transition-colors group-hover:bg-rose-600 group-hover:text-white">
                                                <FeatureIcon type={feat.icon} />
                                            </div>
                                            <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[11px] font-bold text-zinc-400 transition-colors group-hover:border-rose-200 group-hover:bg-rose-50 group-hover:text-[var(--fd-primary)]">
                                                {feat.num}
                                            </span>
                                        </div>

                                        <h3 className="mt-4 text-base font-bold text-zinc-900">
                                            {feat.title[lang]}
                                        </h3>
                                        <p className="mt-2 max-w-xl text-xs leading-relaxed text-zinc-500">
                                            {feat.description[lang]}
                                        </p>
                                    </div>

                                    {feat.chips && (
                                        <div className="mt-5 flex flex-wrap gap-1.5">
                                            {feat.chips.map((chip) => (
                                                <span
                                                    key={chip}
                                                    className="rounded-full border border-zinc-200/90 bg-zinc-50/90 px-2.5 py-0.5 text-[10px] font-semibold text-zinc-600 transition-colors group-hover:border-rose-200 group-hover:bg-rose-50/70 group-hover:text-rose-700"
                                                >
                                                    {chip}
                                                </span>
                                            ))}
                                        </div>
                                    )}

                                    {feat.omnibarPreview && (
                                        <div className="mt-5 flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50/80 px-3 py-2 text-[11px] text-zinc-400">
                                            <span>Search 25 PDF tools...</span>
                                            <kbd className="rounded border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-zinc-600">
                                                ⌘K
                                            </kbd>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Full-bleed Vibrant Red: How Folio Works in 3 Steps */}
                <section
                    id="philosophy"
                    className="bg-gradient-to-br from-[#FF5A4E] via-[#E11D48] to-[#9F1239] py-24 text-white sm:py-32"
                >
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="text-center">
                            <span className="inline-flex rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[10px] font-bold tracking-widest text-rose-50 uppercase">
                                {lang === 'id' ? 'ALUR KERJA' : 'HOW IT WORKS'}
                            </span>
                            <h2
                                style={{ fontFamily: 'var(--font-display)' }}
                                className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl"
                            >
                                {t.workflowTitle}
                            </h2>
                            <p className="mx-auto mt-3 max-w-xl text-sm text-rose-100">
                                {t.workflowSubtitle}
                            </p>
                        </div>

                        <div className="mt-12 grid gap-6 md:grid-cols-3">
                            {HOW_IT_WORKS_STEPS.map((item, idx) => (
                                <div
                                    key={item.step}
                                    className="relative flex flex-col justify-between rounded-2xl border border-white/20 bg-white/10 p-7 backdrop-blur-md transition hover:bg-white/15"
                                >
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 text-white">
                                                <FeatureIcon type={item.icon} />
                                            </div>
                                            <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1 font-mono text-xs font-bold text-white">
                                                {item.step}
                                            </span>
                                        </div>
                                        <h3 className="mt-5 text-lg font-bold">{item.title[lang]}</h3>
                                        <p className="mt-2 text-xs leading-relaxed text-rose-50/90">
                                            {item.description[lang]}
                                        </p>
                                    </div>

                                    {idx < HOW_IT_WORKS_STEPS.length - 1 && (
                                        <span
                                            aria-hidden="true"
                                            className="mt-5 inline-flex items-center gap-1 text-[11px] font-semibold text-rose-100/80"
                                        >
                                            <span>{lang === 'id' ? 'Langkah berikutnya' : 'Next step'}</span>
                                            <span>→</span>
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Comparison Table */}
                <section id="compare" className="bg-white py-24 sm:py-32">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="mx-auto mb-16 max-w-3xl text-center">
                            <h2
                                style={{ fontFamily: 'var(--font-display)' }}
                                className="mb-6 text-3xl font-[700] tracking-[-0.01em] text-zinc-900 sm:text-4xl"
                            >
                                {t.compareTitle}
                            </h2>
                            <p className="text-[18px] leading-[1.7] text-zinc-500">
                                {t.compareSubtitle}
                            </p>
                        </div>

                        <div className="mx-auto max-w-4xl overflow-x-auto pb-4">
                            <table className="w-full min-w-[760px] border-collapse text-left">
                                <thead>
                                    <tr>
                                        <th className="w-[28%] border-b border-zinc-200 p-4 font-medium text-zinc-400" />
                                        <th className="w-[18%] rounded-t-[10px] border-b-2 border-[var(--fd-primary)] bg-rose-50/70 p-4 text-center text-[18px] font-[700] text-[var(--fd-primary)]">
                                            Folio
                                        </th>
                                        <th className="w-[18%] border-b border-zinc-200 p-4 text-center text-[15px] font-medium text-zinc-500">
                                            Adobe Acrobat
                                        </th>
                                        <th className="w-[18%] border-b border-zinc-200 p-4 text-center text-[15px] font-medium text-zinc-500">
                                            iLovePDF
                                        </th>
                                        <th className="w-[18%] border-b border-zinc-200 p-4 text-center text-[15px] font-medium text-zinc-500">
                                            Basic Viewers
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="text-[15px]">
                                    {COMPARE_ROWS.map((row, idx) => (
                                        <tr
                                            key={row.label}
                                            className={`border-b border-zinc-200/70 ${
                                                idx % 2 === 1 ? 'bg-zinc-50/80' : 'bg-white'
                                            }`}
                                        >
                                            <td className="p-4 font-medium text-zinc-900">{row.label}</td>
                                            <td className="border-x border-rose-200/70 bg-rose-50/40 p-4 text-center">
                                                <div className="flex items-center justify-center gap-1.5">
                                                    <svg
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth={2.5}
                                                        className="h-5 w-5 text-emerald-500"
                                                    >
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M20 6 9 17l-5-5" />
                                                    </svg>
                                                    {row.folioNote && (
                                                        <span className="text-sm font-semibold text-emerald-600">
                                                            {row.folioNote}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            {[row.acrobat, row.ilovepdf, row.viewers].map((val, colIdx) => (
                                                <td key={colIdx} className="p-4 text-center">
                                                    {val ? (
                                                        <svg
                                                            viewBox="0 0 24 24"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            strokeWidth={2.5}
                                                            className="mx-auto h-5 w-5 text-emerald-500 opacity-85"
                                                        >
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M20 6 9 17l-5-5" />
                                                        </svg>
                                                    ) : (
                                                        <svg
                                                            viewBox="0 0 24 24"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            strokeWidth={2.5}
                                                            className="mx-auto h-5 w-5 text-rose-500 opacity-50"
                                                        >
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M18 6 6 18M6 6l12 12" />
                                                        </svg>
                                                    )}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>

                {/* Sign Up CTA Card Section (Replacing Download section) */}
                <section id="roadmap" className="border-t border-zinc-100 bg-zinc-50/70 py-20">
                    <div className="mx-auto max-w-4xl px-6 text-center">
                        <div className="text-[11px] font-bold tracking-widest text-rose-600 uppercase">
                            {t.ctaEyebrow}
                        </div>
                        <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl">
                            {t.ctaTitle}
                        </h2>
                        <p className="mt-2 text-sm text-zinc-500">{t.ctaSubtitle}</p>

                        <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-rose-300 bg-white p-6 shadow-sm">
                            <div className="flex flex-col items-center justify-between gap-4 sm:flex-row sm:text-left">
                                <div>
                                    <div className="text-base font-extrabold text-zinc-900">
                                        {authUser
                                            ? lang === 'id'
                                                ? `Selamat datang kembali, ${authUser.name}`
                                                : `Welcome back, ${authUser.name}`
                                            : 'Folio Account & Studio'}
                                    </div>
                                    <div className="mt-0.5 text-xs text-zinc-500">
                                        {authUser
                                            ? lang === 'id'
                                                ? 'Akun Anda aktif — langsung buka studio PDF'
                                                : 'Your session is active — jump right into the PDF studio'
                                            : 'Save your workspace & access all 25+ PDF tools'}
                                    </div>
                                </div>
                                <Link
                                    href={authUser ? '/studio' : '/register'}
                                    className="inline-flex shrink-0 items-center rounded-xl bg-gradient-to-r from-[#FF5A4E] via-[#E11D48] to-[#BE123C] px-6 py-3 text-xs font-bold text-white shadow-md shadow-rose-500/25 transition hover:brightness-105"
                                >
                                    {authUser ? `${t.openStudio} →` : t.signUpPrimary}
                                </Link>
                            </div>
                        </div>

                        <div className="mx-auto mt-5 grid max-w-xl gap-4 sm:grid-cols-2">
                            <div className="rounded-2xl border border-zinc-200 bg-white p-5 text-left">
                                <div className="text-sm font-bold text-zinc-900">
                                    {lang === 'id' ? 'Dokumentasi & Panduan' : 'Documentation & Guides'}
                                </div>
                                <p className="mt-1 text-xs text-zinc-500">
                                    {lang === 'id'
                                        ? 'Pelajari cara memakai setiap alat PDF, pintasan, dan fitur privasi.'
                                        : 'Learn how to use every PDF tool, shortcut, and privacy feature.'}
                                </p>
                                <Link
                                    href="/docs"
                                    className="mt-4 inline-flex w-full justify-center rounded-xl border border-zinc-200 bg-zinc-50 py-2 text-xs font-semibold text-zinc-800 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                                >
                                    {lang === 'id' ? 'Baca Dokumen' : 'Read Docs'}
                                </Link>
                            </div>
                            <div className="rounded-2xl border border-zinc-200 bg-white p-5 text-left">
                                <div className="text-sm font-bold text-zinc-900">
                                    {lang === 'id' ? 'Aplikasi Desktop' : 'Desktop Apps'}
                                </div>
                                <p className="mt-1 text-xs text-zinc-500">
                                    {lang === 'id'
                                        ? 'Build Windows, macOS & Linux saat ini masih dalam pengembangan.'
                                        : 'Windows, macOS & Linux builds are currently in development.'}
                                </p>
                                <Link
                                    href="/download"
                                    className="mt-4 inline-flex w-full justify-center rounded-xl border border-zinc-200 bg-zinc-50 py-2 text-xs font-semibold text-zinc-800 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                                >
                                    {lang === 'id' ? 'Lihat Status Unduhan' : 'View Download Page'}
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* FAQ Section */}
                <section className="bg-white py-20">
                    <div className="mx-auto max-w-3xl px-6">
                        <div className="text-center">
                            <h2 className="text-3xl font-extrabold tracking-tight text-zinc-900">
                                {t.faqTitle}
                            </h2>
                            <p className="mt-2 text-sm text-zinc-500">{t.faqSubtitle}</p>
                        </div>

                        <div className="mt-10 space-y-3">
                            {FAQS.map((item, idx) => {
                                const isOpen = openFaq === idx;
                                return (
                                    <div
                                        key={item.q}
                                        className="rounded-2xl border border-zinc-200/90 bg-white transition hover:border-rose-200"
                                    >
                                        <button
                                            type="button"
                                            onClick={() => setOpenFaq(isOpen ? null : idx)}
                                            className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-zinc-900"
                                        >
                                            <span>{item.q}</span>
                                            <span className="text-base font-bold text-rose-600">
                                                {isOpen ? '−' : '+'}
                                            </span>
                                        </button>
                                        {isOpen && (
                                            <div className="px-5 pb-4 text-xs leading-relaxed text-zinc-500">
                                                {item.a}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        <div className="mt-14 text-center">
                            <p className="text-sm text-zinc-500">{t.bottomCta}</p>
                            <div className="mt-5 flex flex-wrap justify-center gap-3">
                                {!authUser && (
                                    <Link
                                        href="/register"
                                        className="rounded-xl bg-gradient-to-r from-[#FF5A4E] via-[#E11D48] to-[#BE123C] px-6 py-3 text-xs font-bold text-white shadow-md shadow-rose-500/25 transition hover:brightness-105"
                                    >
                                        {t.signUpPrimary}
                                    </Link>
                                )}
                                <Link
                                    href="/studio"
                                    className={
                                        authUser
                                            ? 'rounded-xl bg-gradient-to-r from-[#FF5A4E] via-[#E11D48] to-[#BE123C] px-6 py-3 text-xs font-bold text-white shadow-md shadow-rose-500/25 transition hover:brightness-105'
                                            : 'rounded-xl border border-zinc-200 bg-white px-5 py-3 text-xs font-semibold text-zinc-800 transition hover:border-rose-200 hover:text-rose-700'
                                    }
                                >
                                    {t.openStudio} →
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                <FolioFooter lang={lang} />
            </div>
        </>
    );
}
