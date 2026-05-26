/**
 * @format
 */

import { AppRegistry } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import App from './App';
import { name as appName } from './app.json';
import "./global.css";

// Background / quit-state FCM handler — must be registered before AppRegistry
messaging().setBackgroundMessageHandler(async _remoteMessage => {
    // Firebase displays the notification automatically when the app is in the background.
    // No extra handling needed here unless you want custom data processing.
});

AppRegistry.registerComponent(appName, () => App);
