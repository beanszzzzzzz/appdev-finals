import {
    FETCH_ORDERS_REQUEST,
    FETCH_ORDERS_COMPLETED,
    FETCH_ORDERS_ERROR,
    PLACE_ORDER_REQUEST,
    PLACE_ORDER_COMPLETED,
    PLACE_ORDER_ERROR,
    UPDATE_ORDER_REQUEST,
    UPDATE_ORDER_COMPLETED,
    UPDATE_ORDER_ERROR,
    CANCEL_ORDER_REQUEST,
    CANCEL_ORDER_COMPLETED,
    CANCEL_ORDER_ERROR,
} from '../sagas/actions';
import type { UpdateOrderPayload, CancelOrderPayload } from '../../types';
import type { OrdersState, Order } from '../../types';

const INITIAL_STATE: OrdersState = {
    list: [],
    totalOrders: 0,
    customerName: null,
    isLoading: false,
    isError: false,
    errorMessage: null,
    placing: false,
    lastPlaced: null,
    updating: false,
    updateError: null,
    cancelling: false,
    cancelError: null,
};

interface OrdersAction {
    type: string;
    payload?: any;
    [key: string]: any;
}

export default function ordersReducer(
    state: OrdersState = INITIAL_STATE,
    action: OrdersAction,
): OrdersState {
    switch (action.type) {
        case FETCH_ORDERS_REQUEST:
            return { ...state, isLoading: true, isError: false };
        case FETCH_ORDERS_COMPLETED:
            return {
                ...state,
                list: action.payload.orders,
                totalOrders: action.payload.total_orders,
                customerName: action.payload.customer,
                isLoading: false,
            };
        case FETCH_ORDERS_ERROR:
            return { ...state, isLoading: false, isError: true, errorMessage: action.payload };
        case PLACE_ORDER_REQUEST:
            return { ...state, placing: true };
        case PLACE_ORDER_COMPLETED:
            return { ...state, placing: false, lastPlaced: action.payload };
        case PLACE_ORDER_ERROR:
            return { ...state, placing: false, isError: true, errorMessage: action.payload };
        case UPDATE_ORDER_REQUEST:
            return { ...state, updating: true, updateError: null };
        case UPDATE_ORDER_COMPLETED:
            return { ...state, updating: false, updateError: null };
        case UPDATE_ORDER_ERROR:
            return { ...state, updating: false, updateError: action.payload };
        case CANCEL_ORDER_REQUEST:
            return { ...state, cancelling: true, cancelError: null };
        case CANCEL_ORDER_COMPLETED:
            return { ...state, cancelling: false, cancelError: null };
        case CANCEL_ORDER_ERROR:
            return { ...state, cancelling: false, cancelError: action.payload };
        default:
            return state;
    }
}

export const fetchOrders = (customerId: number) => ({ type: 'FETCH_ORDERS', payload: customerId });
export const placeOrder = (payload: any) => ({ type: 'PLACE_ORDER', payload });
export const updateOrder = (payload: UpdateOrderPayload) => ({ type: 'UPDATE_ORDER', payload });
export const cancelOrder = (payload: CancelOrderPayload) => ({ type: 'CANCEL_ORDER', payload });
