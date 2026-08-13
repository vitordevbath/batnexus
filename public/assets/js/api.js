/**
 * Shared fetch wrapper: one function, single responsibility, always
 * wrapped in try/catch so a network failure never throws into caller
 * code — it degrades to a typed {success:false} response instead.
 */
async function apiRequest(url, method, body) {
    try {
        const init = {
            method,
            credentials: 'same-origin',
        };
        if (body !== undefined) {
            init.headers = { 'Content-Type': 'application/json' };
            init.body = JSON.stringify(body);
        }
        const response = await fetch(url, init);
        const json = (await response.json());
        return json;
    }
    catch (error) {
        return {
            success: false,
            message: 'Falha de conexão com o servidor.',
        };
    }
}
export function apiGet(url) {
    return apiRequest(url, 'GET');
}
export function apiPost(url, body) {
    return apiRequest(url, 'POST', body);
}
export function apiPut(url, body) {
    return apiRequest(url, 'PUT', body);
}
export function apiDelete(url) {
    return apiRequest(url, 'DELETE');
}
