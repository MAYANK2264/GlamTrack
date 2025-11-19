import { useState, useCallback } from 'react';
import { sheetsGet, sheetsAppend } from '../api/sheetsClient';
import { getValidAccessToken } from '../api/auth';
import { ExpenseRow } from '../api/dataHelpers';
import * as Crypto from 'expo-crypto';

const SHEET_ID = process.env.EXPO_PUBLIC_SHEET_ID || '';

export const useExpenses = () => {
    const [loading, setLoading] = useState(false);
    const [expenses, setExpenses] = useState<ExpenseRow[]>([]);
    const [error, setError] = useState<string | null>(null);

    const fetchExpenses = useCallback(async () => {
        setLoading(true);
        try {
            const token = await getValidAccessToken();
            if (!token) throw new Error("Not authenticated");
            const res = await sheetsGet(SHEET_ID, 'Expenses!A2:E', token);
            const rows = res.values || [];
            const parsed = rows.map((r: any[]) => ({
                uuid: r[0],
                date: r[1],
                category: r[2],
                description: r[3],
                amount: Number(r[4]),
            }));
            setExpenses(parsed);
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }, []);

    const addExpense = async (expense: Omit<ExpenseRow, 'uuid'>) => {
        setLoading(true);
        try {
            const token = await getValidAccessToken();
            if (!token) throw new Error("Not authenticated");
            const uuid = Crypto.randomUUID();
            const row = [uuid, expense.date, expense.category, expense.description, expense.amount];
            await sheetsAppend(SHEET_ID, 'Expenses!A:E', row, token);
            await fetchExpenses();
        } catch (e: any) {
            setError(e.message);
            throw e;
        } finally {
            setLoading(false);
        }
    };

    return { expenses, loading, error, fetchExpenses, addExpense };
};
