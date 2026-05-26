import React, { useEffect } from 'react';
import {
    FlatList,
    ListRenderItemInfo,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { RootState, AppNotification, NotificationType } from '../types';
import { MARK_NOTIFICATIONS_READ } from '../app/sagas/actions';

const TYPE_COLOR: Record<NotificationType, string> = {
    order: '#4CAF50',
    success: '#2196F3',
    error: '#F44336',
    info: '#7c5c47',
};

const TYPE_LABEL: Record<NotificationType, string> = {
    order: 'Order',
    success: 'Success',
    error: 'Error',
    info: 'Info',
};

const NotificationsScreen: React.FC = () => {
    const dispatch = useDispatch();
    const navigation = useNavigation();
    const insets = useSafeAreaInsets();
    const history = useSelector((state: RootState) => state.notifications.history);

    // Mark all as read when screen opens
    useEffect(() => {
        dispatch({ type: MARK_NOTIFICATIONS_READ });
    }, [dispatch]);

    const renderItem = ({ item }: ListRenderItemInfo<AppNotification>) => (
        <View style={[styles.card, { borderLeftColor: TYPE_COLOR[item.type] }]}>
            <View style={styles.cardHeader}>
                <View style={[styles.typeBadge, { backgroundColor: TYPE_COLOR[item.type] + '22' }]}>
                    <Text style={[styles.typeBadgeText, { color: TYPE_COLOR[item.type] }]}>
                        {TYPE_LABEL[item.type]}
                    </Text>
                </View>
            </View>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardMessage}>{item.message}</Text>
        </View>
    );

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Text style={styles.backText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Notifications</Text>
                <View style={styles.headerRight} />
            </View>

            {history.length === 0 ? (
                <View style={styles.empty}>
                    <Text style={styles.emptyIcon}>🔔</Text>
                    <Text style={styles.emptyTitle}>No notifications yet</Text>
                    <Text style={styles.emptySubtitle}>
                        Order updates from the admin will appear here.
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={history}
                    keyExtractor={item => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.list}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f0eb',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#7c5c47',
        paddingHorizontal: 16,
        paddingVertical: 14,
    },
    backBtn: {
        width: 70,
    },
    backText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '600',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#fff',
    },
    headerRight: {
        width: 70,
    },
    list: {
        padding: 16,
        gap: 12,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 14,
        borderLeftWidth: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.07,
        shadowRadius: 4,
        elevation: 2,
        marginBottom: 10,
    },
    cardHeader: {
        flexDirection: 'row',
        marginBottom: 6,
    },
    typeBadge: {
        borderRadius: 6,
        paddingHorizontal: 8,
        paddingVertical: 3,
    },
    typeBadgeText: {
        fontSize: 10,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    cardTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 4,
    },
    cardMessage: {
        fontSize: 13,
        color: '#555',
        lineHeight: 19,
    },
    empty: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 32,
    },
    emptyIcon: {
        fontSize: 52,
        marginBottom: 16,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#3d2c1e',
        marginBottom: 8,
    },
    emptySubtitle: {
        fontSize: 14,
        color: '#888',
        textAlign: 'center',
        lineHeight: 20,
    },
});

export default NotificationsScreen;
