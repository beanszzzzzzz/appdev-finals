import { call, put, takeEvery } from 'redux-saga/effects';
import { authLogin, authRegister } from '../api/auth';
import type { LoginPayload, RegisterPayload } from '../../types';

import {
    USER_LOGIN,
    USER_LOGIN_COMPLETED,
    USER_LOGIN_ERROR,
    USER_LOGIN_REQUEST,
    USER_REGISTER,
    USER_REGISTER_COMPLETED,
    USER_REGISTER_ERROR,
    USER_REGISTER_REQUEST,
    REGISTER_FCM_TOKEN,
} from './actions';

interface LoginAction {
    type: string;
    payload: LoginPayload;
}

interface RegisterAction {
    type: string;
    payload: RegisterPayload;
}

export function* userLoginAsync(action: LoginAction) {
    yield put({ type: USER_LOGIN_REQUEST });
    try {
        const response: any = yield call(authLogin, action.payload);
        yield put({ type: USER_LOGIN_COMPLETED, payload: response });
        // Sync FCM token now that we have a customer_id
        yield put({ type: REGISTER_FCM_TOKEN });
    } catch (error: any) {
        yield put({ type: USER_LOGIN_ERROR, payload: error.message });
    }
}

export function* userLogin() {
    yield takeEvery(USER_LOGIN, userLoginAsync);
}

export function* userRegisterAsync(action: RegisterAction) {
    yield put({ type: USER_REGISTER_REQUEST });
    try {
        const response: any = yield call(authRegister, action.payload);
        yield put({ type: USER_REGISTER_COMPLETED, payload: response });
        // Sync FCM token now that we have a customer_id
        yield put({ type: REGISTER_FCM_TOKEN });
    } catch (error: any) {
        yield put({ type: USER_REGISTER_ERROR, payload: error.message });
    }
}

export function* userRegister() {
    yield takeEvery(USER_REGISTER, userRegisterAsync);
}
