import { Head, Link, router, usePage } from '@inertiajs/react';
import { type ChangeEvent, type DragEvent, useEffect, useMemo, useRef, useState } from 'react';

import {
    BellIcon,
    BookOpenIcon,
    ClockIcon,
    CpuIcon,
    FileTextIcon,
    FileUpIcon,
    FolioLogo,
    FolderIcon,
    FolderPlusIcon,
    GitBranchIcon,
    HelpCircleIcon,
    LayersIcon,
    PencilIcon,
    PlusIcon,
    SearchIcon,
    ShieldCheckIcon,
    TagIcon,
} from '../components/stirling/Icons';
import { type Locale, TRANSLATIONS } from '../components/stirling/i18n';
import { deleteLibraryFile, loadLibraryFiles, saveLibraryFiles } from '../components/stirling/libraryStorage';
import { PDF_TOOL_CATEGORIES, type PdfToolItem } from '../components/stirling/tools';

interface LocalFileItem {
    id: string;
    name: string;
    size: number;
    file: File;
}

interface DocumentJobRecord {
    id: number;
    tool: string;
    status: string;
    original_names: string;
    output_filename: string | null;
    input_bytes: number;
    output_bytes: number | null;
    result_summary: string | null;
    error_message: string | null;
    created_at: string;
}

interface AuthUser {
    id: number;
    name: string;
    email: string;
}

interface Props {
    recent_jobs?: DocumentJobRecord[];
    initial_mode?: 'workspace' | 'reader' | 'history';
    initial_tool?: string | null;
}

const QUICK_ACTION_IDS = ['merge', 'compress', 'convert', 'add-password'] as const;

function formatBytes(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getXsrfToken(): string {
    if (typeof document === 'undefined') return '';
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : '';
}

function parseSummary(raw: string | null): Record<string, unknown> | null {
    if (!raw) return null;
    try {
        return JSON.parse(raw) as Record<string, unknown>;
    } catch {
        return null;
    }
}

function formatSummaryValue(value: unknown): string {
    if (value === null || value === undefined) return '—';
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
        return String(value);
    }
    return JSON.stringify(value);
}

