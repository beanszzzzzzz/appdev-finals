import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { useSelector } from 'react-redux';
import { CUSTOMER_API_BASE } from '../app/api/config';
import type { RootState } from '../types';

interface ProfileData {
    name?: string;
    email?: string;
    phone?: string;
    address?: string;
    total_orders?: number;
}

interface InfoRowProps {
    icon: string;
    label: string;
    value: string;
}

const InfoRow: React.FC<InfoRowProps> = ({ icon, label, value }) => (
    <View style={styles.infoRow}>
        <Text style={styles.infoIcon}>{icon}</Text>
        <View style={styles.infoText}>
            <Text style={styles.infoLabel}>{label}</Text>
            <Text style={styles.infoValue}>{value}</Text>
        </View>
    </View>
);

const ProfileScreen: React.FC = () => {
    const authData = useSelector((state: RootState) => state.auth.data);
    const { totalOrders } = useSelector((state: RootState) => state.orders);
    const [profile, setProfile] = useState<ProfileData | null>(null);
    const [loading, setLoading] = useState(true);

    const customerId = authData?.customer_id ?? authData?.customerId;
    const token = authData?.token;

    useEffect(() => {
        if (!customerId) {
            setLoading(false);
            return;
        }
        fetch(`${CUSTOMER_API_BASE}/profile/${customerId}`, {
            headers: {
                Accept: 'application/json',
                Authorization: `Bearer ${token}`,
            },
        })
            .then(r => r.json())
            .then((data: ProfileData) => {
                setProfile(data);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, [customerId]);

    if (loading) {
        return <ActivityIndicator color="#7c5c47" style={{ marginTop: 60 }} />;
    }

    const info = profile || {};

    return (
        <ScrollView style={styles.container}>
            {/* Avatar header */}
            <View style={styles.header}>
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                        {(info.name || authData?.email || 'U')[0].toUpperCase()}
                    </Text>
                </View>
                <Text style={styles.name}>{info.name || authData?.name || '—'}</Text>
                <Text style={styles.email}>{info.email || authData?.email || '—'}</Text>
            </View>

            {/* Stats */}
            <View style={styles.statsRow}>
                <View style={styles.statCard}>
                    <Text style={styles.statNum}>{info.total_orders ?? totalOrders}</Text>
                    <Text style={styles.statLabel}>Orders</Text>
                </View>
            </View>

            {/* Info Cards */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Contact Information</Text>
                <View style={styles.infoCard}>
                    <InfoRow
                        icon="📧"
                        label="Email"
                        value={info.email || authData?.email || '—'}
                    />
                    <InfoRow icon="📞" label="Phone" value={info.phone || '—'} />
                    <InfoRow icon="📍" label="Address" value={info.address || '—'} />
                </View>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f0eb' },
    header: {
        backgroundColor: '#7c5c47',
        paddingTop: 40,
        paddingBottom: 30,
        alignItems: 'center',
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    avatarText: { fontSize: 32, fontWeight: 'bold', color: '#7c5c47' },
    name: { fontSize: 22, fontWeight: 'bold', color: '#fff' },
    email: { fontSize: 13, color: '#e0c9bb', marginTop: 4 },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        padding: 16,
    },
    statCard: {
        backgroundColor: '#fff',
        borderRadius: 14,
        padding: 18,
        alignItems: 'center',
        minWidth: 100,
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.06,
        shadowRadius: 4,
    },
    statNum: { fontSize: 28, fontWeight: 'bold', color: '#7c5c47' },
    statLabel: { fontSize: 12, color: '#888', marginTop: 2 },
    section: { paddingHorizontal: 16, marginBottom: 20 },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#6b3f2a',
        marginBottom: 10,
    },
    infoCard: {
        backgroundColor: '#fff',
        borderRadius: 14,
        paddingHorizontal: 16,
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.06,
        shadowRadius: 4,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#f0e8e1',
    },
    infoIcon: { fontSize: 18, marginRight: 14 },
    infoText: { flex: 1 },
    infoLabel: { fontSize: 11, color: '#aaa', marginBottom: 2 },
    infoValue: { fontSize: 14, color: '#3d2314', fontWeight: '500' },
});

export default ProfileScreen;
