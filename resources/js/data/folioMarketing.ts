export type MarketingLang = 'en' | 'id';

export interface HeroSlide {
    id: string;
    title: string;
    subtitle: string;
    badge: string;
    activeTool: string;
    image: string;
    items: { name: string; meta: string }[];
}

export interface BlogArticle {
    slug: string;
    title: string;
    excerpt: string;
    date: string;
    readTime: string;
    author: string;
    authorRole: string;
    tags: string[];
    featured?: boolean;
    sections: {
        id: string;
        heading: string;
        paragraphs: string[];
        bullets?: string[];
    }[];
}

export interface DocSection {
    group: string;
    items: {
        slug: string;
        title: string;
    }[];
}

export interface DocArticle {
    slug: string;
    title: string;
    subtitle: string;
    sections: {
        heading: string;
        paragraphs: string[];
        bullets?: string[];
    }[];
    nextSlug?: string;
    nextTitle?: string;
}

export const HERO_SLIDES: HeroSlide[] = [
    {
        id: 'workspace',
        title: 'Own Your Documents',
        subtitle: 'Fast, private PDF & document studio with 25+ tools built in.',
        badge: 'Folio Studio',
        activeTool: 'PDF Library & Quick Actions',
        image: '/images/folio-studio-preview.png',
        items: [
            { name: 'Pertemuan1.pdf', meta: '2.2 MB · Ready' },
            { name: 'Contract_Signed.pdf', meta: '1.4 MB · Verified' },
            { name: 'Annual_Report.pdf', meta: '4.8 MB · Compressed' },
            { name: 'Lecture_Notes.pdf', meta: '980 KB · OCR Done' },
        ],
    },
    {
        id: 'tools',
        title: '25+ PDF Tools Included',
        subtitle: 'Convert images & PDFs, merge, split, compress, OCR, redact, and more.',
        badge: 'Convert & Tools',
        activeTool: 'Recommended Tools',
        image: '/images/folio-convert-preview.png',
        items: [
            { name: 'Merge PDFs', meta: 'Combine unlimited files' },
            { name: 'Compress PDF', meta: 'Shrink size up to 80%' },
            { name: 'PDF Text Editor', meta: 'Extract or append text' },
            { name: 'OCR / Cleanup Scans', meta: 'Searchable scanned PDFs' },
        ],
    },
    {
        id: 'compress',
        title: 'Optimize & Compress PDFs',
        subtitle: 'Optimize and compress PDF streams cleanly to shrink heavy file sizes.',
        badge: 'Compress PDF',
        activeTool: 'Compress',
        image: '/images/folio-compress-preview.png',
        items: [
            { name: 'Compress Streams', meta: 'Smaller file sizes fast' },
            { name: 'Zero Quality Loss', meta: 'Clean readable output' },
            { name: 'Batch Processing', meta: 'Drop multiple files' },
            { name: '1-Hour Auto-Delete', meta: 'Private by default' },
        ],
    },
    {
        id: 'merge',
        title: 'Combine & Merge PDFs',
        subtitle: 'Combine 2 or more PDF files into a single, organized PDF document.',
        badge: 'Merge PDFs',
        activeTool: 'Merge',
        image: '/images/folio-merge-preview.png',
        items: [
            { name: 'Drag & Reorder', meta: 'From PDF Library' },
            { name: 'Unlimited Files', meta: 'Fast local merge' },
            { name: 'Clean Output', meta: 'Zero watermarks' },
            { name: 'Instant Download', meta: '1-Hour Auto-Delete' },
        ],
    },
    {
        id: 'text-editor',
        title: 'Built-in PDF Text Editor',
        subtitle: 'Extract PDF text or append a new text page directly to any PDF.',
        badge: 'PDF Text Editor',
        activeTool: 'PDF Text Editor',
        image: '/images/folio-text-editor-preview.png',
        items: [
            { name: 'Extract Text', meta: 'One-click text export' },
            { name: 'Append Pages', meta: 'Add custom text pages' },
            { name: 'Clean Formatting', meta: 'Ready to share' },
            { name: '1-Hour Auto-Delete', meta: 'Private by default' },
        ],
    },
    {
        id: 'redact',
        title: 'Redact Sensitive Info',
        subtitle: 'Mask sensitive comma-separated keywords permanently across PDF page streams.',
        badge: 'Redact PDF',
        activeTool: 'Redact',
        image: '/images/folio-redact-preview.png',
        items: [
            { name: 'Keyword Masking', meta: 'Multi-term redaction' },
            { name: 'Permanent Removal', meta: 'Safe external sharing' },
            { name: 'Stream-Level Scrub', meta: 'No hidden text left' },
            { name: '1-Hour Auto-Delete', meta: 'Private by default' },
        ],
    },
    {
        id: 'security',
        title: 'Sign & Protect PDFs',
        subtitle: 'Stamp a certificate signature seal and SHA fingerprint onto any PDF.',
        badge: 'Sign with Certificate',
        activeTool: 'Document Security & Signing',
        image: '/images/folio-sign-preview.png',
        items: [
            { name: 'Sign with Certificate', meta: 'Cryptographic PDF sig' },
            { name: 'Add Password', meta: 'AES-256 encryption' },
            { name: 'Redact Content', meta: 'Permanent removal' },
            { name: 'Validate Signature', meta: 'Instant integrity check' },
        ],
    },
    {
        id: 'watermark',
        title: 'Watermark & Brand PDFs',
        subtitle: 'Overlay custom watermark text cleanly across every page of your PDF.',
        badge: 'Add Watermark',
        activeTool: 'Add Watermark',
        image: '/images/folio-watermark-preview.png',
        items: [
            { name: 'Custom Text Overlay', meta: 'Across every page' },
            { name: 'Draft & Confidential', meta: 'Instant document stamp' },
            { name: 'Clean Vector Output', meta: 'Crisp at any zoom' },
            { name: '1-Hour Auto-Delete', meta: 'Private by default' },
        ],
    },
    {
        id: 'password',
        title: 'Encrypt & Lock PDFs',
        subtitle: 'Encrypt your PDF with a password using standard PDF encryption.',
        badge: 'Add Password',
        activeTool: 'Add Password',
        image: '/images/folio-password-preview.png',
        items: [
            { name: 'Password Lock', meta: 'Standard PDF encryption' },
            { name: 'Zero Cloud Storage', meta: 'Processed privately' },
            { name: 'Instant Download', meta: 'No watermarks' },
            { name: '1-Hour Auto-Delete', meta: 'Private by default' },
        ],
    },
    {
        id: 'reader',
        title: 'Built-in PDF Reader',
        subtitle: 'Select or upload any file in your PDF Library to preview it cleanly.',
        badge: 'PDF Reader',
        activeTool: 'Document Review',
        image: '/images/folio-reader-preview.png',
        items: [
            { name: 'PDF Reader & Preview', meta: 'Crisp multi-page view' },
            { name: 'Edit Table of Contents', meta: 'Organize bookmarks' },
            { name: 'Change Metadata', meta: 'Title, author & tags' },
            { name: 'Compare PDFs', meta: 'Spot visual diffs' },
        ],
    },
];

