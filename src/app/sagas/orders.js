import { call, put, select, takeEvery } from 'redux-saga/effects';
import { fetchOrders as fetchOrdersApi, placeOrder as placeOrderApi } from '../api/orders';
import {
    FETCH_ORDERS,
    FETCH_ORDERS_REQUEST,
    FETCH_ORDERS_COMPLETED,
    FETCH_ORDERS_ERROR,
    PLACE_ORDER,
    PLACE_ORDER_REQUEST,
    PLACE_ORDER_COMPLETED,
    PLACE_ORDER_ERROR,
    SHOW_NOTIFICATION,
} from './actions';

function* fetchOrdersAsync(action) {
    yield put({ type: FETCH_ORDERS_REQUEST });
    try {
        const token = yield select(state => state.auth.data?.token);
        const prevOrders = yield select(state => state.orders.list);
        const response = yield call(fetchOrdersApi, token, action.payload);
        yield put({ type: FETCH_ORDERS_COMPLETED, payload: response });

        // Notify if any order status changed to completed or cancelled
        const prevMap = {};
        (prevOrders || []).forEach(o => { prevMap[o.id] = o.status; });
        (response || []).forEach(order => {
            const prev = prevMap[order.id];
            if (prev && prev !== order.status) {
                if (order.status === 'completed') {
                    yield put({
                        type: SHOW_NOTIFICATION,
                        payload: {
                            id: `order-${order.id}-completed`,
                            title: 'Order Completed! ✅',
                            message: `Your order ${order.order_number} is ready!`,
                            type: 'order',
                        },
                    });
                } else if (order.status === 'cancelled') {
                    yield put({
                        type: SHOW_NOTIFICATION,
                        payload: {
                            id: `order-${order.id}-cancelled`,
                            title: 'Order Cancelled',
                            message: `Your order ${order.order_number} was cancelled.`,
                            type: 'error',
                        },
                    });
                }
            }
        });
    } catch (error) {
        yield put({ type: FETCH_ORDERS_ERROR, payload: error.message });
    }
}

function* placeOrderAsync(action) {
    yield put({ type: PLACE_ORDER_REQUEST });
    try {
        const token = yield select(state => state.auth.data?.token);
        const response = yield call(placeOrderApi, token, action.payload);
        yield put({ type: PLACE_ORDER_COMPLETED, payload: response });
        // Show local notification immediately on order placed
        yield put({
            type: SHOW_NOTIFICATION,
            payload: {
                id: `order-placed-${response.id ?? Date.now()}`,
                title: 'Order Placed! ☕',
                message: `Order ${response.order_number} received. Total: ₱${parseFloat(response.total).toFixed(2)}`,
                type: 'order',
            },
        });
        // Refresh orders list after placing
        const customerId = yield select(state => state.auth.data?.customer_id);
        if (customerId) {
            yield put({ type: FETCH_ORDERS, payload: customerId });
        }
    } catch (error) {
        yield put({ type: PLACE_ORDER_ERROR, payload: error.message });
    }
}

export function* watchFetchOrders() {
    yield takeEvery(FETCH_ORDERS, fetchOrdersAsync);
}

export function* watchPlaceOrder() {
    yield takeEvery(PLACE_ORDER, placeOrderAsync);
}
