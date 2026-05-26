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
} from './actions';

function* fetchOrdersAsync(action) {
    yield put({ type: FETCH_ORDERS_REQUEST });
    try {
        const token = yield select(state => state.auth.data?.token);
        const response = yield call(fetchOrdersApi, token, action.payload);
        yield put({ type: FETCH_ORDERS_COMPLETED, payload: response });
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
