import { eventChannel, END, EventChannel } from 'redux-saga';
import { call, put, take, select, takeLatest, cancelled, fork } from 'redux-saga/effects';
import wsService from '../../services/websocket';
import type { RootState } from '../../types';
import {
    USER_LOGIN_COMPLETED,
    USER_LOGIN_RESET,
    WS_CONNECTED,
    WS_DISCONNECTED,
    WS_ERROR,
    WS_CONNECT,
    WS_DISCONNECT,
    FETCH_ORDERS,
    FETCH_ORDERS_COMPLETED,
    SHOW_NOTIFICATION,
} from './actions';

interface WSChannelEvent {
    type: 'message' | 'status';
    data?: any;
    connected?: boolean;
    error?: string;
}

function createWebSocketChannel(token: string, customerId: number): EventChannel<WSChannelEvent> {
    return eventChannel(emit => {
        wsService.onMessage(event => {
            emit({ type: 'message', data: event });
        });

        wsService.onStatusChange((connected, error) => {
            emit({ type: 'status', connected, error });
        });

        wsService.connect(token, customerId);

        return () => {
            wsService.disconnect();
        };
    });
}

function* handleWebSocketEvents(token: string, customerId: number) {
    const channel: EventChannel<WSChannelEvent> = yield call(
        createWebSocketChannel,
        token,
        customerId,
    );

    try {
        while (true) {
            const event: WSChannelEvent = yield take(channel);

            if (event.type === 'status') {
                if (event.connected) {
                    yield put({ type: WS_CONNECTED });
                } else {
                    yield put({ type: event.error ? WS_ERROR : WS_DISCONNECTED, payload: event.error });
                }
            } else if (event.type === 'message' && event.data) {
                const { type: msgType, payload } = event.data;

                switch (msgType) {
                    case 'order_update':
                    case 'order_created':
                    case 'order_status_changed':
                        // Re-fetch orders to reflect real-time changes
                        yield put({ type: FETCH_ORDERS, payload: customerId });
                        yield put({
                            type: SHOW_NOTIFICATION,
                            payload: {
                                id: Date.now().toString(),
                                title: 'Order Update',
                                message:
                                    msgType === 'order_created'
                                        ? 'Your order has been placed.'
                                        : 'Your order status has been updated.',
                                type: 'order',
                            },
                        });
                        break;
                    case 'orders_updated':
                        if (payload) {
                            yield put({ type: FETCH_ORDERS_COMPLETED, payload });
                        }
                        break;
                    default:
                        break;
                }
            }
        }
    } finally {
        if (yield cancelled()) {
            channel.close();
            wsService.disconnect();
            yield put({ type: WS_DISCONNECTED });
        }
    }
}

function* watchLoginForWS() {
    while (true) {
        // Wait for login success
        const action: any = yield take(USER_LOGIN_COMPLETED);
        const token: string | undefined = action.payload?.token;
        const customerId: number | undefined =
            action.payload?.customer_id ?? action.payload?.customerId;

        if (token && customerId) {
            // Fork the WS handler
            const wsTask: any = yield fork(handleWebSocketEvents, token, customerId);

            // Wait for logout
            yield take(USER_LOGIN_RESET);

            // Cancel the WS task on logout
            if (wsTask) {
                wsTask.cancel();
            }
            wsService.disconnect();
            yield put({ type: WS_DISCONNECTED });
        }
    }
}

export function* watchWebSocket() {
    yield fork(watchLoginForWS);
}
