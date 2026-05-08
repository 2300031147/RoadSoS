import { useState, useEffect, useCallback } from 'react';
import { incidentApi } from '../services/api';
import { getCachedActiveIncident, cacheActiveIncident, clearActiveIncident } from '../services/cache';
import { joinIncident, leaveIncident, onIncidentUpdate, onResponderUpdate, onLocationUpdate } from '../services/socket';

/**
 * Hook to manage the currently active incident lifecycle.
 * Handles caching, socket subscriptions, and real-time updates.
 */
export function useActiveIncident() {
  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load any cached active incident on mount
  useEffect(() => {
    loadCachedIncident();
  }, []);

  // Subscribe to socket events when incident is active
  useEffect(() => {
    if (!incident?.id || incident.status === 'resolved') return;

    joinIncident(incident.id);

    const unsub1 = onIncidentUpdate((data) => {
      setIncident(data);
      cacheActiveIncident(data);
      if (data.status === 'resolved') {
        clearActiveIncident();
      }
    });

    const unsub2 = onResponderUpdate(({ responder }) => {
      setIncident((prev) => {
        if (!prev) return prev;
        const updated = {
          ...prev,
          responders: prev.responders?.map((r) =>
            r.id === responder.id ? { ...r, ...responder } : r
          ),
        };
        cacheActiveIncident(updated);
        return updated;
      });
    });

    const unsub3 = onLocationUpdate((locData) => {
      setIncident((prev) => {
        if (!prev) return prev;
        const updated = {
          ...prev,
          latestLocations: {
            ...(prev.latestLocations || {}),
            [locData.serviceId]: { lat: locData.lat, lng: locData.lng, recordedAt: locData.recordedAt },
          },
        };
        return updated;
      });
    });

    return () => {
      unsub1();
      unsub2();
      unsub3();
      leaveIncident(incident.id);
    };
  }, [incident?.id, incident?.status]);

  async function loadCachedIncident() {
    try {
      const cached = await getCachedActiveIncident();
      if (cached && cached.status !== 'resolved') {
        setIncident(cached);
        // Refresh from server
        refreshIncident(cached.id);
      }
    } catch (e) {
      console.warn('Failed to load cached incident:', e);
    } finally {
      setLoading(false);
    }
  }

  async function refreshIncident(id) {
    try {
      const data = await incidentApi.getIncident(id || incident?.id);
      if (data.incident) {
        setIncident(data.incident);
        if (data.incident.status === 'resolved') {
          clearActiveIncident();
        } else {
          cacheActiveIncident(data.incident);
        }
      }
    } catch (e) {
      setError(e.message);
    }
  }

  function setActiveIncident(inc) {
    setIncident(inc);
    cacheActiveIncident(inc);
  }

  async function clearIncident() {
    setIncident(null);
    await clearActiveIncident();
  }

  const isActive = incident && incident.status !== 'resolved';

  return {
    incident,
    loading,
    error,
    isActive,
    setActiveIncident,
    refreshIncident,
    clearIncident,
  };
}
