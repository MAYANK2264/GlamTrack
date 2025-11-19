import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Image } from 'react-native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { signInWithGoogle, getStoredAuth, AuthState } from '../api/auth';
import { COLORS } from '../constants/theme';
import { useNavigation } from '@react-navigation/native';

export const LoginScreen = () => {
    const [loading, setLoading] = useState(false);
    const navigation = useNavigation<any>();

    const checkAuth = async () => {
        setLoading(true);
        const auth = await getStoredAuth();
        if (auth?.accessToken) {
            navigation.replace('Main');
        }
        setLoading(false);
    };

    useEffect(() => {
        checkAuth();
    }, []);

    const handleLogin = async () => {
        setLoading(true);
        const result = await signInWithGoogle();
        if (result) {
            navigation.replace('Main');
        } else {
            alert('Login failed or cancelled');
        }
        setLoading(false);
    };

    return (
        <ScreenWrapper style={{ justifyContent: 'center', alignItems: 'center' }}>
            <View className="items-center mb-10">
                <View className="w-24 h-24 bg-pink-300 rounded-full mb-4 items-center justifyContent-center shadow-lg">
                    {/* Placeholder for Logo */}
                    <Text className="text-4xl">💅</Text>
                </View>
                <Text className="text-3xl font-bold text-gray-800 font-serif">GlamTrack</Text>
                <Text className="text-gray-500 mt-2">Beauty Business Manager</Text>
            </View>

            <TouchableOpacity
                onPress={handleLogin}
                disabled={loading}
                className="bg-white px-8 py-4 rounded-full shadow-md flex-row items-center"
                style={{ elevation: 5 }}
            >
                {loading ? (
                    <ActivityIndicator color={COLORS.primary} />
                ) : (
                    <>
                        {/* Simple G icon or text */}
                        <Text className="font-bold text-gray-700 text-lg">Sign in with Google</Text>
                    </>
                )}
            </TouchableOpacity>
        </ScreenWrapper>
    );
};
