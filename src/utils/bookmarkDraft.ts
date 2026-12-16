import type { BookmarkCardData } from '../components/bookmark/BookmarkCard';
import type { AddBookmarkInitialData, BookmarkFile, BookmarkSource, NewBookmarkData } from '../types/bookmark';

export type BookmarkDraft = {
    url: string;
    title: string;
    source: Exclude<BookmarkSource, 'device'> | null;
    thumbnailUrl: string;
    file: BookmarkFile | null;
    alias: string;
    tags: string[];
    status: BookmarkCardData['status'];
    remindAt: number | null;
};

export function createBookmarkDraft(initialData: AddBookmarkInitialData | null = null): BookmarkDraft {
    return {
        url: initialData?.url ?? '',
        title: initialData?.title ?? '',
        source: initialData?.source ?? (isValidBookmarkUrl(initialData?.url ?? '') ? detectBookmarkSource(initialData!.url!) : null),
        thumbnailUrl: initialData?.thumbnailUrl ?? '',
        file: null,
        alias: '',
        tags: [],
        status: 'UNREAD',
        remindAt: null,
    };
}

export function isValidBookmarkUrl(value: string): boolean {
    try {
        const parsed = new URL(value.trim());
        return ['http:', 'https:'].includes(parsed.protocol) && Boolean(parsed.hostname) && !/\s/.test(value.trim());
    } catch {
        return false;
    }
}

export function detectBookmarkSource(value: string): Exclude<BookmarkSource, 'device'> {
    const hostname = new URL(value.trim()).hostname.toLowerCase();
    const matches = (domain: string) => hostname === domain || hostname.endsWith(`.${domain}`);
    if (matches('youtube.com') || matches('youtu.be')) return 'youtube';
    if (matches('tiktok.com')) return 'tiktok';
    if (matches('facebook.com') || matches('fb.watch')) return 'facebook';
    return 'web';
}

export function changeDraftUrl(draft: BookmarkDraft, url: string): BookmarkDraft {
    return { ...draft, url, file: null, title: '', thumbnailUrl: '', source: isValidBookmarkUrl(url) ? detectBookmarkSource(url) : null };
}

export function changeDraftFile(draft: BookmarkDraft, file: BookmarkFile): BookmarkDraft {
    return { ...draft, file, url: '', title: file.name, source: null, thumbnailUrl: '' };
}

export function getBookmarkDraftError(draft: BookmarkDraft): string | null {
    if (draft.file && draft.url.trim()) return 'Chỉ lưu một liên kết hoặc một file cho mỗi bookmark.';
    if (!draft.file && !isValidBookmarkUrl(draft.url)) return 'Vui lòng nhập liên kết http/https hợp lệ hoặc chọn file.';
    if (draft.file && !draft.file.uri) return 'Không thể truy cập file đã chọn. Vui lòng chọn lại.';
    if (!draft.title.trim()) return 'Chưa có tiêu đề. Hãy nhập tiêu đề hoặc kiểm tra liên kết (mô phỏng).';
    if (!draft.file && !draft.source) return 'Vui lòng chọn nguồn nội dung.';
    if (!draft.file && draft.thumbnailUrl.trim() && !isValidBookmarkUrl(draft.thumbnailUrl) && !draft.thumbnailUrl.startsWith('data:image/')) return 'Liên kết ảnh xem trước không hợp lệ.';
    if (draft.remindAt !== null && (!Number.isFinite(draft.remindAt) || draft.remindAt <= Date.now())) return 'Thời gian nhắc phải nằm trong tương lai.';
    return null;
}

export function buildBookmark(draft: BookmarkDraft): NewBookmarkData {
    const error = getBookmarkDraftError(draft);
    if (error) throw new Error(error);
    const source = draft.file ? 'device' : draft.source!;
    return {
        id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        url: draft.file ? '' : draft.url.trim(),
        file: draft.file ?? undefined,
        title: draft.title.trim(),
        alias: draft.alias.trim() || null,
        thumbnailUrl: draft.file ? (draft.file.kind === 'IMAGE' ? draft.file.uri : null) : draft.thumbnailUrl.trim() || null,
        source,
        status: draft.status,
        tags: [...draft.tags],
        remindAt: draft.remindAt,
        createdAt: Date.now(),
        contentType: draft.file?.kind ?? (source === 'web' ? 'ARTICLE' : 'VIDEO'),
    };
}
