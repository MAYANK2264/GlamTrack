import { useState, useCallback } from 'react';
import { sheetsGet, sheetsAppend, sheetsUpdate } from '../api/sheetsClient'; // We need to implement delete too, but sheets API delete is row-based.
import { getValidAccessToken } from '../api/auth';
import { ClientRow } from '../api/dataHelpers';
import * as Crypto from 'expo-crypto';

const SHEET_ID = process.env.EXPO_PUBLIC_SHEET_ID || '';

export const useClients = () => {
    const [loading, setLoading] = useState(false);
    const [clients, setClients] = useState<ClientRow[]>([]);
    const [error, setError] = useState<string | null>(null);

    const fetchClients = useCallback(async () => {
        setLoading(true);
        try {
            const token = await getValidAccessToken();
            if (!token) throw new Error("Not authenticated");
            const res = await sheetsGet(SHEET_ID, 'Clients!A2:F', token);
            const rows = res.values || [];
            const parsedClients = rows.map((r: any[], index: number) => ({
                uuid: r[0],
                name: r[1],
                phone: r[2],
                service: r[3],
                date: r[4],
                amount: Number(r[5]),
                rowIndex: index + 2 // Store row index for updates (1-based, header is 1)
            }));
            setClients(parsedClients);
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }, []);

    const addClient = async (client: Omit<ClientRow, 'uuid'>) => {
        setLoading(true);
        try {
            const token = await getValidAccessToken();
            if (!token) throw new Error("Not authenticated");
            const uuid = Crypto.randomUUID();
            const row = [uuid, client.name, client.phone, client.service, client.date, client.amount];
            await sheetsAppend(SHEET_ID, 'Clients!A:F', row, token);
            await fetchClients();
        } catch (e: any) {
            setError(e.message);
            throw e;
        } finally {
            setLoading(false);
        }
    };

    const updateClient = async (client: ClientRow & { rowIndex: number }) => {
        setLoading(true);
        try {
            const token = await getValidAccessToken();
            if (!token) throw new Error("Not authenticated");
            const row = [client.uuid, client.name, client.phone, client.service, client.date, client.amount];
            // Update the specific row
            await sheetsUpdate(SHEET_ID, `Clients!A${client.rowIndex}:F${client.rowIndex}`, row, token);
            await fetchClients();
        } catch (e: any) {
            setError(e.message);
            throw e;
        } finally {
            setLoading(false);
        }
    };

    return { clients, loading, error, fetchClients, addClient, updateClient };
};
