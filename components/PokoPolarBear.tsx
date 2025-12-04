import React from 'react';

interface PokoProps {
  state: 'idle' | 'happy' | 'thinking' | 'shooting' | 'shield';
  className?: string;
}

export const PokoPolarBear: React.FC<PokoProps> = ({ state, className = '' }) => {
  return (
    <div className={`relative w-48 h-48 ${className}`}>
      {/* Self-contained animations for Poko */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes poko-blink {
          0%, 90%, 100% { transform: scaleY(1); }
          95% { transform: scaleY(0.1); }
        }
        @keyframes poko-breathe {
          0%, 100% { transform: scale(1) translateY(0); }
          50% { transform: scale(1.01) translateY(-1px); }
        }
        @keyframes poko-tilt {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(8deg); }
        }
        @keyframes poko-float {
          0% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-4px) rotate(0.5deg); }
          100% { transform: translateY(0px) rotate(0deg); }
        }
        @keyframes poko-jump {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-20px) scale(1.1); }
          75% { transform: translateY(5px) scale(0.95); }
        }
        @keyframes poko-beam {
            0% { stroke-dashoffset: 20; opacity: 1; stroke-width: 6; }
            50% { stroke-width: 8; opacity: 0.8; }
            100% { stroke-dashoffset: 0; opacity: 0; stroke-width: 6; }
        }
        @keyframes poko-recoil {
            0% { transform: translateX(0); }
            10% { transform: translateX(-5px); }
            100% { transform: translateX(0); }
        }
        @keyframes poko-pop {
            0% { transform: scale(0); opacity: 0; }
            50% { transform: scale(1.2); opacity: 1; }
            100% { transform: scale(1); opacity: 0; }
        }
        
        .animate-poko-blink { animation: poko-blink 4s infinite; transform-origin: center; }
        .animate-poko-breathe { animation: poko-breathe 3s ease-in-out infinite; transform-origin: bottom center; }
        .animate-poko-tilt { animation: poko-tilt 2s ease-in-out infinite; transform-origin: center bottom; }
        .animate-poko-float { animation: poko-float 3s ease-in-out infinite; }
        .animate-poko-jump { animation: poko-jump 0.8s cubic-bezier(0.28, 0.84, 0.42, 1) infinite; }
        .animate-poko-beam { animation: poko-beam 0.2s linear infinite; }
        .animate-poko-recoil { animation: poko-recoil 0.4s ease-out; }
        .animate-poko-pop { animation: poko-pop 1s ease-out infinite; }
      `}} />

      <svg viewBox="0 0 200 200" className={`w-full h-full drop-shadow-2xl transition-all duration-300 ${
        state === 'idle' ? 'animate-poko-float' : 
        state === 'happy' ? 'animate-poko-jump' : 
        state === 'shooting' ? 'animate-poko-recoil' : ''
      }`}>
        
        {/* Background Aura */}
        <circle cx="100" cy="110" r="75" fill={state === 'shield' ? "#a7f3d0" : "#bae6fd"} opacity="0.2" className="animate-pulse" />

        {/* Shield Effect Bubble */}
        {state === 'shield' && (
           <circle cx="100" cy="100" r="90" fill="none" stroke="#22d3ee" strokeWidth="2" opacity="0.5" className="animate-pulse" />
        )}

        {/* Body Group with breathing animation */}
        <g className="animate-poko-breathe">
            {/* Poko's Body (Scrubs) */}
            <path d="M 60 140 Q 50 200 100 200 Q 150 200 140 140" fill="#0ea5e9" />
            <path d="M 60 140 L 140 140 L 130 190 L 70 190 Z" fill="#0284c7" opacity="0.1" /> 
            
            {/* Stethoscope */}
             <path d="M 80 140 Q 100 180 120 140" stroke="#475569" strokeWidth="2" fill="none" />
             <circle cx="100" cy="165" r="4" fill="#94a3b8" />
        </g>

        {/* Head Group - Articulated */}
        <g className={`transition-transform duration-500 ${state === 'thinking' ? 'animate-poko-tilt' : ''}`} style={{transformOrigin: "100px 140px"}}>
            
            {/* Scarf (Back part) */}
            <path d="M 65 130 Q 100 150 135 130" stroke="#ccfbf1" strokeWidth="12" fill="none" strokeLinecap="round" />

            {/* Head Base */}
            <circle cx="100" cy="90" r="45" fill="#f8fafc" /> 
            
            {/* Ears */}
            <g>
                <circle cx="60" cy="65" r="12" fill="#f8fafc" />
                <circle cx="60" cy="65" r="8" fill="#e2e8f0" />
                <circle cx="140" cy="65" r="12" fill="#f8fafc" />
                <circle cx="140" cy="65" r="8" fill="#e2e8f0" />
            </g>

            {/* Face Components */}
            <g transform={`translate(${state === 'thinking' ? '0, -2' : '0,0'})`}>
                {/* Snout */}
                <ellipse cx="100" cy="100" rx="18" ry="14" fill="#f1f5f9" />
                <circle cx="100" cy="95" r="6" fill="#1e293b" /> 

                {/* Eyes */}
                <g className={state === 'idle' || state === 'shield' ? 'animate-poko-blink' : ''}>
                    {state === 'thinking' ? (
                    <g>
                        <circle cx="90" cy="80" r="3" fill="#1e293b" />
                        <circle cx="110" cy="80" r="3" fill="#1e293b" />
                        <path d="M 105 70 Q 110 65 115 70" stroke="#1e293b" strokeWidth="2" fill="none" />
                    </g>
                    ) : state === 'happy' || state === 'shield' ? (
                    <g>
                        <path d="M 85 85 Q 90 80 95 85" stroke="#1e293b" strokeWidth="2" fill="none" />
                        <path d="M 105 85 Q 110 80 115 85" stroke="#1e293b" strokeWidth="2" fill="none" />
                    </g>
                    ) : state === 'shooting' ? (
                    <g>
                        <path d="M 85 82 L 95 85" stroke="#1e293b" strokeWidth="2" fill="none" />
                        <path d="M 115 82 L 105 85" stroke="#1e293b" strokeWidth="2" fill="none" />
                        <circle cx="90" cy="90" r="3" fill="#1e293b" />
                        <circle cx="110" cy="90" r="3" fill="#1e293b" />
                    </g>
                    ) : (
                    <g>
                        <circle cx="90" cy="85" r="3" fill="#1e293b" />
                        <circle cx="110" cy="85" r="3" fill="#1e293b" />
                    </g>
                    )}
                </g>

                {/* Mouth */}
                <path 
                d={state === 'happy' || state === 'shield' ? "M 90 110 Q 100 120 110 110" : 
                    state === 'shooting' ? "M 98 112 A 2 2 0 1 1 102 112" : 
                    state === 'thinking' ? "M 95 110 L 105 110" : 
                    "M 95 110 Q 100 113 105 110"} 
                stroke="#1e293b" 
                strokeWidth="2" 
                fill={state === 'shooting' ? '#1e293b' : 'none'}
                strokeLinecap="round"
                />
            </g>

            {/* Scarf Front */}
            <path d="M 120 135 L 125 160" stroke="#ccfbf1" strokeWidth="10" fill="none" strokeLinecap="round" className={state === 'idle' ? 'animate-pulse' : ''} />
            <path d="M 70 132 L 75 138" stroke="#14b8a6" strokeWidth="3" />
            <path d="M 125 132 L 130 138" stroke="#14b8a6" strokeWidth="3" />
        </g>

        {/* Arms Layer - Changes significantly based on state */}
        <g className="transition-all duration-300">
             {state === 'happy' ? (
                <g>
                     {/* Arms Raised */}
                     <path d="M 60 145 Q 40 120 30 100" stroke="#f8fafc" strokeWidth="12" fill="none" strokeLinecap="round" />
                     <path d="M 140 145 Q 160 120 170 100" stroke="#f8fafc" strokeWidth="12" fill="none" strokeLinecap="round" />
                     <circle cx="30" cy="100" r="7" fill="#f8fafc" />
                     <circle cx="170" cy="100" r="7" fill="#f8fafc" />
                </g>
             ) : state === 'shield' ? (
                <g>
                     {/* Arms Wide (Defensive) */}
                     <path d="M 60 150 Q 30 150 20 140" stroke="#f8fafc" strokeWidth="12" fill="none" strokeLinecap="round" />
                     <path d="M 140 150 Q 170 150 180 140" stroke="#f8fafc" strokeWidth="12" fill="none" strokeLinecap="round" />
                </g>
             ) : state === 'shooting' ? (
                <g>
                    {/* Left Arm Idle */}
                    <path d="M 65 150 Q 50 170 60 180" stroke="#f8fafc" strokeWidth="12" fill="none" strokeLinecap="round" />
                    
                    {/* Right arm extended with wand */}
                    <path d="M 140 145 L 170 145" stroke="#f8fafc" strokeWidth="12" fill="none" strokeLinecap="round" />
                    
                    {/* Vaccine Wand */}
                    <g transform="translate(170, 145)">
                         <rect x="-2" y="-5" width="25" height="10" rx="2" fill="#94a3b8" />
                         <rect x="15" y="-6" width="6" height="12" fill="#38bdf8" />
                         <rect x="23" y="-2" width="4" height="4" fill="#ef4444" /> {/* Tip */}
                         
                         {/* Beam Effect */}
                         <line x1="25" y1="0" x2="200" y2="0" stroke="#7dd3fc" strokeWidth="6" strokeDasharray="10,5" className="animate-poko-beam" />
                         <circle cx="25" cy="0" r="10" fill="#38bdf8" opacity="0.6" className="animate-ping" />
                    </g>
                </g>
             ) : state === 'thinking' ? (
                 <g>
                     {/* Left Hand on chin */}
                     <path d="M 65 150 Q 50 170 60 180" stroke="#f8fafc" strokeWidth="12" fill="none" strokeLinecap="round" />
                     <path d="M 140 150 Q 150 120 115 110" stroke="#f8fafc" strokeWidth="12" fill="none" strokeLinecap="round" />
                     <circle cx="115" cy="110" r="7" fill="#f8fafc" />
                 </g>
             ) : (
                // Idle Arms
                 <g>
                    <path d="M 65 150 Q 50 170 60 180" stroke="#f8fafc" strokeWidth="12" fill="none" strokeLinecap="round" />
                    <path d="M 135 150 Q 150 170 140 180" stroke="#f8fafc" strokeWidth="12" fill="none" strokeLinecap="round" />
                 </g>
             )}
        </g>

        {/* Extra Particles / Expressions */}
        {state === 'thinking' && (
           <g className="animate-bounce" style={{ animationDuration: '2s' }}>
              <text x="150" y="60" fontSize="30" fill="#fbbf24" fontWeight="bold" style={{ filter: 'drop-shadow(0px 2px 2px rgba(0,0,0,0.3))'}}>?</text>
           </g>
        )}
        
        {state === 'happy' && (
           <g>
              <g className="animate-poko-pop" style={{animationDelay: '0s', transformOrigin: '40px 60px'}}>
                  <polygon points="40,50 45,60 35,60" fill="#fcd34d" />
              </g>
              <g className="animate-poko-pop" style={{animationDelay: '0.2s', transformOrigin: '160px 60px'}}>
                   <polygon points="160,50 165,60 155,60" fill="#67e8f9" />
              </g>
              <g className="animate-poko-pop" style={{animationDelay: '0.4s', transformOrigin: '100px 30px'}}>
                   <circle cx="100" cy="30" r="4" fill="#f472b6" />
              </g>
           </g>
        )}

      </svg>
    </div>
  );
};