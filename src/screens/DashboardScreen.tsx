import React from 'react';
import { View, Text, ScrollView, RefreshControl, Dimensions } from 'react-native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { useDashboardData } from '../hooks/useDashboardData';
import { LineChart } from 'react-native-chart-kit';
import { COLORS } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';

const screenWidth = Dimensions.get('window').width;

const SummaryCard = ({ title, amount, icon, color }: any) => (
    <View className="bg-white p-4 rounded-2xl shadow-sm mb-4 flex-1 mx-1">
        <View className="flex-row justify-between items-center mb-2">
            <View className={`p-2 rounded-full bg-${color}-100`}>
                <Ionicons name={icon} size={20} color={COLORS.text} />
            </View>
        </View>
        <Text className="text-gray-500 text-xs">{title}</Text>
        <Text className="text-lg font-bold text-gray-800">₹{amount.toLocaleString()}</Text>
    </View>
);

export const DashboardScreen = () => {
    const { loading, data, error, refetch } = useDashboardData();

    if (loading && !data) {
        return (
            <ScreenWrapper>
                <Text className="text-center mt-10">Loading dashboard...</Text>
            </ScreenWrapper>
        );
    }

    if (error) {
        return (
            <ScreenWrapper>
                <Text className="text-red-500 text-center mt-10">{error}</Text>
                <Text className="text-center mt-4 text-gray-500" onPress={refetch}>Tap to retry</Text>
            </ScreenWrapper>
        );
    }

    const chartData = {
        labels: data?.monthlyStats.map((m: any) => m.month) || [],
        datasets: [
            {
                data: data?.monthlyStats.map((m: any) => m.income) || [0],
                color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`, // Green for income
                strokeWidth: 2
            },
            {
                data: data?.monthlyStats.map((m: any) => m.expense) || [0],
                color: (opacity = 1) => `rgba(239, 68, 68, ${opacity})`, // Red for expense
                strokeWidth: 2
            }
        ],
        legend: ["Income", "Expense"]
    };

    return (
        <ScreenWrapper>
            <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={loading} onRefresh={refetch} />}
            >
                <View className="mb-6">
                    <Text className="text-2xl font-bold text-gray-800 font-serif">Dashboard</Text>
                    <Text className="text-gray-500">Welcome back, Boss Lady! ✨</Text>
                </View>

                <View className="flex-row justify-between mb-2">
                    <SummaryCard title="Today's Income" amount={data?.todayIncome || 0} icon="cash-outline" color="green" />
                    <SummaryCard title="Today's Exp" amount={data?.todayExpenseTotal || 0} icon="receipt-outline" color="red" />
                    <SummaryCard title="Net Profit" amount={data?.todayNet || 0} icon="trending-up-outline" color="pink" />
                </View>

                <View className="bg-white p-4 rounded-2xl shadow-sm mb-6">
                    <Text className="text-lg font-bold text-gray-800 mb-4">Monthly Overview</Text>
                    <LineChart
                        data={chartData}
                        width={screenWidth - 64}
                        height={220}
                        chartConfig={{
                            backgroundColor: "#ffffff",
                            backgroundGradientFrom: "#ffffff",
                            backgroundGradientTo: "#ffffff",
                            decimalPlaces: 0,
                            color: (opacity = 1) => `rgba(244, 114, 182, ${opacity})`,
                            labelColor: (opacity = 1) => `rgba(107, 114, 128, ${opacity})`,
                            style: {
                                borderRadius: 16
                            },
                            propsForDots: {
                                r: "4",
                                strokeWidth: "2",
                                stroke: "#ffa726"
                            }
                        }}
                        bezier
                        style={{
                            marginVertical: 8,
                            borderRadius: 16
                        }}
                    />
                </View>

                <View className="bg-white p-4 rounded-2xl shadow-sm mb-6">
                    <Text className="text-lg font-bold text-gray-800 mb-4">Most Booked Services</Text>
                    {data?.mostBooked.map((item: any, index: number) => (
                        <View key={index} className="flex-row justify-between items-center mb-3 border-b border-gray-100 pb-2 last:border-0">
                            <Text className="text-gray-600">{item.name}</Text>
                            <Text className="font-bold text-pink-500">{item.count} bookings</Text>
                        </View>
                    ))}
                    {data?.mostBooked.length === 0 && <Text className="text-gray-400">No bookings yet</Text>}
                </View>

                <View className="bg-white p-4 rounded-2xl shadow-sm mb-20">
                    <Text className="text-lg font-bold text-gray-800 mb-2">Average Rating</Text>
                    <View className="flex-row items-center">
                        <Ionicons name="star" size={24} color="#FBBF24" />
                        <Text className="text-3xl font-bold text-gray-800 ml-2">{data?.avgRating.toFixed(1)}</Text>
                        <Text className="text-gray-400 ml-2">/ 5.0</Text>
                    </View>
                </View>

            </ScrollView>
        </ScreenWrapper>
    );
};
