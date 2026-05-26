import { call, put, select, takeEvery } from 'redux-saga/effects';
import {
    fetchOrders as fetchOrdersApi,
    placeOrder as placeOrderApi,
    updateOrder as updateOrderApi,
    cancelOrder as cancelOrderApi,
} from '../api/orders';
import type { RootState } from '../../types';
import {
    FETCH_ORDERS,
    FETCH_ORDERS_REQUEST,
    FETCH_ORDERS_COMPLETED,
    FETCH_ORDERS_ERROR,
    PLACE_ORDER,
    PLACE_ORDER_REQUEST,
    PLACE_ORDER_COMPLETED,
    PLACE_ORDER_ERROR,
    UPDATE_ORDER,
    UPDATE_ORDER_REQUEST,
    UPDATE_ORDER_COMPLETED,
    UPDATE_ORDER_ERROR,
    CANCEL_ORDER,
    CANCEL_ORDER_REQUEST,
    CANCEL_ORDER_COMPLETED,
    CANCEL_ORDER_ERROR,
    SHOW_NOTIFICATION,
} from './actions';

interface FetchOrdersAction {
    type: string;
    payload: number; // customerId
}

interface PlaceOrderAction {
    type: string;
    payload: any;
}

function* fetchOrdersAsync(action: FetchOrdersAction) {
    yield put({ type: FETCH_ORDERS_REQUEST });
    try {
        const token: string | undefined = yield select(
            (state: RootState) => state.auth.data?.token,
        );
        const response: any = yield call(fetchOrdersApi, token, action.payload);
        yield put({ type: FETCH_ORDERS_COMPLETED, payload: response });
    } catch (error: any) {
        yield put({ type: FETCH_ORDERS_ERROR, payload: error.message });
    }
}

function* placeOrderAsync(action: PlaceOrderAction) {
    yield put({ type: PLACE_ORDER_REQUEST });
    try {
        const token: string | undefined = yield select(
            (state: RootState) => state.auth.data?.token,
        );
        const response: any = yield call(placeOrderApi, token, action.payload);
        yield put({ type: PLACE_ORDER_COMPLETED, payload: response });

        const customerId: number | undefined = yield select(
            (state: RootState) =>
                state.auth.data?.customer_id ?? state.auth.data?.customerId,
        );
        if (customerId) {
            yield put({ type: FETCH_ORDERS, payload: customerId });
        }
    } catch (error: any) {
        yield put({ type: PLACE_ORDER_ERROR, payload: error.message });
    }
}

export function* watchFetchOrders() {
    yield takeEvery(FETCH_ORDERS, fetchOrdersAsync);
}

export function* watchPlaceOrder() {
    yield takeEvery(PLACE_ORDER, placeOrderAsync);
}

function* updateOrderAsync(action: PlaceOrderAction) {
    yield put({ type: UPDATE_ORDER_REQUEST });
    try {
        const token: string | undefined = yield select(
            (state: RootState) => state.auth.data?.token,
        );
        yield call(updateOrderApi, token, action.payload);
        yield put({ type: UPDATE_ORDER_COMPLETED });
        yield put({
            type: SHOW_NOTIFICATION,
            payload: {
                id: Date.now().toString(),
                title: 'Order Updated',
                message: 'Your pending order has been updated.',
                type: 'success',
            },
        });
        const customerId: number | undefined = yield select(
            (state: RootState) =>
                state.auth.data?.customer_id ?? state.auth.data?.customerId,
        );
        if (customerId) {
            yield put({ type: FETCH_ORDERS, payload: customerId });
        }
    } catch (error: any) {
        yield put({ type: UPDATE_ORDER_ERROR, payload: error.message });
    }
}

function* cancelOrderAsync(action: PlaceOrderAction) {
    yield put({ type: CANCEL_ORDER_REQUEST });
    try {
        const token: string | undefined = yield select(
            (state: RootState) => state.auth.data?.token,
        );
        yield call(cancelOrderApi, token, action.payload);
        yield put({ type: CANCEL_ORDER_COMPLETED });
        yield put({
            type: SHOW_NOTIFICATION,
            payload: {
                id: Date.now().toString(),
                title: 'Order Cancelled',
                message: 'Your order has been cancelled.',
                type: 'info',
            },
        });
        const customerId: number | undefined = yield select(
            (state: RootState) =>
                state.auth.data?.customer_id ?? state.auth.data?.customerId,
        );
        if (customerId) {
            yield put({ type: FETCH_ORDERS, payload: customerId });
        }
    } catch (error: any) {
        yield put({ type: CANCEL_ORDER_ERROR, payload: error.message });
    }
}

export function* watchUpdateOrder() {
    yield takeEvery(UPDATE_ORDER, updateOrderAsync);
}

export function* watchCancelOrder() {
    yield takeEvery(CANCEL_ORDER, cancelOrderAsync);
}
