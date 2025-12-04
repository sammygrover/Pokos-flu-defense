import React, { useState, useEffect } from 'react';
import { PlayerStats } from '../types';
import { TORONTO_HOSPITALS, HOSPITAL_UNITS } from '../constants';
import { PokoPolarBear } from './PokoPolarBear';
import { Leaderboard } from './Leaderboard';

interface StartScreenProps {
  onStart: (stats: PlayerStats) => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({ onStart }) => {
  const [name, setName] = useState('');
  const [hospital, setHospital] = useState(TORONTO_HOSPITALS[0]);
  const [unitSelect, setUnitSelect] = useState(HOSPITAL_UNITS[0]);
  const [customUnit, setCustomUnit] = useState('');

  // Snowfall effect generator
  useEffect(() => {
    const createSnowflake = () => {
      const snowflake = document.createElement('div');
      snowflake.classList.add('snowflake');
      snowflake.textContent = '❄';
      snowflake.style.left = Math.random() * 100 + 'vw';
      snowflake.style.animationDuration = Math.random() * 3 + 2 + 's';
      snowflake.style.opacity = Math.random().toString();
      snowflake.style.fontSize = Math.random() * 10 + 10 + 'px';
      
      const container = document.getElementById('snow-container');
      if (container) {
        container.appendChild(snowflake);
        setTimeout(() => {
          snowflake.remove();
        }, 5000);
      }
    };

    const interval = setInterval(createSnowflake, 200);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalUnit = unitSelect === 'Other' ? customUnit : unitSelect;
    if (name.trim() && finalUnit.trim()) {
      onStart({
        name,
        hospital,
        unit: finalUnit,
        score: 0,
        streak: 0
      });
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-b from-[#0f172a] via-[#1e293b] to-[#0c4a6e] overflow-hidden">
      {/* Snow Container */}
      <div id="snow-container" className="absolute inset-0 pointer-events-none z-30"></div>

      {/* Branding Header */}
      <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-40 bg-slate-900/50 backdrop-blur-sm border-b border-white/5">
        <div className="flex flex-col">
           <span className="text-cyan-400 font-bold tracking-wider text-xs uppercase">Developed By</span>
           <span className="text-white font-display font-bold text-lg">Scarborough Health Network</span>
        </div>
        <div className="text-right hidden md:block">
           <span className="text-slate-400 text-xs uppercase block">Initiative</span>
           <span className="text-cyan-200 font-bold text-sm">Hospital Flu Defense</span>
        </div>
      </div>

      {/* CENTERPIECE: Massive CN Tower Illustration */}
      {/* Placed absolutely centered to sit BETWEEN the two grid columns on large screens */}
      <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 z-0 opacity-100 pointer-events-none w-full max-w-[800px] h-[80vh] flex items-end justify-center">
         <svg viewBox="0 0 200 400" preserveAspectRatio="xMidYMax meet" className="h-full w-auto drop-shadow-2xl">
            <defs>
               <linearGradient id="towerGrad" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0%" stopColor="#334155" />
                  <stop offset="50%" stopColor="#475569" />
                  <stop offset="100%" stopColor="#334155" />
               </linearGradient>
            </defs>
            {/* Tower Base */}
            <path d="M 85 400 L 95 150 L 105 150 L 115 400 Z" fill="url(#towerGrad)" />
            
            {/* Main Pod */}
            <ellipse cx="100" cy="140" rx="35" ry="12" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
            <rect x="70" y="138" width="60" height="8" rx="2" fill="#0ea5e9" opacity="0.5" className="animate-pulse" /> {/* Windows */}
            
            {/* Upper Shaft */}
            <rect x="96" y="100" width="8" height="40" fill="#475569" />
            
            {/* SkyPod */}
            <ellipse cx="100" cy="110" rx="10" ry="6" fill="#1e293b" />
            
            {/* Antenna */}
            <line x1="100" y1="100" x2="100" y2="20" stroke="#94a3b8" strokeWidth="2" />
            
            {/* Blinking Light */}
            <circle cx="100" cy="20" r="3" fill="#ef4444" className="animate-ping" />
         </svg>
      </div>

      {/* Main Content Grid */}
      <div className="w-full max-w-7xl mt-20 mb-20 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-64 z-20 relative">
        
        {/* Left Column: Login */}
        <div className="flex flex-col items-center lg:items-end">
          <div className="bg-slate-800/80 backdrop-blur-xl border border-cyan-900/50 rounded-3xl shadow-2xl p-8 w-full max-w-md transform transition-all hover:scale-[1.01] hover:shadow-cyan-500/20">
            
            <div className="flex flex-col items-center mb-6">
              {/* Changed state to 'idle' for less movement */}
              <PokoPolarBear state="idle" className="w-40 h-40 mb-2" />
              <h1 className="text-4xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 text-center mb-2">
                Poko's Flu Defense
              </h1>
              <p className="text-slate-300 text-center text-sm">Join Poko to protect your unit against the flu!</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-cyan-300 uppercase tracking-wider mb-1">Staff Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-900/50 border border-slate-600 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none text-white placeholder-slate-500 transition-colors"
                  placeholder="Enter your name"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-cyan-300 uppercase tracking-wider mb-1">Hospital Site</label>
                <select
                  value={hospital}
                  onChange={(e) => setHospital(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-900/50 border border-slate-600 focus:border-cyan-400 outline-none text-white transition-colors"
                >
                  {TORONTO_HOSPITALS.map(h => <option key={h} value={h}>{h}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-cyan-300 uppercase tracking-wider mb-1">Unit / Department</label>
                <select
                  value={unitSelect}
                  onChange={(e) => setUnitSelect(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-900/50 border border-slate-600 focus:border-cyan-400 outline-none text-white transition-colors"
                >
                  {HOSPITAL_UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>

              {unitSelect === 'Other' && (
                <div className="animate-fade-in">
                   <label className="block text-xs font-bold text-cyan-300 uppercase tracking-wider mb-1">Enter Unit Name</label>
                   <input
                    type="text"
                    value={customUnit}
                    onChange={(e) => setCustomUnit(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-900/50 border border-slate-600 focus:border-cyan-400 outline-none text-white placeholder-slate-500"
                    placeholder="e.g. Finance, Housekeeping..."
                    required
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full py-4 mt-6 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold rounded-xl shadow-lg shadow-cyan-500/20 transform transition-all hover:scale-[1.02] active:scale-[0.98] font-display uppercase tracking-wider border border-cyan-400/20"
              >
                Start Protecting!
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Leaderboard */}
        <div className="flex flex-col items-center lg:items-start h-full min-h-[500px]">
           <div className="bg-slate-800/60 backdrop-blur-md rounded-3xl border border-slate-700/50 p-1 shadow-2xl h-full flex flex-col w-full max-w-md transform transition-all hover:scale-[1.01]">
              <div className="p-4 border-b border-slate-700/50 bg-slate-800/50 rounded-t-3xl">
                <h2 className="text-2xl font-display font-bold text-white flex items-center gap-2">
                  <span className="text-yellow-400">🏆</span> Live Rankings
                </h2>
                <p className="text-xs text-slate-400">Scores by Hospital Site</p>
              </div>
              <div className="flex-1 overflow-hidden relative">
                 <Leaderboard compact={true} />
              </div>
           </div>
        </div>

      </div>

      {/* Footer Branding */}
      <div className="absolute bottom-0 left-0 right-0 p-4 z-40 bg-gradient-to-t from-slate-900 to-transparent">
        <div className="flex flex-col items-center justify-center gap-1 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800/90 rounded-full border border-slate-700">
              <span className="text-slate-400 text-xs">Partnered with</span>
              <span className="text-white font-bold text-xs">VaxFacts Clinic</span>
            </div>
            <p className="text-[10px] text-cyan-600 font-bold uppercase tracking-wider mt-2">
              Built by Dr. Reena Lovinsky
            </p>
        </div>
      </div>
    </div>
  );
};