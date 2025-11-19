import { useState, useCallback } from 'react';
import { sheetsGet, sheetsAppend, sheetsUpdate } from '../api/sheetsClient';
import { getValidAccessToken } from '../api/auth';
import { AppointmentRow } from '../api/dataHelpers';
import * as Crypto from 'expo-crypto';

const SHEET_ID = process.env.EXPO_PUBLIC_SHEET_ID || '';

export const useAppointments = () => {
    const [loading, setLoading] = useState(false);
    const [appointments, setAppointments] = useState<AppointmentRow[]>([]);
    const [error, setError] = useState<string | null>(null);

    const fetchAppointments = useCallback(async () => {
        setLoading(true);
        try {
            const token = await getValidAccessToken();
            if (!token) throw new Error("Not authenticated");
            const res = await sheetsGet(SHEET_ID, 'Appointments!A2:H', token);
            const rows = res.values || [];
            const parsed = rows.map((r: any[], index: number) => ({
                uuid: r[0],
                clientUuid: r[1],
                clientName: r[2],
                serviceUuid: r[3],
                serviceName: r[4],
                date: r[5],
                time: r[6],
                status: r[7] as any,
                rowIndex: index + 2
            }));
            setAppointments(parsed);
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }, []);

    const addAppointment = async (appt: Omit<AppointmentRow, 'uuid'>) => {
        setLoading(true);
        try {
            const token = await getValidAccessToken();
            if (!token) throw new Error("Not authenticated");
            const uuid = Crypto.randomUUID();
            const row = [uuid, appt.clientUuid, appt.clientName, appt.serviceUuid, appt.serviceName, appt.date, appt.time, appt.status];
            await sheetsAppend(SHEET_ID, 'Appointments!A:H', row, token);
            await fetchAppointments();
        } catch (e: any) {
            setError(e.message);
            throw e;
        } finally {
            setLoading(false);
        }
    };

    return { appointments, loading, error, fetchAppointments, addAppointment };
};
