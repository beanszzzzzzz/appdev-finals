import {
    FETCH_PRODUCTS_REQUEST,
    FETCH_PRODUCTS_COMPLETED,
    FETCH_PRODUCTS_ERROR,
} from '../sagas/actions';

const INITIAL_STATE = {
    items: [],
    isLoading: false,
    isError: false,
    errorMessage: null,
};

export default function productsReducer(state = INITIAL_STATE, action) {
    switch (action.type) {
        case FETCH_PRODUCTS_REQUEST:
            return { ...state, isLoading: true, isError: false };
        case FETCH_PRODUCTS_COMPLETED:
            return { ...state, items: action.payload, isLoading: false };
        case FETCH_PRODUCTS_ERROR:
            return { ...state, isLoading: false, isError: true, errorMessage: action.payload };
        default:
            return state;
    }
}

export const fetchProducts = () => ({ type: 'FETCH_PRODUCTS' });
