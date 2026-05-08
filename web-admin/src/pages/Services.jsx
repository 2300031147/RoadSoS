import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../api/client';

const SERVICE_TYPES = ['hospital', 'ambulance', 'police', 'rescue'];
const TYPE_ICONS = { hospital: '🏥', ambulance: '🚑', police: '🚔', rescue: '🚒' };

const EMPTY_FORM = { name: '', type: 'hospital', phone: '', address: '', lat: '', lng: '' };

export default function ServicesPage() {
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [typeFilter, setTypeFilter] = useState('');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({ queryKey: ['admin-services'], queryFn: adminApi.getServices });

  const createMut = useMutation({
    mutationFn: adminApi.createService,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-services'] }); resetForm(); },
  });
  const updateMut = useMutation({
    mutationFn: ({ id, ...data }) => adminApi.updateService(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-services'] }); resetForm(); },
  });
  const deleteMut = useMutation({
    mutationFn: adminApi.deleteService,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-services'] }),
  });

  function resetForm() { setForm(EMPTY_FORM); setEditId(null); setShowForm(false); }
  function startEdit(svc) { setForm({ name: svc.name, type: svc.type, phone: svc.phone || '', address: svc.address || '', lat: String(svc.lat), lng: String(svc.lng) }); setEditId(svc.id); setShowForm(true); }
  function handleSubmit(e) {
    e.preventDefault();
    if (editId) updateMut.mutate({ id: editId, ...form });
    else createMut.mutate(form);
  }

  const services = (data?.services || []).filter((s) => !typeFilter || s.type === typeFilter);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Services</h1>
          <p className="text-gray-500 text-sm mt-1">Manage emergency service providers</p>
        </div>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="btn-primary flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
          Add Service
        </button>
      </div>

      {/* Type filter */}
      <div className="flex gap-2">
        <button onClick={() => setTypeFilter('')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${!typeFilter ? 'bg-brand-500/15 text-brand-400 border border-brand-500/20' : 'btn-ghost'}`}>All</button>
        {SERVICE_TYPES.map((t) => (
          <button key={t} onClick={() => setTypeFilter(t)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${typeFilter === t ? 'bg-brand-500/15 text-brand-400 border border-brand-500/20' : 'btn-ghost'}`}>
            {TYPE_ICONS[t]} {t[0].toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && resetForm()}>
          <div className="glass-card p-8 w-full max-w-lg animate-fade-in">
            <h2 className="text-xl font-semibold mb-6">{editId ? 'Edit Service' : 'Add New Service'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Name</label>
                <input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1.5">Type</label>
                  <select className="input-field" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                    {SERVICE_TYPES.map((t) => <option key={t} value={t}>{t[0].toUpperCase() + t.slice(1)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1.5">Phone</label>
                  <input className="input-field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Address</label>
                <input className="input-field" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1.5">Latitude</label>
                  <input type="number" step="any" className="input-field" value={form.lat} onChange={(e) => setForm({ ...form, lat: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1.5">Longitude</label>
                  <input type="number" step="any" className="input-field" value={form.lng} onChange={(e) => setForm({ ...form, lng: e.target.value })} required />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex-1" disabled={createMut.isPending || updateMut.isPending}>
                  {(createMut.isPending || updateMut.isPending) ? 'Saving...' : editId ? 'Update' : 'Create'}
                </button>
                <button type="button" onClick={resetForm} className="btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {isLoading ? (
          [...Array(6)].map((_, i) => (
            <div key={i} className="glass-card p-6 animate-pulse">
              <div className="h-5 w-40 bg-white/[0.06] rounded mb-3" />
              <div className="h-3 w-24 bg-white/[0.04] rounded mb-2" />
              <div className="h-3 w-56 bg-white/[0.04] rounded" />
            </div>
          ))
        ) : services.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500">No services found</div>
        ) : (
          services.map((svc, i) => (
            <div key={svc.id} className="glass-card-hover p-6 animate-fade-in" style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{TYPE_ICONS[svc.type] || '📍'}</span>
                  <div>
                    <h3 className="font-semibold text-sm">{svc.name}</h3>
                    <span className="text-xs text-gray-500 uppercase tracking-wider">{svc.type}</span>
                  </div>
                </div>
                <div className={`w-2.5 h-2.5 rounded-full ${svc.isAvailable ? 'bg-emerald-500' : 'bg-gray-600'}`} title={svc.isAvailable ? 'Available' : 'Unavailable'} />
              </div>
              {svc.phone && <p className="text-sm text-gray-400 flex items-center gap-2 mb-1">📞 {svc.phone}</p>}
              {svc.address && <p className="text-xs text-gray-500 mt-1 line-clamp-2">{svc.address}</p>}
              <p className="text-xs text-gray-600 font-mono mt-2">{Number(svc.lat).toFixed(4)}, {Number(svc.lng).toFixed(4)}</p>
              <div className="flex gap-2 mt-4 pt-3 border-t border-white/[0.06]">
                <button onClick={() => startEdit(svc)} className="text-xs px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition-colors">Edit</button>
                <button onClick={() => { if (confirm('Delete this service?')) deleteMut.mutate(svc.id); }} className="text-xs px-3 py-1.5 rounded-lg bg-brand-500/10 text-brand-400 border border-brand-500/20 hover:bg-brand-500/20 transition-colors">Delete</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
