import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../api/client';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

const COLORS = ['#ef4444', '#3b82f6', '#8b5cf6', '#22c55e', '#f59e0b', '#ec4899'];
const TYPE_COLORS = { hospital: '#3b82f6', ambulance: '#ef4444', police: '#8b5cf6', rescue: '#f59e0b' };

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-800 border border-white/10 rounded-xl px-4 py-3 shadow-elevated">
      <p className="text-sm font-medium text-gray-300 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-sm" style={{ color: p.color }}>
          {p.name}: <span className="font-semibold">{p.value}</span>
        </p>
      ))}
    </div>
  );
};

export default function Analytics() {
  const { data, isLoading } = useQuery({
    queryKey: ['analytics'],
    queryFn: adminApi.getAnalytics,
  });

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div><h1 className="text-2xl font-bold tracking-tight">Analytics</h1></div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="glass-card p-6 h-80 animate-pulse"><div className="h-full bg-white/[0.03] rounded-xl" /></div>
          ))}
        </div>
      </div>
    );
  }

  const overview = data?.overview || {};
  const servicesByType = data?.servicesByType || [];
  const dailyIncidents = (data?.dailyIncidents || []).map((d) => ({
    date: new Date(d.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
    count: Number(d.count),
  }));

  // Generate mock hourly distribution for demo
  const hourlyDist = Array.from({ length: 24 }, (_, h) => ({
    hour: `${h}:00`,
    incidents: Math.floor(Math.random() * 10 + (h >= 18 || h <= 6 ? 5 : 1)),
  }));

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="text-gray-500 text-sm mt-1">Response performance and coverage insights</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Avg Response Time', value: `${overview.avgResponseMinutes || 0} min`, icon: '⏱️', desc: 'Time to resolution' },
          { label: 'Active Incidents', value: overview.activeIncidents || 0, icon: '🔴', desc: 'Needs attention' },
          { label: 'Total Resolved', value: overview.resolvedIncidents || 0, icon: '✅', desc: 'Successfully handled' },
          { label: 'Service Coverage', value: overview.totalServices || 0, icon: '📍', desc: 'Registered providers' },
        ].map((card, i) => (
          <div key={i} className="glass-card p-5 animate-fade-in" style={{ animationDelay: `${i * 80}ms` }}>
            <span className="text-xl">{card.icon}</span>
            <p className="text-2xl font-bold mt-2">{card.value}</p>
            <p className="text-sm font-medium text-gray-300 mt-1">{card.label}</p>
            <p className="text-xs text-gray-500">{card.desc}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily incidents chart */}
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold mb-4">Incidents Over Time</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={dailyIncidents}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: 'rgba(255,255,255,0.08)' }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: 'rgba(255,255,255,0.08)' }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" name="Incidents" fill="url(#barGradient)" radius={[6, 6, 0, 0]} />
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity={0.9} />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity={0.3} />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Service type distribution */}
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold mb-4">Services by Type</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={servicesByType} dataKey="count" nameKey="type" cx="50%" cy="50%" innerRadius={70} outerRadius={110} paddingAngle={4} strokeWidth={0}>
                {servicesByType.map((entry, i) => (
                  <Cell key={i} fill={TYPE_COLORS[entry.type] || COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend formatter={(val) => <span className="text-gray-300 text-sm capitalize">{val}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Hourly distribution */}
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold mb-4">Incident Distribution by Hour</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={hourlyDist}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="hour" tick={{ fill: '#64748b', fontSize: 11 }} interval={3} axisLine={{ stroke: 'rgba(255,255,255,0.08)' }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: 'rgba(255,255,255,0.08)' }} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="incidents" name="Incidents" stroke="#8b5cf6" strokeWidth={2.5} dot={false} />
              <defs>
                <linearGradient id="lineGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Coverage gaps */}
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold mb-4">Service Coverage Gap Analysis</h2>
          <div className="space-y-4">
            {servicesByType.map((svc, i) => {
              const coverage = Math.min(100, Math.round((svc.count / Math.max(1, overview.totalServices)) * 400));
              return (
                <div key={i} className="animate-fade-in" style={{ animationDelay: `${i * 100}ms` }}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-medium capitalize flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ background: TYPE_COLORS[svc.type] || COLORS[i] }} />
                      {svc.type}
                    </span>
                    <span className="text-sm text-gray-400">{svc.count} units · {coverage}% coverage</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-1000 ease-out"
                      style={{ width: `${coverage}%`, background: TYPE_COLORS[svc.type] || COLORS[i], opacity: 0.8 }} />
                  </div>
                </div>
              );
            })}
            {servicesByType.length === 0 && <p className="text-gray-500 text-sm text-center py-6">No service data available</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
