import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

import { FolioFooter } from '../components/marketing/FolioFooter';
import { FolioNavbar } from '../components/marketing/FolioNavbar';
import type { MarketingLang } from '../data/folioMarketing';

const PHILOSOPHY_COPY = {
    en: {
        title: 'The Privacy-First Manifesto',
        subtitle: 'Why we built a fast PDF studio that refuses to clutter, track, or watermark your documents.',
        cta: 'Sign up for Folio',
        secondaryCta: 'Open Studio',
        sections: [
            {
                heading: 'The Online PDF Trap',
                body: 'Most online PDF tools lock basic actions behind surprise paywalls, plaster your screen with distracting ads, or stamp watermarks across your finished documents. When you upload contracts, academic papers, or personal records, you should never have to trade away your privacy just to merge or compress a file.',
            },
            {
                heading: 'Document Sovereignty & 1-Hour Auto-Delete',
                body: 'Folio was built around a strict respect for your files. Every uploaded PDF and generated output is automatically wiped after 1 hour—and you can delete any job manually at any moment from your Recent Outputs list. There is no third-party tracking, no document indexing, and no hidden data harvesting.',
            },
            {
                heading: 'Zero Watermarks. Zero Ads.',
                body: 'Your documents belong to you. Folio never injects branding or watermarks onto your exports, and the workspace stays clean and distraction-free from the moment you drop your first file.',
            },
            {
                heading: '25+ Tools in One Cohesive Studio',
                body: 'From Merge, Split, Compress, and PDF Text Editor to OCR, Redact, and Certificate Signing—everything lives inside one fast dual-pane studio with an instant Cmd/Ctrl+K Omnibar. No jumping between ten different sketchy websites.',
            },
        ],
    },
    id: {
        title: 'Manifesto Privasi-Pertama',
        subtitle: 'Mengapa kami membangun studio PDF cepat yang menolak iklan, pelacakan, dan watermark.',
        cta: 'Daftar Folio Gratis',
        secondaryCta: 'Buka Studio',
        sections: [
            {
                heading: 'Jebakan Alat PDF Online',
                body: 'Kebanyakan layanan PDF online mengunci fitur dasar di balik paywall mendadak, memenuhi layar dengan iklan, atau menempelkan watermark pada dokumen Anda. Saat memproses kontrak, tugas kuliah, atau dokumen pribadi, Anda tidak seharusnya mengorbankan privasi hanya untuk menggabung atau mengompres file.',
            },
            {
                heading: 'Kedaulatan Dokumen & Auto-Delete 1 Jam',
                body: 'Folio dibangun dengan penghormatan penuh terhadap file Anda. Setiap PDF yang diunggah dan hasil prosesnya dihapus otomatis setelah 1 jam—dan Anda juga bisa menghapusnya kapan saja dari daftar Recent Outputs. Tanpa pelacakan pihak ketiga dan tanpa pengumpulan data tersembunyi.',
            },
            {
                heading: 'Tanpa Watermark. Tanpa Iklan.',
                body: 'Dokumen Anda adalah milik Anda sepenuhnya. Folio tidak pernah menyisipkan watermark pada hasil ekspor, dan ruang kerja tetap bersih tanpa gangguan sejak Anda menjatuhkan file pertama.',
            },
            {
                heading: '25+ Alat dalam Satu Studio Terpadu',
                body: 'Mulai dari Merge, Split, Compress, dan PDF Text Editor hingga OCR, Redact, dan Certificate Signing—semuanya tersedia di satu studio cepat dengan Omnibar Cmd/Ctrl+K. Tidak perlu berpindah-pindah ke banyak situs berbeda.',
            },
        ],
    },
} as const;

export default function Philosophy() {
    const [lang, setLang] = useState<MarketingLang>('en');
    const copy = PHILOSOPHY_COPY[lang];

    return (
        <>
            <Head title={`${copy.title} — Folio`} />
            <div className="flex min-h-screen flex-col bg-white text-zinc-900">
                <FolioNavbar
                    lang={lang}
                    onToggleLang={() => setLang((prev) => (prev === 'en' ? 'id' : 'en'))}
                    activePath="/philosophy"
                />

                <main className="mx-auto w-full max-w-3xl flex-grow px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
                    <header className="mb-16 text-center">
                        <h1 className="mb-6 bg-gradient-to-br from-zinc-900 via-[#E11D48] to-[#BE123C] bg-clip-text text-4xl font-[800] tracking-tight text-transparent sm:text-5xl lg:text-6xl">
                            {copy.title}
                        </h1>
                        <p className="mx-auto max-w-2xl text-[18px] leading-relaxed text-zinc-500 sm:text-[20px]">
                            {copy.subtitle}
                        </p>
                    </header>

                    <article className="max-w-none space-y-12">
                        {copy.sections.map((section, idx) => (
                            <section key={section.heading} className="relative">
                                {idx !== 0 && (
                                    <div className="mb-6 h-1 w-12 rounded-full bg-rose-200" />
                                )}
                                <h2 className="mb-4 text-2xl font-[700] tracking-tight text-zinc-900 sm:text-3xl">
                                    {section.heading}
                                </h2>
                                <p className="text-[17px] leading-[1.8] text-zinc-600 sm:text-[18px]">
                                    {section.body}
                                </p>
                            </section>
                        ))}
                    </article>

                    <div className="mt-20 flex flex-wrap items-center justify-center gap-4 border-t border-zinc-200/80 pt-10 text-center">
                        <Link
                            href="/register"
                            style={{
                                backgroundImage: 'var(--fd-gradient-cta)',
                                boxShadow: 'var(--fd-shadow-btn)',
                            }}
                            className="inline-flex items-center justify-center rounded-full px-8 py-3 text-[15px] font-semibold text-white transition hover:brightness-110"
                        >
                            {copy.cta}
                        </Link>
                        <Link
                            href="/studio"
                            className="inline-flex items-center justify-center rounded-full border border-zinc-200 bg-white px-7 py-3 text-[15px] font-semibold text-zinc-800 transition hover:border-rose-300 hover:bg-rose-50/50 hover:text-[var(--fd-primary)]"
                        >
                            {copy.secondaryCta} →
                        </Link>
                    </div>
                </main>

                <FolioFooter lang={lang} />
            </div>
        </>
    );
}
