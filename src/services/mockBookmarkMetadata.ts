import { detectBookmarkSource, isValidBookmarkUrl } from '../utils/bookmarkDraft';

export async function getMockBookmarkMetadata(url: string) {
    await new Promise<void>(resolve => setTimeout(resolve, 450));
    if (!isValidBookmarkUrl(url)) throw new Error('Liên kết không hợp lệ. Vui lòng dùng http:// hoặc https://.');
    return {
        title: `Liên kết từ ${new URL(url.trim()).hostname}`,
        source: detectBookmarkSource(url),
    };
}
