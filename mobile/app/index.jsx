import { useState, useEffect } from 'react';
import { Redirect } from 'expo-router';
import { useAuth } from '../hooks/useAuth';
import { hasOnboarded } from '../services/cache';
import LoadingScreen from '../components/LoadingScreen';

export default function Index() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [onboarded, setOnboarded] = useState(null);

  useEffect(() => {
    hasOnboarded().then((val) => setOnboarded(val));
  }, []);

  if (authLoading || onboarded === null) {
    return <LoadingScreen message="Starting RoadSOS..." />;
  }

  if (!onboarded) {
    return <Redirect href="/onboarding" />;
  }

  return <Redirect href={isAuthenticated ? '/(main)' : '/(auth)/login'} />;
}
