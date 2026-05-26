import {
    FETCH_PRODUCTS_REQUEST,
    FETCH_PRODUCTS_COMPLETED,
    FETCH_PRODUCTS_ERROR,
} from '../sagas/actions';
import type { ProductsState } from '../../types';

const INITIAL_STATE: ProductsState = {
    items: [],
    isLoading: false,
    isError: false,
    errorMessage: null,
};

interface ProductsAction {
    type: string;
    payload?: any;
    [key: string]: any;
}

export default function productsReducer(
    state: ProductsState = INITIAL_STATE,
    action: ProductsAction,
): ProductsState {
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
