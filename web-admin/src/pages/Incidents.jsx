import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../api/client';

export default function Incidents() {
  const [filter, setFilter] = useState('');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-incidents', filter],
    queryFn: () => adminApi.getIncidents(filter ? `?status=${filter}` : ''),
    refetchInterval: 10000,
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }) => adminApi.updateIncidentStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-incidents'] }),
  });

  const incidents = data?.incidents || [];
  const filters = ['', 'open', 'active', 'resolved'];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Incidents</h1>
          <p className="text-gray-500 text-sm mt-1">Monitor and manage all emergency incidents</p>
        </div>
        <div className="flex gap-2">
          {filters.map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                filter === f ? 'bg-brand-500/15 text-brand-400 border border-brand-500/20' : 'btn-ghost'
              }`}>
              {f || 'All'}
            </button>
          ))}
        </div>
      </div>

      <div className="table-container">
        <table className="w-full">
          <thead>
            <tr className="table-header">
              <th className="px-6 py-4 text-left">ID</th>
              <th className="px-6 py-4 text-left">User</th>
              <th className="px-6 py-4 text-left">Location</th>
              <th className="px-6 py-4 text-left">Status</th>
              <th className="px-6 py-4 text-left">Responders</th>
              <th className="px-6 py-4 text-left">Time</th>
              <th className="px-6 py-4 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i} className="table-row">
                  {[...Array(7)].map((_, j) => (
                    <td key={j} className="px-6 py-4"><div className="h-4 w-20 rounded bg-white/[0.06] animate-pulse" /></td>
                  ))}
                </tr>
              ))
            ) : incidents.length === 0 ? (
              <tr><td colSpan={7} className="px-6 py-12 text-center text-gray-500">No incidents found</td></tr>
            ) : (
              incidents.map((inc) => (
                <tr key={inc.id} className="table-row">
                  <td className="px-6 py-4 font-mono text-sm font-medium">#{inc.id}</td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-sm font-medium">{inc.user?.name || '—'}</p>
                      <p className="text-xs text-gray-500">{inc.user?.phone || ''}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-400 font-mono">
                    {Number(inc.lat).toFixed(4)}, {Number(inc.lng).toFixed(4)}
                  </td>
                  <td className="px-6 py-4"><span className={`badge badge-${inc.status}`}>{inc.status}</span></td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {inc.responders?.slice(0, 3).map((r) => (
                        <span key={r.id} className="text-xs px-2 py-0.5 rounded-md bg-white/[0.06] text-gray-300">
                          {r.service?.type?.[0]?.toUpperCase()}{r.service?.type?.slice(1)}
                        </span>
                      ))}
                      {(inc.responders?.length || 0) > 3 && (
                        <span className="text-xs text-gray-500">+{inc.responders.length - 3}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-400">
                    {new Date(inc.createdAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
                  </td>
                  <td className="px-6 py-4">
                    {inc.status !== 'resolved' && (
                      <button
                        onClick={() => updateStatus.mutate({ id: inc.id, status: 'resolved' })}
                        className="text-xs px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition-colors"
                      >
                        Resolve
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
