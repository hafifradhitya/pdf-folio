import { Form, Head, Link } from '@inertiajs/react';
import { useState } from 'react';

import { FolioLogo } from '../../components/stirling/Icons';
import type { MarketingLang } from '../../data/folioMarketing';

function GoogleIcon() {
    return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
            <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
        </svg>
    );
}

const REGISTER_COPY = {
    en: {
        headTitle: 'Sign Up — Folio',
        alreadyMember: 'Already a member?',
        signInLink: 'Sign in',
        title: 'Sign Up',
        subtitle: 'Free, private PDF & document studio with 25+ tools',
        namePlaceholder: 'Full Name',
        emailPlaceholder: 'you@example.com',
        passwordPlaceholder: 'Password (min. 6 characters)',
        ruleMin: 'At least 6 characters',
        ruleNum: 'At least one number (0-9) or symbol',
        ruleCase: 'Lowercase (a-z) and uppercase (A-Z)',
        submit: 'Sign Up',
        submitting: 'Creating...',
        or: 'Or',
        haveAccount: 'Already have an account?',
        signInCta: 'Sign in →',
        showcaseBadge: 'PDF Studio',
        showcaseStat: '25+ Tools',
        showcaseTitle: 'Your files, your rules',
        showcaseDesc: 'Private, ad-free PDF processing with automatic 1-hour file deletion.',
    },
    id: {
        headTitle: 'Daftar — Folio',
        alreadyMember: 'Sudah punya akun?',
        signInLink: 'Masuk',
        title: 'Daftar',
        subtitle: 'Studio PDF & dokumen gratis dan privat dengan 25+ alat',
        namePlaceholder: 'Nama Lengkap',
        emailPlaceholder: 'anda@contoh.com',
        passwordPlaceholder: 'Kata sandi (min. 6 karakter)',
        ruleMin: 'Minimal 6 karakter',
        ruleNum: 'Minimal satu angka (0-9) atau simbol',
        ruleCase: 'Huruf kecil (a-z) dan huruf besar (A-Z)',
        submit: 'Daftar',
        submitting: 'Membuat akun...',
        or: 'Atau',
        haveAccount: 'Sudah punya akun?',
        signInCta: 'Masuk →',
        showcaseBadge: 'Studio PDF',
        showcaseStat: '25+ Alat',
        showcaseTitle: 'File Anda, aturan Anda',
        showcaseDesc: 'Pemrosesan PDF privat tanpa iklan dengan penghapusan file otomatis 1 jam.',
    },
} as const;

