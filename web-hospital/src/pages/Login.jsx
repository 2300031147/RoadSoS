import { useState } from 'react';
import { Activity, ShieldCheck, ArrowRight } from 'lucide-react';

export default function Login({ setToken }) {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API call for UI demonstration
    setTimeout(() => {
      localStorage.setItem('roadsos_hosp_token', 'mock_token');
      localStorage.setItem('roadsos_hosp_user', JSON.stringify({ name: 'Dr. Sarah', serviceId: 1, role: 'hospital' }));
      setToken('mock_token');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6 font-sans antialiased overflow-hidden relative">
      {/* Background Blobs */}
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-600/10 rounded-full blur-[120px]"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px]"></div>

      <div className="w-full max-w-md z-10">
        <div className="bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[40px] p-10 shadow-2xl">
          <div className="text-center mb-10">
            <div className="w-20 h-20 bg-emerald-500/20 border border-emerald-500/30 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-[0_0_40px_rgba(16,185,129,0.2)]">
              <Activity className="w-10 h-10 text-emerald-500 animate-pulse" />
            </div>
            <h1 className="text-3xl font-black text-white tracking-tighter uppercase italic">
              Hospital <span className="text-emerald-500 font-normal">Hub</span>
            </h1>
            <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-2">Emergency Response Terminal</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Authorized ID (Phone)</label>
              <input
                type="text"
                placeholder="Enter responder ID..."
                className="w-full bg-black/40 border border-white/5 rounded-2xl px-6 py-4 text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500/50 transition-all text-sm font-medium"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Access Protocol (Password)</label>
              <input
                type="password"
                placeholder="••••••••"
                className="w-full bg-black/40 border border-white/5 rounded-2xl px-6 py-4 text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500/50 transition-all text-sm font-medium"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              disabled={loading}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-black py-5 rounded-2xl text-xs uppercase tracking-widest transition-all shadow-[0_0_30px_rgba(16,185,129,0.3)] active:scale-[0.98] flex items-center justify-center gap-3"
            >
              {loading ? (
                <div className="h-4 w-4 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  Authenticate Terminal
                </>
              )}
            </button>
          </form>

          <div className="mt-10 text-center">
            <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">
              Secured by <span className="text-slate-400">RoadSOS Quantum Auth</span>
            </p>
          </div>
        </div>
        
        <div className="mt-8 flex justify-center gap-4 opacity-30">
          <div className="h-1 w-12 bg-white/20 rounded-full"></div>
          <div className="h-1 w-12 bg-emerald-500 rounded-full"></div>
          <div className="h-1 w-12 bg-white/20 rounded-full"></div>
        </div>
      </div>
    </div>
  );
}
