import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { ROUTES } from '../utils';

import DashboardScreen from '../screens/DashboardScreen';
import MenuScreen from '../screens/MenuScreen';
import MyOrdersScreen from '../screens/MyOrdersScreen';
import ProfileScreen from '../screens/ProfileScreen';

export type MainTabParamList = {
    Dashboard: undefined;
    Menu: undefined;
    MyOrders: undefined;
    Profile: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

const TAB_ICONS: Record<string, string> = {
    [ROUTES.DASHBOARD]: '🏠',
    [ROUTES.MENU]: '☕',
    [ROUTES.MY_ORDERS]: '📋',
    [ROUTES.PROFILE]: '👤',
};

const MainNavigation: React.FC = () => {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarIcon: ({ focused }) => (
                    <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>
                        {TAB_ICONS[route.name]}
                    </Text>
                ),
                tabBarActiveTintColor: '#7c5c47',
                tabBarInactiveTintColor: '#aaa',
                tabBarStyle: {
                    backgroundColor: '#fff',
                    borderTopColor: '#f0e8e1',
                    height: 60,
                    paddingBottom: 8,
                },
                tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
            })}
        >
            <Tab.Screen
                name={ROUTES.DASHBOARD as keyof MainTabParamList}
                component={DashboardScreen}
                options={{ title: 'Home' }}
            />
            <Tab.Screen
                name={ROUTES.MENU as keyof MainTabParamList}
                component={MenuScreen}
                options={{ title: 'Menu' }}
            />
            <Tab.Screen
                name={ROUTES.MY_ORDERS as keyof MainTabParamList}
                component={MyOrdersScreen}
                options={{ title: 'My Orders' }}
            />
            <Tab.Screen
                name={ROUTES.PROFILE as keyof MainTabParamList}
                component={ProfileScreen}
                options={{ title: 'Profile' }}
            />
        </Tab.Navigator>
    );
};

export default MainNavigation;
