export interface AuthData {
    token: string;
    customer_id: number;
    customerId?: number;
    name?: string;
    email?: string;
}

export interface Product {
    id: number;
    name: string;
    category: string;
    price: string | number;
    available: boolean;
    stock?: number;
    calories?: number;
    caffeine_mg?: number;
}

export interface OrderItem {
    id?: number;
    product_id: number;
    product_name: string;
    quantity: number;
}

export interface Order {
    id: number;
    order_number: string;
    status: 'pending' | 'completed' | 'cancelled';
    total: string | number;
    payment_method: string;
    gcash_number?: string;
    card_type?: string;
    created_at: string;
    items: OrderItem[];
}

export interface AuthState {
    data: AuthData | null;
    isLoading: boolean;
    isError: boolean;
    errorMessage: string | null;
}

export interface ProductsState {
    items: Product[];
    isLoading: boolean;
    isError: boolean;
    errorMessage: string | null;
}

export interface OrdersState {
    list: Order[];
    totalOrders: number;
    customerName: string | null;
    isLoading: boolean;
    isError: boolean;
    errorMessage: string | null;
    placing: boolean;
    lastPlaced: Order | null;
    updating: boolean;
    updateError: string | null;
    cancelling: boolean;
    cancelError: string | null;
}

export interface WebSocketState {
    connected: boolean;
    error: string | null;
}

export type NotificationType = 'order' | 'info' | 'success' | 'error';

export interface AppNotification {
    id: string;
    title: string;
    message: string;
    type: NotificationType;
}

export interface NotificationsState {
    current: AppNotification | null;
    fcmToken: string | null;
    history: AppNotification[];
    unreadCount: number;
}

export interface RootState {
    auth: AuthState;
    products: ProductsState;
    orders: OrdersState;
    websocket: WebSocketState;
    notifications: NotificationsState;
}

// Action types
export interface Action<T = any> {
    type: string;
    payload?: T;
}

// Auth payload types
export interface LoginPayload {
    email: string;
    password: string;
}

export interface RegisterPayload {
    name: string;
    email: string;
    password: string;
    phone: string;
    address: string;
}

export interface LogoutPayload {
    customer_id: number;
}

// Order payload types
export interface PlaceOrderPayload {
    customer_id: number;
    items: Array<{ product_id: number; quantity: number }>;
    total: number;
    payment_method: string;
    gcash_number?: string;
    card_type?: string;
}

export interface UpdateOrderPayload {
    order_id: number;
    customer_id: number;
    items: Array<{ product_id: number; quantity: number }>;
    payment_method: string;
    gcash_number?: string;
    card_type?: string;
}

export interface CancelOrderPayload {
    order_id: number;
    customer_id: number;
}
