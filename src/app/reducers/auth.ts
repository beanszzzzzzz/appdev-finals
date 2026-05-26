import {
    USER_LOGIN,
    USER_LOGIN_COMPLETED,
    USER_LOGIN_ERROR,
    USER_LOGIN_REQUEST,
    USER_LOGIN_RESET,
    USER_REGISTER,
    USER_REGISTER_COMPLETED,
    USER_REGISTER_ERROR,
    USER_REGISTER_REQUEST,
} from '../sagas/actions';
import type { AuthState, AuthData, LoginPayload, RegisterPayload } from '../../types';

export const GOOGLE_LOGIN_SUCCESS = 'GOOGLE_LOGIN_SUCCESS';

const INITIAL_STATE: AuthState = {
    data: null,
    isLoading: false,
    isError: false,
    errorMessage: null,
};

interface AuthAction {
    type: string;
    payload?: any;
    [key: string]: any;
}

export default function reducer(state: AuthState = INITIAL_STATE, action: AuthAction): AuthState {
    switch (action.type) {
        case USER_LOGIN_REQUEST:
            return { ...state, data: null, isLoading: true, isError: false };
        case USER_LOGIN_COMPLETED:
            return { ...state, data: action.payload, isLoading: false, isError: false };
        case USER_LOGIN_ERROR:
            return {
                data: null,
                isLoading: false,
                isError: true,
                errorMessage: action.payload || 'Login failed',
            };
        case USER_REGISTER_REQUEST:
            return { ...state, data: null, isLoading: true, isError: false };
        case USER_REGISTER_COMPLETED:
            return { ...state, data: action.payload, isLoading: false, isError: false };
        case USER_REGISTER_ERROR:
            return {
                data: null,
                isLoading: false,
                isError: true,
                errorMessage: action.payload || 'Register failed',
            };
        case USER_LOGIN_RESET:
            return INITIAL_STATE;
        case GOOGLE_LOGIN_SUCCESS:
            return { ...state, data: action.payload, isLoading: false, isError: false };
        default:
            return state;
    }
}

export const userLogin = (payload: LoginPayload) => ({ type: USER_LOGIN, payload });
export const userRegister = (payload: RegisterPayload) => ({ type: USER_REGISTER, payload });
export const resetLogin = () => ({ type: USER_LOGIN_RESET });
