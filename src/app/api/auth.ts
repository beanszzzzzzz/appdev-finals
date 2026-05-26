import { CUSTOMER_API_BASE } from './config';
import { safeJson } from './apiUtils';
import type { LoginPayload, RegisterPayload, LogoutPayload } from '../../types';

const JSON_HEADERS = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
};

function fetchWithTimeout(url: string, opts: RequestInit, timeoutMs = 10000): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    return fetch(url, { ...opts, signal: controller.signal })
        .then(res => {
            clearTimeout(timer);
            return res;
        })
        .catch(err => {
            clearTimeout(timer);
            if (err.name === 'AbortError') {
                throw new Error('Request timed out. Check your connection.');
            }
            throw err;
        });
}

export async function authLogin({ email, password }: LoginPayload): Promise<any> {
    const response = await fetchWithTimeout(CUSTOMER_API_BASE + '/login', {
        method: 'POST',
        headers: JSON_HEADERS,
        body: JSON.stringify({ email, password }),
    });
    const data = await safeJson(response);
    if (response.ok) return data;
    throw new Error(data.error || data.message || 'Login failed');
}

export async function authRegister({
    name,
    email,
    password,
    phone,
    address,
}: RegisterPayload): Promise<any> {
    const response = await fetchWithTimeout(CUSTOMER_API_BASE + '/register', {
        method: 'POST',
        headers: JSON_HEADERS,
        body: JSON.stringify({ name, email, password, phone, address }),
    });
    const data = await safeJson(response);
    if (response.ok) return data;
    throw new Error(data.error || data.message || 'Register failed');
}

export async function authLogout({ customer_id }: LogoutPayload): Promise<any> {
    const response = await fetchWithTimeout(CUSTOMER_API_BASE + '/logout', {
        method: 'POST',
        headers: JSON_HEADERS,
        body: JSON.stringify({ customer_id }),
    });
    const data = await response.json().catch(() => ({}));
    if (response.ok) return data;
    throw new Error(data.error || data.message || 'Logout failed');
}

export async function registerFcmToken(
    customerId: number,
    token: string,
): Promise<void> {
    await fetchWithTimeout(CUSTOMER_API_BASE + '/fcm-token', {
        method: 'POST',
        headers: JSON_HEADERS,
        body: JSON.stringify({ customer_id: customerId, token }),
    });
}
