import { applyMiddleware, combineReducers, createStore } from 'redux';
import { persistReducer, persistStore } from 'redux-persist';
import createSagaMiddleware, { Task } from 'redux-saga';
import AsyncStorage from '@react-native-async-storage/async-storage';

import auth from '../reducers/auth';
import products from '../reducers/products';
import orders from '../reducers/orders';
import websocket from '../reducers/websocket';
import notifications from '../reducers/notifications';

const sagaMiddleware = createSagaMiddleware();

const rootPersistConfig = {
    key: 'root',
    storage: AsyncStorage,
    blacklist: ['auth', 'websocket', 'notifications'],
};

const authPersistConfig = {
    key: 'auth',
    storage: AsyncStorage,
    blacklist: ['data'],
};

const rootReducer = combineReducers({
    auth: persistReducer(authPersistConfig, auth),
    products,
    orders,
    websocket,
    notifications,
});

const persistedReducer = persistReducer(rootPersistConfig, rootReducer);

export default function configureStore() {
    const store = createStore(persistedReducer, applyMiddleware(sagaMiddleware));
    const persistor = persistStore(store);
    const runSaga = sagaMiddleware.run;
    return { store, persistor, runSaga };
}
