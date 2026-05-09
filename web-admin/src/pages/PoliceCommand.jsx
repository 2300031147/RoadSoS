import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';

const PoliceCommand = () => {
  const [incidents, setIncidents] = useState([
    { id: 'SOS-202', type: 'Accident', priority: 'High', location: 'NH-44, Sector 2', units: 2, status: 'Active' },
    { id: 'SOS-205', type: 'Medical', priority: 'Critical', location: 'Cyber City', units: 1, status: 'Dispatched' }
  ]);

  const [activeUnits, setActiveUnits] = useState({ patrol: 14, ambulance: 8, fire: 3 });

  return (
    <div className="flex h-screen bg-[#020617] text-white font-inter overflow-hidden">
      {/* Sidebar - Incident List */}
      <div className="w-96 border-r border-white/5 flex flex-col">
        <div className="p-6 border-b border-white/5">
          <h1 className="text-xl font-black tracking-tighter">COMMAND CENTER</h1>
          <p className="text-[10px] font-black text-slate-500 tracking-[0.3em] uppercase mt-1">National Emergency Response</p>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <h2 className="text-[10px] font-black text-slate-600 tracking-widest uppercase ml-2">Active Incidents</h2>
          {incidents.map(inc => (
            <div key={inc.id} className="bg-[#0f172a] p-5 rounded-2xl border border-white/5 hover:border-white/20 transition cursor-pointer">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <span className={`text-[9px] font-black px-2 py-1 rounded ${inc.priority === 'Critical' ? 'bg-rose-500/20 text-rose-500' : 'bg-amber-500/20 text-amber-500'}`}>
                    {inc.priority.toUpperCase()}
                  </span>
                  <h3 className="text-lg font-black mt-2">{inc.type}</h3>
                </div>
                <span className="text-[10px] font-bold text-slate-500">#{inc.id}</span>
              </div>
              <p className="text-sm text-slate-400 font-medium mb-4">📍 {inc.location}</p>
              <div className="flex justify-between items-center">
                <div className="flex -space-x-2">
                  {[...Array(inc.units)].map((_, i) => (
                    <div key={i} className="w-6 h-6 rounded-full bg-blue-600 border-2 border-[#0f172a] flex items-center justify-center text-[8px] font-black">P</div>
                  ))}
                </div>
                <span className="text-[10px] font-black text-emerald-500 tracking-widest">{inc.status}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="p-6 bg-blue-600/10 border-t border-white/5">
          <button className="w-full bg-blue-600 hover:bg-blue-500 py-4 rounded-2xl font-black text-xs tracking-widest transition">
            DISPATCH NEAREST UNIT
          </button>
        </div>
      </div>

      {/* Main Map View Placeholder */}
      <div className="flex-1 relative flex items-center justify-center bg-[#0b0f1a]">
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')]"></div>
        <div className="text-center z-10">
          <div className="w-20 h-20 bg-blue-600/20 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
            <span className="text-4xl">🛰️</span>
          </div>
          <h2 className="text-2xl font-black mb-2 text-slate-200">LIVE GEOSPATIAL FEED</h2>
          <p className="text-slate-500 font-medium">Tracking 25 units across 12 zones</p>
        </div>

        {/* Floating Unit Stats */}
        <div className="absolute top-8 right-8 flex gap-4">
          <div className="bg-[#1e293b]/90 backdrop-blur px-6 py-4 rounded-2xl border border-white/10 text-center">
            <p className="text-[9px] font-black text-slate-400 tracking-widest mb-1">PATROL</p>
            <p className="text-xl font-black text-blue-500">{activeUnits.patrol}</p>
          </div>
          <div className="bg-[#1e293b]/90 backdrop-blur px-6 py-4 rounded-2xl border border-white/10 text-center">
            <p className="text-[9px] font-black text-slate-400 tracking-widest mb-1">AMBULANCE</p>
            <p className="text-xl font-black text-rose-500">{activeUnits.ambulance}</p>
          </div>
        </div>

        {/* Command Log */}
        <div className="absolute bottom-8 right-8 w-80 bg-[#0f172a]/90 backdrop-blur rounded-2xl border border-white/10 p-4 font-mono text-[10px]">
          <p className="text-slate-500 mb-2 font-bold tracking-widest">SYSTEM_LOG</p>
          <div className="space-y-1">
            <p className="text-emerald-500">[11:15:02] UNIT_72 dispatched to ZONE_4</p>
            <p className="text-blue-400">[11:14:48] HEARTBEAT_OK from NODE_ALPHA</p>
            <p className="text-amber-500">[11:12:30] SOS_RETRY from USER_921</p>
            <p className="text-slate-400">[11:10:15] SYS_INIT complete</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PoliceCommand;
