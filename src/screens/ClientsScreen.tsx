import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Modal, TextInput, Alert } from 'react-native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { useClients } from '../hooks/useClients';
import { COLORS } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';

export const ClientsScreen = () => {
    const { clients, loading, fetchClients, addClient, updateClient } = useClients();
    const [modalVisible, setModalVisible] = useState(false);
    const [search, setSearch] = useState('');
    const [editingClient, setEditingClient] = useState<any>(null);

    // Form State
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [service, setService] = useState('');
    const [amount, setAmount] = useState('');

    useEffect(() => {
        fetchClients();
    }, []);

    const filteredClients = clients.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.phone.includes(search)
    );

    const handleSave = async () => {
        if (!name || !amount) {
            Alert.alert("Error", "Name and Amount are required");
            return;
        }

        try {
            if (editingClient) {
                await updateClient({
                    ...editingClient,
                    name,
                    phone,
                    service,
                    amount: Number(amount),
                    date: editingClient.date // Keep original date or allow edit? Keeping for now.
                });
            } else {
                await addClient({
                    name,
                    phone,
                    service,
                    amount: Number(amount),
                    date: format(new Date(), 'yyyy-MM-dd'),
                });
            }
            setModalVisible(false);
            resetForm();
        } catch (e) {
            Alert.alert("Error", "Failed to save client");
        }
    };

    const resetForm = () => {
        setName('');
        setPhone('');
        setService('');
        setAmount('');
        setEditingClient(null);
    };

    const openEdit = (client: any) => {
        setEditingClient(client);
        setName(client.name);
        setPhone(client.phone);
        setService(client.service);
        setAmount(client.amount.toString());
        setModalVisible(true);
    };

    const renderItem = ({ item }: { item: any }) => (
        <TouchableOpacity onPress={() => openEdit(item)} className="bg-white p-4 rounded-xl shadow-sm mb-3 flex-row justify-between items-center">
            <View>
                <Text className="font-bold text-gray-800 text-lg">{item.name}</Text>
                <Text className="text-gray-500">{item.service} • {item.date}</Text>
                <Text className="text-gray-400 text-xs">{item.phone}</Text>
            </View>
            <Text className="font-bold text-pink-500 text-lg">₹{item.amount}</Text>
        </TouchableOpacity>
    );

    return (
        <ScreenWrapper>
            <View className="flex-row justify-between items-center mb-4">
                <Text className="text-2xl font-bold text-gray-800 font-serif">Clients</Text>
                <TouchableOpacity onPress={() => { resetForm(); setModalVisible(true); }} className="bg-pink-400 p-2 rounded-full">
                    <Ionicons name="add" size={24} color="white" />
                </TouchableOpacity>
            </View>

            <View className="bg-white p-3 rounded-xl shadow-sm mb-4 flex-row items-center">
                <Ionicons name="search" size={20} color="gray" />
                <TextInput
                    placeholder="Search clients..."
                    className="flex-1 ml-2"
                    value={search}
                    onChangeText={setSearch}
                />
            </View>

            <FlatList
                data={filteredClients}
                keyExtractor={item => item.uuid}
                renderItem={renderItem}
                refreshing={loading}
                onRefresh={fetchClients}
                contentContainerStyle={{ paddingBottom: 80 }}
            />

            <Modal visible={modalVisible} animationType="slide" transparent>
                <View className="flex-1 justify-end bg-black/50">
                    <View className="bg-white rounded-t-3xl p-6">
                        <Text className="text-xl font-bold mb-4">{editingClient ? 'Edit Client' : 'New Client'}</Text>

                        <TextInput placeholder="Client Name" value={name} onChangeText={setName} className="bg-gray-100 p-4 rounded-xl mb-3" />
                        <TextInput placeholder="Phone Number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" className="bg-gray-100 p-4 rounded-xl mb-3" />
                        <TextInput placeholder="Service Taken" value={service} onChangeText={setService} className="bg-gray-100 p-4 rounded-xl mb-3" />
                        <TextInput placeholder="Amount (₹)" value={amount} onChangeText={setAmount} keyboardType="numeric" className="bg-gray-100 p-4 rounded-xl mb-4" />

                        <TouchableOpacity onPress={handleSave} className="bg-pink-500 p-4 rounded-xl items-center mb-3">
                            <Text className="text-white font-bold text-lg">Save Client</Text>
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
