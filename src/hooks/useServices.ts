import { useState, useCallback } from 'react';
import { sheetsGet, sheetsAppend } from '../api/sheetsClient';
import { getValidAccessToken } from '../api/auth';
import { ServiceRow } from '../api/dataHelpers';
import * as Crypto from 'expo-crypto';

const SHEET_ID = process.env.EXPO_PUBLIC_SHEET_ID || '';

export const useServices = () => {
    const [loading, setLoading] = useState(false);
    const [services, setServices] = useState<ServiceRow[]>([]);
    const [error, setError] = useState<string | null>(null);

    const fetchServices = useCallback(async () => {
        setLoading(true);
        try {
            const token = await getValidAccessToken();
            if (!token) throw new Error("Not authenticated");
            const res = await sheetsGet(SHEET_ID, 'Services!A2:D', token);
            const rows = res.values || [];
            const parsed = rows.map((r: any[]) => ({
                uuid: r[0],
                serviceName: r[1],
                description: r[2],
                price: Number(r[3]),
            }));
            setServices(parsed);
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }, []);

    const addService = async (service: Omit<ServiceRow, 'uuid'>) => {
        setLoading(true);
        try {
            const token = await getValidAccessToken();
            if (!token) throw new Error("Not authenticated");
            const uuid = Crypto.randomUUID();
            const row = [uuid, service.serviceName, service.description, service.price];
            await sheetsAppend(SHEET_ID, 'Services!A:D', row, token);
            await fetchServices();
        } catch (e: any) {
            setError(e.message);
            throw e;
        } finally {
            setLoading(false);
        }
    };

    return { services, loading, error, fetchServices, addService };
};
