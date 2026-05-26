import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    ListRenderItemInfo,
    Modal,
    RefreshControl,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../app/reducers/products';
import { placeOrder } from '../app/reducers/orders';
import type { RootState, Product } from '../types';

const MenuScreen: React.FC = () => {
    const dispatch = useDispatch();
    const authData = useSelector((state: RootState) => state.auth.data);
    const { items: products, isLoading } = useSelector((state: RootState) => state.products);
    const { placing, lastPlaced } = useSelector((state: RootState) => state.orders);

    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [filter, setFilter] = useState('All');
    const [paymentMethod, setPaymentMethod] = useState('cash');
    const [quantity, setQuantity] = useState(1);
    const [gcashNumber, setGcashNumber] = useState('');
    const [cardType, setCardType] = useState('');

    const customerId = authData?.customer_id ?? authData?.customerId;
    const cardTypes = ['visa', 'mastercard', 'amex', 'jcb'];

    useEffect(() => {
        dispatch(fetchProducts());
    }, []);

    useEffect(() => {
        if (lastPlaced) {
            Alert.alert(
                'Order Placed! ☕',
                `Order #${lastPlaced.order_number}\nTotal: ₱${parseFloat(String(lastPlaced.total)).toFixed(2)}`,
            );
        }
    }, [lastPlaced]);

    const categories = [
        'All',
        ...new Set((products || []).map(p => p.category).filter(Boolean)),
    ];
    const filtered =
        filter === 'All' ? products : products.filter(p => p.category === filter);

    const handleOrder = (product: Product) => {
        if (!customerId) {
            Alert.alert('Error', 'Customer profile not found. Please log out and log back in.');
            return;
        }
        if (!product.available) {
            Alert.alert('Unavailable', 'This item is currently out of stock.');
            return;
        }
        setQuantity(1);
        setPaymentMethod('cash');
        setGcashNumber('');
        setCardType('');
        setSelectedProduct(product);
    };

    const setMethod = (method: string) => {
        setPaymentMethod(method);
        if (method !== 'gcash') setGcashNumber('');
        if (method !== 'card') setCardType('');
    };

    const handleQuantityInput = (text: string) => {
        const cleaned = text.replace(/[^0-9]/g, '');
        if (!cleaned) { setQuantity(1); return; }
        const next = Number(cleaned);
        setQuantity(next > 0 ? next : 1);
    };

    const confirmOrder = () => {
        if (!selectedProduct || placing) return;

        const qty = Number(quantity);
        if (!Number.isInteger(qty) || qty <= 0) {
            Alert.alert('Invalid quantity', 'Please choose a quantity of at least 1.');
            return;
        }

        const availableStock = Number(selectedProduct.stock ?? 0);
        if (qty > availableStock) {
            Alert.alert(
                'Insufficient Stock',
                `Only ${availableStock} stock(s) available for this product.`,
            );
            return;
        }

        const normalizedGcash = gcashNumber.replace(/[^0-9]/g, '');
        if (
            paymentMethod === 'gcash' &&
            (normalizedGcash.length < 10 || normalizedGcash.length > 13)
        ) {
            Alert.alert('Invalid GCash Number', 'Please enter a valid GCash number.');
            return;
        }

        if (paymentMethod === 'card' && !cardType) {
            Alert.alert('Card Type Required', 'Please select a card type.');
            return;
        }

        dispatch(
            placeOrder({
                customer_id: customerId,
                items: [{ product_id: selectedProduct.id, quantity: qty }],
                total: Number(selectedProduct.price) * qty,
                payment_method: paymentMethod,
                gcash_number: paymentMethod === 'gcash' ? normalizedGcash : undefined,
                card_type: paymentMethod === 'card' ? cardType : undefined,
            }),
        );
        setSelectedProduct(null);
        setPaymentMethod('cash');
        setQuantity(1);
        setGcashNumber('');
        setCardType('');
    };

    const renderProduct = ({ item }: ListRenderItemInfo<Product>) => (
        <View style={styles.card}>
            <View style={styles.cardLeft}>
                <Text style={styles.productName}>{item.name}</Text>
                <Text style={styles.category}>{item.category}</Text>
                <View style={styles.tags}>
                    {item.calories != null && (
                        <Text style={styles.tag}>{item.calories} kcal</Text>
                    )}
                    {item.caffeine_mg != null && (
                        <Text style={styles.tag}>{item.caffeine_mg}mg caffeine</Text>
                    )}
                </View>
            </View>
            <View style={styles.cardRight}>
                <Text style={styles.price}>₱{parseFloat(String(item.price)).toFixed(2)}</Text>
                <TouchableOpacity
                    style={[styles.orderBtn, !item.available && styles.orderBtnDisabled]}
                    onPress={() => handleOrder(item)}
                    disabled={!item.available}
                >
                    <Text style={styles.orderBtnText}>
                        {item.available ? 'Order' : 'Sold Out'}
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            {/* Category Filter */}
            <View style={styles.filterRow}>
                <FlatList
                    data={categories}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    keyExtractor={c => c}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={[styles.filterChip, filter === item && styles.filterChipActive]}
                            onPress={() => setFilter(item)}
                        >
                            <Text
                                style={[
                                    styles.filterText,
                                    filter === item && styles.filterTextActive,
                                ]}
                            >
                                {item}
                            </Text>
                        </TouchableOpacity>
                    )}
                />
            </View>

            {isLoading ? (
                <ActivityIndicator color="#7c5c47" style={{ marginTop: 40 }} />
            ) : (
                <FlatList
                    data={filtered}
                    keyExtractor={item => String(item.id)}
                    renderItem={renderProduct}
                    contentContainerStyle={styles.list}
                    refreshControl={
                        <RefreshControl
                            refreshing={isLoading}
                            onRefresh={() => dispatch(fetchProducts())}
                        />
                    }
                    ListEmptyComponent={<Text style={styles.empty}>No items found.</Text>}
                />
            )}

            {/* Confirm Order Modal */}
            <Modal visible={!!selectedProduct} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={styles.modal}>
                        <Text style={styles.modalTitle}>Confirm Order</Text>
                        {selectedProduct && (
                            <>
                                <Text style={styles.modalItem}>{selectedProduct.name}</Text>
                                <Text style={styles.modalPrice}>
                                    ₱{parseFloat(String(selectedProduct.price)).toFixed(2)}
                                </Text>

                                <Text style={styles.paymentTitle}>Quantity</Text>
                                <View style={styles.qtyRow}>
                                    <TouchableOpacity
                                        style={styles.qtyBtn}
                                        onPress={() => setQuantity(prev => Math.max(1, prev - 1))}
                                    >
                                        <Text style={styles.qtyBtnText}>-</Text>
                                    </TouchableOpacity>
                                    <TextInput
                                        style={styles.qtyInput}
                                        value={String(quantity)}
                                        onChangeText={handleQuantityInput}
                                        keyboardType="number-pad"
                                        maxLength={3}
                                    />
                                    <TouchableOpacity
                                        style={styles.qtyBtn}
                                        onPress={() => setQuantity(prev => prev + 1)}
                                    >
                                        <Text style={styles.qtyBtnText}>+</Text>
                                    </TouchableOpacity>
                                </View>

                                <Text style={styles.paymentTitle}>Payment Method</Text>
                                <View style={styles.paymentRow}>
                                    {['cash', 'gcash', 'card'].map(method => (
                                        <TouchableOpacity
                                            key={method}
                                            style={[
                                                styles.paymentChip,
                                                paymentMethod === method && styles.paymentChipActive,
                                            ]}
                                            onPress={() => setMethod(method)}
                                        >
                                            <Text
                                                style={[
                                                    styles.paymentChipText,
                                                    paymentMethod === method && styles.paymentChipTextActive,
                                                ]}
                                            >
                                                {method.toUpperCase()}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>

                                {paymentMethod === 'gcash' && (
                                    <TextInput
                                        style={styles.detailInput}
                                        value={gcashNumber}
                                        onChangeText={setGcashNumber}
                                        placeholder="GCash Number (09XXXXXXXXX)"
                                        keyboardType="phone-pad"
                                        maxLength={13}
                                    />
                                )}

                                {paymentMethod === 'card' && (
                                    <View style={styles.cardTypeRow}>
                                        {cardTypes.map(type => (
                                            <TouchableOpacity
                                                key={type}
                                                style={[
                                                    styles.paymentChip,
                                                    cardType === type && styles.paymentChipActive,
                                                ]}
                                                onPress={() => setCardType(type)}
                                            >
                                                <Text
                                                    style={[
                                                        styles.paymentChipText,
                                                        cardType === type && styles.paymentChipTextActive,
                                                    ]}
                                                >
                                                    {type.toUpperCase()}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                )}

                                <Text style={styles.modalTotal}>
                                    Total: ₱{(parseFloat(String(selectedProduct.price)) * quantity).toFixed(2)}
                                </Text>
                            </>
                        )}
                        <View style={styles.modalActions}>
                            <TouchableOpacity
                                style={styles.cancelBtn}
                                onPress={() => setSelectedProduct(null)}
                            >
                                <Text style={styles.cancelText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.confirmBtn}
                                onPress={confirmOrder}
                                disabled={placing}
                            >
                                <Text style={styles.confirmText}>
                                    {placing ? 'Placing...' : 'Confirm'}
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
    filterRow: {
        backgroundColor: '#fff',
        paddingVertical: 10,
        paddingHorizontal: 12,
        elevation: 2,
    },
    filterChip: {
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 20,
        backgroundColor: '#f0e8e1',
        marginRight: 8,
    },
    filterChipActive: { backgroundColor: '#7c5c47' },
    filterText: { color: '#7c5c47', fontSize: 13, fontWeight: '600' },
    filterTextActive: { color: '#fff' },
    list: { padding: 14 },
    card: {
        backgroundColor: '#fff',
        borderRadius: 14,
        padding: 16,
        marginBottom: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.06,
        shadowRadius: 4,
    },
    cardLeft: { flex: 1, marginRight: 10 },
    productName: { fontSize: 16, fontWeight: 'bold', color: '#3d2314' },
    category: { fontSize: 12, color: '#a0856c', marginTop: 2 },
    tags: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 6, gap: 4 },
    tag: {
        backgroundColor: '#fdf4ee',
        borderRadius: 6,
        paddingHorizontal: 6,
        paddingVertical: 2,
        fontSize: 11,
        color: '#7c5c47',
    },
    cardRight: { alignItems: 'flex-end', justifyContent: 'space-between' },
    price: { fontSize: 16, fontWeight: 'bold', color: '#7c5c47' },
    orderBtn: {
        backgroundColor: '#7c5c47',
        borderRadius: 8,
        paddingHorizontal: 14,
        paddingVertical: 8,
        marginTop: 8,
    },
    orderBtnDisabled: { backgroundColor: '#ccc' },
    orderBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
    empty: { textAlign: 'center', color: '#aaa', marginTop: 40, fontSize: 14 },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.45)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modal: {
        backgroundColor: '#fff',
        borderRadius: 18,
        padding: 28,
        width: '80%',
        alignItems: 'center',
    },
    modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#6b3f2a', marginBottom: 12 },
    modalItem: { fontSize: 16, color: '#3d2314', marginBottom: 4 },
    modalPrice: { fontSize: 22, fontWeight: 'bold', color: '#7c5c47', marginBottom: 20 },
    paymentTitle: { fontSize: 13, fontWeight: '700', color: '#7c5c47', marginBottom: 8 },
    qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
    qtyBtn: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: '#f0e8e1',
        alignItems: 'center',
        justifyContent: 'center',
    },
    qtyBtnText: { fontSize: 18, fontWeight: '800', color: '#7c5c47' },
    qtyInput: {
        width: 70,
        borderWidth: 1,
        borderColor: '#d4b8a8',
        borderRadius: 10,
        paddingVertical: 6,
        textAlign: 'center',
        color: '#3d2314',
        fontWeight: '700',
    },
    paymentRow: { flexDirection: 'row', marginBottom: 16, gap: 8 },
    paymentChip: {
        borderWidth: 1,
        borderColor: '#d4b8a8',
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 5,
        backgroundColor: '#fff',
    },
    paymentChipActive: { backgroundColor: '#7c5c47', borderColor: '#7c5c47' },
    paymentChipText: { color: '#7c5c47', fontWeight: '700', fontSize: 12 },
    paymentChipTextActive: { color: '#fff' },
    cardTypeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
    detailInput: {
        width: '100%',
        borderWidth: 1,
        borderColor: '#d4b8a8',
        borderRadius: 10,
        padding: 10,
        fontSize: 14,
        color: '#3d2314',
        marginBottom: 16,
    },
    modalTotal: { fontSize: 18, fontWeight: 'bold', color: '#3d2314', marginBottom: 20 },
    modalActions: { flexDirection: 'row', gap: 12, width: '100%' },
    cancelBtn: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#d4b8a8',
        borderRadius: 10,
        padding: 12,
        alignItems: 'center',
    },
    cancelText: { color: '#7c5c47', fontWeight: '700' },
    confirmBtn: {
        flex: 1,
        backgroundColor: '#7c5c47',
        borderRadius: 10,
        padding: 12,
        alignItems: 'center',
    },
    confirmText: { color: '#fff', fontWeight: '700' },
});

export default MenuScreen;
