import { call, put, take, fork, cancelled, select, delay } from 'redux-saga/effects';
import type { Task } from 'redux-saga';
import { USER_LOGIN_COMPLETED, USER_LOGIN_RESET, FETCH_ORDERS } from './actions';
import type { RootState } from '../../types';

const POLL_INTERVAL_MS = 20_000; // 20 seconds

function* pollOrders() {
    try {
        while (true) {
            yield delay(POLL_INTERVAL_MS);
            const customerId: number | undefined = yield select(
                (state: RootState) =>
                    state.auth.data?.customer_id ?? state.auth.data?.customerId,
            );
            if (customerId) {
                yield put({ type: FETCH_ORDERS, payload: customerId });
            }
        }
    } finally {
        if (yield cancelled()) {
            // Task cancelled on logout — nothing to clean up
        }
    }
}

function* watchLoginForPolling() {
    while (true) {
        yield take(USER_LOGIN_COMPLETED);
        const pollTask: Task = yield fork(pollOrders);
        yield take(USER_LOGIN_RESET);
        pollTask.cancel();
    }
}

export function* watchOrderPolling() {
    yield fork(watchLoginForPolling);
}
