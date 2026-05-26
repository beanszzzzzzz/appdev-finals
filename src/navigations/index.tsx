import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Platform, StatusBar, useColorScheme } from 'react-native';
import { useSelector } from 'react-redux';

import AuthNav from './AuthNav';
import MainNav from './MainNav';
import NotificationsScreen from '../screens/NotificationsScreen';
import type { RootState } from '../types';
import ROUTES from '../utils/routes';

const Stack = createStackNavigator();

const MainStack: React.FC = () => (
    <Stack.Navigator screenOptions={{ headerShown: false, animationEnabled: true }}>
        <Stack.Screen name="MainTabs" component={MainNav} />
        <Stack.Screen name={ROUTES.NOTIFICATIONS} component={NotificationsScreen} />
    </Stack.Navigator>
);

const Navigation: React.FC = () => {
    const isDarkMode = useColorScheme() === 'dark';
    const isLoggedIn = useSelector(
        (state: RootState) =>
            !!(state.auth.data?.customer_id ?? state.auth.data?.customerId),
    );

    useEffect(() => {
        if (Platform.OS === 'android') {
            StatusBar.setBackgroundColor('#000000', true);
        }
        StatusBar.setBarStyle('dark-content', true);
    }, [isDarkMode]);

    return (
        <NavigationContainer>
            {isLoggedIn ? <MainStack /> : <AuthNav />}
        </NavigationContainer>
    );
};

export default Navigation;
