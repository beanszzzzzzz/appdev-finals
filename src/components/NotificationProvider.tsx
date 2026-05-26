import React, { useEffect } from 'react';
import messaging, { FirebaseMessagingTypes } from '@react-native-firebase/messaging';
import { useDispatch } from 'react-redux';

import NotificationBanner from './NotificationBanner';
import { DISMISS_NOTIFICATION, SET_FCM_TOKEN, SHOW_NOTIFICATION } from '../app/sagas/actions';

interface Props {
    children: React.ReactNode;
}

function buildNotification(remoteMessage: FirebaseMessagingTypes.RemoteMessage) {
    return {
        id: remoteMessage.messageId ?? Date.now().toString(),
        title: remoteMessage.notification?.title ?? 'New notification',
        message: remoteMessage.notification?.body ?? '',
        type: (remoteMessage.data?.type === 'order_status_changed' ? 'order' : 'info') as any,
    };
}

export default function NotificationProvider({ children }: Props) {
    const dispatch = useDispatch();

    useEffect(() => {
        // Request permission and get FCM token
        messaging()
            .requestPermission()
            .then(authStatus => {
                const enabled =
                    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
                    authStatus === messaging.AuthorizationStatus.PROVISIONAL;

                if (enabled) {
                    messaging()
                        .getToken()
                        .then(token => {
                            if (token) {
                                dispatch({ type: SET_FCM_TOKEN, payload: token });
                            }
                        })
                        .catch(() => { });
                }
            })
            .catch(() => { });

        // Foreground FCM message handler
        const unsubscribeForeground = messaging().onMessage(async remoteMessage => {
            dispatch({
                type: SHOW_NOTIFICATION,
                payload: buildNotification(remoteMessage),
            });
        });

        // Background tap: app was in background, user taps notification
        const unsubscribeBackground = messaging().onNotificationOpenedApp(remoteMessage => {
            dispatch({
                type: SHOW_NOTIFICATION,
                payload: buildNotification(remoteMessage),
            });
        });

        // Quit-state tap: app was killed, user taps notification to open
        messaging()
            .getInitialNotification()
            .then(remoteMessage => {
                if (remoteMessage) {
                    dispatch({
                        type: SHOW_NOTIFICATION,
                        payload: buildNotification(remoteMessage),
                    });
                }
            })
            .catch(() => { });

        // FCM token refresh handler
        const unsubscribeTokenRefresh = messaging().onTokenRefresh(token => {
            dispatch({ type: SET_FCM_TOKEN, payload: token });
        });

        return () => {
            unsubscribeForeground();
            unsubscribeBackground();
            unsubscribeTokenRefresh();
            dispatch({ type: DISMISS_NOTIFICATION });
        };
    }, [dispatch]);

    return (
        <>
            {children}
            <NotificationBanner />
        </>
    );
}
