import { all } from 'redux-saga/effects';
import { userLogin, userRegister } from './auth';
import { watchFetchProducts } from './products';
import { watchFetchOrders, watchPlaceOrder, watchUpdateOrder, watchCancelOrder } from './orders';
import { watchWebSocket } from './websocket';
import { watchOrderPolling } from './polling';

export default function* rootSaga() {
    yield all([
        userLogin(),
        userRegister(),
        watchFetchProducts(),
        watchFetchOrders(),
        watchPlaceOrder(),
        watchUpdateOrder(),
        watchCancelOrder(),
        watchWebSocket(),
        watchOrderPolling(),
    ]);
}
