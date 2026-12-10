import type { ComponentType, SVGProps } from 'react';

import {
    AwardIcon,
    ClockIcon,
    CompareIcon,
    CompressIcon,
    ConvertIcon,
    FileCheckIcon,
    FileEditIcon,
    FileTextIcon,
    LayersIcon,
    ListTreeIcon,
    LockIcon,
    LockKeyholeIcon,
    MergeIcon,
    MultiToolIcon,
    OcrIcon,
    RedactIcon,
    SanitizeIcon,
    ShieldCheckIcon,
    SignatureIcon,
    StampIcon,
    UnlockIcon,
    UsersIcon,
    WatermarkIcon,
} from './Icons';

export interface PdfToolItem {
    id: string;
    label: string;
    icon: ComponentType<SVGProps<SVGSVGElement>>;
    supported: boolean;
    description: string;
}

export interface PdfToolCategory {
    title: string;
    items: PdfToolItem[];
}

export const PDF_TOOL_CATEGORIES: PdfToolCategory[] = [
    {
        title: 'RECOMMENDED',
        items: [
            {
                id: 'pdf-text-editor',
                label: 'PDF Text Editor',
                icon: FileEditIcon,
                supported: true,
                description: 'Extract PDF text or append a new text page directly to the PDF.',
            },
            {
                id: 'merge',
                label: 'Merge',
                icon: MergeIcon,
                supported: true,
                description: 'Combine 2 or more PDF files into a single PDF document.',
            },
            {
                id: 'split',
                label: 'Split',
                icon: LayersIcon,
                supported: true,
                description: 'Extract specific pages or page ranges (e.g. 1-3, 5) into a new PDF.',
            },
            {
                id: 'rotate',
                label: 'Rotate',
                icon: ClockIcon,
                supported: true,
                description: 'Rotate all pages in a PDF by 90°, 180°, or 270°.',
            },
            {
                id: 'compare',
                label: 'Compare',
                icon: CompareIcon,
                supported: true,
                description: 'Compare 2 PDF files and generate a line-by-line text diff report.',
            },
            {
                id: 'compress',
                label: 'Compress',
                icon: CompressIcon,
                supported: true,
                description: 'Optimize and compress PDF streams to reduce file size.',
            },
            {
                id: 'convert',
                label: 'Convert',
                icon: ConvertIcon,
                supported: true,
                description: 'Convert images (JPG/PNG/WebP) to PDF, convert image formats, or extract PDF text.',
            },
            {
                id: 'ocr',
                label: 'OCR / Cleanup scans',
                icon: OcrIcon,
                supported: true,
                description: 'Enhance scan contrast into a clean PDF or clean up extracted PDF text.',
            },
            {
                id: 'redact',
                label: 'Redact',
                icon: RedactIcon,
                supported: true,
                description: 'Mask sensitive comma-separated keywords across PDF page streams.',
            },
            {
                id: 'multi-tool',
                label: 'PDF Multi Tool',
                icon: MultiToolIcon,
                supported: true,
                description: 'Run compress + optional rotation + optional watermark in a single pipeline.',
            },
        ],
    },
    {
        title: 'SIGNING',
        items: [
            {
                id: 'sign-cert',
                label: 'Sign with Certificate',
                icon: AwardIcon,
                supported: true,
                description: 'Stamp a certificate signature seal and SHA fingerprint onto the PDF.',
            },
            {
                id: 'timestamp',
                label: 'Timestamp PDF',
                icon: ClockIcon,
                supported: true,
                description: 'Embed a UTC timestamp seal and document fingerprint.',
            },
            {
                id: 'sign',
                label: 'Sign',
                icon: SignatureIcon,
                supported: true,
                description: 'Add your signer name stamp and signature metadata to the PDF.',
            },
            {
                id: 'shared-signing',
                label: 'Shared Signing',
                icon: UsersIcon,
                supported: true,
                description: 'Record multiple signers and stamp a shared signing seal.',
            },
        ],
    },
    {
        title: 'DOCUMENT SECURITY',
        items: [
            {
                id: 'add-password',
                label: 'Add Password',
                icon: LockKeyholeIcon,
                supported: true,
                description: 'Encrypt the PDF with a password using standard PDF encryption.',
            },
            {
                id: 'add-watermark',
                label: 'Add Watermark',
                icon: WatermarkIcon,
                supported: true,
                description: 'Overlay watermark text across every page of the PDF.',
            },
            {
                id: 'add-stamp',
                label: 'Add Stamp to PDF',
                icon: StampIcon,
                supported: true,
                description: 'Add a top-right status stamp (e.g. APPROVED, CONFIDENTIAL) to every page.',
            },
            {
                id: 'sanitize',
                label: 'Sanitize',
                icon: SanitizeIcon,
                supported: true,
                description: 'Strip JavaScript, OpenAction, metadata, and tracking entries from the PDF.',
            },
            {
                id: 'flatten',
                label: 'Flatten',
                icon: LayersIcon,
                supported: true,
                description: 'Remove interactive AcroForm fields and page annotations.',
            },
            {
                id: 'unlock-forms',
                label: 'Unlock PDF Forms',
                icon: UnlockIcon,
                supported: true,
                description: 'Clear read-only flags on interactive AcroForm fields.',
            },
            {
                id: 'change-permissions',
                label: 'Change Permissions',
                icon: LockIcon,
                supported: true,
                description: 'Configure print and copy permissions with an owner password.',
            },
        ],
    },
    {
        title: 'VERIFICATION',
        items: [
            {
                id: 'get-info',
                label: 'Get ALL Info on PDF',
                icon: FileCheckIcon,
                supported: true,
                description: 'Inspect PDF version, page count, encryption status, and embedded metadata.',
            },
            {
                id: 'validate-signature',
                label: 'Validate PDF Signature',
                icon: ShieldCheckIcon,
                supported: true,
                description: 'Inspect AcroForm signature fields and Folio signature fingerprints.',
            },
        ],
    },
    {
        title: 'DOCUMENT REVIEW',
        items: [
            {
                id: 'change-metadata',
                label: 'Change Metadata',
                icon: FileTextIcon,
                supported: true,
                description: 'Update Title, Author, Subject, and Keywords metadata inside a PDF.',
            },
            {
                id: 'edit-toc',
                label: 'Edit Table of Contents',
                icon: ListTreeIcon,
                supported: true,
                description: 'Write PDF Outlines/Bookmarks (e.g. Introduction:1, Chapter 1:2).',
            },
        ],
    },
];