export const BLOG_ARTICLES: BlogArticle[] = [
    {
        slug: 'folio-is-back-25-pdf-tools-in-one-private-studio',
        title: 'Folio 1.0: 25+ PDF Tools in One Fast, Private Studio',
        excerpt:
            'Folio brings merging, splitting, compressing, OCR, redaction, and digital signing together in a clean workspace with 1-hour auto-delete.',
        date: 'Dec 07, 2026',
        readTime: '3 min read',
        author: 'Folio Team',
        authorRole: 'Core Engineering',
        tags: ['Blog', 'Updates', 'Milestone'],
        featured: true,
        sections: [
            {
                id: 'why-folio-matters',
                heading: 'Why Folio Still Matters',
                paragraphs: [
                    'Most online PDF tools clutter your screen with ads, lock basic features behind paywalls, or force you to upload sensitive documents without clear retention guarantees.',
                    'Folio was built around a simple principle: a fast, private PDF and document studio that gives you every essential tool without watermarks, trackers, or friction.',
                ],
                bullets: [
                    '25+ built-in PDF tools — from Merge, Split, and Compress to OCR, Redact, and Certificate Signing.',
                    '1-Hour Auto-Delete — uploaded and output files are wiped automatically.',
                    'Private & Ad-Free — no popups, no tracking pixels, and zero watermarks.',
                ],
            },
            {
                id: 'whats-inside-studio',
                heading: 'What Is Inside the Studio',
                paragraphs: [
                    'Whether you need to quickly combine lecture slides, compress a report for email, or cryptographically sign a contract, Folio keeps everything organized in one dual-pane workspace.',
                    'Press Cmd/Ctrl+K anywhere in the studio to jump straight to any of the 25 tools using the Omnibar.',
                ],
                bullets: [
                    'PDF Reader & Text Editor for instant previewing and text extraction.',
                    'Document Security suite with Add Password, Watermark, Sanitize, and Flatten.',
                    'Verification & Review tools including Get ALL Info, Validate Signature, and Edit Table of Contents.',
                ],
            },
            {
                id: 'whats-next',
                heading: 'What We Are Focusing On Next',
                paragraphs: [
                    'We are continuing to refine batch folder processing, faster OCR pipelines, and smoother keyboard-first workflows across the entire studio.',
                ],
            },
        ],
    },
    {
        slug: 'how-1-hour-auto-delete-keeps-your-pdfs-private',
        title: 'How 1-Hour Auto-Delete Keeps Your PDFs Private',
        excerpt:
            'Learn how Folio handles temporary document jobs, why we enforce strict automatic cleanup, and how your files stay under your control.',
        date: 'Nov 28, 2026',
        readTime: '2 min read',
        author: 'Folio Team',
        authorRole: 'Security & Privacy',
        tags: ['Blog', 'Engineering'],
        sections: [
            {
                id: 'privacy-by-default',
                heading: 'Privacy by Default',
                paragraphs: [
                    'Every PDF you process—whether a bank statement, contract, or university assignment—deserves strict lifecycle hygiene. Folio automatically purges temporary uploaded and generated files after 1 hour.',
                ],
                bullets: [
                    'Automatic scheduled cleanup every hour.',
                    'One-click manual delete from your Recent Outputs list at any time.',
                    'No third-party analytics or document indexing.',
                ],
            },
        ],
    },
    {
        slug: 'signing-and-validating-pdfs-with-certificates',
        title: 'Signing and Validating PDFs with Digital Certificates',
        excerpt:
            'A quick guide to using Folio’s Sign with Certificate, Timestamp PDF, and Validate Signature tools for trustworthy documents.',
        date: 'Nov 19, 2026',
        readTime: '4 min read',
        author: 'Folio Team',
        authorRole: 'Product Guide',
        tags: ['Blog', 'Updates'],
        sections: [
            {
                id: 'beyond-visual-signatures',
                heading: 'Beyond Visual Signatures',
                paragraphs: [
                    'Drawing a signature image on a PDF is convenient, but cryptographic certificate signing proves both who signed the document and that it has not been altered since.',
                ],
                bullets: [
                    'Use Sign with Certificate to embed a verifiable cryptographic signature.',
                    'Add a trusted Timestamp PDF proof for long-term validity.',
                    'Verify any incoming PDF with Validate PDF Signature in one click.',
                ],
            },
        ],
    },
    {
        slug: 'mastering-ocr-and-redact-for-clean-documents',
        title: 'Mastering OCR & Redact for Clean, Shareable Documents',
        excerpt:
            'Turn scanned pages into searchable PDFs and permanently scrub sensitive text before sharing files externally.',
        date: 'Nov 08, 2026',
        readTime: '3 min read',
        author: 'Folio Team',
        authorRole: 'Workflow Tips',
        tags: ['Blog', 'Engineering', 'Updates'],
        sections: [
            {
                id: 'searchable-scans',
                heading: 'Making Scans Searchable & Safe',
                paragraphs: [
                    'Scanned PDFs are often just flat images. Folio’s OCR / Cleanup scans tool extracts selectable text, while Redact permanently removes confidential fields rather than merely covering them with a black box.',
                ],
            },
        ],
    },
];

