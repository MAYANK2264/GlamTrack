import React, { useEffect } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { ScreenWrapper } from '../components/ScreenWrapper';
import { useGallery } from '../hooks/useGallery';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

const { width } = Dimensions.get('window');
const COLUMN_COUNT = 2;
const ITEM_WIDTH = (width - 48) / COLUMN_COUNT; // 48 = padding (16*2) + gap (16)

export const GalleryScreen = () => {
    const { images, loading, uploading, error, fetchImages, uploadImage } = useGallery();

    useEffect(() => {
        fetchImages();
    }, []);

    const renderItem = ({ item }: { item: any }) => (
        <View className="mb-4 rounded-xl overflow-hidden bg-gray-100 shadow-sm" style={{ width: ITEM_WIDTH, height: ITEM_WIDTH * 1.2 }}>
            <Image
                source={{ uri: item.thumbnailLink }}
                style={{ width: '100%', height: '100%' }}
                resizeMode="cover"
            />
        </View>
    );

    return (
        <ScreenWrapper>
            <View className="flex-row justify-between items-center mb-4">
                <Text className="text-2xl font-bold text-gray-800 font-serif">Gallery</Text>
                <TouchableOpacity
                    onPress={uploadImage}
                    disabled={uploading}
                    className="bg-pink-400 p-2 rounded-full flex-row items-center px-4"
                >
                    {uploading ? <ActivityIndicator color="white" size="small" /> : <Ionicons name="cloud-upload" size={20} color="white" />}
                    {!uploading && <Text className="text-white font-bold ml-2">Upload</Text>}
                </TouchableOpacity>
            </View>

            {error && <Text className="text-red-500 mb-4">{error}</Text>}

            {loading && images.length === 0 ? (
                <View className="flex-1 justify-center items-center">
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            ) : (
                <FlatList
                    data={images}
                    keyExtractor={item => item.id}
                    renderItem={renderItem}
                    numColumns={COLUMN_COUNT}
                    columnWrapperStyle={{ justifyContent: 'space-between' }}
                    contentContainerStyle={{ paddingBottom: 80 }}
                    refreshing={loading}
                    onRefresh={fetchImages}
                    ListEmptyComponent={<Text className="text-center text-gray-400 mt-10">No photos found in Drive folder.</Text>}
                />
            )}
        </ScreenWrapper>
    );
};
