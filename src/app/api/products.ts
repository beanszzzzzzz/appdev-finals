import { CUSTOMER_API_BASE } from './config';
import { safeJson } from './apiUtils';

export async function fetchProducts(token?: string): Promise<any> {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }
    const response = await fetch(CUSTOMER_API_BASE + '/products', { headers });
    const data = await safeJson(response);
    if (response.ok) return data;
    throw new Error(data.error || 'Failed to fetch products');
}
