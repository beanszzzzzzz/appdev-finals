import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { RootState, NotificationType } from '../types';
import { DISMISS_NOTIFICATION } from '../app/sagas/actions';

const BORDER_COLORS: Record<NotificationType, string> = {
    order: '#4CAF50',
    success: '#2196F3',
    error: '#F44336',
    info: '#6B4226',
};

export default function NotificationBanner() {
    const dispatch = useDispatch();
    const insets = useSafeAreaInsets();
    const current = useSelector((state: RootState) => state.notifications.current);
    const translateY = useRef(new Animated.Value(-120)).current;
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }

        if (current) {
            Animated.spring(translateY, {
                toValue: 0,
                useNativeDriver: true,
                tension: 80,
                friction: 12,
            }).start();

            timerRef.current = setTimeout(() => {
                dispatch({ type: DISMISS_NOTIFICATION });
            }, 4000);
        } else {
            Animated.timing(translateY, {
                toValue: -120,
                duration: 250,
                useNativeDriver: true,
            }).start();
        }

        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, [current, dispatch, translateY]);

    return (
        <Animated.View
            style={[
                styles.container,
                {
                    top: insets.top + 8,
                    transform: [{ translateY }],
                    borderLeftColor: current ? BORDER_COLORS[current.type] : BORDER_COLORS.info,
                },
            ]}
            pointerEvents={current ? 'auto' : 'none'}
        >
            {current && (
                <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() => dispatch({ type: DISMISS_NOTIFICATION })}
                    style={styles.inner}
                >
                    <Text style={styles.title}>{current.title}</Text>
                    <Text style={styles.message} numberOfLines={2}>
                        {current.message}
                    </Text>
                </TouchableOpacity>
            )}
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        left: 16,
        right: 16,
        zIndex: 9999,
        elevation: 10,
        backgroundColor: '#fff',
        borderRadius: 12,
        borderLeftWidth: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.15,
        shadowRadius: 6,
    },
    inner: {
        padding: 14,
    },
    title: {
        fontWeight: '700',
        fontSize: 14,
        color: '#1a1a1a',
        marginBottom: 2,
    },
    message: {
        fontSize: 13,
        color: '#555',
        lineHeight: 18,
    },
});
