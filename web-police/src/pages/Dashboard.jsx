import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { LogOut, Shield, AlertTriangle, MapPin, Users, Radio, Search } from 'lucide-react';
import { connectSocket, disconnectSocket, onIncidentNew, onLocationUpdate } from '../services/socket';

const incidentIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/564/564619.png',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

const unitIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/2555/2555013.png',
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});

export default function PoliceDashboard({ setToken }) {
  const [user, setUser] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [units, setUnits] = useState({});
  const [selectedIncident, setSelectedIncident] = useState(null);

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem('roadsos_police_user') || '{}');
    setUser(u);

    const socket = connectSocket();
    
    // Listen for ALL new incidents city-wide
    const unsubNew = onIncidentNew((data) => {
      setIncidents(prev => [data, ...prev]);
      // Play tactical alert sound
    });

    const unsubLoc = onLocationUpdate((loc) => {
      setUnits(prev => ({ ...prev, [loc.serviceId]: { ...loc, lastUpdate: new Date() } }));
    });

    return () => { unsubNew(); unsubLoc(); disconnectSocket(); };
  }, []);

  function handleLogout() {
    localStorage.removeItem('roadsos_police_token');
    localStorage.removeItem('roadsos_police_user');
    setToken(null);
  }

  return (
    <div className="h-screen flex flex-col bg-[#020617] text-slate-100 overflow-hidden">
      {/* Tactical Header */}
      <header className="bg-slate-900 border-b border-white/5 px-8 py-4 flex justify-between items-center z-20">
        <div className="flex items-center gap-4">
          <Shield className="text-blue-500 w-8 h-8" />
          <div>
            <h1 className="text-xl font-black tracking-tighter uppercase italic text-white">
              RoadSOS <span className="text-blue-500">POLICE</span> Command
            </h1>
            <p className="text-[10px] text-slate-500 font-bold tracking-[0.2em]">CITY-WIDE DISPATCH TERMINAL</p>
          </div>
        </div>

        <div className="flex items-center gap-8">
          <div className="flex gap-6 text-sm font-bold uppercase tracking-widest text-slate-400">
            <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-red-500 animate-pulse"></span> {incidents.length} Active</div>
            <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-blue-500"></span> {Object.keys(units).length} Units Online</div>
          </div>
          <button onClick={handleLogout} className="text-slate-500 hover:text-red-500 transition-colors">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden p-2 gap-2">
        {/* Incident Monitor Sidebar */}
        <aside className="w-96 flex flex-col gap-2">
          <div className="bg-slate-900/50 rounded-xl p-4 border border-white/5 flex flex-col flex-1 overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                Live Incidents
              </h2>
              <div className="p-1 bg-white/5 rounded border border-white/5">
                <Search className="w-3 h-3 text-slate-500" />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
              {incidents.length === 0 ? (
                <div className="py-12 text-center opacity-20 italic text-sm">Waiting for incoming dispatch...</div>
              ) : (
                incidents.map(inc => (
                  <div 
                    key={inc.id} 
                    onClick={() => setSelectedIncident(inc)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer ${selectedIncident?.id === inc.id ? 'bg-blue-500/10 border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.2)]' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-black text-white">#INC-{inc.id}</span>
                      <span className="text-[10px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded font-black tracking-tighter">NEW</span>
                    </div>
                    <p className="text-sm font-bold text-white mb-1 truncate">{inc.user?.name || 'CITIZEN'}</p>
                    <div className="flex justify-between text-[10px] font-bold text-slate-500">
                      <span>{new Date(inc.createdAt).toLocaleTimeString()}</span>
                      <span className="text-blue-400 uppercase">Awaiting Unit</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Unit Fleet Control */}
          <div className="bg-slate-900/50 rounded-xl p-4 border border-white/5 h-64 overflow-hidden flex flex-col">
            <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-4">
              <Radio className="w-4 h-4 text-blue-500" />
              Fleet Status
            </h2>
            <div className="flex-1 overflow-y-auto space-y-3">
              {Object.entries(units).map(([id, unit]) => (
                <div key={id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-blue-500/20 border border-blue-500/30 flex items-center justify-center">
                      <Users className="w-4 h-4 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">UNIT-{id}</p>
                      <p className="text-[9px] text-slate-500 uppercase tracking-tighter">Patrolling • LIVE</p>
                    </div>
                  </div>
                  <div className="text-[10px] font-mono text-emerald-400">ONLINE</div>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Tactical Map */}
        <main className="flex-1 bg-slate-900/50 rounded-xl border border-white/5 relative overflow-hidden">
          <MapContainer 
            center={[17.385, 78.4867]} 
            zoom={13} 
            className="w-full h-full grayscale-[0.7] invert-[0.1] contrast-[1.2]"
            zoomControl={false}
          >
            <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" attribution='&copy; CARTO' />
            
            {incidents.map(inc => (
              <Marker key={inc.id} position={[inc.lat, inc.lng]} icon={incidentIcon}>
                <Popup>
                  <div className="text-slate-900 p-2 font-bold text-xs uppercase">
                    Incident #{inc.id}<br/>
                    Awaiting Response
                  </div>
                </Popup>
              </Marker>
            ))}

            {Object.entries(units).map(([id, u]) => (
              <Marker key={id} position={[u.lat, u.lng]} icon={unitIcon}>
                <Popup>Police Unit {id}</Popup>
              </Marker>
            ))}
          </MapContainer>

          {/* Map Overlay Controls */}
          <div className="absolute top-6 left-6 flex flex-col gap-2 pointer-events-none">
            <div className="bg-slate-900/80 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 flex items-center gap-3">
              <div className="h-2 w-2 rounded-full bg-red-500 animate-ping"></div>
              <span className="text-[10px] font-black uppercase tracking-widest text-white">Live Tactical Feed</span>
            </div>
          </div>

          <div className="absolute bottom-6 right-6">
            <div className="bg-slate-900/80 backdrop-blur-md p-6 rounded-2xl border border-white/10 shadow-2xl w-80">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Quick Dispatch</h3>
              {selectedIncident ? (
                <div className="space-y-4">
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Target Incident</p>
                    <p className="text-sm font-black text-white">#INC-{selectedIncident.id}</p>
                  </div>
                  <button className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-3 rounded-xl text-xs uppercase tracking-widest transition-all shadow-[0_0_20px_rgba(59,130,246,0.3)] active:scale-95">
                    AUTO-DISPATCH NEAREST
                  </button>
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">Select an incident to dispatch units.</p>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
