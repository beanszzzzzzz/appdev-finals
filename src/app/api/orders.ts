import { CUSTOMER_API_BASE } from './config';
import { safeJson } from './apiUtils';
import type { PlaceOrderPayload, UpdateOrderPayload, CancelOrderPayload } from '../../types';

function authHeaders(token?: string): Record<string, string> {
    const headers: Record<string, string> = {
        Accept: 'application/json',
        'Content-Type': 'application/json',
    };
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }
    return headers;
}

export async function fetchOrders(token: string | undefined, customerId: number): Promise<any> {
    const response = await fetch(`${CUSTOMER_API_BASE}/orders/${customerId}`, {
        headers: authHeaders(token),
    });
    const data = await safeJson(response);
    if (response.ok) return data;
    throw new Error(data.error || 'Failed to fetch orders');
}

export async function placeOrder(
    token: string | undefined,
    {
        customer_id,
        items,
        total,
        payment_method,
        gcash_number,
        card_type,
    }: PlaceOrderPayload,
): Promise<any> {
    const normalizedItems =
        Array.isArray(items) && items.length > 0
            ? items
                .map(item => ({
                    product_id: Number(item.product_id),
                    quantity: Number(item.quantity ?? 1),
                }))
                .filter(item => item.product_id && item.quantity > 0)
            : [];

    const response = await fetch(`${CUSTOMER_API_BASE}/orders`, {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify({
            customer_id,
            items: normalizedItems,
            total,
            payment_method: payment_method || 'cash',
            gcash_number: gcash_number || undefined,
            card_type: card_type || undefined,
        }),
    });
    const data = await safeJson(response);
    if (response.ok) return data;
    throw new Error(data.error || 'Failed to place order');
}

export async function updateOrder(
    token: string | undefined,
    {
        order_id,
        customer_id,
        items,
        payment_method,
        gcash_number,
        card_type,
    }: UpdateOrderPayload,
): Promise<any> {
    const normalizedItems = Array.isArray(items)
        ? items
            .map(item => ({
                product_id: Number(item.product_id),
                quantity: Number(item.quantity ?? 1),
            }))
            .filter(item => item.product_id && item.quantity > 0)
        : [];

    const response = await fetch(`${CUSTOMER_API_BASE}/orders/${Number(order_id)}`, {
        method: 'PUT',
        headers: authHeaders(token),
        body: JSON.stringify({
            customer_id,
            items: normalizedItems,
            payment_method: payment_method || 'cash',
            gcash_number: gcash_number || undefined,
            card_type: card_type || undefined,
        }),
    });
    const data = await safeJson(response);
    if (response.ok) return data;
    throw new Error(data.error || 'Failed to update order');
}

export async function cancelOrder(
    token: string | undefined,
    { order_id, customer_id }: CancelOrderPayload,
): Promise<any> {
    const response = await fetch(`${CUSTOMER_API_BASE}/orders/${Number(order_id)}/cancel`, {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify({ customer_id }),
    });
    const data = await safeJson(response);
    if (response.ok) return data;
    throw new Error(data.error || 'Failed to cancel order');
}
