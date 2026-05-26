import { DISMISS_NOTIFICATION, MARK_NOTIFICATIONS_READ, SET_FCM_TOKEN, SHOW_NOTIFICATION } from '../sagas/actions';
import type { NotificationsState } from '../../types';

const INITIAL_STATE: NotificationsState = {
    current: null,
    fcmToken: null,
    history: [],
    unreadCount: 0,
};

interface NotifAction {
    type: string;
    payload?: any;
    [key: string]: any;
}

export default function notificationsReducer(
    state: NotificationsState = INITIAL_STATE,
    action: NotifAction,
): NotificationsState {
    switch (action.type) {
        case SHOW_NOTIFICATION:
            return {
                ...state,
                current: action.payload,
                history: [action.payload, ...state.history].slice(0, 50),
                unreadCount: state.unreadCount + 1,
            };
        case DISMISS_NOTIFICATION:
            return { ...state, current: null };
        case MARK_NOTIFICATIONS_READ:
            return { ...state, unreadCount: 0 };
        case SET_FCM_TOKEN:
            return { ...state, fcmToken: action.payload };
        default:
            return state;
    }
}
