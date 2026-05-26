import { CUSTOMER_API_BASE } from './config';

export async function fetchProducts(token) {
    const response = await fetch(CUSTOMER_API_BASE + '/products', {
        headers: {
            Accept: 'application/json',
            Authorization: token ? `Bearer ${token}` : undefined,
        },
    });
    const data = await response.json();
    if (response.ok) return data;
    throw new Error(data.error || 'Failed to fetch products');
}
