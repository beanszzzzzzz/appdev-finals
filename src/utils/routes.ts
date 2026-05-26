export default {
    LOGIN: 'Login',
    REGISTER: 'Register',

    // Main tabs
    DASHBOARD: 'Dashboard',
    MENU: 'Menu',
    MY_ORDERS: 'MyOrders',
    PROFILE: 'Profile',

    // Stack screens
    NOTIFICATIONS: 'Notifications',

    // Legacy
    HOME: 'Home',
} as const;

export type RouteKey = typeof import('./routes').default;
