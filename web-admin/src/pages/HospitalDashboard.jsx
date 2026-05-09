import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import StatsGrid from '../components/StatsGrid';

const HospitalDashboard = () => {
  const [incoming, setIncoming] = useState([
    { id: 'INC-9821', patient: 'Male, 54y', condition: 'Cardiac Arrest', eta: '6 min', severity: 'Critical', vitals: { hr: 112, spo2: 94, bp: '130/85' } },
    { id: 'INC-9825', patient: 'Female, 28y', condition: 'Accident Trauma', eta: '12 min', severity: 'Major', vitals: { hr: 98, spo2: 98, bp: '110/70' } }
  ]);

  const [beds, setBeds] = useState({ icu: 4, general: 12, trauma: 2 });

  useEffect(() => {
    const socket = io(process.env.REACT_APP_API_URL || 'http://localhost:5000', {
      auth: { token: localStorage.getItem('token') }
    });

    socket.on('incident:new', (incident) => {
      // Add to incoming if it's assigned to this hospital
    });

    socket.on('vitals:update', (data) => {
      setIncoming(prev => prev.map(inc => 
        inc.id === `INC-${data.incidentId}` ? { ...inc, vitals: data.vitals } : inc
      ));
    });

    return () => socket.disconnect();
  }, []);

  return (
    <div className="p-8 bg-[#020617] min-h-screen text-white font-inter">
      <header className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-black tracking-tight">HOSPITAL INTAKE</h1>
          <p className="text-slate-400 font-bold text-xs tracking-widest uppercase mt-1">St. Jude Emergency Center · Zone 4</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-[#1e293b] px-6 py-3 rounded-2xl border border-white/5">
            <p className="text-[10px] font-black text-slate-500 tracking-wider mb-1">ICU BEDS</p>
            <p className="text-2xl font-black text-emerald-500">{beds.icu} <span className="text-sm text-slate-600">/ 12</span></p>
          </div>
          <div className="bg-[#1e293b] px-6 py-3 rounded-2xl border border-white/5">
            <p className="text-[10px] font-black text-slate-500 tracking-wider mb-1">TRAUMA BAYS</p>
            <p className="text-2xl font-black text-rose-500">{beds.trauma} <span className="text-sm text-slate-600">/ 5</span></p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Incoming Emergencies List */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-sm font-black text-slate-600 tracking-[0.2em] mb-4">INCOMING EMERGENCIES</h2>
          {incoming.map(inc => (
            <div key={inc.id} className="bg-[#0f172a] border border-white/5 rounded-3xl p-6 flex flex-col md:flex-row gap-8 items-center transition hover:border-white/10">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className={`px-2 py-1 rounded text-[10px] font-black ${inc.severity === 'Critical' ? 'bg-rose-500/20 text-rose-500' : 'bg-amber-500/20 text-amber-500'}`}>
                    {inc.severity.toUpperCase()}
                  </span>
                  <span className="text-slate-500 font-bold text-xs">{inc.id}</span>
                </div>
                <h3 className="text-xl font-black mb-1">{inc.condition}</h3>
                <p className="text-slate-400 font-medium text-sm">{inc.patient} · <span className="text-emerald-500 font-bold">ETA: {inc.eta}</span></p>
              </div>

              <div className="flex gap-4">
                <div className="bg-white/5 px-4 py-3 rounded-2xl min-w-[80px] text-center">
                  <p className="text-[9px] font-black text-slate-500 mb-1">HR</p>
                  <p className="text-lg font-black text-rose-500">{inc.vitals.hr || '--'}</p>
                </div>
                <div className="bg-white/5 px-4 py-3 rounded-2xl min-w-[80px] text-center">
                  <p className="text-[9px] font-black text-slate-500 mb-1">SPO2</p>
                  <p className="text-lg font-black text-emerald-500">{inc.vitals.spo2 || '--'}%</p>
                </div>
                <div className="bg-white/5 px-4 py-3 rounded-2xl min-w-[80px] text-center">
                  <p className="text-[9px] font-black text-slate-500 mb-1">BP</p>
                  <p className="text-lg font-black text-sky-500">{inc.vitals.bp || '--'}</p>
                </div>
              </div>

              <button className="bg-blue-600 hover:bg-blue-500 text-white font-black text-xs tracking-widest px-6 py-4 rounded-2xl transition">
                ASSIGN TEAM
              </button>
            </div>
          ))}
        </div>

        {/* Status & Logs */}
        <div className="space-y-8">
          <div className="bg-[#1e293b] rounded-3xl p-6 border border-white/5">
            <h2 className="text-sm font-black text-slate-400 tracking-[0.2em] mb-6">FACILITY STATUS</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-white/5 rounded-2xl">
                <span className="text-sm font-bold">Surgical Team A</span>
                <span className="text-[10px] font-black bg-emerald-500/20 text-emerald-500 px-2 py-1 rounded">READY</span>
              </div>
              <div className="flex justify-between items-center p-4 bg-white/5 rounded-2xl">
                <span className="text-sm font-bold">Surgical Team B</span>
                <span className="text-[10px] font-black bg-rose-500/20 text-rose-500 px-2 py-1 rounded">IN SURGERY</span>
              </div>
              <div className="flex justify-between items-center p-4 bg-white/5 rounded-2xl">
                <span className="text-sm font-bold">CT Scanner 1</span>
                <span className="text-[10px] font-black bg-emerald-500/20 text-emerald-500 px-2 py-1 rounded">IDLE</span>
              </div>
            </div>
          </div>

          <div className="bg-rose-600/10 rounded-3xl p-6 border border-rose-600/20">
            <h2 className="text-sm font-black text-rose-500 tracking-[0.2em] mb-4">CRITICAL ALERTS</h2>
            <p className="text-xs text-rose-300 leading-relaxed font-medium">
              Blood bank O- supply below 15%. Recommend re-stocking protocol.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HospitalDashboard;
