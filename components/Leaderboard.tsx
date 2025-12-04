import React from 'react';
import { MOCK_LEADERBOARD } from '../constants';

interface LeaderboardProps {
  onBack?: () => void;
  compact?: boolean;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ onBack, compact = false }) => {
  return (
    <div className={`flex flex-col ${compact ? 'h-full bg-transparent p-0' : 'min-h-screen bg-slate-900 p-6 items-center'}`}>
      <div className={`w-full ${compact ? '' : 'max-w-4xl'}`}>
        
        {!compact && (
          <div className="flex justify-between items-center mb-8">
            <button 
              onClick={onBack}
              className="text-slate-400 hover:text-white font-bold flex items-center gap-2"
            >
              ← Back to Base
            </button>
            <h1 className="text-3xl font-display font-bold text-white text-center">
              SHN <span className="text-cyan-400">Rankings</span>
            </h1>
            <div className="w-20"></div>
          </div>
        )}

        <div className={`overflow-hidden ${compact ? 'bg-transparent' : 'bg-slate-800 rounded-2xl border border-slate-700 shadow-2xl'}`}>
          <div className={`overflow-y-auto ${compact ? 'h-full pr-2' : ''}`}>
            <table className="w-full text-left border-collapse">
              <thead className={`${compact ? 'sr-only' : 'bg-slate-900/50 text-slate-400 uppercase text-xs font-bold'}`}>
                <tr>
                  <th className="p-4 text-center w-16">Rank</th>
                  <th className="p-4">Hospital Site</th>
                  <th className="p-4 text-right">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50 text-sm">
                {MOCK_LEADERBOARD.map((entry, idx) => (
                  <tr key={idx} className={`${compact ? 'bg-slate-800/30 mb-2 rounded-lg block' : 'hover:bg-slate-700/50'} transition-colors`}>
                    {compact ? (
                      // Compact Row Layout for Start Screen
                      <td className="p-3 block">
                        <div className="flex items-center justify-between w-full">
                          <div className="flex items-center gap-3">
                             <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-bold shadow-lg ${
                              entry.rank === 1 ? 'bg-yellow-500 text-yellow-900' :
                              entry.rank === 2 ? 'bg-slate-300 text-slate-800' :
                              entry.rank === 3 ? 'bg-orange-400 text-orange-900' :
                              'bg-slate-700 text-slate-400'
                            }`}>
                              {entry.rank}
                            </span>
                            <div className="text-white font-bold text-sm leading-tight">
                               {entry.hospital}
                            </div>
                          </div>
                          <div className="font-mono font-bold text-cyan-400 text-base">
                            {entry.score.toLocaleString()}
                          </div>
                        </div>
                      </td>
                    ) : (
                      // Full Table Row
                      <>
                        <td className="p-4 text-center">
                          <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-bold ${
                            entry.rank === 1 ? 'bg-yellow-500/20 text-yellow-400' :
                            entry.rank === 2 ? 'bg-slate-400/20 text-slate-300' :
                            entry.rank === 3 ? 'bg-orange-700/20 text-orange-400' :
                            'text-slate-500'
                          }`}>
                            {entry.rank}
                          </span>
                        </td>
                        <td className="p-4 font-bold text-white">{entry.hospital}</td>
                        <td className="p-4 text-right font-mono font-bold text-cyan-400">
                          {entry.score.toLocaleString()}
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!compact && (
            <div className="p-4 bg-slate-800 border-t border-slate-700 text-center">
              <p className="text-xs text-slate-500">Rankings updated live.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};