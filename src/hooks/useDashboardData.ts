import { useState, useEffect, useCallback } from 'react';
import { sheetsGet } from '../api/sheetsClient';
import { getValidAccessToken } from '../api/auth';
import { computeDashboardStats, ClientRow, ExpenseRow, FeedbackRow, parseCurrency } from '../api/dataHelpers';

const SHEET_ID = process.env.EXPO_PUBLIC_SHEET_ID || '';

export const useDashboardData = () => {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    const fetchData = useCallback(async () => {
        if (!SHEET_ID) {
            setError('Sheet ID not configured');
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const token = await getValidAccessToken();
            if (!token) {
                setError('Not authenticated');
                setLoading(false);
                return;
            }

            // Fetch Clients, Expenses, Feedback
            // Assuming ranges: Clients!A2:F, Expenses!A2:E, Feedback!A2:G
            // We can use batchGet if we implement it, but for now parallel requests
            const [clientsRes, expensesRes, feedbackRes] = await Promise.all([
                sheetsGet(SHEET_ID, 'Clients!A2:F', token).catch(() => ({ values: [] })),
                sheetsGet(SHEET_ID, 'Expenses!A2:E', token).catch(() => ({ values: [] })),
                sheetsGet(SHEET_ID, 'Feedback!A2:G', token).catch(() => ({ values: [] })),
            ]);

            const clients: ClientRow[] = (clientsRes.values || []).map((r: any[]) => ({
                uuid: r[0],
                name: r[1],
                phone: r[2],
                service: r[3],
                date: r[4],
                amount: parseCurrency(r[5]),
            }));

            const expenses: ExpenseRow[] = (expensesRes.values || []).map((r: any[]) => ({
                uuid: r[0],
                date: r[1],
                category: r[2],
                description: r[3],
                amount: parseCurrency(r[4]),
            }));

            const feedback: FeedbackRow[] = (feedbackRes.values || []).map((r: any[]) => ({
                uuid: r[0],
                clientName: r[1],
                phone: r[2],
                serviceName: r[3],
                rating: Number(r[4]),
                comments: r[5],
                date: r[6],
            }));

            const stats = computeDashboardStats(clients, expenses, feedback);
            setData(stats);
            setError(null);
        } catch (e: any) {
            console.error(e);
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    return { loading, data, error, refetch: fetchData };
};
