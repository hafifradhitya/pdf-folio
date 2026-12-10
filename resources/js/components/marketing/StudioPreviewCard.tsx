import { FolioLogo } from '../stirling/Icons';

interface StudioPreviewCardProps {
    title: string;
    subtitle?: string;
    badge?: string;
    image?: string;
    activeTool?: string;
    items?: { name: string; meta: string }[];
    compact?: boolean;
    slideKey?: string | number;
    intervalMs?: number;
}

export function StudioPreviewCard({
    title,
    subtitle,
    badge,
    image = '/images/folio-studio-preview.png',
    compact = false,
    slideKey,
    intervalMs = 5000,
}: StudioPreviewCardProps) {
    return (
        <div
            className={`relative overflow-hidden rounded-[22px] border border-rose-200/80 bg-gradient-to-br from-rose-50 via-[#FF5A4E] to-[#BE123C] shadow-xl shadow-rose-900/10 ${
                compact ? 'p-4 pb-0 sm:p-5 sm:pb-0' : 'flex aspect-[16/10] w-full flex-col justify-between p-4 pb-0 sm:p-6 sm:pb-0'
            }`}
        >
            <div
                key={slideKey}
                className={compact ? 'flex flex-col' : 'flex h-full flex-col justify-between'}
                style={
                    slideKey !== undefined
                        ? { animation: 'fd-slide-enter 650ms cubic-bezier(0.4, 0, 0.2, 1)' }
                        : undefined
                }
            >
                <div className="shrink-0">
                    <div className="flex items-center justify-center gap-2.5 text-center">
                        <span className="inline-flex h-8 w-auto items-center justify-center rounded-xl bg-white/95 px-2.5 py-1 shadow-sm">
                            <FolioLogo className="h-4 w-auto" />
                        </span>
                        <span className="text-lg font-extrabold tracking-tight text-white drop-shadow-xs sm:text-xl">
                            {title}
                        </span>
                    </div>
                    {subtitle && !compact && (
                        <p className="mx-auto mt-1 max-w-md truncate text-center text-[11px] font-medium text-white/90 sm:text-xs">
                            {subtitle}
                        </p>
                    )}
                </div>

                {/* Real Folio Studio Screenshot inside polished macOS Window Frame */}
                <div
                    className={`overflow-hidden border border-zinc-200/90 bg-white shadow-2xl ${
                        compact ? 'mt-3.5 rounded-t-xl border-b-0' : 'mt-3 flex min-h-0 flex-1 flex-col rounded-t-xl border-b-0'
                    }`}
                >
                    <div className="flex shrink-0 items-center justify-between border-b border-zinc-100 bg-zinc-50 px-3 py-1.5">
                        <div className="flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-rose-400" />
                            <span className="h-2 w-2 rounded-full bg-amber-300" />
                            <span className="h-2 w-2 rounded-full bg-emerald-400" />
                        </div>
                        <span className="text-[10px] font-semibold text-zinc-400">
                            {badge && badge !== 'Folio Studio' ? `Folio Studio — ${badge}` : 'Folio Studio'}
                        </span>
                        <span className="w-8" />
                    </div>

                    <div className={`relative w-full overflow-hidden bg-[#F4F3EF] ${compact ? 'aspect-[16/9]' : 'min-h-0 flex-1'}`}>
                        <img
                            src={image}
                            alt={`Folio Studio — ${title}`}
                            className="h-full w-full object-cover object-top"
                            loading="eager"
                        />
                    </div>
                </div>
            </div>

            {badge && (
                <div className="absolute bottom-3.5 left-4 z-20 inline-flex items-center rounded-full border border-white/15 bg-black/65 px-3.5 py-1 text-[12px] font-semibold tracking-wide text-white/95 shadow-lg backdrop-blur-md">
                    {badge}
                </div>
            )}

            {slideKey !== undefined && (
                <>
                    <div className="absolute top-3.5 right-4 z-20 hidden items-center gap-1.5 rounded-full border border-white/40 bg-white/90 px-3 py-1 text-[11px] font-bold text-zinc-800 shadow-md backdrop-blur-md sm:inline-flex">
                        <span className="text-amber-500">⚡</span>
                        <span>Local Rust Engine</span>
                    </div>
                    <div className="absolute right-4 bottom-3.5 z-20 hidden items-center gap-1.5 rounded-full border border-white/25 bg-zinc-900/75 px-3 py-1 text-[11px] font-semibold text-white shadow-md backdrop-blur-md sm:inline-flex">
                        <span>🔒</span>
                        <span>1-Hour Auto-Delete</span>
                    </div>
                </>
            )}

            {slideKey !== undefined && (
                <div className="absolute right-0 bottom-0 left-0 z-20 h-[3px] bg-black/20">
                    <div
                        key={`progress-${slideKey}`}
                        className="h-full bg-white/95 shadow-[0_0_8px_rgba(255,255,255,0.65)]"
                        style={{ animation: `fd-slide-progress ${intervalMs}ms linear forwards` }}
                    />
                </div>
            )}
        </div>
    );
}
