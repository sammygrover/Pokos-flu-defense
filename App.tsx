import React, { useState } from 'react';
import { StartScreen } from './components/StartScreen';
import { GameScreen } from './components/GameScreen';
import { Leaderboard } from './components/Leaderboard';
import { GameState, PlayerStats } from './types';
import { PokoPolarBear } from './components/PokoPolarBear';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.START);
  const [playerStats, setPlayerStats] = useState<PlayerStats | null>(null);
  const [finalScore, setFinalScore] = useState(0);

  const handleStartGame = (stats: PlayerStats) => {
    setPlayerStats(stats);
    setGameState(GameState.PLAYING);
  };

  const handleGameOver = (score: number) => {
    setFinalScore(score);
    setGameState(GameState.GAME_OVER);
  };

  const handleExit = () => {
    setPlayerStats(null);
    setGameState(GameState.START);
  };

  const renderContent = () => {
    switch (gameState) {
      case GameState.START:
        return (
          <StartScreen 
            onStart={handleStartGame} 
          />
        );
      
      case GameState.PLAYING:
        return playerStats ? (
          <GameScreen 
            player={playerStats} 
            onGameOver={handleGameOver}
            onExit={handleExit}
          />
        ) : null;

      // Leaving this here in case we want a full screen leaderboard link later, 
      // but mostly handled in StartScreen now.
      case GameState.LEADERBOARD:
        return <Leaderboard onBack={() => setGameState(GameState.START)} />;

      case GameState.GAME_OVER:
        return (
          <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 text-white p-4 relative overflow-hidden">
             {/* Snow Bg */}
             <div className="absolute inset-0 pointer-events-none opacity-20">
               <div className="absolute top-0 left-0 w-full h-full bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPgo8cmVjdCB3aWR0aD0iOCIgaGVpZ2h0PSI4IiBmaWxsPSIjMGYxNzJhIiAvPgo8Y2lyY2xlIGN4PSI0IiBjeT0iNCIgcj0iMSIgZmlsbD0iIzMzNDE1NSIgLz4KPC9zdmc+')] opacity-20"></div>
             </div>

             <div className="bg-slate-800/90 backdrop-blur-xl rounded-3xl p-8 max-w-md w-full text-center border border-cyan-900/50 shadow-2xl relative z-10">
               <PokoPolarBear state="happy" className="w-32 h-32 mx-auto mb-6" />
               <h2 className="text-3xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 mb-2">Shift Complete</h2>
               <p className="text-slate-300 mb-6">Excellent work, {playerStats?.name}! Your unit is safer thanks to you.</p>
               
               <div className="bg-slate-900/80 rounded-2xl p-6 mb-8 border border-slate-700">
                 <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Contribution Score</div>
                 <div className="text-5xl font-display font-bold text-white">{finalScore}</div>
               </div>

               <div className="space-y-3">
                 <button 
                   onClick={() => setGameState(GameState.PLAYING)}
                   className="w-full py-4 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 rounded-xl font-bold uppercase tracking-wider shadow-lg transition-all transform hover:scale-[1.02]"
                 >
                   Start New Round
                 </button>
                 <button 
                   onClick={handleExit}
                   className="w-full py-3 bg-slate-700 hover:bg-slate-600 rounded-xl font-bold uppercase tracking-wider transition-all text-sm"
                 >
                   Return to Dashboard
                 </button>
               </div>
             </div>
          </div>
        );
        
      default:
        return null;
    }
  };

  return (
    <div className="text-slate-200">
      {renderContent()}
    </div>
  );
};

export default App;