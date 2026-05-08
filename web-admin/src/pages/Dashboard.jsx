import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../api/client';
import StatsGrid from '../components/StatsGrid';
import IncidentMap from '../components/IncidentMap';
import RecentIncidents from '../components/RecentIncidents';

export default function Dashboard() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['analytics'],
    queryFn: adminApi.getAnalytics,
    refetchInterval: 30000,
  });

  const { data: incidentsData } = useQuery({
    queryKey: ['admin-incidents-recent'],
    queryFn: () => adminApi.getIncidents('?limit=10'),
    refetchInterval: 15000,
  });

  const overview = analytics?.overview || {};
  const heatmapData = analytics?.heatmapData || [];
  const recentIncidents = incidentsData?.incidents || [];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Real-time emergency response overview</p>
      </div>

      {/* Stats Grid */}
      <StatsGrid
        loading={isLoading}
        stats={[
          { label: 'Total Incidents', value: overview.totalIncidents || 0, icon: '🚨', color: 'brand' },
          { label: 'Active Now', value: overview.activeIncidents || 0, icon: '🔴', color: 'amber', pulse: overview.activeIncidents > 0 },
          { label: 'Resolved', value: overview.resolvedIncidents || 0, icon: '✅', color: 'emerald' },
          { label: 'Avg Response', value: `${overview.avgResponseMinutes || 0}m`, icon: '⏱️', color: 'blue' },
          { label: 'Total Services', value: overview.totalServices || 0, icon: '🏥', color: 'purple' },
        ]}
      />

      {/* Map + Recent Incidents */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <div className="glass-card p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
              Incident Heatmap
            </h2>
            <IncidentMap data={heatmapData} />
          </div>
        </div>
        <div>
          <RecentIncidents incidents={recentIncidents} />
        </div>
      </div>
    </div>
  );
}
