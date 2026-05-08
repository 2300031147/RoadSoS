import { useState } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { incidentApi } from '../../services/api';
import IncidentCard from '../../components/IncidentCard';
import EmptyState from '../../components/EmptyState';
import { Colors, Spacing } from '../../constants/theme';

export default function HistoryScreen() {
  const [page, setPage] = useState(1);
  const router = useRouter();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['incident-history', page],
    queryFn: () => incidentApi.getHistory(page),
  });

  const incidents = data?.incidents || [];
  const pagination = data?.pagination || {};

  function handleLoadMore() {
    if (page < (pagination.totalPages || 1)) {
      setPage((p) => p + 1);
    }
  }

  return (
    <View style={s.container}>
      <FlatList
        data={incidents}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <IncidentCard
            incident={item}
            onPress={() => {
              // Could navigate to a detail screen
            }}
          />
        )}
        contentContainerStyle={s.list}
        refreshing={isLoading}
        onRefresh={() => { setPage(1); refetch(); }}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            emoji="📋"
            title={isLoading ? 'Loading...' : 'No incidents yet'}
            description="Your past emergency incidents will appear here."
          />
        }
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  list: { padding: Spacing.lg, paddingBottom: Spacing.xxl },
});
