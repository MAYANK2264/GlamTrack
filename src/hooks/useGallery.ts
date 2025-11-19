import { useState, useCallback } from 'react';
import { driveListImages, driveUploadBase64 } from '../api/driveClient';
import { getValidAccessToken } from '../api/auth';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';

const FOLDER_ID = process.env.EXPO_PUBLIC_DRIVE_FOLDER_ID || '';

export const useGallery = () => {
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [images, setImages] = useState<any[]>([]);
    const [error, setError] = useState<string | null>(null);

    const fetchImages = useCallback(async () => {
        if (!FOLDER_ID) {
            setError("Drive Folder ID not configured");
            return;
        }
        setLoading(true);
        try {
            const token = await getValidAccessToken();
            if (!token) throw new Error("Not authenticated");
            const res = await driveListImages(FOLDER_ID, token);
            setImages(res.files || []);
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }, []);

    const uploadImage = async () => {
        if (!FOLDER_ID) {
            setError("Drive Folder ID not configured");
            return;
        }
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                quality: 0.7,
                base64: true,
            });

            if (!result.canceled && result.assets[0].base64) {
                setUploading(true);
                const token = await getValidAccessToken();
                if (!token) throw new Error("Not authenticated");

                const asset = result.assets[0];
                const filename = `glamtrack_${Date.now()}.jpg`;

                await driveUploadBase64(FOLDER_ID, asset.base64, filename, 'image/jpeg', token);
                await fetchImages();
            }
        } catch (e: any) {
            setError("Upload failed: " + e.message);
        } finally {
            setUploading(false);
        }
    };

    return { images, loading, uploading, error, fetchImages, uploadImage };
};
