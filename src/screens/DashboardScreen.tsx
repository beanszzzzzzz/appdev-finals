import React, { useEffect } from 'react';
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../app/reducers/products';
import { fetchOrders } from '../app/reducers/orders';
import type { RootState, Order } from '../types';

const DashboardScreen: React.FC = () => {
    const dispatch = useDispatch();
    const authData = useSelector((state: RootState) => state.auth.data);
    const { items: products, isLoading: productsLoading } = useSelector(
        (state: RootState) => state.products,
    );
    const { list: orders, totalOrders, isLoading: ordersLoading } = useSelector(
        (state: RootState) => state.orders,
    );
    const wsConnected = useSelector((state: RootState) => state.websocket.connected);

    const customerId = authData?.customer_id ?? authData?.customerId;
    const userName = authData?.name || authData?.email || 'Customer';

    const loadData = () => {
        dispatch(fetchProducts());
        if (customerId) {
            dispatch(fetchOrders(customerId));
        }
    };

    useEffect(() => {
        loadData();
    }, [customerId]);

    const isRefreshing = productsLoading || ordersLoading;
    const featuredProducts = products.slice(0, 3);
    const pendingOrders = orders.filter(o => o.status === 'pending').length;
    const completedOrders = orders.filter(o => o.status !== 'pending').length;

    const orderedByProduct = Object.entries(
        orders.reduce<Record<string, number>>((acc, order) => {
            (order.items || []).forEach(item => {
                const key = item.product_name || `Product #${item.product_id}`;
                acc[key] = (acc[key] || 0) + Number(item.quantity || 0);
            });
            return acc;
        }, {}),
    )
        .map(([name, qty]) => ({ name, qty }))
        .sort((a, b) => b.qty - a.qty)
        .slice(0, 5);

    return (
        <ScrollView
            style={styles.container}
            refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={loadData} />}
        >
            {/* Greeting */}
            <View style={styles.greeting}>
                <Text style={styles.greetingTitle}>Hello, {userName.split(' ')[0]}! ☕</Text>
                <Text style={styles.greetingSub}>Welcome to Carpe Diem Coffee</Text>
                {wsConnected && (
                    <Text style={styles.wsIndicator}>● Live updates active</Text>
                )}
            </View>

            {/* Stats */}
            <View style={styles.statsRow}>
                <View style={styles.statCard}>
                    <Text style={styles.statNumber}>{totalOrders}</Text>
                    <Text style={styles.statLabel}>Total Orders</Text>
                </View>
                <View style={styles.statCard}>
                    <Text style={styles.statNumber}>{pendingOrders}</Text>
                    <Text style={styles.statLabel}>Pending</Text>
                </View>
                <View style={styles.statCard}>
                    <Text style={styles.statNumber}>{completedOrders}</Text>
                    <Text style={styles.statLabel}>Completed</Text>
                </View>
            </View>

            {/* Recent Orders */}
            {orders.length > 0 && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Recent Orders</Text>
                    {orders.slice(0, 2).map((order: Order) => (
                        <View key={order.id} style={styles.orderCard}>
                            <View>
                                <Text style={styles.orderNum}>{order.order_number}</Text>
                                <Text style={styles.orderDate}>{order.created_at?.slice(0, 10)}</Text>
                            </View>
                            <View style={styles.orderRight}>
                                <Text style={styles.orderTotal}>₱{parseFloat(String(order.total)).toFixed(2)}</Text>
                                <View
                                    style={[
                                        styles.badge,
                                        order.status === 'pending' ? styles.badgePending : styles.badgeDone,
                                    ]}
                                >
                                    <Text style={styles.badgeText}>{order.status}</Text>
                                </View>
                            </View>
                        </View>
                    ))}
                </View>
            )}

            {orderedByProduct.length > 0 && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>How Many You Ordered Per Product</Text>
                    {orderedByProduct.map(row => (
                        <View key={row.name} style={styles.productQtyCard}>
                            <Text style={styles.productQtyName}>{row.name}</Text>
                            <View style={styles.productQtyBadge}>
                                <Text style={styles.productQtyBadgeText}>
                                    {row.qty} cup{row.qty > 1 ? 's' : ''}
                                </Text>
                            </View>
                        </View>
                    ))}
                </View>
            )}

            {/* Featured Menu */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Featured Drinks</Text>
                {productsLoading ? (
                    <ActivityIndicator color="#7c5c47" />
                ) : (
                    featuredProducts.map(p => (
                        <View key={p.id} style={styles.productCard}>
                            <View style={styles.productInfo}>
                                <Text style={styles.productName}>{p.name}</Text>
                                <Text style={styles.productCat}>{p.category}</Text>
                            </View>
                            <View style={styles.productRight}>
                                <Text style={styles.productPrice}>₱{parseFloat(String(p.price)).toFixed(2)}</Text>
                                <View
                                    style={[
                                        styles.badge,
                                        p.available ? styles.badgeDone : styles.badgePending,
                                    ]}
                                >
                                    <Text style={styles.badgeText}>
                                        {p.available ? 'Available' : 'Sold out'}
                                    </Text>
                                </View>
                            </View>
                        </View>
                    ))
                )}
                {featuredProducts.length === 0 && !productsLoading && (
                    <Text style={styles.emptyText}>No products loaded yet. Pull to refresh.</Text>
                )}
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f0eb' },
    greeting: {
        backgroundColor: '#7c5c47',
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 22,
    },
    greetingTitle: { fontSize: 22, fontWeight: 'bold', color: '#fff' },
    greetingSub: { fontSize: 13, color: '#e0c9bb', marginTop: 2 },
    wsIndicator: { fontSize: 11, color: '#a8e6cf', marginTop: 4 },
    statsRow: { flexDirection: 'row', padding: 16, gap: 10 },
    statCard: {
        flex: 1,
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 14,
        alignItems: 'center',
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.07,
        shadowRadius: 4,
    },
    statNumber: { fontSize: 26, fontWeight: 'bold', color: '#7c5c47' },
    statLabel: { fontSize: 11, color: '#888', marginTop: 2 },
    section: { paddingHorizontal: 16, marginBottom: 20 },
    sectionTitle: { fontSize: 17, fontWeight: 'bold', color: '#6b3f2a', marginBottom: 10 },
    orderCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 14,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.06,
        shadowRadius: 4,
    },
    orderNum: { fontSize: 14, fontWeight: '600', color: '#3d2314' },
    orderDate: { fontSize: 12, color: '#888', marginTop: 2 },
    orderRight: { alignItems: 'flex-end' },
    orderTotal: { fontSize: 15, fontWeight: 'bold', color: '#7c5c47' },
    productCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 14,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.06,
        shadowRadius: 4,
    },
    productInfo: { flex: 1 },
    productName: { fontSize: 15, fontWeight: '600', color: '#3d2314' },
    productCat: { fontSize: 12, color: '#888', marginTop: 2 },
    productRight: { alignItems: 'flex-end' },
    productPrice: { fontSize: 15, fontWeight: 'bold', color: '#7c5c47', marginBottom: 4 },
    badge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
    badgePending: { backgroundColor: '#fde68a' },
    badgeDone: { backgroundColor: '#d1fae5' },
    badgeText: { fontSize: 11, fontWeight: '600', color: '#444' },
    productQtyCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 12,
        marginBottom: 8,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        elevation: 1,
    },
    productQtyName: {
        flex: 1,
        fontSize: 14,
        fontWeight: '600',
        color: '#3d2314',
        marginRight: 8,
    },
    productQtyBadge: {
        backgroundColor: '#f0e8e1',
        borderRadius: 12,
        paddingHorizontal: 10,
        paddingVertical: 4,
    },
    productQtyBadgeText: { color: '#7c5c47', fontSize: 12, fontWeight: '700' },
    emptyText: { color: '#aaa', fontSize: 13, textAlign: 'center', marginTop: 10 },
});

export default DashboardScreen;
