import { CUSTOMER_API_BASE } from './config';

function authHeaders(token) {
    return {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: token ? `Bearer ${token}` : undefined,
    };
}

export async function fetchOrders(token, customerId) {
    const response = await fetch(`${CUSTOMER_API_BASE}/orders/${customerId}`, {
        headers: authHeaders(token),
    });
    const data = await response.json();
    if (response.ok) return data;
    throw new Error(data.error || 'Failed to fetch orders');
}

export async function placeOrder(token, {
    customer_id,
    items,
    product_id,
    quantity,
    total,
    payment_method,
    gcash_number,
    card_type,
}) {
    const normalizedItems = Array.isArray(items) && items.length > 0
        ? items.map(item => ({
            product_id: Number(item.product_id ?? item.id),
            quantity: Number(item.quantity ?? 1),
        })).filter(item => item.product_id && item.quantity > 0)
        : (product_id
            ? [{ product_id: Number(product_id), quantity: Number(quantity ?? 1) }]
            : []);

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
    const data = await response.json();
    if (response.ok) return data;
    throw new Error(data.error || 'Failed to place order');
}

export async function updateOrder(token, {
    order_id,
    customer_id,
    items,
    payment_method,
    gcash_number,
    card_type,
}) {
    const normalizedItems = Array.isArray(items)
        ? items.map(item => ({
            product_id: Number(item.product_id ?? item.id),
            quantity: Number(item.quantity ?? 1),
        })).filter(item => item.product_id && item.quantity > 0)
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

    const data = await response.json();
    if (response.ok) return data;
    throw new Error(data.error || 'Failed to update order');
}

export async function cancelOrder(token, { order_id, customer_id }) {
    const response = await fetch(`${CUSTOMER_API_BASE}/orders/${Number(order_id)}/cancel`, {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify({ customer_id }),
    });

    const data = await response.json();
    if (response.ok) return data;
    throw new Error(data.error || 'Failed to cancel order');
}
