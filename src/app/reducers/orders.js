import {
    FETCH_ORDERS_REQUEST,
    FETCH_ORDERS_COMPLETED,
    FETCH_ORDERS_ERROR,
    PLACE_ORDER_REQUEST,
    PLACE_ORDER_COMPLETED,
    PLACE_ORDER_ERROR,
} from '../sagas/actions';

const INITIAL_STATE = {
    list: [],
    totalOrders: 0,
    customerName: null,
    isLoading: false,
    isError: false,
    errorMessage: null,
    placing: false,
    lastPlaced: null,
};

export default function ordersReducer(state = INITIAL_STATE, action) {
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
        default:
            return state;
    }
}

export const fetchOrders = customerId => ({ type: 'FETCH_ORDERS', payload: customerId });
export const placeOrder = payload => ({ type: 'PLACE_ORDER', payload });
