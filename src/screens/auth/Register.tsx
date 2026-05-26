import React, { useEffect, useState } from 'react';
import {
    Alert,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { userRegister, resetLogin } from '../../app/reducers/auth';
import { ROUTES } from '../../utils';
import type { RootState } from '../../types';

const Register: React.FC = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const { isLoading, isError, errorMessage, data } = useSelector(
        (state: RootState) => state.auth,
    );
    const navigation = useNavigation<any>();
    const dispatch = useDispatch();

    useEffect(() => {
        dispatch(resetLogin());
    }, []);

    useEffect(() => {
        if (isError) {
            Alert.alert('Register Failed', errorMessage || 'Please try again.');
        }
    }, [isError, errorMessage]);

    useEffect(() => {
        if (data) {
            Alert.alert('Success', 'Account created! Please log in.', [
                {
                    text: 'OK',
                    onPress: () => {
                        dispatch(resetLogin());
                        navigation.navigate(ROUTES.LOGIN);
                    },
                },
            ]);
        }
    }, [data, navigation]);

    const handleRegister = () => {
        if (!name || !email || !password || !phone || !address) {
            Alert.alert('Error', 'All fields are required.');
            return;
        }
        if (password.length < 6) {
            Alert.alert('Error', 'Password must be at least 6 characters.');
            return;
        }
        dispatch(userRegister({ name, email, password, phone, address }));
    };

    return (
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
            <View style={styles.card}>
                <Text style={styles.title}>Create Account</Text>
                <Text style={styles.subtitle}>Join Carpe Diem Coffee Shop</Text>

                <Text style={styles.label}>Full Name</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Full Name"
                    placeholderTextColor="#a0856c"
                    value={name}
                    onChangeText={setName}
                />

                <Text style={styles.label}>Email Address</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Email"
                    placeholderTextColor="#a0856c"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />

                <Text style={styles.label}>Password</Text>
                <View style={styles.inputWrapper}>
                    <TextInput
                        style={styles.inputFlex}
                        placeholder="Password"
                        placeholderTextColor="#a0856c"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry={!showPassword}
                    />
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                        <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
                    </TouchableOpacity>
                </View>

                <Text style={styles.label}>Phone Number</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Phone Number"
                    placeholderTextColor="#a0856c"
                    value={phone}
                    onChangeText={setPhone}
                    keyboardType="phone-pad"
                />

                <Text style={styles.label}>Address</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Address"
                    placeholderTextColor="#a0856c"
                    value={address}
                    onChangeText={setAddress}
                />

                <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={isLoading}>
                    <Text style={styles.buttonText}>{isLoading ? 'Registering...' : 'Register'}</Text>
                </TouchableOpacity>

                <View style={styles.loginRow}>
                    <Text style={styles.loginText}>Already have an account? </Text>
                    <TouchableOpacity onPress={() => navigation.navigate(ROUTES.LOGIN)}>
                        <Text style={styles.loginLink}>Login</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        backgroundColor: '#f5f0eb',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 30,
    },
    card: {
        backgroundColor: '#ffffff',
        borderRadius: 20,
        padding: 30,
        width: '85%',
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#6b3f2a',
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 14,
        color: '#a0856c',
        textAlign: 'center',
        marginBottom: 25,
    },
    label: { fontSize: 14, fontWeight: '600', color: '#6b3f2a', marginBottom: 5 },
    input: {
        borderWidth: 1,
        borderColor: '#d4b8a8',
        borderRadius: 8,
        padding: 12,
        fontSize: 15,
        color: '#3d2314',
        marginBottom: 15,
        backgroundColor: '#fdf8f5',
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#d4b8a8',
        borderRadius: 8,
        backgroundColor: '#fdf8f5',
        marginBottom: 15,
        paddingRight: 10,
    },
    inputFlex: { flex: 1, padding: 12, fontSize: 15, color: '#3d2314' },
    eyeIcon: { fontSize: 18 },
    button: {
        backgroundColor: '#7c5c47',
        borderRadius: 10,
        padding: 15,
        alignItems: 'center',
        marginTop: 5,
        marginBottom: 15,
    },
    buttonText: { color: '#ffffff', fontWeight: 'bold', fontSize: 16 },
    loginRow: { flexDirection: 'row', justifyContent: 'center' },
    loginText: { color: '#888', fontSize: 13 },
    loginLink: { color: '#7c5c47', fontWeight: 'bold', fontSize: 13 },
});

export default Register;
