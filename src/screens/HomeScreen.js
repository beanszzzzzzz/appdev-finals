import { useNavigation } from '@react-navigation/native';
import React from 'react';
import {
  Image,
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
  Alert,
} from 'react-native';

import { useDispatch } from 'react-redux';

import { IMG, ROUTES } from '../utils';
import { resetLogin } from '../app/reducers/auth';

import PushNotification from 'react-native-push-notification';

const HomeScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(resetLogin());

    navigation.reset({
      index: 0,
      routes: [{ name: ROUTES.LOGIN }],
    });
  };

  const showNotification = () => {
    PushNotification.localNotification({
      channelId: 'default-channel-id',
      title: 'Carpe Diem',
      message: 'Welcome to Coffee Shop App!',
    });

    Alert.alert(
      'Notification Sent',
      'Local notification working!',
    );
  };

  return (
    <View style={styles.container}>
      <Image
        source={{ uri: IMG.LOGO }}
        style={styles.logo}
      />

      <Text style={styles.title}>
        Carpe Diem
      </Text>

      <Text style={styles.subtitle}>
        Coffee Shop
      </Text>

      <TouchableOpacity
        style={styles.profileButton}
        onPress={() =>
          navigation.navigate(
            ROUTES.PROFILE,
          )
        }>
        <Text style={styles.profileButtonText}>
          Go to Profile
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.profileButton}
        onPress={showNotification}>
        <Text style={styles.profileButtonText}>
          Test Notification
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>
          Logout
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f0eb',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  logo: {
    width: 150,
    height: 150,
    borderRadius: 20,
    marginBottom: 20,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#6b3f2a',
    marginBottom: 4,
  },

  subtitle: {
    fontSize: 14,
    color: '#a0856c',
    marginBottom: 40,
  },

  profileButton: {
    backgroundColor: '#7c5c47',
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 40,
    width: '85%',
    alignItems: 'center',
    marginBottom: 15,
    elevation: 3,
  },

  profileButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  logoutButton: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 40,
    width: '85%',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#7c5c47',
    elevation: 2,
  },

  logoutButtonText: {
    color: '#7c5c47',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default HomeScreen;