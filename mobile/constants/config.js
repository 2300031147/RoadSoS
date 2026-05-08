// Central configuration — change API_BASE for production
export const Config = {
  API_BASE: 'http://localhost:4000/api',
  SOCKET_URL: 'http://localhost:4000',
  DEFAULT_RADIUS: 5000, // metres
  MAX_RADIUS: 20000,
  MAP_DELTA: 0.06,
  CACHE_TTL: 3600000, // 1 hour
  REFETCH_INTERVAL: 30000,
  SOS_REFETCH: 10000,
  MAX_NEARBY_SERVICES: 20,
  LOCATION_DISTANCE_INTERVAL: 10, // metres
  LOCATION_TIME_INTERVAL: 5000, // ms
  DEFAULT_REGION: {
    latitude: 17.43,
    longitude: 78.45,
    latitudeDelta: 0.06,
    longitudeDelta: 0.06,
  },
};

export const StorageKeys = {
  TOKEN: 'roadsos_token',
  USER: 'roadsos_user',
  SERVICES_CACHE: 'roadsos_cache_services',
  PROFILE_CACHE: 'roadsos_cache_profile',
  ACTIVE_INCIDENT: 'roadsos_active_incident',
  SETTINGS: 'roadsos_settings',
  ONBOARDED: 'roadsos_onboarded',
};

export const IncidentStatuses = {
  OPEN: 'open',
  ACTIVE: 'active',
  RESOLVED: 'resolved',
};

export const ResponderStatuses = {
  DISPATCHED: 'dispatched',
  EN_ROUTE: 'en_route',
  ARRIVED: 'arrived',
};

export const ServiceTypes = ['hospital', 'ambulance', 'police', 'rescue'];