export const DOC_SECTIONS: DocSection[] = [
    {
        group: 'GETTING STARTED',
        items: [
            { slug: '01-what-is-folio', title: 'What is Folio?' },
            { slug: '02-quick-start', title: 'Quick Start & Sign Up' },
            { slug: '03-omnibar-shortcuts', title: 'Omnibar & Shortcuts' },
        ],
    },
    {
        group: 'CORE PDF TOOLS',
        items: [
            { slug: '04-merge-split-compress', title: 'Merge, Split & Compress' },
            { slug: '05-pdf-text-editor-ocr', title: 'PDF Text Editor & OCR' },
            { slug: '06-reader-and-library', title: 'PDF Reader & Library' },
        ],
    },
    {
        group: 'SECURITY & PRIVACY',
        items: [
            { slug: '07-signing-and-certificates', title: 'Signing & Certificates' },
            { slug: '08-passwords-and-redaction', title: 'Passwords, Watermark & Redact' },
            { slug: '09-auto-delete-privacy', title: '1-Hour Auto-Delete' },
        ],
    },
];

export const DOC_ARTICLES: Record<string, DocArticle> = {
    '01-what-is-folio': {
        slug: '01-what-is-folio',
        title: 'What is Folio?',
        subtitle: 'A fast, private PDF & document studio built for everyday workflows.',
        sections: [
            {
                heading: 'Overview',
                paragraphs: [
                    'Folio is a unified PDF & document workspace powered by a high-speed Rust backend and a clean, distraction-free React interface. Instead of juggling dozens of ad-heavy websites, Folio puts 25+ PDF tools in one place.',
                ],
                bullets: [
                    'Recommended Tools: PDF Text Editor, Merge, Split, Rotate, Compare, Compress, Convert, OCR, Redact, and PDF Multi Tool.',
                    'Signing & Security: Sign with Certificate, Timestamp PDF, Add Password, Watermark, Stamp, Sanitize, Flatten, and Unlock Forms.',
                    'Verification & Review: Get ALL Info, Validate Signature, Change Metadata, and Edit Table of Contents.',
                ],
            },
            {
                heading: 'Built for Privacy',
                paragraphs: [
                    'Folio is completely ad-free, adds zero watermarks to your exports, and automatically deletes uploaded and output files after 1 hour.',
                ],
            },
        ],
        nextSlug: '02-quick-start',
        nextTitle: 'Quick Start & Sign Up',
    },
    '02-quick-start': {
        slug: '02-quick-start',
        title: 'Quick Start & Sign Up',
        subtitle: 'Create your free Folio account or jump straight into the Studio.',
        sections: [
            {
                heading: 'Create Your Account',
                paragraphs: [
                    'Click Sign up in the navigation bar to create your free workspace account. Signing in lets you keep track of your recent document jobs and preferences across sessions.',
                ],
            },
            {
                heading: 'Drop Files Anywhere',
                paragraphs: [
                    'Inside the Folio Studio, drag and drop one or more PDFs or images directly onto the canvas, or click Process a folder to batch-handle multiple files.',
                ],
            },
        ],
        nextSlug: '03-omnibar-shortcuts',
        nextTitle: 'Omnibar & Shortcuts',
    },
    '03-omnibar-shortcuts': {
        slug: '03-omnibar-shortcuts',
        title: 'Omnibar & Shortcuts',
        subtitle: 'Navigate all 25 PDF tools in milliseconds without touching your mouse.',
        sections: [
            {
                heading: 'Using the Omnibar',
                paragraphs: [
                    'Press Cmd+K (macOS) or Ctrl+K (Windows/Linux) at any time inside Folio Studio to search across all 25 tools by name or description.',
                ],
            },
        ],
        nextSlug: '04-merge-split-compress',
        nextTitle: 'Merge, Split & Compress',
    },
    '04-merge-split-compress': {
        slug: '04-merge-split-compress',
        title: 'Merge, Split & Compress',
        subtitle: 'Organize pages and optimize PDF file sizes effortlessly.',
        sections: [
            {
                heading: 'Core File Operations',
                paragraphs: [
                    'Combine multiple PDFs into one clean document with Merge, extract specific page ranges with Split, or shrink heavy PDFs for email and portals with Compress.',
                ],
            },
        ],
        nextSlug: '05-pdf-text-editor-ocr',
        nextTitle: 'PDF Text Editor & OCR',
    },
    '05-pdf-text-editor-ocr': {
        slug: '05-pdf-text-editor-ocr',
        title: 'PDF Text Editor & OCR',
        subtitle: 'Extract text, append new pages, and make scanned PDFs searchable.',
        sections: [
            {
                heading: 'Text & Scans',
                paragraphs: [
                    'Use PDF Text Editor to extract raw text or append a new text page directly to an existing PDF. For scanned documents, run OCR / Cleanup scans to recognize text.',
                ],
            },
        ],
        nextSlug: '06-reader-and-library',
        nextTitle: 'PDF Reader & Library',
    },
    '06-reader-and-library': {
        slug: '06-reader-and-library',
        title: 'PDF Reader & Library',
        subtitle: 'Browse local PDFs and preview documents in a crisp reader pane.',
        sections: [
            {
                heading: 'Library & Reader Mode',
                paragraphs: [
                    'Folio keeps your active PDF Library in the left sidebar and provides a dedicated PDF Reader mode for distraction-free reading and inspection.',
                ],
            },
        ],
        nextSlug: '07-signing-and-certificates',
        nextTitle: 'Signing & Certificates',
    },
    '07-signing-and-certificates': {
        slug: '07-signing-and-certificates',
        title: 'Signing & Certificates',
        subtitle: 'Cryptographic PDF signing, timestamps, and signature validation.',
        sections: [
            {
                heading: 'Trustworthy Documents',
                paragraphs: [
                    'Sign contracts with Sign with Certificate, add verifiable time proofs with Timestamp PDF, or check incoming files using Validate PDF Signature.',
                ],
            },
        ],
        nextSlug: '08-passwords-and-redaction',
        nextTitle: 'Passwords, Watermark & Redact',
    },
    '08-passwords-and-redaction': {
        slug: '08-passwords-and-redaction',
        title: 'Passwords, Watermark & Redact',
        subtitle: 'Lock down confidential documents before sharing.',
        sections: [
            {
                heading: 'Document Security Suite',
                paragraphs: [
                    'Protect files with Add Password, brand drafts with Add Watermark or Add Stamp, strip hidden metadata with Sanitize, or permanently remove sensitive text with Redact.',
                ],
            },
        ],
        nextSlug: '09-auto-delete-privacy',
        nextTitle: '1-Hour Auto-Delete',
    },
    '09-auto-delete-privacy': {
        slug: '09-auto-delete-privacy',
        title: '1-Hour Auto-Delete',
        subtitle: 'How Folio ensures your files never linger.',
        sections: [
            {
                heading: 'Automatic File Cleanup',
                paragraphs: [
                    'All uploaded and processed files are automatically purged after 1 hour. You can also delete any output immediately from the Recent Outputs panel.',
                ],
            },
        ],
    },
};