export default function Welcome({ recent_jobs = [], initial_mode = 'workspace', initial_tool = null }: Props) {
    const { auth } = usePage<{ auth?: { user?: AuthUser | null } }>().props;
    const currentUser = auth?.user ?? null;

    const [locale, setLocale] = useState<Locale>(() => {
        if (typeof window !== 'undefined') {
            const saved = window.localStorage.getItem('folio-locale');
            if (saved === 'en' || saved === 'id') return saved;
        }
        return 'id';
    });
    const t = TRANSLATIONS[locale];

    function changeLocale(next: Locale) {
        setLocale(next);
        if (typeof window !== 'undefined') {
            window.localStorage.setItem('folio-locale', next);
        }
    }

    function getToolLabel(tool: PdfToolItem): string {
        return t.toolLabels[tool.id] ?? tool.label;
    }

    function getToolDesc(tool: PdfToolItem): string {
        return t.toolDescriptions[tool.id] ?? tool.description;
    }

    const allTools = useMemo(() => PDF_TOOL_CATEGORIES.flatMap((category) => category.items), []);

    const [files, setFiles] = useState<LocalFileItem[]>([]);
    const [toolInputIds, setToolInputIds] = useState<string[]>([]);
    const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
    const [isToolDragging, setIsToolDragging] = useState(false);
    const [activeTool, setActiveTool] = useState<PdfToolItem | null>(() =>
        initial_tool ? (allTools.find((item) => item.id === initial_tool) ?? null) : null,
    );
    const [railMode, setRailMode] = useState<'workspace' | 'reader' | 'history'>(initial_mode);

    useEffect(() => {
        setRailMode(initial_mode);
        setActiveTool(initial_tool ? (allTools.find((item) => item.id === initial_tool) ?? null) : null);
    }, [allTools, initial_mode, initial_tool]);
    const [openPopover, setOpenPopover] = useState<'notifications' | 'help' | 'user' | null>(null);
    const [mobileDrawer, setMobileDrawer] = useState<'library' | 'tools' | null>(null);
    const [jobs, setJobs] = useState<DocumentJobRecord[]>(recent_jobs);

    useEffect(() => {
        setJobs(recent_jobs);
    }, [recent_jobs]);
    const [latestResult, setLatestResult] = useState<DocumentJobRecord | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [pendingDeleteJob, setPendingDeleteJob] = useState<DocumentJobRecord | null>(null);
    const [isDeletingJob, setIsDeletingJob] = useState(false);
    const [toastAlert, setToastAlert] = useState<{ title: string; detail: string } | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    // Tool-specific options
    const [splitPages, setSplitPages] = useState('1');
    const [rotateAngle, setRotateAngle] = useState('90');
    const [targetFormat, setTargetFormat] = useState('pdf');
    const [metaTitle, setMetaTitle] = useState('');
    const [metaAuthor, setMetaAuthor] = useState('');
    const [metaSubject, setMetaSubject] = useState('');
    const [metaKeywords, setMetaKeywords] = useState('');
    const [editorText, setEditorText] = useState('');
    const [redactKeywords, setRedactKeywords] = useState('');
    const [pdfPassword, setPdfPassword] = useState('');
    const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
    const [signerName, setSignerName] = useState('Folio User');
    const [tocSpec, setTocSpec] = useState('Introduction:1');
    const [allowPrint, setAllowPrint] = useState(true);
    const [allowCopy, setAllowCopy] = useState(true);

    // Search & filter UI state
    const [globalQuery, setGlobalQuery] = useState('');
    const [toolFilterOpen, setToolFilterOpen] = useState(false);
    const [toolFilter, setToolFilter] = useState('');
    const [libraryFilterOpen, setLibraryFilterOpen] = useState(false);
    const [libraryFilter, setLibraryFilter] = useState('');

    const fileInputRef = useRef<HTMLInputElement>(null);
    const folderInputRef = useRef<HTMLInputElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        let active = true;
        void loadLibraryFiles().then((stored) => {
            if (!active || stored.length === 0) return;
            const restored: LocalFileItem[] = stored.map((item) => ({
                id: item.id,
                name: item.name,
                size: item.size,
                file: new File([item.blob], item.name, { type: item.type || 'application/pdf' }),
            }));
            setFiles(restored);
            setSelectedFileId((prev) => prev ?? restored[0].id);
        });
        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        if (!toastAlert) return;
        const timer = window.setTimeout(() => setToastAlert(null), 4000);
        return () => window.clearTimeout(timer);
    }, [toastAlert]);

    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                searchInputRef.current?.focus();
            } else if (event.key === 'Escape') {
                setOpenPopover(null);
                setGlobalQuery('');
                if (!isDeletingJob) {
                    setPendingDeleteJob(null);
                }
            }
        }
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const quickTools = useMemo(
        () =>
            QUICK_ACTION_IDS.map((id) => allTools.find((t) => t.id === id)).filter((t): t is PdfToolItem => Boolean(t)),
        [allTools],
    );

    const filteredCategories = useMemo(() => {
        const query = toolFilter.trim().toLowerCase();
        if (!query) return PDF_TOOL_CATEGORIES;
        return PDF_TOOL_CATEGORIES.map((category) => ({
            ...category,
            items: category.items.filter(
                (item) =>
                    item.label.toLowerCase().includes(query) ||
                    (t.toolLabels[item.id]?.toLowerCase().includes(query) ?? false),
            ),
        })).filter((category) => category.items.length > 0);
    }, [toolFilter, t.toolLabels]);

    const globalMatches = useMemo(() => {
        const query = globalQuery.trim().toLowerCase();
        if (!query) return [];
        return allTools.filter(
            (item) =>
                item.label.toLowerCase().includes(query) ||
                (t.toolLabels[item.id]?.toLowerCase().includes(query) ?? false),
        );
    }, [allTools, globalQuery, t.toolLabels]);

    const visibleFiles = useMemo(() => {
        const query = libraryFilter.trim().toLowerCase();
        if (!query) return files;
        return files.filter((file) => file.name.toLowerCase().includes(query));
    }, [files, libraryFilter]);

    function appendFiles(fileList: FileList | null, attachToTool = false) {
        if (!fileList || fileList.length === 0) return;

        const baseTime = Date.now();
        const next: LocalFileItem[] = Array.from(fileList).map((file, index) => ({
            id: `${baseTime}-${index}-${file.name}`,
            name: file.name,
            size: file.size,
            file,
        }));

        setFiles((prev) => [...prev, ...next]);
        setSelectedFileId(next[0].id);
        if (attachToTool) {
            setToolInputIds((prev) => [...prev, ...next.map((item) => item.id)]);
        }
        void saveLibraryFiles(
            next.map((item, index) => ({
                id: item.id,
                name: item.name,
                size: item.size,
                type: item.file.type || 'application/pdf',
                blob: item.file,
                addedAt: baseTime + index,
            })),
        );
        setErrorMessage(null);
    }

    function handleFilesPicked(event: ChangeEvent<HTMLInputElement>) {
        appendFiles(event.target.files, Boolean(activeTool));
        event.target.value = '';
    }

    function handleDrop(event: DragEvent<HTMLElement>) {
        event.preventDefault();
        setIsDragging(false);
        const libraryId = event.dataTransfer.getData('application/x-folio-file-id');
        if (libraryId) {
            if (activeTool) {
                setToolInputIds((prev) => (prev.includes(libraryId) ? prev : [...prev, libraryId]));
            }
            return;
        }
        appendFiles(event.dataTransfer.files, Boolean(activeTool));
    }

    function handleToolDrop(event: DragEvent<HTMLDivElement>) {
        event.preventDefault();
        event.stopPropagation();
        setIsToolDragging(false);
        const libraryId = event.dataTransfer.getData('application/x-folio-file-id');
        if (libraryId) {
            setToolInputIds((prev) => (prev.includes(libraryId) ? prev : [...prev, libraryId]));
            setErrorMessage(null);
            return;
        }
        appendFiles(event.dataTransfer.files, true);
    }

    function handleRemoveFile(id: string) {
        setFiles((prev) => prev.filter((item) => item.id !== id));
        setToolInputIds((prev) => prev.filter((itemId) => itemId !== id));
        void deleteLibraryFile(id);
        if (selectedFileId === id) {
            setSelectedFileId(null);
        }
    }

    function handleRemoveToolInput(id: string) {
        setToolInputIds((prev) => prev.filter((itemId) => itemId !== id));
    }

    const toolInputFiles = useMemo(
        () =>
            toolInputIds
                .map((id) => files.find((item) => item.id === id))
                .filter((item): item is LocalFileItem => Boolean(item)),
        [files, toolInputIds],
    );

    function navigateTo(url: string, mode: 'workspace' | 'reader' | 'history', tool: PdfToolItem | null) {
        setRailMode(mode);
        setActiveTool(tool);
        setOpenPopover(null);
        router.visit(url, {
            preserveState: true,
            preserveScroll: true,
        });
    }

    function selectTool(tool: PdfToolItem) {
        setLatestResult(null);
        setErrorMessage(null);
        navigateTo(`/tools/${tool.id}`, 'workspace', tool);
    }

    const selectedFile = useMemo(
        () => files.find((item) => item.id === selectedFileId) ?? files[0] ?? null,
        [files, selectedFileId],
    );

    const previewUrl = useMemo(() => {
        if (!selectedFile) return null;
        return URL.createObjectURL(selectedFile.file);
    }, [selectedFile]);

    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    async function handleRunTool() {
        if (!activeTool) return;
        if (toolInputFiles.length === 0) {
            setErrorMessage(t.errNoFile);
            return;
        }

        setIsProcessing(true);
        setErrorMessage(null);
        setLatestResult(null);

        const formData = new FormData();
        formData.append('tool', activeTool.id);
        for (const item of toolInputFiles) {
            formData.append('files[]', item.file, item.name);
        }

        if (activeTool.id === 'split') {
            formData.append('pages', splitPages);
        } else if (activeTool.id === 'rotate') {
            formData.append('angle', rotateAngle);
        } else if (activeTool.id === 'convert') {
            formData.append('target_format', targetFormat);
        } else if (activeTool.id === 'change-metadata') {
            if (metaTitle) formData.append('title', metaTitle);
            if (metaAuthor) formData.append('author', metaAuthor);
            if (metaSubject) formData.append('subject', metaSubject);
            if (metaKeywords) formData.append('keywords', metaKeywords);
        } else if (activeTool.id === 'pdf-text-editor') {
            if (editorText) formData.append('text', editorText);
        } else if (activeTool.id === 'redact') {
            if (redactKeywords) formData.append('keywords', redactKeywords);
        } else if (activeTool.id === 'multi-tool') {
            formData.append('angle', rotateAngle);
            if (watermarkText) formData.append('watermark', watermarkText);
        } else if (
            activeTool.id === 'sign' ||
            activeTool.id === 'sign-cert' ||
            activeTool.id === 'timestamp' ||
            activeTool.id === 'shared-signing'
        ) {
            if (signerName) formData.append('signer', signerName);
        } else if (activeTool.id === 'add-password') {
            if (pdfPassword) formData.append('password', pdfPassword);
        } else if (activeTool.id === 'add-watermark' || activeTool.id === 'add-stamp') {
            if (watermarkText) formData.append('watermark', watermarkText);
        } else if (activeTool.id === 'change-permissions') {
            if (pdfPassword) formData.append('password', pdfPassword);
            formData.append('allow_print', allowPrint ? '1' : '0');
            formData.append('allow_copy', allowCopy ? '1' : '0');
        } else if (activeTool.id === 'edit-toc') {
            if (tocSpec) formData.append('toc', tocSpec);
        }

        try {
            const response = await fetch('/jobs', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'X-XSRF-TOKEN': getXsrfToken(),
                },
                body: formData,
            });

            const payload = (await response.json()) as DocumentJobRecord & {
                message?: string;
                errors?: Record<string, string[]>;
            };

            if (!response.ok) {
                const msg =
                    payload.error_message ||
                    payload.message ||
                    Object.values(payload.errors ?? {})
                        .flat()
                        .join(', ') ||
                    'Processing failed.';
                setErrorMessage(msg);
                return;
            }

            let jobRecord: DocumentJobRecord = payload;
            let attempts = 0;
            for (
                let i = attempts;
                i < 150 && (jobRecord.status === 'processing' || jobRecord.status === 'queued');
                i += 1
            ) {
                await new Promise((resolve) => window.setTimeout(resolve, 600));
                const poll = await fetch(`/jobs/${jobRecord.id}`, {
                    headers: { Accept: 'application/json' },
                });
                if (!poll.ok) {
                    setErrorMessage('Failed to check job status.');
                    return;
                }
                jobRecord = (await poll.json()) as DocumentJobRecord;
            }

            if (jobRecord.status === 'processing' || jobRecord.status === 'queued') {
                setErrorMessage('Processing is taking longer than expected. Check History in a moment.');
                return;
            }

            if (jobRecord.status === 'failed') {
                setErrorMessage(jobRecord.error_message || 'Processing failed.');
                return;
            }

            setLatestResult(jobRecord);
            setJobs((prev) => [jobRecord, ...prev.filter((j) => j.id !== jobRecord.id)]);
        } catch {
            setErrorMessage(t.errNetwork);
        } finally {
            setIsProcessing(false);
        }
    }

    async function handleConfirmDeleteJob() {
        if (!pendingDeleteJob) return;
        const targetId = pendingDeleteJob.id;
        const deletedName = pendingDeleteJob.output_filename ?? pendingDeleteJob.original_names;
        setIsDeletingJob(true);
        try {
            const response = await fetch(`/jobs/${targetId}`, {
                method: 'DELETE',
                credentials: 'same-origin',
                headers: {
                    Accept: 'application/json',
                    'X-XSRF-TOKEN': getXsrfToken(),
                },
            });
            if (!response.ok) {
                throw new Error(`Delete failed (${response.status})`);
            }
            setJobs((prev) => prev.filter((job) => job.id !== targetId));
            if (latestResult?.id === targetId) {
                setLatestResult(null);
            }
            setPendingDeleteJob(null);
            setToastAlert({
                title: t.toastDeletedTitle,
                detail: `${deletedName} ${t.toastDeletedDetail}`,
            });
            router.reload({ only: ['recent_jobs'] });
        } catch {
            setErrorMessage(t.errDelete);
        } finally {
            setIsDeletingJob(false);
        }
    }

    const parsedSummary = parseSummary(latestResult?.result_summary ?? null);

    const pageTitle =
        railMode === 'reader'
            ? `${t.readerTitle} — Folio`
            : railMode === 'history'
              ? `${t.processorHistory} — Folio`
              : activeTool
                ? `${getToolLabel(activeTool)} — Folio`
                : 'Folio — PDF & Document Studio';

    return (
        <>
            <Head title={pageTitle} />

            <input ref={fileInputRef} type="file" multiple className="hidden" onChange={handleFilesPicked} />
            <input
                ref={folderInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={handleFilesPicked}
                {...({ webkitdirectory: '' } as Record<string, string>)}
            />

            <div className="folio-studio flex h-screen w-screen overflow-hidden bg-[#F4F3EF] text-zinc-900 select-none">
                {/* 1. Material Design 3 Navigation Rail */}
                <aside
                    aria-label="Primary navigation"
                    className="relative z-30 flex w-12 shrink-0 flex-col items-center justify-between border-r border-zinc-200/80 bg-[#FFFFFF] py-3 sm:w-16 sm:py-3.5"
                >
                    <div className="flex flex-col items-center gap-1.5">
                        <Link
                            href="/"
                            className="mb-2 flex h-10 w-12 cursor-pointer items-center justify-center rounded-2xl transition hover:bg-rose-50 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none"
                            aria-label="Folio Front Page"
                            title="Folio Front Page"
                        >
                            <FolioLogo className="h-5 w-auto" />
                        </Link>

                        <button
                            type="button"
                            onClick={() => navigateTo('/reader', 'reader', null)}
                            className={`flex h-9 w-11 cursor-pointer items-center justify-center rounded-full transition focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none ${
                                railMode === 'reader'
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                            }`}
                            aria-label="PDF Reader"
                            title="PDF Reader & Preview"
                        >
                            <BookOpenIcon className="h-[18px] w-[18px]" />
                        </button>

                        <button
                            type="button"
                            onClick={() =>
                                navigateTo(activeTool ? `/tools/${activeTool.id}` : '/', 'workspace', activeTool)
                            }
                            className={`flex h-9 w-11 cursor-pointer items-center justify-center rounded-full transition focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none ${
                                railMode === 'workspace'
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                            }`}
                            aria-label="Workspace"
                            title="Workspace"
                        >
                            <PencilIcon className="h-[18px] w-[18px]" />
                        </button>

                        <button
                            type="button"
                            onClick={() => navigateTo('/history', 'history', null)}
                            className={`flex h-9 w-11 cursor-pointer items-center justify-center rounded-full transition focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none ${
                                railMode === 'history'
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                            }`}
                            aria-label="Processor History"
                            title="Processor History"
                        >
                            <CpuIcon className="h-[18px] w-[18px]" />
                        </button>

                        <div className="my-2 h-px w-6 bg-zinc-200/80" />

                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="flex h-9 w-11 cursor-pointer items-center justify-center rounded-full text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none"
                            aria-label="Upload Files"
                            title="Upload Files"
                        >
                            <FileUpIcon className="h-[18px] w-[18px]" />
                        </button>

                        <button
                            type="button"
                            onClick={() => setLibraryFilterOpen((open) => !open)}
                            className="flex h-9 w-11 cursor-pointer items-center justify-center rounded-full text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none"
                            aria-label="Filter Library"
                            title="Filter Library"
                        >
                            <FolderIcon className="h-[18px] w-[18px]" />
                        </button>

                        <button
                            type="button"
                            onClick={() => folderInputRef.current?.click()}
                            className="flex h-9 w-11 cursor-pointer items-center justify-center rounded-full text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none"
                            aria-label="Process a Folder"
                            title="Process a Folder"
                        >
                            <FolderPlusIcon className="h-[18px] w-[18px]" />
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                const multiTool = allTools.find((t) => t.id === 'multi-tool');
                                if (multiTool) selectTool(multiTool);
                            }}
                            className="flex h-9 w-11 cursor-pointer items-center justify-center rounded-full text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none"
                            aria-label="Multi-Tool Pipeline"
                            title="Multi-Tool Pipeline"
                        >
                            <GitBranchIcon className="h-[18px] w-[18px]" />
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                const metaTool = allTools.find((t) => t.id === 'change-metadata');
                                if (metaTool) selectTool(metaTool);
                            }}
                            className="flex h-9 w-11 cursor-pointer items-center justify-center rounded-full text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none"
                            aria-label="Change Metadata"
                            title="Change Metadata"
                        >
                            <TagIcon className="h-[18px] w-[18px]" />
                        </button>
                    </div>

                    <div className="relative flex flex-col items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setOpenPopover((p) => (p === 'notifications' ? null : 'notifications'))}
                            className={`relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none ${
                                openPopover === 'notifications'
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                            }`}
                            aria-label="Notifications"
                            title="Notifications"
                        >
                            <BellIcon className="h-[18px] w-[18px]" />
                            {jobs.length > 0 && (
                                <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-rose-600 ring-2 ring-white" />
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={() => setOpenPopover((p) => (p === 'help' ? null : 'help'))}
                            className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none ${
                                openPopover === 'help'
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                            }`}
                            aria-label="Help & Shortcuts"
                            title="Help & Shortcuts"
                        >
                            <HelpCircleIcon className="h-[18px] w-[18px]" />
                        </button>

                        <button
                            type="button"
                            onClick={() => setOpenPopover((p) => (p === 'user' ? null : 'user'))}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-sky-100 text-xs font-semibold text-sky-800 transition hover:ring-2 hover:ring-sky-300 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none"
                            aria-label={currentUser ? currentUser.name : 'Account'}
                            title={currentUser ? currentUser.name : 'Account'}
                        >
                            {currentUser ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                        </button>

                        {/* Popover: Notifications */}
                        {openPopover === 'notifications' && (
                            <div className="absolute bottom-22 left-14 z-40 w-72 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xl">
                                <div className="flex items-center justify-between border-b border-zinc-100 pb-2.5">
                                    <span className="text-xs font-semibold text-zinc-900">{t.activityAlerts}</span>
                                    <button
                                        type="button"
                                        onClick={() => setOpenPopover(null)}
                                        className="rounded-full px-1.5 text-sm text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
                                    >
                                        &times;
                                    </button>
                                </div>
                                {jobs.length === 0 ? (
                                    <p className="py-5 text-center text-xs text-zinc-400">{t.noActivity}</p>
                                ) : (
                                    <ul className="mt-2.5 max-h-52 space-y-2 overflow-y-auto">
                                        {jobs.slice(0, 5).map((job) => (
                                            <li key={job.id} className="rounded-xl bg-[#F6F5F1] p-2.5 text-xs">
                                                <p className="font-medium text-zinc-800">
                                                    {job.tool.toUpperCase()} — {job.status}
                                                </p>
                                                <p className="truncate text-[11px] text-zinc-500">
                                                    {job.output_filename ?? job.original_names}
                                                </p>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                <p className="mt-2.5 border-t border-zinc-100 pt-2 text-[11px] text-zinc-400">
                                    {t.autoCleanupNote}
                                </p>
                            </div>
                        )}

                        {/* Popover: Help */}
                        {openPopover === 'help' && (
                            <div className="absolute bottom-12 left-14 z-40 w-72 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xl">
                                <div className="flex items-center justify-between border-b border-zinc-100 pb-2.5">
                                    <span className="text-xs font-semibold text-zinc-900">{t.folioGuide}</span>
                                    <button
                                        type="button"
                                        onClick={() => setOpenPopover(null)}
                                        className="rounded-full px-1.5 text-sm text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
                                    >
                                        &times;
                                    </button>
                                </div>
                                <div className="mt-3 space-y-2.5 text-xs text-zinc-600">
                                    <p>
                                        <span className="font-semibold text-zinc-900">{t.guideStep1Title}</span>{' '}
                                        {t.guideStep1Desc}
                                    </p>
                                    <p>
                                        <span className="font-semibold text-zinc-900">{t.guideStep2Title}</span>{' '}
                                        {t.guideStep2Desc}
                                    </p>
                                    <p>
                                        <span className="font-semibold text-zinc-900">{t.guideStep3Title}</span>{' '}
                                        {t.guideStep3Desc}
                                    </p>
                                    <div className="flex items-center justify-between rounded-xl bg-[#F6F5F1] px-3 py-2 text-[11px]">
                                        <span>{t.quickSearchTools}</span>
                                        <kbd className="rounded-md border border-zinc-200 bg-white px-2 py-0.5 font-medium">
                                            Ctrl / ⌘ + K
                                        </kbd>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Popover: User / Auth */}
                        {openPopover === 'user' && (
                            <div className="absolute bottom-0 left-14 z-40 w-64 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xl">
                                {currentUser ? (
                                    <div className="space-y-3">
                                        <div className="border-b border-zinc-100 pb-2.5">
                                            <p className="truncate text-xs font-semibold text-zinc-900">
                                                {currentUser.name}
                                            </p>
                                            <p className="truncate text-[11px] text-zinc-500">{currentUser.email}</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => router.post('/logout')}
                                            className="w-full cursor-pointer rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-700"
                                        >
                                            {t.logOut}
                                        </button>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        <div className="border-b border-zinc-100 pb-2.5">
                                            <p className="text-xs font-semibold text-zinc-900">{t.guestSession}</p>
                                            <p className="text-[11px] text-zinc-500">{t.guestDesc}</p>
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <Link
                                                href="/login"
                                                className="w-full rounded-full bg-zinc-900 px-4 py-2 text-center text-xs font-semibold text-white transition hover:bg-zinc-800"
                                            >
                                                {t.signIn}
                                            </Link>
                                            <Link
                                                href="/register"
                                                className="w-full rounded-full border border-zinc-200 px-4 py-2 text-center text-xs font-medium text-zinc-700 transition hover:bg-zinc-50"
                                            >
                                                {t.createAccount}
                                            </Link>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </aside>

                {/* 2. Left Sidebar: PDF Library (Surface Container Low) */}
                <aside className="hidden w-[236px] shrink-0 flex-col border-r border-zinc-200/80 bg-[#FBFBFA] md:flex">
                    <div className="flex h-14 items-center px-4">
                        <span className="text-base font-bold tracking-tight text-zinc-900">Folio</span>
                    </div>

                    <div className="flex items-center justify-between px-4 pt-1 pb-2.5">
                        <span className="text-xs font-semibold text-zinc-700">{t.pdfLibrary}</span>
                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={() => setLibraryFilterOpen((open) => !open)}
                                className="rounded-full p-1.5 text-zinc-500 transition hover:bg-zinc-200/60 hover:text-zinc-900"
                                aria-label="Search library"
                                title="Search library"
                            >
                                <SearchIcon className="h-3.5 w-3.5" />
                            </button>
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="rounded-full p-1.5 text-zinc-500 transition hover:bg-zinc-200/60 hover:text-zinc-900"
                                aria-label="Add files"
                                title="Add files"
                            >
                                <PlusIcon className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    </div>

                    {libraryFilterOpen && (
                        <div className="px-3 pb-2.5">
                            <input
                                type="text"
                                value={libraryFilter}
                                onChange={(e) => setLibraryFilter(e.target.value)}
                                placeholder={t.filterFiles}
                                className="w-full rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-800 placeholder:text-zinc-400 focus:border-rose-400 focus:outline-none"
                            />
                        </div>
                    )}

                    <div className="flex-1 overflow-y-auto px-2.5 pb-4">
                        {visibleFiles.length === 0 && jobs.length === 0 ? (
                            <div className="mx-1 mt-3 rounded-2xl border border-dashed border-zinc-200 bg-white/70 px-4 py-7 text-center">
                                <p className="text-xs font-medium text-zinc-600">{t.noFilesYet}</p>
                                <p className="mt-1 text-[11px] text-zinc-400">{t.openOrDrop}</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {visibleFiles.length > 0 && (
                                    <ul className="space-y-1">
                                        {visibleFiles.map((file) => {
                                            const isSelected = file.id === selectedFileId;
                                            return (
                                                <li
                                                    key={file.id}
                                                    draggable
                                                    onDragStart={(e) => {
                                                        e.dataTransfer.setData('application/x-folio-file-id', file.id);
                                                        e.dataTransfer.effectAllowed = 'copy';
                                                    }}
                                                    className={`group flex cursor-grab items-center justify-between rounded-xl px-2.5 py-2 text-xs transition active:cursor-grabbing ${
                                                        isSelected
                                                            ? 'bg-rose-50 text-rose-900'
                                                            : 'text-zinc-700 hover:bg-zinc-100'
                                                    }`}
                                                >
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedFileId(file.id)}
                                                        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                                                    >
                                                        <FileTextIcon className="h-4 w-4 shrink-0 text-rose-500" />
                                                        <div className="min-w-0 flex-1">
                                                            <p className="truncate font-medium">{file.name}</p>
                                                            <p className="text-[10px] text-zinc-400">
                                                                {formatBytes(file.size)}
                                                            </p>
                                                        </div>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveFile(file.id)}
                                                        className="ml-1 hidden rounded-full px-1.5 text-xs text-zinc-400 group-hover:inline hover:text-zinc-700"
                                                        title="Remove"
                                                    >
                                                        &times;
                                                    </button>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}

                                {jobs.length > 0 && (
                                    <div>
                                        <p className="px-2 pb-1.5 text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
                                            {t.recentOutputs}
                                        </p>
                                        <ul className="space-y-1.5">
                                            {jobs.slice(0, 6).map((job) => (
                                                <li
                                                    key={job.id}
                                                    className="rounded-xl border border-zinc-200/70 bg-white p-2.5 text-[11px] shadow-2xs"
                                                >
                                                    <div className="flex items-center justify-between gap-1">
                                                        <span className="truncate font-medium text-zinc-800">
                                                            {job.output_filename ?? job.original_names}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => setPendingDeleteJob(job)}
                                                            className="cursor-pointer rounded-full px-1 text-zinc-400 transition hover:bg-rose-50 hover:text-rose-600"
                                                            aria-label="Delete output"
                                                            title="Delete output"
                                                        >
                                                            &times;
                                                        </button>
                                                    </div>
                                                    <div className="mt-1 flex items-center justify-between text-[10px] text-zinc-400">
                                                        <span className="font-medium uppercase">{job.tool}</span>
                                                        {job.output_filename && (
                                                            <a
                                                                href={`/jobs/${job.id}/download`}
                                                                className="font-semibold text-rose-600 hover:underline"
                                                            >
                                                                {t.download}
                                                            </a>
                                                        )}
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </aside>

                {/* 3. Center Main Canvas */}
                <main
                    onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={`relative flex min-w-0 flex-1 flex-col overflow-x-hidden bg-[#F4F3EF] transition ${
                        isDragging ? 'bg-rose-50/40 ring-2 ring-rose-400 ring-inset' : ''
                    }`}
                >
                    {/* MD3 Pill Search Bar + Language Switcher */}
                    <div className="relative flex flex-col gap-2 px-2.5 pt-2.5 pb-1 sm:px-6 sm:pt-3.5 sm:pb-0">
                        <div className="flex items-center justify-center gap-1.5 sm:gap-3">
                            <div className="relative min-w-0 flex-1 sm:max-w-md">
                                <div className="flex h-10 items-center gap-2 rounded-full border border-zinc-200/80 bg-white px-3 shadow-xs transition focus-within:border-rose-400 focus-within:ring-2 focus-within:ring-rose-500/15 sm:gap-2.5 sm:px-4">
                                    <SearchIcon className="h-4 w-4 shrink-0 text-zinc-400" />
                                    <input
                                        ref={searchInputRef}
                                        type="text"
                                        value={globalQuery}
                                        onChange={(e) => setGlobalQuery(e.target.value)}
                                        placeholder={t.searchPlaceholder}
                                        className="w-full min-w-0 bg-transparent text-[13px] text-zinc-800 placeholder:text-zinc-400 focus:outline-none"
                                    />
                                    <kbd className="hidden shrink-0 rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[10px] font-medium text-zinc-500 sm:inline-flex">
                                        ⌘K
                                    </kbd>
                                </div>

                                {globalMatches.length > 0 && (
                                    <div className="absolute right-0 left-0 z-20 mt-2 max-h-72 overflow-y-auto rounded-2xl border border-zinc-200/90 bg-white p-2 shadow-xl">
                                        {globalMatches.map((tool) => {
                                            const Icon = tool.icon;
                                            return (
                                                <button
                                                    key={tool.id}
                                                    type="button"
                                                    onClick={() => {
                                                        selectTool(tool);
                                                        setGlobalQuery('');
                                                    }}
                                                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-xs text-zinc-700 transition hover:bg-rose-50 hover:text-rose-900"
                                                >
                                                    <Icon className="h-4 w-4 text-zinc-500" />
                                                    <span className="font-medium">{getToolLabel(tool)}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            <div
                                role="group"
                                aria-label="Language"
                                className="flex shrink-0 items-center rounded-full border border-zinc-200/80 bg-white p-0.5 shadow-xs"
                            >
                                <button
                                    type="button"
                                    onClick={() => changeLocale('id')}
                                    className={`cursor-pointer rounded-full px-2 py-1 text-[11px] font-semibold transition sm:px-2.5 ${
                                        locale === 'id' ? 'bg-zinc-900 text-white' : 'text-zinc-500 hover:text-zinc-900'
                                    }`}
                                >
                                    ID
                                </button>
                                <button
                                    type="button"
                                    onClick={() => changeLocale('en')}
                                    className={`cursor-pointer rounded-full px-2 py-1 text-[11px] font-semibold transition sm:px-2.5 ${
                                        locale === 'en' ? 'bg-zinc-900 text-white' : 'text-zinc-500 hover:text-zinc-900'
                                    }`}
                                >
                                    EN
                                </button>
                            </div>
                        </div>

                        {/* Mobile & Tablet Drawer Triggers */}
                        <div className="flex items-center justify-center gap-2 lg:hidden">
                            <button
                                type="button"
                                onClick={() => setMobileDrawer('library')}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-200/90 bg-white px-3 py-1.5 text-[11px] font-semibold text-zinc-700 shadow-2xs transition hover:border-rose-300 hover:text-rose-600 md:hidden"
                            >
                                <span>{t.pdfLibrary}</span>
                                <span className="rounded-full bg-zinc-100 px-1.5 py-0.5 text-[10px] font-bold text-zinc-600">
                                    {files.length}
                                </span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setMobileDrawer('tools')}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-[11px] font-semibold text-rose-700 shadow-2xs transition hover:bg-rose-100"
                            >
                                <span>{t.allTools}</span>
                                <span aria-hidden="true">☰</span>
                            </button>
                        </div>
                    </div>

                    {railMode === 'reader' ? (
                        <div className="flex flex-1 flex-col p-6">
                            <div className="mb-3 flex items-center justify-between">
                                <div>
                                    <h2 className="text-sm font-semibold text-zinc-900">
                                        {selectedFile ? selectedFile.name : t.readerTitle}
                                    </h2>
                                    <p className="text-[11px] text-zinc-500">
                                        {selectedFile ? formatBytes(selectedFile.size) : t.readerSubtitleEmpty}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => navigateTo('/studio', 'workspace', null)}
                                    className="rounded-full border border-zinc-200 bg-white px-4 py-1.5 text-xs font-medium text-zinc-700 shadow-2xs hover:bg-zinc-50"
                                >
                                    {t.backToWorkspace}
                                </button>
                            </div>
                            {previewUrl ? (
                                <iframe
                                    src={previewUrl}
                                    title={selectedFile?.name ?? 'Preview'}
                                    className="w-full flex-1 rounded-2xl border border-zinc-200/80 bg-white shadow-xs"
                                />
                            ) : (
                                <div className="flex flex-1 flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-300 bg-white/80 p-8 text-center">
                                    <BookOpenIcon className="h-8 w-8 text-zinc-400" />
                                    <p className="mt-2 text-xs font-medium text-zinc-600">{t.readerEmpty}</p>
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="mt-4 rounded-full bg-zinc-900 px-5 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
                                    >
                                        + {t.addFiles}
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : railMode === 'history' ? (
                        <div className="flex flex-1 flex-col overflow-y-auto p-6">
                            <div className="mx-auto w-full max-w-2xl space-y-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h2 className="text-base font-bold text-zinc-900">{t.processorHistory}</h2>
                                        <p className="text-xs text-zinc-500">{t.processorHistorySub}</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setRailMode('workspace')}
                                        className="rounded-full border border-zinc-200 bg-white px-4 py-1.5 text-xs font-medium text-zinc-700 shadow-2xs hover:bg-zinc-50"
                                    >
                                        {t.backToWorkspace}
                                    </button>
                                </div>

                                {jobs.length === 0 ? (
                                    <div className="rounded-3xl border border-dashed border-zinc-300 bg-white p-10 text-center text-xs text-zinc-500">
                                        {t.noJobsYet}
                                    </div>
                                ) : (
                                    <ul className="space-y-2.5">
                                        {jobs.map((job) => (
                                            <li
                                                key={job.id}
                                                className="flex items-center justify-between rounded-2xl border border-zinc-200/80 bg-white p-4 text-xs shadow-2xs"
                                            >
                                                <div className="min-w-0 space-y-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-rose-700">
                                                            {job.tool}
                                                        </span>
                                                        <span className="truncate font-semibold text-zinc-900">
                                                            {job.output_filename ?? job.original_names}
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] text-zinc-400">
                                                        Input: {formatBytes(job.input_bytes)}
                                                        {job.output_bytes !== null
                                                            ? ` → Output: ${formatBytes(job.output_bytes)}`
                                                            : ''}
                                                    </p>
                                                </div>
                                                <div className="flex shrink-0 items-center gap-2">
                                                    {job.output_filename && (
                                                        <a
                                                            href={`/jobs/${job.id}/download`}
                                                            className="rounded-full bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
                                                        >
                                                            {t.download}
                                                        </a>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => setPendingDeleteJob(job)}
                                                        className="cursor-pointer rounded-full border border-zinc-200 px-3 py-1.5 text-xs text-zinc-600 hover:bg-zinc-50"
                                                    >
                                                        {t.delete}
                                                    </button>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </div>
                    ) : !activeTool ? (
                        <div className="flex flex-1 flex-col items-center justify-start overflow-y-auto px-4 py-5 sm:px-6 sm:py-8">
                            <div className="my-auto w-full max-w-xl space-y-5 text-center sm:space-y-6">
                                <div className="flex flex-col items-center">
                                    <FolioLogo className="h-14 w-auto sm:h-16" />
                                    <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-zinc-900 sm:mt-3 sm:text-3xl">Folio</h1>
                                    <p className="mt-1.5 text-xs text-zinc-500 sm:text-sm">{t.heroTagline}</p>
                                </div>

                                {/* MD3 Expressive Dropzone Card */}
                                <div className="rounded-3xl border border-dashed border-zinc-300/90 bg-white/85 p-5 shadow-xs transition hover:border-rose-300 sm:p-7">
                                    <div className="flex flex-col items-center">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                                            <FileUpIcon className="h-5 w-5" />
                                        </div>
                                        <p className="mt-3 text-sm font-semibold text-zinc-800">{t.dropTitle}</p>
                                        <p className="mt-1 text-xs text-zinc-400">{t.dropSubtitle}</p>

                                        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                                            <button
                                                type="button"
                                                onClick={() => fileInputRef.current?.click()}
                                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-zinc-900 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none"
                                            >
                                                <PlusIcon className="h-3.5 w-3.5" />
                                                {t.addFiles}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => folderInputRef.current?.click()}
                                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-200 bg-[#F6F5F1] px-5 py-2.5 text-xs font-medium text-zinc-800 transition hover:bg-zinc-200/70 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none"
                                            >
                                                <FolderPlusIcon className="h-3.5 w-3.5 text-zinc-600" />
                                                {t.processFolder}
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Quick Start Cards (MD3 Tonal Surfaces) */}
                                <div className="space-y-2.5 text-left">
                                    <p className="px-1 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                                        {t.popularTools}
                                    </p>
                                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                                        {quickTools.map((tool) => {
                                            const Icon = tool.icon;
                                            return (
                                                <button
                                                    key={tool.id}
                                                    type="button"
                                                    onClick={() => selectTool(tool)}
                                                    className="group flex cursor-pointer flex-col items-start rounded-2xl border border-zinc-200/70 bg-white p-3.5 text-left shadow-2xs transition hover:border-rose-200 hover:bg-rose-50/40 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none"
                                                >
                                                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-zinc-100 text-zinc-700 transition group-hover:bg-rose-100 group-hover:text-rose-700">
                                                        <Icon className="h-4 w-4" />
                                                    </div>
                                                    <span className="mt-2.5 text-xs font-semibold text-zinc-900">
                                                        {getToolLabel(tool)}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Mobile & Tablet Inline All 25 Tools Section */}
                                <div className="space-y-3 rounded-3xl border border-zinc-200/80 bg-white p-4 text-left shadow-xs lg:hidden">
                                    <div className="flex items-center justify-between gap-2 border-b border-zinc-100 pb-3">
                                        <div>
                                            <h2 className="text-xs font-semibold text-zinc-900">{t.pdfProcessor}</h2>
                                            <p className="mt-0.5 text-[11px] text-zinc-400">{t.readySelectTool}</p>
                                        </div>
                                        <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700">
                                            {t.allTools}
                                        </span>
                                    </div>

                                    <div className="space-y-4">
                                        {PDF_TOOL_CATEGORIES.map((category) => (
                                            <section key={category.title}>
                                                <h3 className="mb-1.5 px-1 text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
                                                    {t.categories[category.title] ?? category.title}
                                                </h3>
                                                <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                                                    {category.items.map((tool) => {
                                                        const Icon = tool.icon;
                                                        return (
                                                            <button
                                                                key={tool.id}
                                                                type="button"
                                                                onClick={() => selectTool(tool)}
                                                                className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs text-zinc-700 transition hover:bg-rose-50/70 hover:text-rose-900 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none"
                                                            >
                                                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-zinc-100/90 text-zinc-500">
                                                                    <Icon className="h-3.5 w-3.5" />
                                                                </span>
                                                                <span className="truncate font-medium">{getToolLabel(tool)}</span>
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </section>
                                        ))}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-2.5 text-left sm:grid-cols-3">
                                    <div className="flex items-start gap-2.5 rounded-2xl border border-zinc-200/70 bg-white/75 p-3">
                                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                                            <ClockIcon className="h-3.5 w-3.5" />
                                        </div>
                                        <div>
                                            <p className="text-[11px] font-semibold text-zinc-800">
                                                {t.trustAutoDeleteTitle}
                                            </p>
                                            <p className="text-[10px] leading-snug text-zinc-500">
                                                {t.trustAutoDeleteDesc}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-2.5 rounded-2xl border border-zinc-200/70 bg-white/75 p-3">
                                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                                            <ShieldCheckIcon className="h-3.5 w-3.5" />
                                        </div>
                                        <div>
                                            <p className="text-[11px] font-semibold text-zinc-800">
                                                {t.trustPrivateTitle}
                                            </p>
                                            <p className="text-[10px] leading-snug text-zinc-500">
                                                {t.trustPrivateDesc}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-2.5 rounded-2xl border border-zinc-200/70 bg-white/75 p-3">
                                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                                            <LayersIcon className="h-3.5 w-3.5" />
                                        </div>
                                        <div>
                                            <p className="text-[11px] font-semibold text-zinc-800">
                                                {t.trustToolsTitle}
                                            </p>
                                            <p className="text-[10px] leading-snug text-zinc-500">{t.trustToolsDesc}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-1 items-start justify-center overflow-y-auto px-6 py-8">
                            <div className="w-full max-w-xl space-y-5 rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-xs">
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <h2 className="text-lg font-bold text-zinc-900">{getToolLabel(activeTool)}</h2>
                                        <p className="mt-1 text-xs text-zinc-500">{getToolDesc(activeTool)}</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => navigateTo('/studio', 'workspace', null)}
                                        className="shrink-0 whitespace-nowrap rounded-full border border-zinc-200 px-3.5 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-zinc-50"
                                    >
                                        {t.backHome}
                                    </button>
                                </div>

                                {/* Input Files Dropzone */}
                                <div
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setIsToolDragging(true);
                                    }}
                                    onDragLeave={() => setIsToolDragging(false)}
                                    onDrop={handleToolDrop}
                                    className="space-y-2"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-semibold text-zinc-700">
                                            {t.inputFiles} ({toolInputFiles.length})
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            className="text-xs font-semibold text-rose-600 hover:underline"
                                        >
                                            + {t.addFiles}
                                        </button>
                                    </div>

                                    {toolInputFiles.length === 0 ? (
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            className={`flex w-full cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed py-8 text-center transition ${
                                                isToolDragging
                                                    ? 'border-rose-400 bg-rose-50/50 ring-2 ring-rose-300/60'
                                                    : 'border-zinc-300 bg-[#FBFBFA] hover:border-rose-300 hover:bg-rose-50/30'
                                            }`}
                                        >
                                            <FileUpIcon className="h-6 w-6 text-zinc-400" />
                                            <span className="mt-2 px-4 text-xs font-medium text-zinc-600">
                                                {t.dropOrClick}
                                            </span>
                                        </button>
                                    ) : (
                                        <ul
                                            className={`max-h-40 space-y-1.5 overflow-y-auto rounded-2xl border p-2 transition ${
                                                isToolDragging
                                                    ? 'border-rose-400 bg-rose-50/40 ring-2 ring-rose-300/60'
                                                    : 'border-zinc-200/80 bg-[#FBFBFA]'
                                            }`}
                                        >
                                            {toolInputFiles.map((item) => (
                                                <li
                                                    key={item.id}
                                                    className="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-xs shadow-2xs"
                                                >
                                                    <span className="truncate font-medium text-zinc-800">
                                                        {item.name}
                                                    </span>
                                                    <div className="flex shrink-0 items-center gap-2">
                                                        <span className="text-[11px] text-zinc-400">
                                                            {formatBytes(item.size)}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRemoveToolInput(item.id)}
                                                            className="cursor-pointer text-zinc-400 hover:text-red-600"
                                                        >
                                                            &times;
                                                        </button>
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>

                                {/* Tool Options */}
                                {activeTool.id === 'split' && (
                                    <div className="space-y-1.5">
                                        <label
                                            htmlFor="split-pages"
                                            className="block text-xs font-medium text-zinc-700"
                                        >
                                            Pages to Extract (e.g. 1-3, 5)
                                        </label>
                                        <input
                                            id="split-pages"
                                            type="text"
                                            value={splitPages}
                                            onChange={(e) => setSplitPages(e.target.value)}
                                            className="w-full rounded-xl border border-zinc-200 px-3.5 py-2 text-xs focus:border-rose-400 focus:outline-none"
                                        />
                                    </div>
                                )}

                                {activeTool.id === 'rotate' && (
                                    <div className="space-y-1.5">
                                        <label
                                            htmlFor="rotate-angle"
                                            className="block text-xs font-medium text-zinc-700"
                                        >
                                            Rotation Angle
                                        </label>
                                        <select
                                            id="rotate-angle"
                                            value={rotateAngle}
                                            onChange={(e) => setRotateAngle(e.target.value)}
                                            className="w-full rounded-xl border border-zinc-200 px-3.5 py-2 text-xs focus:border-rose-400 focus:outline-none"
                                        >
                                            <option value="90">90° Clockwise</option>
                                            <option value="180">180°</option>
                                            <option value="270">270° Clockwise</option>
                                        </select>
                                    </div>
                                )}

                                {activeTool.id === 'convert' && (
                                    <div className="space-y-1.5">
                                        <label
                                            htmlFor="target-format"
                                            className="block text-xs font-medium text-zinc-700"
                                        >
                                            Target Output Format
                                        </label>
                                        <select
                                            id="target-format"
                                            value={targetFormat}
                                            onChange={(e) => setTargetFormat(e.target.value)}
                                            className="w-full rounded-xl border border-zinc-200 px-3.5 py-2 text-xs focus:border-rose-400 focus:outline-none"
                                        >
                                            <option value="pdf">PDF (Images JPG/PNG/WebP &rarr; PDF)</option>
                                            <option value="png">PNG (Image &rarr; PNG, or extract PDF image)</option>
                                            <option value="jpg">JPG (Image &rarr; JPG, or extract PDF image)</option>
                                            <option value="webp">WebP (Image &rarr; WebP, or extract PDF image)</option>
                                            <option value="txt">TXT (PDF &rarr; Plain Text)</option>
                                        </select>
                                    </div>
                                )}

                                {activeTool.id === 'change-metadata' && (
                                    <div className="grid grid-cols-2 gap-3">
                                        <input
                                            type="text"
                                            value={metaTitle}
                                            onChange={(e) => setMetaTitle(e.target.value)}
                                            placeholder="Title"
                                            className="rounded-xl border border-zinc-200 px-3.5 py-2 text-xs focus:border-rose-400 focus:outline-none"
                                        />
                                        <input
                                            type="text"
                                            value={metaAuthor}
                                            onChange={(e) => setMetaAuthor(e.target.value)}
                                            placeholder="Author"
                                            className="rounded-xl border border-zinc-200 px-3.5 py-2 text-xs focus:border-rose-400 focus:outline-none"
                                        />
                                        <input
                                            type="text"
                                            value={metaSubject}
                                            onChange={(e) => setMetaSubject(e.target.value)}
                                            placeholder="Subject"
                                            className="rounded-xl border border-zinc-200 px-3.5 py-2 text-xs focus:border-rose-400 focus:outline-none"
                                        />
                                        <input
                                            type="text"
                                            value={metaKeywords}
                                            onChange={(e) => setMetaKeywords(e.target.value)}
                                            placeholder="Keywords"
                                            className="rounded-xl border border-zinc-200 px-3.5 py-2 text-xs focus:border-rose-400 focus:outline-none"
                                        />
                                    </div>
                                )}

                                {activeTool.id === 'pdf-text-editor' && (
                                    <div className="space-y-1.5">
                                        <label
                                            htmlFor="editor-text"
                                            className="block text-xs font-medium text-zinc-700"
                                        >
                                            Text to Append as New Page (leave empty to extract PDF text)
                                        </label>
                                        <textarea
                                            id="editor-text"
                                            rows={4}
                                            value={editorText}
                                            onChange={(e) => setEditorText(e.target.value)}
                                            placeholder="Type text to add to the PDF, or leave blank to extract..."
                                            className="w-full rounded-xl border border-zinc-200 px-3.5 py-2 text-xs focus:border-rose-400 focus:outline-none"
                                        />
                                    </div>
                                )}

                                {activeTool.id === 'redact' && (
                                    <div className="space-y-1.5">
                                        <label
                                            htmlFor="redact-keywords"
                                            className="block text-xs font-medium text-zinc-700"
                                        >
                                            Keywords to Redact (comma-separated)
                                        </label>
                                        <input
                                            id="redact-keywords"
                                            type="text"
                                            value={redactKeywords}
                                            onChange={(e) => setRedactKeywords(e.target.value)}
                                            placeholder="e.g. secret, NIK, confidential"
                                            className="w-full rounded-xl border border-zinc-200 px-3.5 py-2 text-xs focus:border-rose-400 focus:outline-none"
                                        />
                                    </div>
                                )}

                                {activeTool.id === 'multi-tool' && (
                                    <div className="grid grid-cols-2 gap-3">
                                        <select
                                            value={rotateAngle}
                                            onChange={(e) => setRotateAngle(e.target.value)}
                                            className="rounded-xl border border-zinc-200 px-3.5 py-2 text-xs focus:border-rose-400 focus:outline-none"
                                        >
                                            <option value="90">Rotate 90°</option>
                                            <option value="180">Rotate 180°</option>
                                            <option value="270">Rotate 270°</option>
                                        </select>
                                        <input
                                            type="text"
                                            value={watermarkText}
                                            onChange={(e) => setWatermarkText(e.target.value)}
                                            placeholder="Watermark text (optional)"
                                            className="rounded-xl border border-zinc-200 px-3.5 py-2 text-xs focus:border-rose-400 focus:outline-none"
                                        />
                                    </div>
                                )}

                                {(activeTool.id === 'sign' ||
                                    activeTool.id === 'sign-cert' ||
                                    activeTool.id === 'timestamp' ||
                                    activeTool.id === 'shared-signing') && (
                                    <div className="space-y-1.5">
                                        <label
                                            htmlFor="signer-name"
                                            className="block text-xs font-medium text-zinc-700"
                                        >
                                            Signer Name / Seal Label
                                        </label>
                                        <input
                                            id="signer-name"
                                            type="text"
                                            value={signerName}
                                            onChange={(e) => setSignerName(e.target.value)}
                                            placeholder="e.g. Radhitya Hafif"
                                            className="w-full rounded-xl border border-zinc-200 px-3.5 py-2 text-xs focus:border-rose-400 focus:outline-none"
                                        />
                                    </div>
                                )}

                                {(activeTool.id === 'add-watermark' || activeTool.id === 'add-stamp') && (
                                    <div className="space-y-1.5">
                                        <label
                                            htmlFor="watermark-text"
                                            className="block text-xs font-medium text-zinc-700"
                                        >
                                            {activeTool.id === 'add-stamp' ? 'Stamp Label' : 'Watermark Text'}
                                        </label>
                                        <input
                                            id="watermark-text"
                                            type="text"
                                            value={watermarkText}
                                            onChange={(e) => setWatermarkText(e.target.value)}
                                            placeholder="CONFIDENTIAL / APPROVED"
                                            className="w-full rounded-xl border border-zinc-200 px-3.5 py-2 text-xs focus:border-rose-400 focus:outline-none"
                                        />
                                    </div>
                                )}

                                {(activeTool.id === 'add-password' || activeTool.id === 'change-permissions') && (
                                    <div className="space-y-3">
                                        <div className="space-y-1.5">
                                            <label
                                                htmlFor="pdf-password"
                                                className="block text-xs font-medium text-zinc-700"
                                            >
                                                {activeTool.id === 'add-password'
                                                    ? 'PDF Password'
                                                    : 'Owner Password (optional)'}
                                            </label>
                                            <input
                                                id="pdf-password"
                                                type="password"
                                                value={pdfPassword}
                                                onChange={(e) => setPdfPassword(e.target.value)}
                                                placeholder="Enter password..."
                                                className="w-full rounded-xl border border-zinc-200 px-3.5 py-2 text-xs focus:border-rose-400 focus:outline-none"
                                            />
                                        </div>
                                        {activeTool.id === 'change-permissions' && (
                                            <div className="flex items-center gap-4 text-xs text-zinc-700">
                                                <label className="flex items-center gap-1.5">
                                                    <input
                                                        type="checkbox"
                                                        checked={allowPrint}
                                                        onChange={(e) => setAllowPrint(e.target.checked)}
                                                    />
                                                    Allow Print
                                                </label>
                                                <label className="flex items-center gap-1.5">
                                                    <input
                                                        type="checkbox"
                                                        checked={allowCopy}
                                                        onChange={(e) => setAllowCopy(e.target.checked)}
                                                    />
                                                    Allow Copy
                                                </label>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {activeTool.id === 'edit-toc' && (
                                    <div className="space-y-1.5">
                                        <label htmlFor="toc-spec" className="block text-xs font-medium text-zinc-700">
                                            TOC Entries (Title:Page, comma-separated)
                                        </label>
                                        <input
                                            id="toc-spec"
                                            type="text"
                                            value={tocSpec}
                                            onChange={(e) => setTocSpec(e.target.value)}
                                            placeholder="Introduction:1, Chapter 1:2"
                                            className="w-full rounded-xl border border-zinc-200 px-3.5 py-2 text-xs focus:border-rose-400 focus:outline-none"
                                        />
                                    </div>
                                )}

                                {errorMessage && (
                                    <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                                        {errorMessage}
                                    </div>
                                )}

                                <button
                                    type="button"
                                    disabled={isProcessing || toolInputFiles.length === 0}
                                    onClick={handleRunTool}
                                    className="w-full cursor-pointer rounded-full bg-zinc-900 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {isProcessing ? t.processing : `${t.runPrefix} ${getToolLabel(activeTool)}`}
                                </button>

                                {latestResult && (
                                    <div className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-semibold text-emerald-900">
                                                {t.completed}
                                            </span>
                                            <span className="text-[11px] text-emerald-700">{t.autoDeletes}</span>
                                        </div>

                                        {parsedSummary && (
                                            <div className="grid grid-cols-2 gap-x-4 gap-y-1 rounded-xl bg-white/90 p-3 text-[11px]">
                                                {Object.entries(parsedSummary).map(([key, value]) => (
                                                    <div key={key} className="flex justify-between gap-2">
                                                        <span className="text-zinc-500">{key}:</span>
                                                        <span className="truncate font-medium text-zinc-900">
                                                            {formatSummaryValue(value)}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        <div className="flex items-center gap-2">
                                            {latestResult.output_filename && (
                                                <a
                                                    href={`/jobs/${latestResult.id}/download`}
                                                    className="inline-flex flex-1 items-center justify-center rounded-full bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800"
                                                >
                                                    {t.download} {latestResult.output_filename}
                                                </a>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => setPendingDeleteJob(latestResult)}
                                                className="cursor-pointer rounded-full border border-zinc-300 bg-white px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                                            >
                                                {t.deleteNow}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </main>

                {/* 4. Right Sidebar: PDF Processor & PDF Tools */}
                <aside className="hidden h-full w-[280px] shrink-0 flex-col border-l border-zinc-200/80 bg-white lg:flex">
                    <div className="border-b border-zinc-100 px-4 py-3.5">
                        <h2 className="text-xs font-semibold text-zinc-900">{t.pdfProcessor}</h2>
                        <p className="mt-0.5 text-[11px] text-zinc-400">
                            {isProcessing
                                ? `${t.runningPrefix} ${activeTool ? getToolLabel(activeTool) : ''}...`
                                : activeTool
                                  ? `${t.selectedPrefix} ${getToolLabel(activeTool)}`
                                  : t.readySelectTool}
                        </p>
                    </div>

                    <div className="flex items-center justify-between px-4 pt-3 pb-2">
                        <span className="text-xs font-semibold text-zinc-900">{t.allTools}</span>
                        <button
                            type="button"
                            onClick={() => setToolFilterOpen((open) => !open)}
                            className="rounded-full p-1.5 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900"
                            aria-label="Search tools"
                            title="Search tools"
                        >
                            <SearchIcon className="h-3.5 w-3.5" />
                        </button>
                    </div>

                    {toolFilterOpen && (
                        <div className="px-3 pb-2.5">
                            <input
                                type="text"
                                value={toolFilter}
                                onChange={(e) => setToolFilter(e.target.value)}
                                placeholder={t.filterTools}
                                className="w-full rounded-full border border-zinc-200 px-3 py-1.5 text-xs text-zinc-800 placeholder:text-zinc-400 focus:border-rose-400 focus:outline-none"
                            />
                        </div>
                    )}

                    <div className="flex-1 space-y-5 overflow-y-auto px-3 pb-5">
                        {filteredCategories.map((category) => (
                            <section key={category.title}>
                                <h3 className="mb-1.5 px-2.5 text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
                                    {t.categories[category.title] ?? category.title}
                                </h3>
                                <ul className="space-y-0.5">
                                    {category.items.map((tool) => {
                                        const Icon = tool.icon;
                                        const isActive = activeTool?.id === tool.id;
                                        return (
                                            <li key={tool.id}>
                                                <button
                                                    type="button"
                                                    onClick={() => selectTool(tool)}
                                                    className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs transition focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none ${
                                                        isActive
                                                            ? 'bg-rose-50 font-semibold text-rose-900'
                                                            : 'text-zinc-700 hover:bg-zinc-100/80 hover:text-zinc-900'
                                                    }`}
                                                >
                                                    <span
                                                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${
                                                            isActive
                                                                ? 'bg-rose-100 text-rose-700'
                                                                : 'bg-zinc-100/80 text-zinc-500'
                                                        }`}
                                                    >
                                                        <Icon className="h-3.5 w-3.5" />
                                                    </span>
                                                    <span className="truncate">{getToolLabel(tool)}</span>
                                                </button>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </section>
                        ))}
                    </div>
                </aside>
            </div>

            {/* Mobile Slide-Over Drawers for Library & 25 Tools */}
            {mobileDrawer && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div
                        className="fixed inset-0 bg-zinc-900/35 backdrop-blur-xs"
                        onClick={() => setMobileDrawer(null)}
                    />

                    {mobileDrawer === 'library' ? (
                        <aside className="relative z-10 flex h-full w-[280px] max-w-[85vw] flex-col bg-white shadow-2xl">
                            <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3.5">
                                <span className="text-xs font-bold text-zinc-900">{t.pdfLibrary}</span>
                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700"
                                    >
                                        + {t.addFiles}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setMobileDrawer(null)}
                                        className="rounded-full p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
                                        aria-label="Close"
                                    >
                                        ✕
                                    </button>
                                </div>
                            </div>

                            <div className="flex-1 space-y-4 overflow-y-auto p-3">
                                {files.length === 0 ? (
                                    <div className="rounded-2xl border border-dashed border-zinc-200 p-4 text-center text-xs text-zinc-400">
                                        {t.noFilesYet}
                                    </div>
                                ) : (
                                    <ul className="space-y-1.5">
                                        {files.map((item) => (
                                            <li
                                                key={item.id}
                                                onClick={() => {
                                                    setSelectedFileId(item.id);
                                                    setMobileDrawer(null);
                                                }}
                                                className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border p-2.5 text-xs ${
                                                    selectedFileId === item.id
                                                        ? 'border-rose-200 bg-rose-50 text-rose-900'
                                                        : 'border-zinc-200/80 bg-white text-zinc-700'
                                                }`}
                                            >
                                                <div className="min-w-0">
                                                    <div className="truncate font-semibold">{item.name}</div>
                                                    <div className="text-[10px] text-zinc-400">{formatBytes(item.size)}</div>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleRemoveFile(item.id);
                                                    }}
                                                    className="rounded-full px-1.5 text-zinc-400 hover:text-rose-600"
                                                >
                                                    &times;
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                )}

                                {jobs.length > 0 && (
                                    <div>
                                        <p className="pb-1.5 text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
                                            {t.recentOutputs}
                                        </p>
                                        <ul className="space-y-1.5">
                                            {jobs.slice(0, 6).map((job) => (
                                                <li
                                                    key={job.id}
                                                    className="rounded-xl border border-zinc-200/80 bg-white p-2.5 text-[11px]"
                                                >
                                                    <div className="flex items-center justify-between gap-1">
                                                        <span className="truncate font-medium text-zinc-800">
                                                            {job.output_filename ?? job.original_names}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setMobileDrawer(null);
                                                                setPendingDeleteJob(job);
                                                            }}
                                                            className="px-1 text-zinc-400 hover:text-rose-600"
                                                        >
                                                            &times;
                                                        </button>
                                                    </div>
                                                    <div className="mt-1 flex items-center justify-between text-[10px] text-zinc-400">
                                                        <span className="uppercase">{job.tool}</span>
                                                        {job.output_filename && (
                                                            <a
                                                                href={`/jobs/${job.id}/download`}
                                                                className="font-semibold text-rose-600"
                                                            >
                                                                {t.download}
                                                            </a>
                                                        )}
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </aside>
                    ) : (
                        <aside className="relative z-10 ml-auto flex h-full w-[290px] max-w-[85vw] flex-col bg-white shadow-2xl">
                            <div className="flex items-start justify-between border-b border-zinc-100 px-4 py-3.5">
                                <div>
                                    <h2 className="text-xs font-semibold text-zinc-900">{t.pdfProcessor}</h2>
                                    <p className="mt-0.5 text-[11px] text-zinc-400">
                                        {isProcessing
                                            ? `${t.runningPrefix} ${activeTool ? getToolLabel(activeTool) : ''}...`
                                            : activeTool
                                              ? `${t.selectedPrefix} ${getToolLabel(activeTool)}`
                                              : t.readySelectTool}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setMobileDrawer(null)}
                                    className="rounded-full p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
                                    aria-label="Close"
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="flex items-center justify-between px-4 pt-3 pb-2">
                                <span className="text-xs font-semibold text-zinc-900">{t.allTools}</span>
                                <button
                                    type="button"
                                    onClick={() => setToolFilterOpen((open) => !open)}
                                    className="rounded-full p-1.5 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900"
                                    aria-label="Search tools"
                                    title="Search tools"
                                >
                                    <SearchIcon className="h-3.5 w-3.5" />
                                </button>
                            </div>

                            {toolFilterOpen && (
                                <div className="px-3 pb-2.5">
                                    <input
                                        type="text"
                                        value={toolFilter}
                                        onChange={(e) => setToolFilter(e.target.value)}
                                        placeholder={t.filterTools}
                                        className="w-full rounded-full border border-zinc-200 px-3 py-1.5 text-xs text-zinc-800 placeholder:text-zinc-400 focus:border-rose-400 focus:outline-none"
                                    />
                                </div>
                            )}

                            <div className="flex-1 space-y-5 overflow-y-auto px-3 pb-5">
                                {filteredCategories.map((category) => (
                                    <section key={category.title}>
                                        <h3 className="mb-1.5 px-2.5 text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
                                            {t.categories[category.title] ?? category.title}
                                        </h3>
                                        <ul className="space-y-0.5">
                                            {category.items.map((tool) => {
                                                const Icon = tool.icon;
                                                const isActive = activeTool?.id === tool.id;
                                                return (
                                                    <li key={tool.id}>
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                selectTool(tool);
                                                                setMobileDrawer(null);
                                                            }}
                                                            className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs transition ${
                                                                isActive
                                                                    ? 'bg-rose-50 font-semibold text-rose-900'
                                                                    : 'text-zinc-700 hover:bg-zinc-100/80 hover:text-zinc-900'
                                                            }`}
                                                        >
                                                            <span
                                                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${
                                                                    isActive
                                                                        ? 'bg-rose-100 text-rose-700'
                                                                        : 'bg-zinc-100/80 text-zinc-500'
                                                                }`}
                                                            >
                                                                <Icon className="h-3.5 w-3.5" />
                                                            </span>
                                                            <span className="truncate">{getToolLabel(tool)}</span>
                                                        </button>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </section>
                                ))}
                            </div>
                        </aside>
                    )}
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {pendingDeleteJob && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="delete-modal-title"
                    onClick={() => {
                        if (!isDeletingJob) setPendingDeleteJob(null);
                    }}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/35 p-4 backdrop-blur-xs"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-sm rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-2xl"
                    >
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={1.8}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="h-5 w-5"
                            >
                                <path d="M3 6h18" />
                                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                                <line x1="10" x2="10" y1="11" y2="17" />
                                <line x1="14" x2="14" y1="11" y2="17" />
                            </svg>
                        </div>

                        <h3 id="delete-modal-title" className="mt-4 text-base font-bold tracking-tight text-zinc-900">
                            {t.deleteModalTitle}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">{t.deleteModalBody}</p>

                        <div className="mt-3.5 flex items-center justify-between gap-2 rounded-2xl border border-zinc-200/70 bg-[#F6F5F1] px-3.5 py-2.5 text-xs">
                            <span className="truncate font-medium text-zinc-800">
                                {pendingDeleteJob.output_filename ?? pendingDeleteJob.original_names}
                            </span>
                            <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold uppercase text-zinc-600">
                                {pendingDeleteJob.tool}
                            </span>
                        </div>

                        <div className="mt-5 flex items-center justify-end gap-2">
                            <button
                                type="button"
                                disabled={isDeletingJob}
                                onClick={() => setPendingDeleteJob(null)}
                                className="cursor-pointer rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-50"
                            >
                                {t.cancel}
                            </button>
                            <button
                                type="button"
                                disabled={isDeletingJob}
                                onClick={handleConfirmDeleteJob}
                                className="cursor-pointer rounded-full bg-rose-600 px-5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-rose-700 disabled:opacity-50"
                            >
                                {isDeletingJob ? t.deleting : t.deleteFile}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Toast Notification Alert */}
            {toastAlert && (
                <div
                    role="status"
                    aria-live="polite"
                    className="fixed bottom-5 left-1/2 z-50 flex w-full max-w-sm -translate-x-1/2 items-center gap-3 rounded-2xl border border-emerald-200/80 bg-white px-4 py-3 shadow-xl"
                >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-4 w-4"
                        >
                            <path d="M20 6 9 17l-5-5" />
                        </svg>
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-zinc-900">{toastAlert.title}</p>
                        <p className="truncate text-[11px] text-zinc-500">{toastAlert.detail}</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setToastAlert(null)}
                        className="shrink-0 cursor-pointer rounded-full p-1 text-xs text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
                        aria-label="Dismiss notification"
                    >
                        &times;
                    </button>
                </div>
            )}
        </>
    );
}
