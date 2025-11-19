import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Modal, TextInput, Alert } from 'react-native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { useFeedback } from '../hooks/useFeedback';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';

export const FeedbackScreen = () => {
    const { feedback, loading, fetchFeedback, addFeedback } = useFeedback();
    const [modalVisible, setModalVisible] = useState(false);

    const [clientName, setClientName] = useState('');
    const [phone, setPhone] = useState('');
    const [service, setService] = useState('');
    const [rating, setRating] = useState(5);
    const [comments, setComments] = useState('');

    useEffect(() => {
        fetchFeedback();
    }, []);

    const handleSave = async () => {
        if (!clientName) {
            Alert.alert("Error", "Client Name is required");
            return;
        }
        try {
            await addFeedback({
                clientName,
                phone,
                serviceName: service,
                rating,
                comments,
                date: format(new Date(), 'yyyy-MM-dd')
            });
            setModalVisible(false);
            setClientName('');
            setPhone('');
            setService('');
            setComments('');
            setRating(5);
        } catch (e) {
            Alert.alert("Error", "Failed to save feedback");
        }
    };

    const renderItem = ({ item }: { item: any }) => (
        <View className="bg-white p-4 rounded-xl shadow-sm mb-3">
            <View className="flex-row justify-between items-start mb-2">
                <View>
                    <Text className="font-bold text-gray-800 text-lg">{item.clientName}</Text>
                    <Text className="text-gray-400 text-xs">{item.serviceName}</Text>
                </View>
                <View className="flex-row">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <Ionicons key={i} name={i < item.rating ? "star" : "star-outline"} size={16} color="#FBBF24" />
                    ))}
                </View>
            </View>
            <Text className="text-gray-600 italic">"{item.comments}"</Text>
        </View>
    );

    return (
        <ScreenWrapper>
            <View className="flex-row justify-between items-center mb-4">
                <Text className="text-2xl font-bold text-gray-800 font-serif">Feedback</Text>
                <TouchableOpacity onPress={() => setModalVisible(true)} className="bg-pink-400 p-2 rounded-full">
                    <Ionicons name="add" size={24} color="white" />
                </TouchableOpacity>
            </View>

            <FlatList
                data={feedback}
                keyExtractor={item => item.uuid}
                renderItem={renderItem}
                refreshing={loading}
                onRefresh={fetchFeedback}
                contentContainerStyle={{ paddingBottom: 80 }}
            />

            <Modal visible={modalVisible} animationType="slide" transparent>
                <View className="flex-1 justify-end bg-black/50">
                    <View className="bg-white rounded-t-3xl p-6">
                        <Text className="text-xl font-bold mb-4">New Feedback</Text>

                        <TextInput placeholder="Client Name" value={clientName} onChangeText={setClientName} className="bg-gray-100 p-4 rounded-xl mb-3" />
                        <TextInput placeholder="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" className="bg-gray-100 p-4 rounded-xl mb-3" />
                        <TextInput placeholder="Service" value={service} onChangeText={setService} className="bg-gray-100 p-4 rounded-xl mb-3" />

                        <View className="flex-row items-center mb-3">
                            <Text className="mr-2 text-gray-600">Rating:</Text>
                            {Array.from({ length: 5 }).map((_, i) => (
                                <TouchableOpacity key={i} onPress={() => setRating(i + 1)}>
                                    <Ionicons name={i < rating ? "star" : "star-outline"} size={32} color="#FBBF24" />
                                </TouchableOpacity>
                            ))}
                        </View>

                        <TextInput placeholder="Comments" value={comments} onChangeText={setComments} multiline className="bg-gray-100 p-4 rounded-xl mb-4 h-24" textAlignVertical="top" />

                        <TouchableOpacity onPress={handleSave} className="bg-pink-500 p-4 rounded-xl items-center mb-3">
                            <Text className="text-white font-bold text-lg">Save Feedback</Text>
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
