import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { resetLogin } from '../app/reducers/auth';
import { authLogout } from '../app/api/auth';
import ROUTES from '../utils/routes';

const HeaderActions = () => {
    const dispatch = useDispatch();
    const navigation = useNavigation();
    const authData = useSelector(state => state.auth.data);
    const unreadCount = useSelector(state => state.notifications.unreadCount);

    const handleLogout = async () => {
        const id = authData?.customer_id ?? authData?.customerId;
        if (id) {
            try { await authLogout({ customer_id: id }); } catch { }
        }
        dispatch(resetLogin());
    };

    return (
        <View style={styles.container}>
            <TouchableOpacity
                onPress={() => navigation.navigate(ROUTES.NOTIFICATIONS)}
                style={styles.bellBtn}
            >
                <Text style={styles.bellEmoji}>🔔</Text>
                {unreadCount > 0 && (
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </Text>
                    </View>
                )}
            </TouchableOpacity>
            <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
                <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 10,
    },
    bellBtn: {
        padding: 8,
        marginRight: 4,
    },
    bellEmoji: {
        fontSize: 22,
    },
    badge: {
        position: 'absolute',
        top: 4,
        right: 2,
        backgroundColor: '#ef4444',
        borderRadius: 9,
        minWidth: 17,
        height: 17,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 3,
    },
    badgeText: {
        color: '#fff',
        fontSize: 9,
        fontWeight: 'bold',
    },
    logoutBtn: {
        backgroundColor: 'rgba(255,255,255,0.25)',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    logoutText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '600',
    },
});

export default HeaderActions;
