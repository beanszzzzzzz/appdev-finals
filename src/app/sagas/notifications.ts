import { call, select, takeLatest } from 'redux-saga/effects';
import { registerFcmToken } from '../api/auth';
import type { RootState } from '../../types';
import { SET_FCM_TOKEN, REGISTER_FCM_TOKEN, USER_LOGIN_COMPLETED } from './actions';

function* syncFcmToken() {
    try {
        const state: RootState = yield select();
        const customerId: number | undefined =
            state.auth.data?.customer_id ?? state.auth.data?.customerId;
        const fcmToken: string | null = state.notifications.fcmToken;

        if (customerId && fcmToken) {
            yield call(registerFcmToken, customerId, fcmToken);
        }
    } catch {
        // Silently ignore — notifications are non-critical
    }
}

export function* watchFcmToken() {
    // Send token on first receipt, refresh, or after login (so the token is always registered)
    yield takeLatest([SET_FCM_TOKEN, REGISTER_FCM_TOKEN, USER_LOGIN_COMPLETED], syncFcmToken);
}
