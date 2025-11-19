import React, { useEffect, useState } from 'react';
import { View, Text, Modal, TextInput, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { Calendar } from 'react-native-calendars';
import { useAppointments } from '../hooks/useAppointments';
import { COLORS } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';

export const AppointmentsScreen = () => {
    const { appointments, loading, fetchAppointments, addAppointment } = useAppointments();
    const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [modalVisible, setModalVisible] = useState(false);

    // Form
    const [clientName, setClientName] = useState('');
    const [serviceName, setServiceName] = useState('');
    const [time, setTime] = useState('10:00 AM');

    useEffect(() => {
        fetchAppointments();
    }, []);

    const markedDates = appointments.reduce((acc: any, curr) => {
        acc[curr.date] = { marked: true, dotColor: COLORS.primary };
        return acc;
    }, {});

    markedDates[selectedDate] = { ...markedDates[selectedDate], selected: true, selectedColor: COLORS.primary };

    const handleSave = async () => {
        if (!clientName || !serviceName) {
            Alert.alert("Error", "Client and Service are required");
            return;
        }
        try {
            await addAppointment({
                clientUuid: 'manual', // In a real app, select from client list
                clientName,
                serviceUuid: 'manual',
                serviceName,
                date: selectedDate,
                time,
                status: 'Pending'
            });
            setModalVisible(false);
            setClientName('');
            setServiceName('');
        } catch (e) {
            Alert.alert("Error", "Failed to save appointment");
        }
    };

    const dailyAppointments = appointments.filter(a => a.date === selectedDate);

    return (
        <ScreenWrapper>
            <Text className="text-2xl font-bold text-gray-800 font-serif mb-4">Appointments</Text>

            <View className="bg-white rounded-xl shadow-sm mb-4 overflow-hidden">
                <Calendar
                    onDayPress={(day: any) => setSelectedDate(day.dateString)}
                    markedDates={markedDates}
                    theme={{
                        todayTextColor: COLORS.primary,
                        arrowColor: COLORS.primary,
                    }}
                />
            </View>

            <View className="flex-row justify-between items-center mb-2">
                <Text className="text-lg font-bold text-gray-700">Schedule for {selectedDate}</Text>
                <TouchableOpacity onPress={() => setModalVisible(true)} className="bg-pink-400 p-2 rounded-full">
                    <Ionicons name="add" size={20} color="white" />
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ paddingBottom: 80 }}>
                {dailyAppointments.length === 0 ? (
                    <Text className="text-gray-400 text-center mt-4">No appointments for this day.</Text>
                ) : (
                    dailyAppointments.map(appt => (
                        <View key={appt.uuid} className="bg-white p-4 rounded-xl shadow-sm mb-2 border-l-4 border-pink-400">
                            <View className="flex-row justify-between">
                                <Text className="font-bold text-gray-800 text-lg">{appt.time}</Text>
                                <Text className={`text-xs px-2 py-1 rounded-full ${appt.status === 'Completed' ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'}`}>
                                    {appt.status}
                                </Text>
                            </View>
                            <Text className="text-gray-600 mt-1">{appt.clientName}</Text>
                            <Text className="text-gray-400 text-xs">{appt.serviceName}</Text>
                        </View>
                    ))
                )}
            </ScrollView>

            <Modal visible={modalVisible} animationType="slide" transparent>
                <View className="flex-1 justify-end bg-black/50">
                    <View className="bg-white rounded-t-3xl p-6">
                        <Text className="text-xl font-bold mb-4">New Appointment</Text>
                        <Text className="text-gray-500 mb-2">Date: {selectedDate}</Text>

                        <TextInput placeholder="Client Name" value={clientName} onChangeText={setClientName} className="bg-gray-100 p-4 rounded-xl mb-3" />
                        <TextInput placeholder="Service" value={serviceName} onChangeText={setServiceName} className="bg-gray-100 p-4 rounded-xl mb-3" />
                        <TextInput placeholder="Time (e.g. 10:00 AM)" value={time} onChangeText={setTime} className="bg-gray-100 p-4 rounded-xl mb-4" />

                        <TouchableOpacity onPress={handleSave} className="bg-pink-500 p-4 rounded-xl items-center mb-3">
                            <Text className="text-white font-bold text-lg">Book Appointment</Text>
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