export default function Register() {
    const [lang, setLang] = useState<MarketingLang>('en');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const copy = REGISTER_COPY[lang];
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const hasMinLength = password.length >= 6;
    const hasNumberOrSymbol = /[0-9!@#$%^&*]/.test(password);
    const hasMixedCase = /[a-z]/.test(password) && /[A-Z]/.test(password);

    return (
        <>
            <Head title={copy.headTitle} />
            <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-rose-50 via-red-50/70 to-rose-100/80 p-4 text-zinc-900 sm:p-8">
                <div className="grid w-full max-w-5xl overflow-hidden rounded-[28px] bg-white shadow-2xl shadow-rose-950/10 lg:grid-cols-12">
                    {/* Left Form Column */}
                    <div className="flex flex-col justify-between p-8 sm:p-11 lg:col-span-6">
                        <div className="flex items-center justify-between">
                            <Link
                                href="/"
                                aria-label="Back to Folio"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 text-zinc-600 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                            >
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                                </svg>
                            </Link>
                            <div className="text-xs text-zinc-500">
                                {copy.alreadyMember}{' '}
                                <Link href="/login" className="font-bold text-[var(--fd-primary)] hover:underline">
                                    {copy.signInLink}
                                </Link>
                            </div>
                        </div>

                        <div className="my-7">
                            <div className="flex items-center gap-2.5">
                                <FolioLogo className="h-7 w-auto" />
                                <span className="text-lg tracking-tight">
                                    <span className="font-bold text-[var(--fd-primary)]">Fol</span>
                                    <span className="font-normal text-zinc-900">io</span>
                                </span>
                            </div>

                            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-zinc-900">{copy.title}</h1>
                            <p className="mt-1.5 text-xs text-zinc-400">{copy.subtitle}</p>

                            <Form action="/register" method="post" className="mt-6 space-y-4">
                                {({ errors, processing }) => (
                                    <>
                                        <div>
                                            <div className="flex items-center gap-3 border-b border-zinc-200 pb-2.5 transition focus-within:border-[var(--fd-primary)]">
                                                <svg
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth={1.8}
                                                    className="h-4 w-4 shrink-0 text-zinc-400"
                                                >
                                                    <circle cx="12" cy="8" r="4" />
                                                    <path d="M20 21a8 8 0 0 0-16 0" />
                                                </svg>
                                                <input
                                                    id="name"
                                                    name="name"
                                                    type="text"
                                                    value={name}
                                                    onChange={(e) => setName(e.target.value)}
                                                    autoComplete="name"
                                                    placeholder={copy.namePlaceholder}
                                                    className="w-full bg-transparent text-xs font-medium text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
                                                />
                                                {name.trim().length >= 2 && (
                                                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-[10px] text-white">
                                                        ✓
                                                    </span>
                                                )}
                                            </div>
                                            {errors.name && (
                                                <p className="mt-1.5 text-[11px] text-rose-600">{errors.name}</p>
                                            )}
                                        </div>

                                        <div>
                                            <div className="flex items-center gap-3 border-b border-zinc-200 pb-2.5 transition focus-within:border-[var(--fd-primary)]">
                                                <svg
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth={1.8}
                                                    className="h-4 w-4 shrink-0 text-zinc-400"
                                                >
                                                    <rect width="20" height="16" x="2" y="4" rx="2" />
                                                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                                                </svg>
                                                <input
                                                    id="email"
                                                    name="email"
                                                    type="email"
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    autoComplete="email"
                                                    placeholder={copy.emailPlaceholder}
                                                    className="w-full bg-transparent text-xs font-medium text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
                                                />
                                                {emailValid && (
                                                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-[10px] text-white">
                                                        ✓
                                                    </span>
                                                )}
                                            </div>
                                            {errors.email && (
                                                <p className="mt-1.5 text-[11px] text-rose-600">{errors.email}</p>
                                            )}
                                        </div>

                                        <div>
                                            <div className="flex items-center gap-3 border-b border-zinc-200 pb-2.5 transition focus-within:border-[var(--fd-primary)]">
                                                <svg
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth={1.8}
                                                    className="h-4 w-4 shrink-0 text-zinc-400"
                                                >
                                                    <rect width="18" height="11" x="3" y="11" rx="2" />
                                                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                                </svg>
                                                <input
                                                    id="password"
                                                    name="password"
                                                    type={showPassword ? 'text' : 'password'}
                                                    value={password}
                                                    onChange={(e) => setPassword(e.target.value)}
                                                    autoComplete="new-password"
                                                    placeholder={copy.passwordPlaceholder}
                                                    className="w-full bg-transparent text-xs font-medium text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword((prev) => !prev)}
                                                    className="cursor-pointer text-zinc-400 transition hover:text-zinc-700"
                                                    aria-label="Toggle password visibility"
                                                >
                                                    <svg
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth={1.8}
                                                        className="h-4 w-4"
                                                    >
                                                        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                                                        <circle cx="12" cy="12" r="3" />
                                                    </svg>
                                                </button>
                                            </div>
                                            {errors.password && (
                                                <p className="mt-1.5 text-[11px] text-rose-600">{errors.password}</p>
                                            )}

                                            <ul className="mt-2.5 space-y-1 text-[11px]">
                                                <li className={hasMinLength ? 'text-emerald-600' : 'text-zinc-400'}>
                                                    {hasMinLength ? '✓' : '•'} {copy.ruleMin}
                                                </li>
                                                <li className={hasNumberOrSymbol ? 'text-emerald-600' : 'text-zinc-400'}>
                                                    {hasNumberOrSymbol ? '✓' : '•'} {copy.ruleNum}
                                                </li>
                                                <li className={hasMixedCase ? 'text-emerald-600' : 'text-zinc-400'}>
                                                    {hasMixedCase ? '✓' : '•'} {copy.ruleCase}
                                                </li>
                                            </ul>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-4 pt-2">
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                style={{
                                                    backgroundImage: 'var(--fd-gradient-cta)',
                                                    boxShadow: 'var(--fd-shadow-btn)',
                                                }}
                                                className="inline-flex cursor-pointer items-center gap-3 rounded-full px-7 py-3 text-xs font-bold text-white transition hover:brightness-110 disabled:opacity-50"
                                            >
                                                <span>{processing ? copy.submitting : copy.submit}</span>
                                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-[11px]">
                                                    →
                                                </span>
                                            </button>

                                            <span className="text-xs text-zinc-400">{copy.or}</span>

                                            <Link
                                                href="/auth/google/redirect"
                                                className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-700 shadow-xs transition hover:border-rose-300 hover:bg-rose-50/50"
                                            >
                                                <GoogleIcon />
                                                <span>Google</span>
                                            </Link>
                                        </div>
                                    </>
                                )}
                            </Form>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-zinc-400">
                            <button
                                type="button"
                                onClick={() => setLang((prev) => (prev === 'en' ? 'id' : 'en'))}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-[11px] font-bold text-zinc-700 uppercase transition hover:border-rose-300 hover:bg-rose-50 hover:text-[var(--fd-primary)]"
                                title={lang === 'en' ? 'Switch to Indonesian' : 'Switch to English'}
                            >
                                <span>{lang.toUpperCase()}</span>
                                <span className="text-[9px] text-zinc-400">⇄</span>
                            </button>

                            <span>
                                {copy.haveAccount}{' '}
                                <Link href="/login" className="font-bold text-[var(--fd-primary)] hover:underline">
                                    {copy.signInCta}
                                </Link>
                            </span>
                        </div>
                    </div>

                    {/* Right Showcase Column */}
                    <div className="relative hidden overflow-hidden bg-gradient-to-br from-[#FF5A4E] via-[#E11D48] to-[#9F1239] p-10 lg:col-span-6 lg:flex lg:flex-col lg:justify-center">
                        <div className="pointer-events-none absolute -top-16 -right-16 h-72 w-72 rotate-12 rounded-[48px] bg-white/10" />
                        <div className="pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 -rotate-12 rounded-[56px] bg-[#881337]/40" />
                        <div className="pointer-events-none absolute top-1/3 right-10 h-44 w-44 rotate-45 rounded-3xl bg-white/10" />

                        <div className="relative z-10 mx-auto w-full max-w-sm space-y-6">
                            <div className="flex items-center justify-between gap-4">
                                <div className="w-48 rounded-2xl bg-white p-5 shadow-2xl shadow-rose-950/25">
                                    <div className="text-[11px] font-bold text-rose-500">{copy.showcaseBadge}</div>
                                    <div className="mt-1 text-2xl font-extrabold tracking-tight text-zinc-900">
                                        {copy.showcaseStat}
                                    </div>

                                    <div className="relative mt-4 flex items-center justify-center">
                                        <span className="rounded-full bg-zinc-900 px-2.5 py-0.5 text-[10px] font-bold text-white shadow">
                                            100%
                                        </span>
                                    </div>
                                    <svg viewBox="0 0 140 36" fill="none" className="mt-2 h-8 w-full">
                                        <path
                                            d="M4 28 C 20 8, 36 8, 52 24 S 84 32, 100 16 S 122 10, 136 22"
                                            stroke="#E11D48"
                                            strokeWidth="3"
                                            strokeLinecap="round"
                                        />
                                        <path
                                            d="M4 22 C 26 32, 42 12, 68 20 S 106 28, 136 12"
                                            stroke="#FB923C"
                                            strokeWidth="2.5"
                                            strokeLinecap="round"
                                            strokeOpacity="0.85"
                                        />
                                    </svg>
                                </div>

                                <div className="flex flex-col gap-4 pr-2">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-rose-600 shadow-lg shadow-rose-950/20">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5">
                                            <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                                            <path d="M14 2v6h6" />
                                        </svg>
                                    </div>
                                    <div className="ml-6 flex h-12 w-12 items-center justify-center rounded-full bg-white text-zinc-900 shadow-lg shadow-rose-950/20">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5">
                                            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                            <path d="m9 12 2 2 4-4" />
                                        </svg>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-5 rounded-2xl bg-white p-5 shadow-2xl shadow-rose-950/25">
                                <div className="w-24 shrink-0 space-y-2 border-r border-zinc-100 pr-4">
                                    <div className="h-1.5 w-12 rounded-full bg-rose-500" />
                                    <div className="h-1.5 w-16 rounded-full bg-zinc-200" />
                                    <div className="h-1.5 w-10 rounded-full bg-zinc-100" />
                                    <div className="h-1.5 w-14 rounded-full bg-zinc-200" />
                                    <div className="h-1.5 w-11 rounded-full bg-zinc-100" />
                                </div>
                                <div>
                                    <div className="mb-1.5 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4">
                                            <rect width="18" height="11" x="3" y="11" rx="2" />
                                            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                        </svg>
                                    </div>
                                    <div className="text-sm font-extrabold text-zinc-900">{copy.showcaseTitle}</div>
                                    <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">
                                        {copy.showcaseDesc}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
