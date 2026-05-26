import { all } from 'redux-saga/effects';
import { userLogin, userRegister } from './auth';
import { watchFetchProducts } from './products';
import { watchFetchOrders, watchPlaceOrder } from './orders';

export default function* rootSaga() {
  yield all([
    userLogin(),
    userRegister(),
    watchFetchProducts(),
    watchFetchOrders(),
    watchPlaceOrder(),
  ]);
}
