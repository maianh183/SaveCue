import { DataError, fromHttpStatus } from './errors';

export function createHttpClient(baseUrl?: string, fetcher: typeof fetch = fetch, timeoutMs = 15000) {
    return async <Result>(path: string, decode: (body: unknown) => Result, init: RequestInit = {}): Promise<Result> => {
        if (!baseUrl) throw new DataError('unimplemented', 'Chưa cấu hình EXPO_PUBLIC_API_URL.');
        let endpoint: URL;
        try {
            endpoint = new URL(`${baseUrl.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`);
            if (!['http:', 'https:'].includes(endpoint.protocol) || endpoint.username || endpoint.password) throw new Error();
        } catch {
            throw new DataError('configuration', 'Base URL Backend không hợp lệ.');
        }
        const controller = new AbortController();
        let timedOut = false;
        const abort = () => controller.abort();
        const timer = setTimeout(() => {
            timedOut = true;
            abort();
        }, timeoutMs);
        init.signal?.addEventListener('abort', abort);
        let rejectAbort = () => {};
        const aborted = new Promise<never>((_resolve, reject) => {
            rejectAbort = () => reject(new DataError(timedOut ? 'timeout' : 'cancelled', timedOut ? 'Yêu cầu đã hết thời gian chờ.' : 'Đã hủy yêu cầu.'));
            controller.signal.addEventListener('abort', rejectAbort);
        });
        try {
            if (init.signal?.aborted) abort();
            const request = async () => {
                if (controller.signal.aborted) return await aborted;
                let response: Response;
                try {
                    response = await fetcher(endpoint.toString(), { ...init, signal: controller.signal });
                } catch {
                    throw new DataError('network', 'Không kết nối được Backend.');
                }
                if (!response.ok) throw fromHttpStatus(response.status);
                try {
                    return decode(response.status === 204 ? undefined : await response.json());
                } catch (error) {
                    if (error instanceof DataError) throw error;
                    throw new DataError('invalid-response', 'Dữ liệu Backend trả về không đúng contract.');
                }
            };
            return await Promise.race([aborted, request()]);
        } finally {
            clearTimeout(timer);
            init.signal?.removeEventListener('abort', abort);
            controller.signal.removeEventListener('abort', rejectAbort);
        }
    };
}
