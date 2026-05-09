import { useState, useEffect } from 'react';
import { LayoutDashboard, Users, Map as MapIcon, Shield, Activity, Settings, LogOut, Search, Bell } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ activeIncidents: 12, totalUnits: 45, hospitals: 8, avgResponseTime: '4.2m' });

  return (
    <div className="min-h-screen bg-[#050505] text-slate-100 flex overflow-hidden font-sans antialiased">
      {/* 1. Animated Background Glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-600/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-purple-600/10 rounded-full blur-[120px]"></div>
      </div>

      {/* 2. Glass Sidebar */}
      <aside className="w-64 bg-black/40 backdrop-blur-2xl border-r border-white/5 flex flex-col z-20">
        <div className="p-8">
          <h1 className="text-2xl font-black italic tracking-tighter uppercase text-white">
            RoadSOS <span className="text-blue-500 font-normal">CORE</span>
          </h1>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          {[
            { icon: LayoutDashboard, label: 'Overview', active: true },
            { icon: Activity, label: 'Live Alerts' },
            { icon: MapIcon, label: 'Fleet Map' },
            { icon: Shield, label: 'Public Safety' },
            { icon: Users, label: 'Responder Network' },
            { icon: Settings, label: 'System Logs' },
          ].map((item) => (
            <button key={item.label} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${item.active ? 'bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.3)]' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}>
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-white/5">
          <button className="flex items-center gap-3 text-slate-500 hover:text-red-500 transition-colors px-4 py-2">
            <LogOut className="w-5 h-5" />
            <span className="text-sm font-bold">Terminate Session</span>
          </button>
        </div>
      </aside>

      {/* 3. Main Content */}
      <main className="flex-1 flex flex-col z-10 overflow-hidden">
        {/* Top Header */}
        <header className="h-20 flex items-center justify-between px-10 border-b border-white/5 bg-black/20">
          <div className="flex items-center bg-white/5 border border-white/5 rounded-full px-6 py-2 w-96">
            <Search className="w-4 h-4 text-slate-500 mr-3" />
            <input type="text" placeholder="Search incidents, units or hospitals..." className="bg-transparent border-none text-sm focus:ring-0 placeholder-slate-600 w-full" />
          </div>
          <div className="flex items-center gap-6">
            <div className="relative">
              <Bell className="w-6 h-6 text-slate-400" />
              <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
            </div>
            <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 p-[2px]">
              <div className="h-full w-full rounded-full bg-slate-900 border-2 border-slate-900 flex items-center justify-center font-black text-[10px]">AD</div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="flex-1 overflow-y-auto p-10">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-4xl font-black tracking-tight text-white mb-2">City Command Center</h2>
              <p className="text-slate-500 font-medium">Real-time surveillance of emergency services in Hyderabad District.</p>
            </div>
            <button className="bg-white text-black px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-colors">Generate Protocol Report</button>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-4 gap-6 mb-10">
            {[
              { label: 'Active Incidents', value: stats.activeIncidents, color: 'text-red-500', trend: '+12%' },
              { label: 'Units Deployed', value: stats.totalUnits, color: 'text-blue-500', trend: 'Live' },
              { label: 'Hospital Hubs', value: stats.hospitals, color: 'text-emerald-500', trend: 'Stable' },
              { label: 'Response Avg', value: stats.avgResponseTime, color: 'text-purple-500', trend: '-20s' },
            ].map((stat) => (
              <div key={stat.label} className="bg-white/5 border border-white/5 p-6 rounded-3xl backdrop-blur-md">
                <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">{stat.label}</p>
                <div className="flex justify-between items-end">
                  <p className={`text-4xl font-black ${stat.color}`}>{stat.value}</p>
                  <span className="text-[10px] font-bold text-slate-400 bg-white/5 px-2 py-1 rounded-lg border border-white/5">{stat.trend}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Map & List Row */}
          <div className="grid grid-cols-3 gap-8">
            <div className="col-span-2 bg-white/5 rounded-[40px] border border-white/5 p-2 h-[500px] overflow-hidden relative shadow-2xl">
              <MapContainer center={[17.385, 78.4867]} zoom={12} className="w-full h-full rounded-[36px]" zoomControl={false}>
                <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
                <Marker position={[17.385, 78.4867]}><Popup>Main Admin Node</Popup></Marker>
              </MapContainer>
              <div className="absolute top-8 left-8 bg-black/60 backdrop-blur-xl px-4 py-2 rounded-full border border-white/10 text-[10px] font-black tracking-widest text-white flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500"></span> 32 AMBULANCES ON DUTY
              </div>
            </div>

            <div className="bg-white/5 rounded-[40px] border border-white/5 p-8 flex flex-col">
              <h3 className="text-lg font-black text-white mb-6 uppercase tracking-tighter italic">Fleet Integrity</h3>
              <div className="flex-1 space-y-6">
                {[1,2,3,4].map(i => (
                  <div key={i} className="flex items-center justify-between border-b border-white/5 pb-4">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                        <Activity className="w-5 h-5 text-blue-500" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white uppercase tracking-tighter">Unit AX-{i}0{i}</p>
                        <p className="text-[10px] text-slate-500 font-bold tracking-widest">EN ROUTE • INC-92{i}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-black text-emerald-500">92%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
