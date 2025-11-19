import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Modal, TextInput, Alert } from 'react-native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { useServices } from '../hooks/useServices';
import { Ionicons } from '@expo/vector-icons';

export const ServicesScreen = () => {
    const { services, loading, fetchServices, addService } = useServices();
    const [modalVisible, setModalVisible] = useState(false);

    const [name, setName] = useState('');
    const [desc, setDesc] = useState('');
    const [price, setPrice] = useState('');

    useEffect(() => {
        fetchServices();
    }, []);

    const handleSave = async () => {
        if (!name || !price) {
            Alert.alert("Error", "Name and Price are required");
            return;
        }
        try {
            await addService({
                serviceName: name,
                description: desc,
                price: Number(price)
            });
            setModalVisible(false);
            setName('');
            setDesc('');
            setPrice('');
        } catch (e) {
            Alert.alert("Error", "Failed to save service");
        }
    };

    const renderItem = ({ item }: { item: any }) => (
        <View className="bg-white p-4 rounded-xl shadow-sm mb-3">
            <View className="flex-row justify-between items-start">
                <View className="flex-1 mr-2">
                    <Text className="font-bold text-gray-800 text-lg">{item.serviceName}</Text>
                    <Text className="text-gray-500 text-sm mt-1">{item.description}</Text>
                </View>
                <Text className="font-bold text-pink-500 text-lg">₹{item.price}</Text>
            </View>
        </View>
    );

    return (
        <ScreenWrapper>
            <View className="flex-row justify-between items-center mb-4">
                <Text className="text-2xl font-bold text-gray-800 font-serif">Services</Text>
                <TouchableOpacity onPress={() => setModalVisible(true)} className="bg-pink-400 p-2 rounded-full">
                    <Ionicons name="add" size={24} color="white" />
                </TouchableOpacity>
            </View>

            <FlatList
                data={services}
                keyExtractor={item => item.uuid}
                renderItem={renderItem}
                refreshing={loading}
                onRefresh={fetchServices}
                contentContainerStyle={{ paddingBottom: 80 }}
            />

            <Modal visible={modalVisible} animationType="slide" transparent>
                <View className="flex-1 justify-end bg-black/50">
                    <View className="bg-white rounded-t-3xl p-6">
                        <Text className="text-xl font-bold mb-4">New Service</Text>

                        <TextInput placeholder="Service Name" value={name} onChangeText={setName} className="bg-gray-100 p-4 rounded-xl mb-3" />
                        <TextInput placeholder="Description" value={desc} onChangeText={setDesc} className="bg-gray-100 p-4 rounded-xl mb-3" />
                        <TextInput placeholder="Price (₹)" value={price} onChangeText={setPrice} keyboardType="numeric" className="bg-gray-100 p-4 rounded-xl mb-4" />

                        <TouchableOpacity onPress={handleSave} className="bg-pink-500 p-4 rounded-xl items-center mb-3">
                            <Text className="text-white font-bold text-lg">Save Service</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => setModalVisible(false)} className="p-4 items-center">
                            <Text className="text-gray-500">Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </ScreenWrapper>
    );
};
