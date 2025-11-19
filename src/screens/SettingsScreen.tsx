import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { signOut, getStoredAuth } from '../api/auth';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

export const SettingsScreen = () => {
    const navigation = useNavigation<any>();
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        getStoredAuth().then(auth => {
            if (auth?.user) {
                setUser(auth.user);
            }
        });
    }, []);

    const handleSignOut = async () => {
        await signOut();
        navigation.replace('Login');
    };

    return (
        <ScreenWrapper>
            <Text className="text-2xl font-bold text-gray-800 font-serif mb-6">Settings</Text>

            {user && (
                <View className="bg-white p-4 rounded-xl shadow-sm mb-6 flex-row items-center">
                    {user.picture ? (
                        <Image source={{ uri: user.picture }} className="w-16 h-16 rounded-full mr-4" />
                    ) : (
                        <View className="w-16 h-16 rounded-full bg-pink-200 items-center justify-center mr-4">
                            <Text className="text-2xl text-pink-600">{user.name?.charAt(0)}</Text>
                        </View>
                    )}
                    <View>
                        <Text className="text-lg font-bold text-gray-800">{user.name}</Text>
                        <Text className="text-gray-500">{user.email}</Text>
                    </View>
                </View>
            )}

            <View className="bg-white rounded-xl shadow-sm overflow-hidden">
                <TouchableOpacity className="p-4 border-b border-gray-100 flex-row items-center">
                    <Ionicons name="color-palette-outline" size={24} color="gray" />
                    <Text className="ml-3 text-gray-700 text-lg">App Theme</Text>
                </TouchableOpacity>
                <TouchableOpacity className="p-4 border-b border-gray-100 flex-row items-center">
                    <Ionicons name="notifications-outline" size={24} color="gray" />
                    <Text className="ml-3 text-gray-700 text-lg">Notifications</Text>
                </TouchableOpacity>
                <TouchableOpacity className="p-4 flex-row items-center">
                    <Ionicons name="help-circle-outline" size={24} color="gray" />
                    <Text className="ml-3 text-gray-700 text-lg">Help & Support</Text>
                </TouchableOpacity>
            </View>

            <TouchableOpacity onPress={handleSignOut} className="mt-6 p-4 bg-red-50 rounded-xl flex-row items-center justify-center border border-red-100">
                <Ionicons name="log-out-outline" size={24} color="#EF4444" />
                <Text className="text-red-500 font-bold ml-2 text-lg">Sign Out</Text>
            </TouchableOpacity>

            <Text className="text-center text-gray-400 mt-10">Version 1.0.0</Text>
        </ScreenWrapper>
    );
};
