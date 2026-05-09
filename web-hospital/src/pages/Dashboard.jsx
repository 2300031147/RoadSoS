import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { LogOut, Activity, AlertCircle, HeartPulse, User, Navigation, ShieldAlert, Thermometer, Droplets } from 'lucide-react';
import { connectSocket, disconnectSocket, onIncidentNew, onLocationUpdate, onVitalsUpdate, registerService } from '../services/socket';

const victimIcon = new L.DivIcon({
  className: 'custom-div-icon',
  html: '<div class="pulse-marker h-4 w-4"></div>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

const ambulanceIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/1042/1042226.png',
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => { if (center) map.flyTo(center, map.getZoom()); }, [center, map]);
  return null;
}

export default function HospitalDashboard({ setToken }) {
  const [user, setUser] = useState(null);
  const [activeIncident, setActiveIncident] = useState(null);
  const [ambulances, setAmbulances] = useState({});
  const [vitals, setVitals] = useState(null);
  const audioRef = useRef(null);

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem('roadsos_hosp_user') || '{}');
    setUser(u);
    audioRef.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');

    const socket = connectSocket();
    if (socket && u.serviceId) registerService(u.serviceId);

    const unsubNew = onIncidentNew((data) => {
      setActiveIncident(data);
      audioRef.current?.play().catch(e => console.log('Audio blocked'));
    });

    const unsubLoc = onLocationUpdate((loc) => {
      if (loc.incidentId === activeIncident?.id) {
        setAmbulances(prev => ({ ...prev, [loc.serviceId]: { lat: loc.lat, lng: loc.lng } }));
      }
    });

    const unsubVitals = onVitalsUpdate((v) => {
      if (v.incidentId === activeIncident?.id) setVitals(v.vitals);
    });

    return () => { unsubNew(); unsubLoc(); unsubVitals(); disconnectSocket(); };
  }, [activeIncident?.id]);

  function handleLogout() {
    localStorage.removeItem('roadsos_hosp_token');
    localStorage.removeItem('roadsos_hosp_user');
    setToken(null);
  }

  return (
    <div className="h-screen flex flex-col bg-[#020617] text-slate-100 overflow-hidden font-sans">
      {/* Hospital Specific Header */}
      <header className="glass z-20 px-8 py-4 flex justify-between items-center m-4 rounded-2xl shadow-2xl border-emerald-500/20">
        <div className="flex items-center gap-4">
          <div className="p-2 bg-emerald-500/20 rounded-lg border border-emerald-500/40">
            <HeartPulse className="text-emerald-500 w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white tracking-tighter uppercase italic">
              Hospital <span className="text-emerald-500">TRAUMA</span> Hub
            </h1>
            <p className="text-[10px] text-slate-400 font-bold tracking-[0.2em] uppercase">
              Station {user?.serviceId} • Emergency Telemetry
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
            <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest leading-none">Emergency Ward</p>
            <p className="text-xs font-black text-white leading-tight">ONLINE</p>
          </div>
          <div className="h-8 w-[1px] bg-white/10 mx-2"></div>
          <div className="text-right">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Clinician</p>
            <p className="text-sm font-black text-white uppercase">{user?.name}</p>
          </div>
          <button onClick={handleLogout} className="p-3 bg-slate-800/50 hover:bg-red-500/20 rounded-xl border border-white/5 text-slate-400 hover:text-red-400 transition-all">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden p-4 gap-4 pt-0">
        <aside className="w-[450px] flex flex-col gap-4 z-10 overflow-y-auto">
          {/* Patient Profile Card */}
          <section className="glass rounded-2xl p-6 relative overflow-hidden flex-none">
            <div className="flex justify-between items-start mb-6">
              <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                <User className="w-4 h-4 text-emerald-500" />
                Active Admission
              </h2>
              {activeIncident && <span className="bg-rose-500 text-white text-[9px] font-black px-2 py-0.5 rounded animate-pulse">CRITICAL</span>}
            </div>

            {!activeIncident ? (
              <div className="py-8 text-center border-2 border-dashed border-white/5 rounded-xl">
                <ShieldAlert className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Waiting for incoming case...</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-black/40 p-4 rounded-xl border border-white/5">
                  <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">Incoming Patient</p>
                  <p className="text-2xl font-black text-white uppercase truncate">{activeIncident.user?.name || 'Unknown Citizen'}</p>
                  <p className="text-xs font-bold text-emerald-500 mt-1">Incident #{activeIncident.id} • {new Date(activeIncident.createdAt).toLocaleTimeString()}</p>
                </div>
              </div>
            )}
          </section>

          {/* Clinical Telemetry Monitor */}
          <section className="glass rounded-2xl p-6 flex-1 flex flex-col overflow-hidden relative border-emerald-500/10">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-500" />
                Live Vitals Sync
              </h2>
            </div>

            <div className="flex-1">
              {!vitals ? (
                <div className="h-full flex flex-col items-center justify-center opacity-30">
                  <Activity className="w-16 h-16 mb-4 text-emerald-500/20" />
                  <p className="text-[10px] font-black uppercase tracking-[0.3em]">No Telemetry Data</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Digital Vitals Grid */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-black/40 rounded-2xl p-5 border-l-4 border-emerald-500">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[10px] font-black text-emerald-500">HR</span>
                        <Activity className="w-3 h-3 text-emerald-500" />
                      </div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-5xl font-black text-white">{vitals.heartRate || '--'}</span>
                        <span className="text-[10px] font-bold text-emerald-500/60 uppercase">BPM</span>
                      </div>
                    </div>
                    <div className="bg-black/40 rounded-2xl p-5 border-l-4 border-rose-500">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[10px] font-black text-rose-500">SPO2</span>
                        <Droplets className="w-3 h-3 text-rose-500" />
                      </div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-5xl font-black text-white">{vitals.oxygenLevel || '--'}</span>
                        <span className="text-[10px] font-bold text-rose-500/60 uppercase">%</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-black/40 rounded-2xl p-5 border-l-4 border-blue-500">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">NIBP (mmHg)</span>
                      <span className="text-xl font-black text-white">{vitals.bloodPressureSys || '--'} / {vitals.bloodPressureDia || '--'}</span>
                    </div>
                    <div className="h-10 overflow-hidden opacity-30">
                      <svg className="w-full h-full" viewBox="0 0 100 20">
                        <path className="ecg-line" d="M0,10 L10,10 L12,2 L18,18 L20,10 L30,10 L32,2 L38,18 L40,10 L50,10 L52,2 L58,18 L60,10 L70,10 L72,2 L78,18 L80,10 L90,10 L92,2 L98,18 L100,10" fill="none" stroke="#10b981" strokeWidth="0.5" />
                      </svg>
                    </div>
                  </div>

                  <div className="p-4 bg-emerald-500/5 rounded-xl border border-emerald-500/10">
                    <div className="flex items-center gap-2 mb-2">
                      <ShieldAlert className="w-3 h-3 text-emerald-500" />
                      <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Paramedic Field Notes</p>
                    </div>
                    <p className="text-xs font-medium text-slate-300 leading-relaxed italic">
                      {vitals.traumaDetails || 'No clinical notes provided yet.'}
                    </p>
                    <p className="text-[9px] font-black text-slate-500 uppercase mt-3 tracking-tighter">Consciousness: {vitals.consciousness || 'PENDING'}</p>
                  </div>
                </div>
              )}
            </div>
          </section>
        </aside>

        <div className="flex-1 glass rounded-2xl relative overflow-hidden shadow-inner">
          <MapContainer center={activeIncident ? [activeIncident.lat, activeIncident.lng] : [17.385, 78.4867]} zoom={15} className="w-full h-full grayscale-[0.5] contrast-[1.1]" zoomControl={false}>
            <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" attribution='&copy; CARTO' />
            {activeIncident && <MapUpdater center={[activeIncident.lat, activeIncident.lng]} />}
            {activeIncident && <Marker position={[activeIncident.lat, activeIncident.lng]} icon={victimIcon} />}
            {Object.entries(ambulances).map(([sid, l]) => <Marker key={sid} position={[l.lat, l.lng]} icon={ambulanceIcon} />)}
          </MapContainer>
          
          <div className="absolute top-6 left-6 pointer-events-none">
            <div className="glass px-4 py-2 rounded-full flex items-center gap-2">
              <Navigation className="w-3 h-3 text-rose-500 fill-rose-500" />
              <span className="text-[10px] font-black uppercase tracking-widest text-white">Live Inbound Tracking</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
