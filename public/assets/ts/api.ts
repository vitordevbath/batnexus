import type { ApiResponse } from './types.js';

/**
 * Shared fetch wrapper: one function, single responsibility, always
 * wrapped in try/catch so a network failure never throws into caller
 * code — it degrades to a typed {success:false} response instead.
 */
async function apiRequest<T>(
    url: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    body?: unknown
): Promise<ApiResponse<T>> {
    try {
        const init: RequestInit = {
            method,
            credentials: 'same-origin',
        };

        if (body !== undefined) {
            init.headers = { 'Content-Type': 'application/json' };
            init.body = JSON.stringify(body);
        }

        const response = await fetch(url, init);
        const json = (await response.json()) as ApiResponse<T>;
        return json;
    } catch (error) {
        return {
            success: false,
            message: 'Falha de conexão com o servidor.',
        };
    }
}

export function apiGet<T>(url: string): Promise<ApiResponse<T>> {
    return apiRequest<T>(url, 'GET');
}

export function apiPost<T>(url: string, body: unknown): Promise<ApiResponse<T>> {
    return apiRequest<T>(url, 'POST', body);
}

export function apiPut<T>(url: string, body: unknown): Promise<ApiResponse<T>> {
    return apiRequest<T>(url, 'PUT', body);
}

export function apiDelete<T>(url: string): Promise<ApiResponse<T>> {
    return apiRequest<T>(url, 'DELETE');
}
