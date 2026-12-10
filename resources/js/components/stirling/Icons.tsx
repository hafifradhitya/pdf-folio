import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

export function FolioLogo({ className = 'h-16 w-auto', ...props }: IconProps) {
    const letterPath =
        'M25 12H50L44 21H27.5C26 21 25.5 22 25.2 23.5L24.3 28.5H43L37.5 37H22.8L20.5 50H11.5L17.5 18.5C18.3 14.3 21.2 12 25 12Z';
    const pSymbolPath =
        'M9 11L21.5 14H39C45.5 14 49 16.8 49 20L21.5 36V49.5L12 56V19L9 11ZM21.5 19.5H35.5C38.5 19.5 40 21 40 22.8L21.5 31.2V19.5Z';
    const dSymbolPath =
        'M66.5 12L57 15.5V25L27.5 42C28 47.5 34 50 43.5 50H66.5V12ZM57 31V43.5H44C39.2 43.5 37 41.5 37 39.2L57 31Z';

    return (
        <svg viewBox="0 0 113 64" fill="none" className={className} {...props}>
            <defs>
                <linearGradient id="folio-pd-front" x1="12" y1="12" x2="60" y2="52" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#3F3F46" />
                    <stop offset="55%" stopColor="#18181B" />
                    <stop offset="100%" stopColor="#09090B" />
                </linearGradient>
                <pattern
                    id="folio-pd-texture"
                    width="4.5"
                    height="4.5"
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(35)"
                >
                    <line x1="0" y1="0" x2="0" y2="4.5" stroke="#FFFFFF" strokeOpacity="0.28" strokeWidth="1.2" />
                </pattern>
                <linearGradient id="folio-f-front" x1="14" y1="12" x2="46" y2="50" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FF5A4E" />
                    <stop offset="55%" stopColor="#E11D48" />
                    <stop offset="100%" stopColor="#BE123C" />
                </linearGradient>
                <linearGradient id="folio-f-depth" x1="16" y1="16" x2="52" y2="54" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#881337" />
                    <stop offset="100%" stopColor="#3B0718" />
                </linearGradient>
            </defs>

            {/* Interlocking "pd" monogram in crisp black 3D */}
            <g transform="translate(5.5 6.5) skewX(-9.5)" fill="#18181B" fillOpacity="0.14">
                <path fillRule="evenodd" d={pSymbolPath} />
                <path fillRule="evenodd" d={dSymbolPath} />
            </g>
            <g transform="translate(3.5 4) skewX(-9.5)" fill="#000000">
                <path fillRule="evenodd" d={pSymbolPath} />
                <path fillRule="evenodd" d={dSymbolPath} />
            </g>
            <g transform="translate(1.8 2) skewX(-9.5)" fill="#09090B">
                <path fillRule="evenodd" d={pSymbolPath} />
                <path fillRule="evenodd" d={dSymbolPath} />
            </g>
            <g transform="skewX(-9.5)" fill="url(#folio-pd-front)">
                <path fillRule="evenodd" d={pSymbolPath} />
                <path fillRule="evenodd" d={dSymbolPath} />
            </g>
            <g transform="skewX(-9.5)" fill="url(#folio-pd-texture)">
                <path fillRule="evenodd" d={pSymbolPath} />
                <path fillRule="evenodd" d={dSymbolPath} />
            </g>
            <g transform="skewX(-9.5)" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.1" strokeLinecap="round">
                <path d="M12.3 54.5V19L9.4 11.4L21.5 14.3H38.5" />
                <path d="M28 41.8L57.2 25V15.7L66 12.4" />
            </g>

            {/* Original F logo preserved unchanged */}
            <g transform="translate(55 0)">
                {/* Soft ambient shadow */}
                <path d={letterPath} transform="translate(5.5 6.5)" fill="#18181B" fillOpacity="0.14" />

                {/* 3D extruded depth layers */}
                <path d={letterPath} transform="translate(3.5 4)" fill="url(#folio-f-depth)" />
                <path d={letterPath} transform="translate(1.8 2)" fill="#9F1239" />

                {/* Main front geometric F */}
                <path d={letterPath} fill="url(#folio-f-front)" />

                {/* Crisp top-left edge highlight for 3D bevel */}
                <path
                    d="M12.2 49.5L18 18.7C18.8 14.8 21.4 12.6 25 12.6H49.2"
                    stroke="#FFE4E6"
                    strokeOpacity="0.6"
                    strokeWidth="1"
                    strokeLinecap="round"
                />
            </g>
        </svg>
    );
}

export function BookOpenIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        </svg>
    );
}

export function PencilIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
        </svg>
    );
}

export function CpuIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <rect width="16" height="16" x="4" y="4" rx="2" />
            <rect width="6" height="6" x="9" y="9" rx="1" />
            <path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2" />
        </svg>
    );
}

export function FileUpIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
            <path d="M14 2v4a2 2 0 0 0 2 2h4" />
            <path d="M12 12v6" />
            <path d="m15 15-3-3-3 3" />
        </svg>
    );
}

