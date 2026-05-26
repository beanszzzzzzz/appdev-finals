import { call, put, select, takeEvery } from 'redux-saga/effects';
import { fetchProducts as fetchProductsApi } from '../api/products';
import type { RootState } from '../../types';
import {
    FETCH_PRODUCTS,
    FETCH_PRODUCTS_REQUEST,
    FETCH_PRODUCTS_COMPLETED,
    FETCH_PRODUCTS_ERROR,
} from './actions';

function* fetchProductsAsync() {
    yield put({ type: FETCH_PRODUCTS_REQUEST });
    try {
        const token: string | undefined = yield select(
            (state: RootState) => state.auth.data?.token,
        );
        const response: any = yield call(fetchProductsApi, token);
        yield put({ type: FETCH_PRODUCTS_COMPLETED, payload: response.products });
    } catch (error: any) {
        yield put({ type: FETCH_PRODUCTS_ERROR, payload: error.message });
    }
}

export function* watchFetchProducts() {
    yield takeEvery(FETCH_PRODUCTS, fetchProductsAsync);
}
