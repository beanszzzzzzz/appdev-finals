import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { ROUTES } from '../utils';

import Login from '../screens/auth/Login';
import Register from '../screens/auth/Register';

export type AuthStackParamList = {
    Login: undefined;
    Register: undefined;
};

const Stack = createStackNavigator<AuthStackParamList>();

const AuthNavigation: React.FC = () => {
    return (
        <Stack.Navigator
            initialRouteName={ROUTES.LOGIN as keyof AuthStackParamList}
            screenOptions={{ headerShown: false }}
        >
            <Stack.Screen name={ROUTES.LOGIN as keyof AuthStackParamList} component={Login} />
            <Stack.Screen name={ROUTES.REGISTER as keyof AuthStackParamList} component={Register} />
        </Stack.Navigator>
    );
};

export default AuthNavigation;
