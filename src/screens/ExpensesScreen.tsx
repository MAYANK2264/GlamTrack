import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Modal, TextInput, Alert, ScrollView } from 'react-native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { useExpenses } from '../hooks/useExpenses';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { BarChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';

const screenWidth = Dimensions.get('window').width;

const CATEGORIES = ['Travel', 'Products', 'Tools', 'Misc'];

export const ExpensesScreen = () => {
    const { expenses, loading, fetchExpenses, addExpense } = useExpenses();
    const [modalVisible, setModalVisible] = useState(false);

    const [category, setCategory] = useState(CATEGORIES[0]);
    const [desc, setDesc] = useState('');
    const [amount, setAmount] = useState('');

    useEffect(() => {
        fetchExpenses();
    }, []);

    const handleSave = async () => {
        if (!amount) {
            Alert.alert("Error", "Amount is required");
            return;
        }
        try {
            await addExpense({
                date: format(new Date(), 'yyyy-MM-dd'),
                category,
                description: desc,
                amount: Number(amount)
            });
            setModalVisible(false);
            setDesc('');
            setAmount('');
        } catch (e) {
            Alert.alert("Error", "Failed to save expense");
        }
    };

    // Group by category for chart
    const chartData = {
        labels: CATEGORIES,
        datasets: [{
            data: CATEGORIES.map(cat =>
                expenses.filter(e => e.category === cat).reduce((sum, e) => sum + e.amount, 0)
            )
        }]
    };

    const renderItem = ({ item }: { item: any }) => (
        <View className="bg-white p-4 rounded-xl shadow-sm mb-3 flex-row justify-between items-center">
            <View>
                <Text className="font-bold text-gray-800 text-lg">{item.category}</Text>
                <Text className="text-gray-500 text-sm">{item.description}</Text>
                <Text className="text-gray-400 text-xs">{item.date}</Text>
            </View>
            <Text className="font-bold text-red-500 text-lg">-₹{item.amount}</Text>
        </View>
    );

    return (
        <ScreenWrapper>
            <View className="flex-row justify-between items-center mb-4">
                <Text className="text-2xl font-bold text-gray-800 font-serif">Expenses</Text>
                <TouchableOpacity onPress={() => setModalVisible(true)} className="bg-pink-400 p-2 rounded-full">
                    <Ionicons name="add" size={24} color="white" />
                </TouchableOpacity>
            </View>

            <View className="bg-white p-4 rounded-2xl shadow-sm mb-6">
                <Text className="text-lg font-bold text-gray-800 mb-4">Expenses by Category</Text>
                <BarChart
                    data={chartData}
                    width={screenWidth - 64}
                    height={220}
                    yAxisLabel="₹"
                    yAxisSuffix=""
                    chartConfig={{
                        backgroundColor: "#ffffff",
                        backgroundGradientFrom: "#ffffff",
                        backgroundGradientTo: "#ffffff",
                        decimalPlaces: 0,
                        color: (opacity = 1) => `rgba(244, 114, 182, ${opacity})`,
                        labelColor: (opacity = 1) => `rgba(107, 114, 128, ${opacity})`,
                    }}
                    style={{ borderRadius: 16 }}
                />
            </View>

            <FlatList
                data={expenses}
                keyExtractor={item => item.uuid}
                renderItem={renderItem}
                refreshing={loading}
                onRefresh={fetchExpenses}
                contentContainerStyle={{ paddingBottom: 80 }}
            />

            <Modal visible={modalVisible} animationType="slide" transparent>
                <View className="flex-1 justify-end bg-black/50">
                    <View className="bg-white rounded-t-3xl p-6">
                        <Text className="text-xl font-bold mb-4">New Expense</Text>

                        <View className="flex-row flex-wrap mb-3">
                            {CATEGORIES.map(cat => (
                                <TouchableOpacity
                                    key={cat}
                                    onPress={() => setCategory(cat)}
                                    className={`px-4 py-2 rounded-full mr-2 mb-2 ${category === cat ? 'bg-pink-500' : 'bg-gray-200'}`}
                                >
                                    <Text className={category === cat ? 'text-white' : 'text-gray-700'}>{cat}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <TextInput placeholder="Description" value={desc} onChangeText={setDesc} className="bg-gray-100 p-4 rounded-xl mb-3" />
                        <TextInput placeholder="Amount (₹)" value={amount} onChangeText={setAmount} keyboardType="numeric" className="bg-gray-100 p-4 rounded-xl mb-4" />

                        <TouchableOpacity onPress={handleSave} className="bg-pink-500 p-4 rounded-xl items-center mb-3">
                            <Text className="text-white font-bold text-lg">Save Expense</Text>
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
