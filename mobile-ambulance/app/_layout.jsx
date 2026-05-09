import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StorageKeys } from '../constants/config';
import { connectSocket } from '../services/socket';

export default function RootLayout() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    const token = await AsyncStorage.getItem(StorageKeys.TOKEN);
    if (token) {
      await connectSocket();
      router.replace('/(driver)');
    } else {
      router.replace('/');
    }
    setLoading(false);
  }

  if (loading) return null;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#0f172a' } }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(driver)" />
    </Stack>
  );
}
