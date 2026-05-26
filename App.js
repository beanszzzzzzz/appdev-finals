import { verifyInstallation } from 'nativewind';
import React from 'react';
import { View } from 'react-native';
import AppNavigationNi from './src/navigations';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import store, { persistor } from './src/app/store';
import firebase from '@react-native-firebase/app';
import { API_BASE } from './src/app/api/config';

console.log('Firebase Connected!');

global.API_BASE_URL = API_BASE;

const App = () => {
  verifyInstallation();

  return (
    <Provider store={store}>
      <PersistGate
        loading={null}
        persistor={persistor}>
        <View className="flex-1">
          <AppNavigationNi />
        </View>
      </PersistGate>
    </Provider>
  );
};

export default App;