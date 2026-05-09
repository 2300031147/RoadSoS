import { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, FlatList, Dimensions } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useLocation } from '../../hooks/useLocation';
import { useAuth } from '../../hooks/useAuth';
import { useActiveIncident } from '../../hooks/useActiveIncident';
import { useSocket } from '../../hooks/useSocket';
import { serviceApi, incidentApi } from '../../services/api';
import { cacheServices, getCachedServices } from '../../services/cache';
import { shareLocation, shareViaWhatsApp } from '../../services/share';
import { scheduleLocalNotification } from '../../hooks/useNotifications';
import SOSButton from '../../components/SOSButton';
import ServiceCard from '../../components/ServiceCard';
import Toast from '../../components/Toast';
import { Colors, Spacing, Radius, FontSize, FontWeight, ServiceColors, ServiceEmoji } from '../../constants/theme';
import { Config } from '../../constants/config';

const { height } = Dimensions.get('window');

export default function MapScreen() {
  const { location, loading: locLoading, error: locError, startWatching, stopWatching } = useLocation();
  const { user } = useAuth();
  const { incident, setActiveIncident, isActive: hasActiveIncident } = useActiveIncident();
  const [selectedService, setSelectedService] = useState(null);
  const [showServiceList, setShowServiceList] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' });

  // Fetch nearby services
  const { data: servicesData, isLoading: servicesLoading } = useQuery({
    queryKey: ['nearby-services', location?.lat, location?.lng],
    queryFn: async () => {
      try {
        const res = await serviceApi.getNearby(location.lat, location.lng);
        cacheServices(res.services);
        return res.services;
      } catch {
        const cached = await getCachedServices();
        if (cached) {
          setToast({ visible: true, message: 'Showing cached services (offline)', type: 'warning' });
          return cached;
        }
        return [];
      }
    },
    enabled: !!location,
    refetchInterval: 60000,
  });

      // SOS mutation
  const { emit } = useSocket();

  const sosMutation = useMutation({
    mutationFn: () => incidentApi.triggerSOS(location.lat, location.lng),
    onSuccess: async (data) => {
      setActiveIncident(data.incident);
      const count = data.incident.responders?.length || 0;

      setToast({ visible: true, message: `🚨 SOS sent! ${count} responders dispatched.`, type: 'sos' });

      // Local notification
      scheduleLocalNotification({
        title: '🚨 SOS Triggered',
        body: `${count} emergency responders have been dispatched to your location.`,
        data: { incidentId: data.incident.id },
        channelId: 'sos',
      });

      // Start real-time tracking emission via socket
      startWatching((coords) => {
        emit('location:push', {
          incidentId: data.incident.id,
          lat: coords.lat,
          lng: coords.lng
        });
      });

      // Offer to share location
      setTimeout(() => {
        Alert.alert(
          '📤 Share Location',
          'Share your live location with emergency contacts?',
          [
            { text: 'Skip', style: 'cancel' },
            { text: 'Share', onPress: () => shareLocation(location.lat, location.lng, { incidentId: data.incident.id, userName: user?.name }) },
            { text: 'WhatsApp', onPress: () => shareViaWhatsApp(location.lat, location.lng, '', { incidentId: data.incident.id, userName: user?.name }) },
          ]
        );
      }, 1500);
    },
    onError: (err) => {
      setToast({ visible: true, message: `SOS failed: ${err.message}`, type: 'error' });
    },
  });

  function handleSOS() {
    if (!location) {
      Alert.alert('📍 Location Required', 'Please enable GPS to send an SOS.');
      return;
    }
    if (hasActiveIncident) {
      Alert.alert('⚠️ Active Incident', 'You already have an active incident. Check the Tracker tab.');
      return;
    }
    Alert.alert(
      '🚨 Confirm SOS',
      'This will alert nearby emergency services and share your location.\n\nContinue?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'SEND SOS', style: 'destructive', onPress: () => {
          sosMutation.mutate();
        } },
      ]
    );
  }

  const services = servicesData || [];

  return (
    <View style={s.container}>
      {/* Toast */}
      <Toast {...toast} onHide={() => setToast({ ...toast, visible: false })} />

      {/* Map */}
      {location ? (
        <MapView
          style={s.map}
          initialRegion={{
            latitude: location.lat,
            longitude: location.lng,
            latitudeDelta: Config.MAP_DELTA,
            longitudeDelta: Config.MAP_DELTA,
          }}
          showsUserLocation
          showsMyLocationButton
          userInterfaceStyle="dark"
        >
          {services.map((svc) => (
            <Marker
              key={svc.id}
              coordinate={{ latitude: Number(svc.lat), longitude: Number(svc.lng) }}
              title={svc.name}
              description={`${svc.type} · ${svc.distanceMeters}m · ~${svc.etaMinutes}min`}
              pinColor={ServiceColors[svc.type] || Colors.primary}
              onPress={() => setSelectedService(svc)}
              opacity={hasActiveIncident ? 0.3 : 1} // Fade out idle services during active incident
            />
          ))}

          {/* Zomato-style Live Ambulance Tracking */}
          {hasActiveIncident && incident?.responders?.map((r) => {
            if (r.status === 'arrived') return null;
            const liveLoc = incident.latestLocations?.[r.serviceId] || r.service;
            if (!liveLoc?.lat || !liveLoc?.lng) return null;
            return (
              <Marker
                key={`live-${r.id}`}
                coordinate={{ latitude: Number(liveLoc.lat), longitude: Number(liveLoc.lng) }}
                title={`${r.service?.name} (En Route)`}
                description="Live Location"
                pinColor={Colors.warning}
                zIndex={999}
              />
            );
          })}
        </MapView>
      ) : (
        <View style={s.mapPlaceholder}>
          <Text style={s.placeholderEmoji}>{locLoading ? '📡' : '⚠️'}</Text>
          <Text style={s.placeholderText}>
            {locLoading ? 'Getting your location...' : locError || 'Location unavailable'}
          </Text>
        </View>
      )}

      {/* Service count overlay */}
      <View style={s.chipRow}>
        {Object.entries(ServiceEmoji).map(([type, emoji]) => {
          const count = services.filter((svc) => svc.type === type).length;
          return (
            <View key={type} style={s.chip}>
              <Text style={s.chipEmoji}>{emoji}</Text>
              <Text style={s.chipCount}>{count}</Text>
            </View>
          );
        })}
        <TouchableOpacity style={s.listToggle} onPress={() => setShowServiceList(!showServiceList)}>
          <Text style={s.listToggleText}>{showServiceList ? '🗺️ Map' : '📋 List'}</Text>
        </TouchableOpacity>
      </View>

      {/* Bottom service list (expandable) */}
      {showServiceList && services.length > 0 && (
        <View style={s.serviceSheet}>
          <View style={s.sheetHandle} />
          <FlatList
            data={services.slice(0, 8)}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => <ServiceCard service={item} />}
            contentContainerStyle={{ paddingHorizontal: Spacing.lg, paddingBottom: Spacing.lg }}
            showsVerticalScrollIndicator={false}
          />
        </View>
      )}

      {/* Selected service preview */}
      {selectedService && !showServiceList && (
        <View style={s.previewWrap}>
          <ServiceCard service={selectedService} />
          <TouchableOpacity style={s.closePreview} onPress={() => setSelectedService(null)}>
            <Text style={s.closeText}>✕</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* SOS Button */}
      {!showServiceList && (
        <View style={s.sosWrap}>
          <SOSButton
            onPress={handleSOS}
            loading={sosMutation.isPending}
            disabled={!location || hasActiveIncident}
            size={95}
          />
        </View>
      )}

      {/* Active incident banner */}
      {hasActiveIncident && (
        <View style={s.activeBanner}>
          <View style={s.activeDotPulse} />
          <View>
            <Text style={s.activeText}>
              {incident?.responders?.some(r => r.status === 'en_route') 
                ? '🚑 Ambulance en route...' 
                : '📡 Help is being dispatched...'}
            </Text>
            <Text style={s.activeSubtext}>Tap for live tracking & vitals</Text>
          </View>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  map: { flex: 1 },
  mapPlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  placeholderEmoji: { fontSize: 48 },
  placeholderText: { color: Colors.textMuted, fontSize: FontSize.lg },
  chipRow: { position: 'absolute', top: 12, left: Spacing.lg, right: Spacing.lg, flexDirection: 'row', gap: 6 },
  chip: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(15,23,42,0.88)', borderRadius: Radius.md, paddingHorizontal: 10, paddingVertical: 6, gap: 4, borderWidth: 1, borderColor: Colors.cardBorder },
  chipEmoji: { fontSize: 16 },
  chipCount: { fontSize: 13, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  listToggle: { marginLeft: 'auto', backgroundColor: 'rgba(15,23,42,0.88)', borderRadius: Radius.md, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: Colors.cardBorder },
  listToggleText: { fontSize: 12, fontWeight: FontWeight.semibold, color: Colors.textSecondary },
  serviceSheet: { position: 'absolute', bottom: 0, left: 0, right: 0, maxHeight: height * 0.5, backgroundColor: Colors.bg, borderTopLeftRadius: Radius.xxl, borderTopRightRadius: Radius.xxl, borderTopWidth: 1, borderColor: Colors.cardBorder, paddingTop: Spacing.md },
  sheetHandle: { width: 36, height: 4, borderRadius: 2, backgroundColor: Colors.surfaceLight, alignSelf: 'center', marginBottom: Spacing.md },
  previewWrap: { position: 'absolute', bottom: 140, left: Spacing.lg, right: Spacing.lg },
  closePreview: { position: 'absolute', top: 8, right: 8, width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.surface, justifyContent: 'center', alignItems: 'center' },
  closeText: { color: Colors.textMuted, fontSize: 14, fontWeight: FontWeight.bold },
  sosWrap: { position: 'absolute', bottom: 28, alignSelf: 'center' },
  activeBanner: { position: 'absolute', bottom: 140, left: Spacing.lg, right: Spacing.lg, flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.errorBg, borderRadius: Radius.lg, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, gap: 12, borderWidth: 1, borderColor: Colors.errorBorder, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  activeDotPulse: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.error },
  activeText: { color: Colors.error, fontSize: FontSize.md, fontWeight: FontWeight.bold },
  activeSubtext: { color: 'rgba(239, 68, 68, 0.7)', fontSize: FontSize.xs, fontWeight: FontWeight.semibold, marginTop: 2 },
});
