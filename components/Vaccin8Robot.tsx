import React from 'react';

interface Vaccin8RobotProps {
  state: 'idle' | 'happy' | 'thinking' | 'shooting';
  className?: string;
}

export const Vaccin8Robot: React.FC<Vaccin8RobotProps> = ({ state, className = '' }) => {
  return (
    <div className={`relative w-48 h-48 ${className} animate-float`}>
      {/* Robot Body */}
      <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-2xl">
        {/* Glow behind */}
        <circle cx="100" cy="100" r="80" fill="#3b82f6" opacity="0.2" className="animate-pulse" />
        
        {/* Antenna */}
        <line x1="100" y1="50" x2="100" y2="20" stroke="#cbd5e1" strokeWidth="4" />
        <circle cx="100" cy="20" r="6" fill="#ef4444" className={`${state === 'thinking' ? 'animate-ping' : ''}`} />

        {/* Head/Body Container */}
        <rect x="50" y="50" width="100" height="90" rx="20" fill="#f8fafc" stroke="#334155" strokeWidth="4" />
        
        {/* Screen/Face */}
        <rect x="60" y="65" width="80" height="50" rx="10" fill="#0f172a" />
        
        {/* Eyes */}
        {state === 'idle' && (
          <g>
            <circle cx="80" cy="90" r="6" fill="#0ea5e9" />
            <circle cx="120" cy="90" r="6" fill="#0ea5e9" />
          </g>
        )}
        {state === 'happy' && (
          <g>
            <path d="M 75 90 Q 80 85 85 90" stroke="#10b981" strokeWidth="3" fill="none" />
            <path d="M 115 90 Q 120 85 125 90" stroke="#10b981" strokeWidth="3" fill="none" />
          </g>
        )}
        {state === 'thinking' && (
          <g>
             <line x1="75" y1="90" x2="85" y2="90" stroke="#eab308" strokeWidth="3" />
             <line x1="115" y1="90" x2="125" y2="90" stroke="#eab308" strokeWidth="3" />
          </g>
        )}
        {state === 'shooting' && (
          <g>
             <circle cx="80" cy="90" r="8" fill="#ef4444" />
             <circle cx="120" cy="90" r="2" fill="#ef4444" />
          </g>
        )}

        {/* Mouth */}
        <path 
          d={state === 'happy' ? "M 85 130 Q 100 140 115 130" : "M 85 135 L 115 135"} 
          stroke="#334155" 
          strokeWidth="3" 
          fill="none" 
        />

        {/* Arms */}
        <path d="M 50 100 Q 30 110 30 130" stroke="#94a3b8" strokeWidth="6" fill="none" />
        <circle cx="30" cy="130" r="10" fill="#cbd5e1" />
        
        {/* Right Arm (Laser Blaster) */}
        <path d="M 150 100 Q 170 110 170 130" stroke="#94a3b8" strokeWidth="6" fill="none" />
        
        {/* Blaster Tip */}
        <rect x="165" y="125" width="20" height="10" rx="2" fill="#3b82f6" />
        {state === 'shooting' && (
          <line x1="185" y1="130" x2="300" y2="130" stroke="#60a5fa" strokeWidth="4" strokeDasharray="10,5" className="animate-pulse" />
        )}
      </svg>
    </div>
  );
};