export function FolderIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
        </svg>
    );
}

export function FolderPlusIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <path d="M12 10v6" />
            <path d="M9 13h6" />
            <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
        </svg>
    );
}

export function GitBranchIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <line x1="6" x2="6" y1="3" y2="15" />
            <circle cx="18" cy="6" r="3" />
            <circle cx="6" cy="18" r="3" />
            <path d="M18 9a9 9 0 0 1-9 9" />
        </svg>
    );
}

export function TagIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
            <circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />
        </svg>
    );
}

export function BellIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
    );
}

export function HelpCircleIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <circle cx="12" cy="12" r="10" />
            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
            <path d="M12 17h.01" />
        </svg>
    );
}

export function SearchIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
        </svg>
    );
}

export function PlusIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.85}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <path d="M5 12h14" />
            <path d="M12 5v14" />
        </svg>
    );
}

export function FileEditIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.65}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z" />
        </svg>
    );
}

export function MergeIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.65}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <rect x="8" y="3" width="12" height="14" rx="2" />
            <path d="M4 7v12a2 2 0 0 0 2 2h10" />
            <path d="M14 7v6" />
            <path d="M11 10h6" />
        </svg>
    );
}

export function CompareIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.65}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <rect x="3" y="4" width="8" height="16" rx="1.5" />
            <rect x="13" y="4" width="8" height="16" rx="1.5" />
            <path d="M7 9v2M17 9v2" />
        </svg>
    );
}

export function CompressIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.65}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <path d="m14 10 6-6m0 0h-4m4 0v4" />
            <path d="m10 14-6 6m0 0h4m-4 0v-4" />
            <path d="m10 10-6-6m0 0h4m-4 0v4" />
            <path d="m14 14 6 6m0 0h-4m4 0v-4" />
        </svg>
    );
}

export function ConvertIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.65}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
            <path d="m9 13 2 2 4-4" />
        </svg>
    );
}

export function OcrIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.65}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
            <path d="M7 10h10M7 14h6" />
        </svg>
    );
}

export function RedactIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.65}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
            <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
            <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
            <line x1="2" x2="22" y1="2" y2="22" />
        </svg>
    );
}

export function MultiToolIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.65}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <rect width="7" height="7" x="3" y="3" rx="1" />
            <rect width="7" height="7" x="14" y="3" rx="1" />
            <rect width="7" height="7" x="3" y="14" rx="1" />
            <path d="M17.5 14v7M14 17.5h7" />
        </svg>
    );
}

export function AwardIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.65}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <circle cx="12" cy="8" r="6" />
            <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
        </svg>
    );
}

export function ClockIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.65}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
        </svg>
    );
}

export function SignatureIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.65}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <path d="m21 17-2.156-1.868A.5.5 0 0 0 18 15.5v.5a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1c0-2.545-3.991-3.973-8.5-2a1 1 0 0 0-.5 1.8l.5.5" />
            <path d="M3 19h18" />
        </svg>
    );
}

export function UsersIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.65}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M19 8v6M22 11h-6" />
        </svg>
    );
}

export function LockKeyholeIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.65}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <rect width="18" height="12" x="3" y="8" rx="2" />
            <path d="M7 14h.01M12 14h.01M17 14h.01" />
        </svg>
    );
}

export function WatermarkIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.65}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <path d="m8 15 4-6m-1 6 4-6" />
        </svg>
    );
}

export function StampIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.65}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <path d="M5 22h14" />
            <path d="M19.27 13.73A2.5 2.5 0 0 0 17.5 13h-11A2.5 2.5 0 0 0 4 15.5V17a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1.5c0-.66-.26-1.3-.73-1.77Z" />
            <path d="M14 13V8.5C14 7 15 7 15 5a3 3 0 0 0-3-3c-1.66 0-3 1-3 3s1 2 1 3.5V13" />
        </svg>
    );
}

export function SanitizeIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.65}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <path d="M12 2v4" />
            <path d="M6 12h12" />
            <path d="m5 21 2-9h10l2 9Z" />
        </svg>
    );
}

export function LayersIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.65}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" />
            <path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" />
            <path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" />
        </svg>
    );
}

export function UnlockIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.65}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 9.9-1" />
        </svg>
    );
}

export function LockIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.65}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
    );
}

export function FileCheckIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.65}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
            <path d="M14 2v4a2 2 0 0 0 2 2h4" />
            <path d="m9 15 2 2 4-4" />
        </svg>
    );
}

export function ShieldCheckIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.65}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
            <path d="m9 12 2 2 4-4" />
        </svg>
    );
}

export function FileTextIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.65}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
            <path d="M14 2v4a2 2 0 0 0 2 2h4" />
            <path d="M10 9H8M16 13H8M16 17H8" />
        </svg>
    );
}

export function ListTreeIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.65}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
        </svg>
    );
}
