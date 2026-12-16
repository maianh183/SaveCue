import type { BookmarkCardData } from '../components/bookmark/BookmarkCard';

export type BookmarkSource = 'youtube' | 'tiktok' | 'facebook' | 'web' | 'device';
export type BookmarkContentType = 'VIDEO' | 'ARTICLE' | 'IMAGE' | 'DOCUMENT';

export type BookmarkFile = {
    uri: string;
    name: string;
    mimeType: string;
    kind: 'IMAGE' | 'DOCUMENT';
    size?: number;
};

export type AddBookmarkInitialData = {
    title?: string;
    url?: string;
    source?: Exclude<BookmarkSource, 'device'>;
    thumbnailUrl?: string | null;
};

export type NewBookmarkData = BookmarkCardData & {
    contentType: BookmarkContentType;
};
