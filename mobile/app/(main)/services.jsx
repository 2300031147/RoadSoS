import { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocation } from '../../hooks/useLocation';
import { serviceApi } from '../../services/api';
import { getCachedServices, cacheServices } from '../../services/cache';
import ServiceCard from '../../components/ServiceCard';
import EmptyState from '../../components/EmptyState';
import Toast from '../../components/Toast';
import { Colors, Spacing, Radius, FontSize, FontWeight, ServiceEmoji } from '../../constants/theme';
import { ServiceTypes, Config } from '../../constants/config';

export default function ServicesScreen() {
  const [typeFilter, setTypeFilter] = useState(null);
  const [radius, setRadius] = useState(Config.DEFAULT_RADIUS);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' });
  const { location } = useLocation();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['services', location?.lat, location?.lng, typeFilter, radius],
    queryFn: async () => {
      try {
        const res = await serviceApi.getNearby(location.lat, location.lng, radius, typeFilter);
        cacheServices(res.services);
        return res;
      } catch (err) {
        const cached = await getCachedServices();
        if (cached) {
          setToast({ visible: true, message: 'Showing cached data (offline)', type: 'warning' });
          return { services: cached, cached: true };
        }
        throw err;
      }
    },
    enabled: !!location,
  });

  const services = data?.services || [];

  const radiusOptions = [
    { label: '2 km', value: 2000 },
    { label: '5 km', value: 5000 },
    { label: '10 km', value: 10000 },
    { label: '20 km', value: 20000 },
  ];

  return (
    <View style={s.container}>
      <Toast {...toast} onHide={() => setToast({ ...toast, visible: false })} />

      {/* Type filter */}
      <View style={s.filterSection}>
        <View style={s.filterRow}>
          <TouchableOpacity
            style={[s.filterBtn, !typeFilter && s.filterActive]}
            onPress={() => setTypeFilter(null)}
          >
            <Text style={[s.filterText, !typeFilter && s.filterTextActive]}>All</Text>
          </TouchableOpacity>
          {ServiceTypes.map((t) => (
            <TouchableOpacity
              key={t}
              style={[s.filterBtn, typeFilter === t && s.filterActive]}
              onPress={() => setTypeFilter(typeFilter === t ? null : t)}
            >
              <Text style={[s.filterText, typeFilter === t && s.filterTextActive]}>
                {ServiceEmoji[t]} {t[0].toUpperCase() + t.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Radius filter */}
        <View style={s.radiusRow}>
          <Text style={s.radiusLabel}>Radius:</Text>
          {radiusOptions.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[s.radiusBtn, radius === opt.value && s.radiusBtnActive]}
              onPress={() => setRadius(opt.value)}
            >
              <Text style={[s.radiusBtnText, radius === opt.value && s.radiusBtnTextActive]}>{opt.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Count */}
      <View style={s.countRow}>
        <Text style={s.countText}>
          {services.length} service{services.length !== 1 ? 's' : ''} found
        </Text>
        {data?.cached && <Text style={s.cachedTag}>📦 Cached</Text>}
      </View>

      {/* List */}
      <FlatList
        data={services}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <ServiceCard service={item} />}
        contentContainerStyle={s.list}
        refreshing={isLoading}
        onRefresh={refetch}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            emoji={isLoading ? '🔍' : '📍'}
            title={isLoading ? 'Searching...' : 'No services found'}
            description={isLoading ? 'Finding emergency services near you' : 'Try increasing the search radius or change the filter.'}
          />
        }
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  filterSection: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.md, gap: Spacing.sm },
  filterRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  filterBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: Radius.sm, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: Colors.cardBorder },
  filterActive: { backgroundColor: Colors.errorBg, borderColor: Colors.errorBorder },
  filterText: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.textDim },
  filterTextActive: { color: Colors.primary },
  radiusRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  radiusLabel: { fontSize: FontSize.sm, color: Colors.textDim, fontWeight: FontWeight.medium },
  radiusBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: Radius.sm, backgroundColor: 'rgba(255,255,255,0.03)' },
  radiusBtnActive: { backgroundColor: Colors.infoBg, borderWidth: 1, borderColor: Colors.infoBorder },
  radiusBtnText: { fontSize: FontSize.xs, color: Colors.textDim, fontWeight: FontWeight.semibold },
  radiusBtnTextActive: { color: Colors.info },
  countRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md },
  countText: { fontSize: FontSize.sm, color: Colors.textMuted, fontWeight: FontWeight.medium },
  cachedTag: { fontSize: FontSize.xs, color: Colors.warning },
  list: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xxl },
});
