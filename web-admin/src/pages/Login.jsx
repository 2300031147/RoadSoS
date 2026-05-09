import { useState } from 'react';
import { LayoutDashboard, ShieldAlert, Zap } from 'lucide-react';

export default function Login({ setToken }) {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      localStorage.setItem('roadsos_admin_token', 'mock_admin_token');
      localStorage.setItem('roadsos_admin_user', JSON.stringify({ name: 'Super Admin', role: 'admin' }));
      setToken('mock_admin_token');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-6 font-sans antialiased overflow-hidden relative">
      {/* High-intensity glow */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] bg-blue-600/5 rounded-full blur-[150px]"></div>
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] bg-purple-600/5 rounded-full blur-[150px]"></div>

      <div className="w-full max-w-lg z-10">
        <div className="bg-black border border-white/5 rounded-[50px] p-12 shadow-[0_40px_100px_rgba(0,0,0,1)]">
          <div className="text-center mb-12">
            <div className="w-24 h-24 bg-white/5 border border-white/10 rounded-[35px] flex items-center justify-center mx-auto mb-8">
              <Zap className="w-12 h-12 text-white fill-white" />
            </div>
            <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic leading-none">
              RoadSOS <span className="text-blue-600 font-normal">CORE</span>
            </h1>
            <p className="text-slate-600 font-black text-[10px] uppercase tracking-[0.4em] mt-4 leading-none">Global Infrastructure Node</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-8">
            <div className="space-y-3">
              <div className="flex justify-between px-6">
                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Admin Root ID</label>
                <span className="text-[10px] font-black text-blue-900 uppercase">Secure Link</span>
              </div>
              <input
                type="text"
                className="w-full bg-white/5 border border-white/5 rounded-[25px] px-8 py-5 text-white focus:outline-none focus:border-white/20 transition-all text-sm font-black tracking-widest"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="space-y-3">
              <div className="flex justify-between px-6">
                <label className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Encryption Key</label>
                <span className="text-[10px] font-black text-slate-800 uppercase">AES-256</span>
              </div>
              <input
                type="password"
                className="w-full bg-white/5 border border-white/5 rounded-[25px] px-8 py-5 text-white focus:outline-none focus:border-white/20 transition-all text-sm font-black"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              disabled={loading}
              className="w-full bg-white hover:bg-slate-200 text-black font-black py-6 rounded-[25px] text-xs uppercase tracking-[0.3em] transition-all active:scale-[0.97] flex items-center justify-center gap-4 group"
            >
              {loading ? (
                <div className="h-5 w-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <LayoutDashboard className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                  Initiate Global Session
                </>
              )}
            </button>
          </form>

          <div className="mt-16 flex items-center justify-center gap-10 opacity-20">
            <div className="h-0.5 w-16 bg-white"></div>
            <ShieldAlert className="w-6 h-6 text-white" />
            <div className="h-0.5 w-16 bg-white"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
