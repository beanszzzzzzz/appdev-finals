import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { ROUTES } from '../utils';

import DashboardScreen from '../screens/DashboardScreen';
import MenuScreen from '../screens/MenuScreen';
import MyOrdersScreen from '../screens/MyOrdersScreen';
import ProfileScreen from '../screens/ProfileScreen';
import HeaderActions from '../components/HeaderActions';

const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  [ROUTES.DASHBOARD]: '🏠',
  [ROUTES.MENU]: '☕',
  [ROUTES.MY_ORDERS]: '📋',
  [ROUTES.PROFILE]: '👤',
};

const MainNavigation = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: true,
        headerStyle: {
          backgroundColor: '#7c5c47',
          elevation: 4,
          shadowOpacity: 0.2,
        },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: 'bold', fontSize: 17 },
        headerRight: () => <HeaderActions />,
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
      <Tab.Screen name={ROUTES.DASHBOARD} component={DashboardScreen} options={{ title: 'Carpe Diem Coffee' }} />
      <Tab.Screen name={ROUTES.MENU} component={MenuScreen} options={{ title: 'Menu' }} />
      <Tab.Screen name={ROUTES.MY_ORDERS} component={MyOrdersScreen} options={{ title: 'My Orders' }} />
      <Tab.Screen name={ROUTES.PROFILE} component={ProfileScreen} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
};

export default MainNavigation;
