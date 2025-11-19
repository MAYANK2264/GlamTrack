import { useState, useCallback } from 'react';
import { sheetsGet, sheetsAppend } from '../api/sheetsClient';
import { getValidAccessToken } from '../api/auth';
import { FeedbackRow } from '../api/dataHelpers';
import * as Crypto from 'expo-crypto';

const SHEET_ID = process.env.EXPO_PUBLIC_SHEET_ID || '';

export const useFeedback = () => {
    const [loading, setLoading] = useState(false);
    const [feedback, setFeedback] = useState<FeedbackRow[]>([]);
    const [error, setError] = useState<string | null>(null);

    const fetchFeedback = useCallback(async () => {
        setLoading(true);
        try {
            const token = await getValidAccessToken();
            if (!token) throw new Error("Not authenticated");
            const res = await sheetsGet(SHEET_ID, 'Feedback!A2:G', token);
            const rows = res.values || [];
            const parsed = rows.map((r: any[]) => ({
                uuid: r[0],
                clientName: r[1],
                phone: r[2],
                serviceName: r[3],
                rating: Number(r[4]),
                comments: r[5],
                date: r[6],
            }));
            setFeedback(parsed);
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }, []);

    const addFeedback = async (item: Omit<FeedbackRow, 'uuid'>) => {
        setLoading(true);
        try {
            const token = await getValidAccessToken();
            if (!token) throw new Error("Not authenticated");
            const uuid = Crypto.randomUUID();
            const row = [uuid, item.clientName, item.phone, item.serviceName, item.rating, item.comments, item.date];
            await sheetsAppend(SHEET_ID, 'Feedback!A:G', row, token);
            await fetchFeedback();
        } catch (e: any) {
            setError(e.message);
            throw e;
        } finally {
            setLoading(false);
        }
    };

    return { feedback, loading, error, fetchFeedback, addFeedback };
};
