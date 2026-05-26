import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    ListRenderItemInfo,
    Modal,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrders, updateOrder as updateOrderAction, cancelOrder as cancelOrderAction } from '../app/reducers/orders';
import type { RootState, Order } from '../types';

interface StatusStyle {
    bg: string;
    text: string;
}

const statusStyle = (status: string): StatusStyle => {
    switch (status) {
        case 'pending':
            return { bg: '#fde68a', text: '#92400e' };
        case 'completed':
            return { bg: '#d1fae5', text: '#065f46' };
        case 'cancelled':
            return { bg: '#fee2e2', text: '#991b1b' };
        default:
            return { bg: '#e5e7eb', text: '#374151' };
    }
};

interface EditItem {
    product_id: number;
    product_name: string;
    quantity: number;
}

const MyOrdersScreen: React.FC = () => {
    const dispatch = useDispatch();
    const authData = useSelector((state: RootState) => state.auth.data);
    const { list: orders, isLoading, totalOrders } = useSelector(
        (state: RootState) => state.orders,
    );

    const { updating, cancelling, updateError, cancelError } = useSelector(
        (state: RootState) => state.orders,
    );

    const customerId = authData?.customer_id ?? authData?.customerId;
    const [editingOrder, setEditingOrder] = useState<Order | null>(null);
    const [editedItems, setEditedItems] = useState<EditItem[]>([]);
    const [editedPaymentMethod, setEditedPaymentMethod] = useState('cash');
    const [editedGcashNumber, setEditedGcashNumber] = useState('');
    const [editedCardType, setEditedCardType] = useState('');
    const [cancellingOrderId, setCancellingOrderId] = useState<number | null>(null);

    const prevUpdating = useRef(updating);
    useEffect(() => {
        if (prevUpdating.current === true && updating === false) {
            if (updateError) {
                Alert.alert('Update Failed', updateError);
            } else {
                setEditingOrder(null);
            }
        }
        prevUpdating.current = updating;
    }, [updating, updateError]);

    const prevCancelling = useRef(cancelling);
    useEffect(() => {
        if (prevCancelling.current === true && cancelling === false) {
            setCancellingOrderId(null);
            if (cancelError) {
                Alert.alert('Cancel Failed', cancelError);
            }
        }
        prevCancelling.current = cancelling;
    }, [cancelling, cancelError]);

    const cardTypes = useMemo(() => ['visa', 'mastercard', 'amex', 'jcb'], []);

    const loadOrders = () => {
        if (customerId) dispatch(fetchOrders(customerId));
    };

    useEffect(() => {
        loadOrders();
    }, [customerId]);

    const openEditModal = (order: Order) => {
        const seedItems: EditItem[] = (order.items || []).map(item => ({
            product_id: Number(item.product_id),
            product_name: item.product_name,
            quantity: Math.max(1, Number(item.quantity || 1)),
        }));
        setEditingOrder(order);
        setEditedItems(seedItems);
        setEditedPaymentMethod(order.payment_method || 'cash');
        setEditedGcashNumber(order.gcash_number || '');
        setEditedCardType(order.card_type || '');
    };

    const updateItemQty = (index: number, nextQty: number) => {
        const quantity = Math.max(1, Number(nextQty || 1));
        setEditedItems(prev =>
            prev.map((item, i) => (i === index ? { ...item, quantity } : item)),
        );
    };

    const setEditMethod = (method: string) => {
        setEditedPaymentMethod(method);
        if (method !== 'gcash') setEditedGcashNumber('');
        if (method !== 'card') setEditedCardType('');
    };

    const saveEditedOrder = async () => {
        if (!editingOrder || !customerId) return;
        if (!Array.isArray(editedItems) || editedItems.length === 0) {
            Alert.alert('Invalid order', 'Please keep at least one order item.');
            return;
        }

        const normalizedGcash = editedGcashNumber.replace(/[^0-9]/g, '');
        if (
            editedPaymentMethod === 'gcash' &&
            (normalizedGcash.length < 10 || normalizedGcash.length > 13)
        ) {
            Alert.alert('Invalid GCash Number', 'Please enter a valid GCash number.');
            return;
        }
        if (editedPaymentMethod === 'card' && !editedCardType) {
            Alert.alert('Card Type Required', 'Please select a card type.');
            return;
        }

        dispatch(
            updateOrderAction({
                order_id: editingOrder.id,
                customer_id: customerId,
                items: editedItems,
                payment_method: editedPaymentMethod,
                gcash_number: editedPaymentMethod === 'gcash' ? normalizedGcash : undefined,
                card_type: editedPaymentMethod === 'card' ? editedCardType : undefined,
            }),
        );
    };

    const confirmCancelOrder = (order: Order) => {
        if (!order || !customerId) return;
        Alert.alert(
            'Cancel Order',
            'Are you sure you want to cancel this pending order?',
            [
                { text: 'No', style: 'cancel' },
                {
                    text: 'Yes, Cancel',
                    style: 'destructive',
                    onPress: () => handleCancelOrder(order),
                },
            ],
        );
    };

    const handleCancelOrder = (order: Order) => {
        if (!order || !customerId || cancelling) return;
        setCancellingOrderId(order.id);
        dispatch(cancelOrderAction({ order_id: order.id, customer_id: customerId }));
    };

    const renderOrder = ({ item }: ListRenderItemInfo<Order>) => {
        const { bg, text } = statusStyle(item.status);
        return (
            <View style={styles.card}>
                <View style={styles.cardTop}>
                    <Text style={styles.orderNum}>{item.order_number}</Text>
                    <View style={[styles.badge, { backgroundColor: bg }]}>
                        <Text style={[styles.badgeText, { color: text }]}>{item.status}</Text>
                    </View>
                </View>
                <View style={styles.cardBottom}>
                    <Text style={styles.date}>
                        {item.created_at?.slice(0, 16).replace('T', ' ')}
                    </Text>
                    <Text style={styles.total}>₱{parseFloat(String(item.total)).toFixed(2)}</Text>
                </View>
                <View style={styles.itemList}>
                    {(item.items || []).map(orderItem => (
                        <Text key={orderItem.id} style={styles.itemText}>
                            {orderItem.product_name} x{orderItem.quantity}
                        </Text>
                    ))}
                </View>
                {item.status === 'pending' && (
                    <View style={styles.actionRow}>
                        <TouchableOpacity style={styles.editBtn} onPress={() => openEditModal(item)}>
                            <Text style={styles.editBtnText}>Edit Pending Order</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.cancelOrderBtn}
                            onPress={() => confirmCancelOrder(item)}
                            disabled={cancellingOrderId === item.id}
                        >
                            <Text style={styles.cancelOrderText}>
                                {cancellingOrderId === item.id ? 'Cancelling...' : 'Cancel Order'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>My Orders</Text>
                <Text style={styles.headerSub}>
                    {totalOrders} total order{totalOrders !== 1 ? 's' : ''}
                </Text>
            </View>

            {isLoading ? (
                <ActivityIndicator color="#7c5c47" style={{ marginTop: 40 }} />
            ) : (
                <FlatList
                    data={[...orders].reverse()}
                    keyExtractor={item => String(item.id)}
                    renderItem={renderOrder}
                    contentContainerStyle={styles.list}
                    refreshControl={
                        <RefreshControl refreshing={isLoading} onRefresh={loadOrders} />
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyIcon}>☕</Text>
                            <Text style={styles.emptyTitle}>No orders yet</Text>
                            <Text style={styles.emptyText}>
                                Browse the menu and place your first order!
                            </Text>
                        </View>
                    }
                />
            )}

            <Modal
                visible={!!editingOrder}
                transparent
                animationType="fade"
                onRequestClose={() => setEditingOrder(null)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>Edit Pending Order</Text>
                        <ScrollView
                            style={{ width: '100%' }}
                            contentContainerStyle={{ paddingBottom: 8 }}
                        >
                            {editedItems.map((item, index) => (
                                <View key={`${item.product_id}-${index}`} style={styles.editRow}>
                                    <Text style={styles.editProductName}>{item.product_name}</Text>
                                    <View style={styles.qtyEditor}>
                                        <TouchableOpacity
                                            style={styles.qtyBtn}
                                            onPress={() => updateItemQty(index, item.quantity - 1)}
                                        >
                                            <Text style={styles.qtyBtnText}>-</Text>
                                        </TouchableOpacity>
                                        <TextInput
                                            value={String(item.quantity)}
                                            onChangeText={text =>
                                                updateItemQty(
                                                    index,
                                                    Number(text.replace(/[^0-9]/g, '') || 1),
                                                )
                                            }
                                            keyboardType="number-pad"
                                            style={styles.qtyInput}
                                            maxLength={3}
                                        />
                                        <TouchableOpacity
                                            style={styles.qtyBtn}
                                            onPress={() => updateItemQty(index, item.quantity + 1)}
                                        >
                                            <Text style={styles.qtyBtnText}>+</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            ))}

                            <Text style={styles.modalLabel}>Payment Method</Text>
                            <View style={styles.methodRow}>
                                {['cash', 'gcash', 'card'].map(method => (
                                    <TouchableOpacity
                                        key={method}
                                        style={[
                                            styles.methodChip,
                                            editedPaymentMethod === method && styles.methodChipActive,
                                        ]}
                                        onPress={() => setEditMethod(method)}
                                    >
                                        <Text
                                            style={[
                                                styles.methodChipText,
                                                editedPaymentMethod === method && styles.methodChipTextActive,
                                            ]}
                                        >
                                            {method.toUpperCase()}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            {editedPaymentMethod === 'gcash' && (
                                <TextInput
                                    value={editedGcashNumber}
                                    onChangeText={setEditedGcashNumber}
                                    placeholder="GCash Number"
                                    keyboardType="phone-pad"
                                    style={styles.detailInput}
                                />
                            )}

                            {editedPaymentMethod === 'card' && (
                                <View style={styles.methodRow}>
                                    {cardTypes.map(type => (
                                        <TouchableOpacity
                                            key={type}
                                            style={[
                                                styles.methodChip,
                                                editedCardType === type && styles.methodChipActive,
                                            ]}
                                            onPress={() => setEditedCardType(type)}
                                        >
                                            <Text
                                                style={[
                                                    styles.methodChipText,
                                                    editedCardType === type && styles.methodChipTextActive,
                                                ]}
                                            >
                                                {type.toUpperCase()}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            )}
                        </ScrollView>

                        <View style={styles.modalActions}>
                            <TouchableOpacity
                                style={styles.cancelBtn}
                                onPress={() => setEditingOrder(null)}
                            >
                                <Text style={styles.cancelBtnText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.saveBtn}
                                onPress={saveEditedOrder}
                                disabled={updating}
                            >
                                <Text style={styles.saveBtnText}>
                                    {updating ? 'Saving...' : 'Save Changes'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f0eb' },
    header: { backgroundColor: '#7c5c47', padding: 20, paddingTop: 24 },
    headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#fff' },
    headerSub: { fontSize: 13, color: '#e0c9bb', marginTop: 2 },
    list: { padding: 14 },
    card: {
        backgroundColor: '#fff',
        borderRadius: 14,
        padding: 16,
        marginBottom: 10,
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.06,
        shadowRadius: 4,
    },
    cardTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    orderNum: { fontSize: 15, fontWeight: 'bold', color: '#3d2314' },
    badge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
    badgeText: { fontSize: 12, fontWeight: '700', textTransform: 'capitalize' },
    cardBottom: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    date: { fontSize: 12, color: '#888' },
    total: { fontSize: 17, fontWeight: 'bold', color: '#7c5c47' },
    itemList: {
        marginTop: 10,
        borderTopWidth: 1,
        borderTopColor: '#f0e8e1',
        paddingTop: 8,
    },
    itemText: { fontSize: 12, color: '#6b3f2a', marginBottom: 2 },
    actionRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
    editBtn: {
        flex: 1,
        backgroundColor: '#7c5c47',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 7,
        alignItems: 'center',
    },
    editBtnText: { color: '#fff', fontWeight: '700', fontSize: 12 },
    cancelOrderBtn: {
        flex: 1,
        backgroundColor: '#fde2e1',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 7,
        alignItems: 'center',
    },
    cancelOrderText: { color: '#b42318', fontWeight: '700', fontSize: 12 },
    emptyContainer: { alignItems: 'center', marginTop: 60 },
    emptyIcon: { fontSize: 48, marginBottom: 12 },
    emptyTitle: { fontSize: 18, fontWeight: 'bold', color: '#6b3f2a', marginBottom: 6 },
    emptyText: { fontSize: 13, color: '#888', textAlign: 'center' },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 18,
    },
    modalCard: {
        width: '100%',
        maxHeight: '85%',
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
    },
    modalTitle: { fontSize: 18, fontWeight: '700', color: '#3d2314', marginBottom: 12 },
    editRow: { marginBottom: 12 },
    editProductName: {
        fontSize: 13,
        fontWeight: '700',
        color: '#6b3f2a',
        marginBottom: 6,
    },
    qtyEditor: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    qtyBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#f0e8e1',
        alignItems: 'center',
        justifyContent: 'center',
    },
    qtyBtnText: { fontWeight: '800', fontSize: 16, color: '#7c5c47' },
    qtyInput: {
        width: 70,
        borderWidth: 1,
        borderColor: '#d4b8a8',
        borderRadius: 8,
        textAlign: 'center',
        paddingVertical: 5,
        color: '#3d2314',
        fontWeight: '700',
    },
    modalLabel: {
        fontSize: 13,
        fontWeight: '700',
        color: '#7c5c47',
        marginTop: 8,
        marginBottom: 8,
    },
    methodRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
    methodChip: {
        borderWidth: 1,
        borderColor: '#d4b8a8',
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    methodChipActive: { backgroundColor: '#7c5c47', borderColor: '#7c5c47' },
    methodChipText: { color: '#7c5c47', fontWeight: '600', fontSize: 12 },
    methodChipTextActive: { color: '#fff' },
    detailInput: {
        borderWidth: 1,
        borderColor: '#d4b8a8',
        borderRadius: 8,
        padding: 10,
        fontSize: 14,
        color: '#3d2314',
        marginBottom: 10,
    },
    modalActions: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#f0e8e1',
        paddingTop: 12,
    },
    cancelBtn: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#d4b8a8',
        borderRadius: 10,
        padding: 12,
        alignItems: 'center',
    },
    cancelBtnText: { color: '#7c5c47', fontWeight: '700' },
    saveBtn: {
        flex: 1,
        backgroundColor: '#7c5c47',
        borderRadius: 10,
        padding: 12,
        alignItems: 'center',
    },
    saveBtnText: { color: '#fff', fontWeight: '700' },
});

export default MyOrdersScreen;
