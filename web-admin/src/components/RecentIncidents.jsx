export default function RecentIncidents({ incidents = [] }) {
  function timeAgo(dateStr) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  }

  return (
    <div className="glass-card p-6 h-full">
      <h2 className="text-lg font-semibold mb-4">Recent Incidents</h2>
      {incidents.length === 0 ? (
        <p className="text-gray-500 text-sm text-center py-8">No incidents yet</p>
      ) : (
        <div className="space-y-3">
          {incidents.map((inc, i) => (
            <div
              key={inc.id}
              className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.04] transition-all hover:bg-white/[0.05] animate-slide-in"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                inc.status === 'active' ? 'bg-brand-500 animate-pulse' :
                inc.status === 'open' ? 'bg-amber-500' : 'bg-emerald-500'
              }`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">#{inc.id}</span>
                  <span className={`badge badge-${inc.status}`}>{inc.status}</span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  {inc.user?.name || 'Unknown'} · {inc.responders?.length || 0} responders
                </p>
              </div>
              <span className="text-xs text-gray-600 shrink-0">{timeAgo(inc.createdAt)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
