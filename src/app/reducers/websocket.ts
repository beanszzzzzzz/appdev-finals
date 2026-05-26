import { WS_CONNECTED, WS_DISCONNECTED, WS_ERROR } from '../sagas/actions';
import type { WebSocketState } from '../../types';

const INITIAL_STATE: WebSocketState = {
    connected: false,
    error: null,
};

interface WSAction {
    type: string;
    payload?: any;
    [key: string]: any;
}

export default function websocketReducer(
    state: WebSocketState = INITIAL_STATE,
    action: WSAction,
): WebSocketState {
    switch (action.type) {
        case WS_CONNECTED:
            return { connected: true, error: null };
        case WS_DISCONNECTED:
            return { ...state, connected: false };
        case WS_ERROR:
            return { ...state, connected: false, error: action.payload };
        default:
            return state;
    }
}
