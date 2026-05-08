export default function StatsGrid({ stats, loading }) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="stat-card animate-pulse">
            <div className="w-8 h-8 rounded-lg bg-white/[0.06]" />
            <div className="h-8 w-16 rounded bg-white/[0.06] mt-2" />
            <div className="h-3 w-20 rounded bg-white/[0.04]" />
          </div>
        ))}
      </div>
    );
  }

  const colorMap = {
    brand: 'from-brand-500/15 to-brand-600/5 border-brand-500/15',
    amber: 'from-amber-500/15 to-amber-600/5 border-amber-500/15',
    emerald: 'from-emerald-500/15 to-emerald-600/5 border-emerald-500/15',
    blue: 'from-blue-500/15 to-blue-600/5 border-blue-500/15',
    purple: 'from-purple-500/15 to-purple-600/5 border-purple-500/15',
  };

  const textColor = {
    brand: 'text-brand-400',
    amber: 'text-amber-400',
    emerald: 'text-emerald-400',
    blue: 'text-blue-400',
    purple: 'text-purple-400',
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {stats.map((stat, i) => (
        <div
          key={i}
          className={`stat-card bg-gradient-to-br ${colorMap[stat.color]} border`}
          style={{ animationDelay: `${i * 80}ms` }}
        >
          <span className="text-2xl">{stat.icon}</span>
          <div className="flex items-baseline gap-1">
            <span className={`text-3xl font-bold tracking-tight ${textColor[stat.color]}`}>
              {stat.value}
            </span>
            {stat.pulse && <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />}
          </div>
          <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">{stat.label}</span>
        </div>
      ))}
    </div>
  );
}
