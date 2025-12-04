import React, { useState, useEffect, useCallback } from 'react';
import { PlayerStats, Question, MythRoundData, ShieldRoundData } from '../types';
import { generateQuestions, generateMythData, generateShieldData } from '../services/geminiService';
import { PokoPolarBear } from './PokoPolarBear';

interface GameScreenProps {
  player: PlayerStats;
  onGameOver: (finalScore: number) => void;
  onExit: () => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({ player, onGameOver, onExit }) => {
  // Game State
  const [currentRound, setCurrentRound] = useState(1);
  const [score, setScore] = useState(0);
  const [health, setHealth] = useState(3);
  const [loading, setLoading] = useState(true);
  const [showRoundSuccess, setShowRoundSuccess] = useState(false);

  // Round 1, 3, 4 (Quiz) State
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [answerState, setAnswerState] = useState<'idle' | 'correct' | 'wrong'>('idle');

  // Round 2 (Myths) State
  const [mythData, setMythData] = useState<MythRoundData | null>(null);
  const [activeMyths, setActiveMyths] = useState<string[]>([]);
  const [flickedMyths, setFlickedMyths] = useState<string[]>([]);
  const [mythsCleared, setMythsCleared] = useState(0);

  // Round 5 (Shield) State
  const [shieldData, setShieldData] = useState<ShieldRoundData | null>(null);
  const [floatingItems, setFloatingItems] = useState<{id: number, text: string, type: 'good' | 'bad', x: number, y: number}[]>([]);
  const [shieldCharge, setShieldCharge] = useState(0);

  // Poko State
  const [pokoState, setPokoState] = useState<'idle' | 'happy' | 'thinking' | 'shooting' | 'shield'>('idle');

  // Round Titles
  const getRoundTitle = (round: number) => {
    switch(round) {
      case 1: return "Round 1: The Why";
      case 2: return "Round 2: Myth Blizzard";
      case 3: return "Round 3: Vulnerable Units";
      case 4: return "Round 4: Accessing Vaccines";
      case 5: return "Round 5: Shield Boost";
      default: return "";
    }
  };

  // --- INITIALIZATION & ROUND SWITCHING ---
  
  const startRound = useCallback(async (round: number) => {
    setLoading(true);
    setAnswerState('idle');
    setPokoState('idle');
    setShowRoundSuccess(false);
    
    // Reset specific round states
    setQuestions([]);
    setCurrentQIndex(0);
    setMythsCleared(0);
    setFlickedMyths([]);
    setShieldCharge(0);

    if (round === 1 || round === 3 || round === 4) {
      // Quiz Rounds
      const qCount = round === 4 ? 2 : 3;
      const qs = await generateQuestions(round, qCount);
      setQuestions(qs);
    } else if (round === 2) {
      // Myth Round
      const data = await generateMythData();
      setMythData(data);
      // Shuffle myths and truth
      setActiveMyths([...data.myths, data.truth].sort(() => 0.5 - Math.random()));
    } else if (round === 5) {
      // Shield Round
      const data = await generateShieldData();
      setShieldData(data);
      setPokoState('shield');
      
      // Calculate Circular Positions
      const totalItems = data.benefits.length + data.negatives.length;
      const radius = 38; // Percentage from center
      
      const allItems = [
        ...data.benefits.map((t, i) => ({ id: i, text: t, type: 'good' as const })),
        ...data.negatives.map((t, i) => ({ id: 100+i, text: t, type: 'bad' as const }))
      ].sort(() => 0.5 - Math.random()); // Shuffle good and bad

      const positionedItems = allItems.map((item, index) => {
         // Distribute evenly in a circle starting from -90deg (top)
         const angleDeg = (index * (360 / totalItems)) - 90; 
         const angleRad = angleDeg * (Math.PI / 180);
         // Convert polar to cartesian (centered at 50, 50)
         const x = 50 + radius * Math.cos(angleRad);
         const y = 50 + radius * Math.sin(angleRad);
         
         return { ...item, x, y };
      });
      
      setFloatingItems(positionedItems);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    startRound(currentRound);
  }, [currentRound, startRound]);

  // --- QUIZ HANDLERS (Rounds 1, 3, 4) ---

  const handleQuizAnswer = (selectedIndex: number) => {
    if (answerState !== 'idle') return;
    const currentQ = questions[currentQIndex];
    if (selectedIndex === currentQ.correctIndex) {
      setAnswerState('correct');
      // Poko Reaction Logic
      if (currentRound === 1) setPokoState('happy'); // Standard Quiz - Happy
      else if (currentRound === 3) setPokoState('happy'); // Scenario - Happy
      else if (currentRound === 4) setPokoState('happy'); // Map - Happy
      else setPokoState('happy'); 
      
      setScore(s => s + 200);
    } else {
      setAnswerState('wrong');
      setPokoState('thinking');
      setHealth(h => h - 1);
    }
  };

  const handleNextQuestion = () => {
    if (health <= 0) {
      onGameOver(score);
      return;
    }
    if (currentQIndex < questions.length - 1) {
      setCurrentQIndex(prev => prev + 1);
      setAnswerState('idle');
      setPokoState('idle');
    } else {
      // Round Complete - Show Success Screen
      triggerRoundSuccess();
    }
  };

  const triggerRoundSuccess = () => {
    setShowRoundSuccess(true);
    setPokoState('happy');
  };

  const advanceToNextRound = () => {
    if (currentRound < 5) {
      setCurrentRound(prev => prev + 1);
    } else {
      onGameOver(score);
    }
  };

  // --- MYTH ROUND HANDLERS (Round 2) ---

  const handleMythClick = (text: string) => {
    if (!mythData) return;
    
    if (text === mythData.truth) {
      // Clicked the truth -> Bad!
      setHealth(h => h - 1);
      setPokoState('thinking');
    } else {
      // Clicked a myth -> Flick it away!
      setScore(s => s + 150);
      setFlickedMyths(prev => [...prev, text]); // Add to flicked list to trigger anim
      setPokoState('shooting');
      setTimeout(() => setPokoState('idle'), 500);
      
      const newCleared = mythsCleared + 1;
      setMythsCleared(newCleared);
      
      if (newCleared >= mythData.myths.length) {
        // All myths cleared!
        setTimeout(() => triggerRoundSuccess(), 1000);
      }
    }
  };

  // --- SHIELD ROUND HANDLERS (Round 5) ---
  
  const handleShieldItemClick = (item: {id: number, type: 'good' | 'bad'}) => {
    if (item.type === 'good') {
      setScore(s => s + 300);
      setShieldCharge(prev => prev + 25);
      setPokoState('happy');
      setFloatingItems(prev => prev.filter(i => i.id !== item.id));
      if (shieldCharge + 25 >= 100) {
        setTimeout(() => triggerRoundSuccess(), 1000);
      }
    } else {
      setHealth(h => h - 1);
      setPokoState('thinking');
    }
  };

  // --- RENDER CONTENT SELECTOR ---

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center relative overflow-hidden w-full h-full">
           {/* Falling Snow Animation for Loading (Slower) */}
           <div className="absolute inset-0 pointer-events-none z-0">
             {[...Array(20)].map((_, i) => (
                <div key={i} className="snowflake" style={{
                   left: `${Math.random() * 100}%`,
                   animationDuration: `${5 + Math.random() * 5}s`, // Slower (5s to 10s)
                   opacity: 0.3 + Math.random() * 0.5,
                   fontSize: `${10 + Math.random() * 20}px`
                }}>❄</div>
             ))}
           </div>
          <PokoPolarBear state="thinking" className="animate-poko-float mb-4 w-40 h-40 relative z-10" />
          <p className="font-display animate-pulse text-cyan-300 text-2xl relative z-10 drop-shadow-md">Loading {getRoundTitle(currentRound)}...</p>
        </div>
      );
    }

    if (showRoundSuccess) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center p-4 relative overflow-hidden w-full h-full">
          {/* Confetti / Snow - Faster and Denser */}
          <div className="absolute inset-0 pointer-events-none">
             {[...Array(40)].map((_, i) => (
                <div key={i} className="snowflake" style={{
                   left: `${Math.random() * 100}%`,
                   animationDuration: `${1.5 + Math.random() * 2}s`, // Fast!
                   opacity: 0.6 + Math.random() * 0.4,
                   fontSize: `${14 + Math.random() * 24}px`
                }}>❄</div>
             ))}
          </div>
          
          <div className="bg-slate-800/90 backdrop-blur-xl rounded-3xl p-8 max-w-md w-full text-center border-2 border-cyan-400 shadow-[0_0_50px_rgba(34,211,238,0.2)] z-10 animate-fade-in-up">
             <PokoPolarBear state="happy" className="w-40 h-40 mx-auto mb-6" />
             <h2 className="text-3xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-cyan-300 mb-2">
               Round Complete!
             </h2>
             <p className="text-slate-300 mb-8">Poko is proud of your progress.</p>
             
             <button 
               onClick={advanceToNextRound}
               className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold rounded-xl shadow-lg font-display uppercase tracking-widest text-xl transform hover:scale-105 transition-all"
             >
               Continue →
             </button>
          </div>
        </div>
      );
    }

    // --- ROUND 1: STANDARD QUIZ ---
    if (currentRound === 1 && questions.length > 0) {
      return (
        <div className="flex-1 flex flex-col md:flex-row items-center justify-center p-4 md:p-8 gap-8 max-w-7xl mx-auto w-full z-10 animate-fade-in">
          <div className="w-full md:w-1/3 flex flex-col items-center justify-center min-h-[300px] relative">
             <PokoPolarBear state={pokoState} className="w-56 h-56 z-10" />
             {answerState === 'correct' && (
               <div className="absolute -top-4 animate-bounce text-cyan-300 font-bold text-3xl font-display drop-shadow-lg text-center w-full">Correct!</div>
             )}
          </div>
          <div className="w-full md:w-2/3 max-w-2xl">
            <div className={`bg-slate-800/90 backdrop-blur rounded-3xl p-6 md:p-8 shadow-2xl border-2 transition-all duration-500 ${
              answerState === 'idle' ? 'border-slate-600' :
              answerState === 'correct' ? 'border-cyan-400 bg-cyan-950/30' : 'border-red-500 bg-red-950/30'
            }`}>
               <h2 className="text-lg md:text-2xl font-bold text-white mb-8 leading-snug font-display">
                {questions[currentQIndex].text}
              </h2>
              <div className="grid gap-3">
                {questions[currentQIndex].options.map((option, idx) => (
                  <button
                    key={idx}
                    disabled={answerState !== 'idle'}
                    onClick={() => handleQuizAnswer(idx)}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all transform hover:scale-[1.01] flex items-center ${
                      answerState === 'idle' ? 'bg-slate-700/50 border-slate-700 hover:bg-slate-700 hover:border-cyan-400 text-slate-200' :
                      idx === questions[currentQIndex].correctIndex ? 'bg-cyan-600 border-cyan-400 text-white' :
                      'bg-slate-800 border-slate-800 text-slate-600 opacity-50'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-full bg-slate-900/50 flex items-center justify-center mr-4 text-xs font-bold">{String.fromCharCode(65 + idx)}</div>
                    <span className="font-semibold">{option}</span>
                  </button>
                ))}
              </div>
              {renderNextButton()}
            </div>
          </div>
        </div>
      );
    }

    // --- ROUND 3: SCENARIO MODE ---
    if (currentRound === 3 && questions.length > 0) {
      return (
         <div className="flex-1 flex flex-col items-center justify-center p-4 max-w-5xl mx-auto w-full z-10 animate-fade-in">
            <div className="flex flex-col md:flex-row items-center gap-6 w-full">
              {/* Poko Avatar for Scenario */}
              <div className="flex-shrink-0 flex flex-col items-center">
                 <div className="w-40 h-40 bg-slate-800 rounded-full flex items-center justify-center border-4 border-slate-600 shadow-xl relative overflow-hidden">
                    <div className="absolute inset-0 bg-slate-700 rounded-full opacity-50 animate-pulse"></div>
                    <PokoPolarBear state={pokoState} className="w-32 h-32 relative z-10" />
                 </div>
                 <div className="mt-2 bg-slate-800 px-4 py-1 rounded-full text-xs font-bold text-cyan-400 border border-slate-600">Unit Protector</div>
              </div>

              {/* Clipboard Container */}
              <div className="flex-1 bg-slate-100 rounded-xl p-2 w-full shadow-2xl relative transform rotate-1 hover:rotate-0 transition-transform duration-500">
                {/* Metal Clip */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-12 bg-gray-400 rounded-lg shadow-lg z-20 flex items-center justify-center">
                    <div className="w-24 h-8 bg-gray-300 rounded border border-gray-500"></div>
                </div>
                
                {/* Paper */}
                <div className="bg-white p-6 md:p-8 pt-12 rounded-lg min-h-[400px] text-slate-900 relative">
                    <div className="absolute top-4 right-4 border-2 border-red-500 text-red-500 font-bold text-xs px-2 py-1 transform -rotate-12 rounded uppercase tracking-widest">
                      Confidential
                    </div>
                    <h3 className="font-bold text-slate-400 uppercase tracking-widest text-xs mb-2">Patient / Unit Scenario</h3>
                    <div className="h-px w-full bg-slate-200 mb-6"></div>
                    
                    <h2 className="text-xl font-bold text-slate-800 mb-8 font-serif leading-relaxed">
                      "{questions[currentQIndex].text}"
                    </h2>

                    <div className="space-y-3">
                      {questions[currentQIndex].options.map((option, idx) => (
                          <button
                          key={idx}
                          disabled={answerState !== 'idle'}
                          onClick={() => handleQuizAnswer(idx)}
                          className={`w-full text-left p-4 rounded-lg border transition-all flex items-center ${
                            answerState === 'idle' ? 'bg-slate-50 border-slate-200 hover:bg-blue-50 hover:border-blue-300 text-slate-700 shadow-sm' :
                            idx === questions[currentQIndex].correctIndex ? 'bg-green-100 border-green-500 text-green-900' :
                            'bg-gray-100 border-gray-200 text-gray-400'
                          }`}
                          >
                          <div className="mr-4 text-slate-400 text-sm">□</div>
                          <span className="font-medium font-sans">{option}</span>
                          </button>
                      ))}
                    </div>

                    {answerState !== 'idle' && (
                      <div className="mt-6 bg-blue-50 p-4 rounded-lg border-l-4 border-blue-500 animate-fade-in">
                          <p className="text-blue-800 text-sm font-bold mb-2">Poko's Recommendation:</p>
                          <p className="text-blue-800 text-sm">{questions[currentQIndex].explanation}</p>
                          <button onClick={handleNextQuestion} className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg font-bold text-sm hover:bg-blue-700">Continue</button>
                      </div>
                    )}
                </div>
              </div>
            </div>
         </div>
      );
    }

    // --- ROUND 4: LOCATION MAP MODE ---
    if (currentRound === 4 && questions.length > 0) {
      return (
         <div className="flex-1 flex flex-col items-center justify-center p-4 w-full z-10 animate-fade-in">
            <div className="max-w-4xl w-full bg-slate-900/80 backdrop-blur border border-cyan-500/30 rounded-3xl p-8 shadow-[0_0_50px_rgba(6,182,212,0.15)]">
               <div className="flex items-start gap-4 mb-8">
                  <div className="bg-cyan-900/50 p-3 rounded-full border border-cyan-400 text-cyan-400">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                     </svg>
                  </div>
                  <div>
                     <h2 className="text-xl md:text-2xl font-bold text-white font-display">Where should you go?</h2>
                     <p className="text-cyan-200 text-lg mt-2">{questions[currentQIndex].text}</p>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {questions[currentQIndex].options.map((option, idx) => (
                     <button
                     key={idx}
                     disabled={answerState !== 'idle'}
                     onClick={() => handleQuizAnswer(idx)}
                     className={`relative p-6 rounded-2xl border-2 transition-all text-left group overflow-hidden ${
                        answerState === 'idle' ? 'bg-slate-800 border-slate-600 hover:border-cyan-400' :
                        idx === questions[currentQIndex].correctIndex ? 'bg-cyan-900/50 border-cyan-400' :
                        'bg-slate-900 border-slate-800 opacity-50'
                     }`}
                     >
                     <div className="flex items-center gap-3 relative z-10">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xl ${
                           idx === questions[currentQIndex].correctIndex && answerState !== 'idle' ? 'bg-cyan-400 text-cyan-900' : 'bg-slate-700 text-slate-400 group-hover:bg-slate-600'
                        }`}>
                           {String.fromCharCode(65 + idx)}
                        </div>
                        <span className={`font-bold text-lg ${idx === questions[currentQIndex].correctIndex && answerState !== 'idle' ? 'text-cyan-300' : 'text-slate-200'}`}>{option}</span>
                     </div>
                     </button>
                  ))}
               </div>
               
               {answerState !== 'idle' && (
                  <div className="mt-8 flex justify-end animate-fade-in">
                     <button onClick={handleNextQuestion} className="px-8 py-3 bg-cyan-500 hover:bg-cyan-400 text-cyan-950 font-bold rounded-xl shadow-lg font-display uppercase tracking-wider">
                        Next Location →
                     </button>
                  </div>
               )}
            </div>
         </div>
      );
    }

    // --- ROUND 2: MYTH BLIZZARD (Snowballs) ---
    if (currentRound === 2 && mythData) {
      return (
        <div className="flex-1 relative w-full h-full overflow-hidden flex flex-col items-center justify-center animate-fade-in">
           {/* Round 2 Specific Snow */}
           <div className="absolute inset-0 pointer-events-none">
             {[...Array(20)].map((_, i) => (
                <div key={i} className="snowflake" style={{
                   left: `${Math.random() * 100}%`,
                   animationDuration: `${3 + Math.random() * 5}s`,
                   opacity: 0.3 + Math.random() * 0.4,
                   fontSize: `${10 + Math.random() * 15}px`
                }}>❄</div>
             ))}
           </div>

           <div className="absolute top-20 left-0 right-0 text-center z-10 pointer-events-none">
              <h2 className="text-4xl font-display font-bold text-white drop-shadow-lg tracking-wider">Flick the <span className="text-cyan-300">Myths!</span></h2>
              <p className="text-slate-300 text-sm mt-2 bg-slate-900/50 inline-block px-4 py-1 rounded-full">Leave the Truth untouched</p>
           </div>
           
           <div className="relative w-full h-[60vh] max-w-4xl m-4 flex items-center justify-center">
              {/* Poko centered in background - Lower z-index */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 opacity-40">
                  <PokoPolarBear state={pokoState} className="w-64 h-64" />
              </div>

              {activeMyths.map((text, idx) => {
                 // Skip rendering if already flicked out
                 if (flickedMyths.includes(text) && !activeMyths.includes(text)) return null; 

                 // FIXED GRID LAYOUT: 2 Columns
                 const row = Math.floor(idx / 2); // 0, 1, 2
                 const col = idx % 2; // 0, 1
                 
                 const top = 10 + (row * 28) + '%'; 
                 const left = 10 + (col * 60) + '%'; 
                 
                 const isFlicked = flickedMyths.includes(text);

                 return (
                   <button
                     key={text}
                     onClick={() => handleMythClick(text)}
                     style={{ top, left }}
                     className={`absolute w-32 h-32 md:w-44 md:h-44 rounded-full flex items-center justify-center text-center p-6 font-bold text-slate-700 text-xs md:text-sm shadow-xl transition-transform hover:scale-105 z-20 border-b-8 border-slate-300 ${
                        isFlicked ? 'animate-flick-out' : 'animate-float'
                     }`}
                     // Snowball Styling
                     css-style="background: radial-gradient(circle at 30% 30%, #ffffff, #cbd5e1);" 
                   >
                     {/* Snow Texture */}
                     <div className="absolute inset-0 rounded-full bg-white opacity-90"></div>
                     <div className="absolute top-2 left-4 w-4 h-4 bg-slate-200 rounded-full opacity-50"></div>
                     <div className="absolute bottom-6 right-6 w-2 h-2 bg-slate-300 rounded-full opacity-50"></div>
                     <span className="relative z-10 pointer-events-none">{text}</span>
                   </button>
                 );
              })}
           </div>
        </div>
      );
    }

    // --- ROUND 5: SHIELD BOOST ---
    if (currentRound === 5 && shieldData) {
      return (
         <div className="flex-1 relative w-full flex flex-col items-center justify-center p-4 animate-fade-in">
            <h2 className="text-3xl font-display font-bold text-white drop-shadow-md mb-2">Charge the Shield!</h2>
            <p className="text-cyan-300 text-sm mb-8">Tap the BENEFITS to power up.</p>

            <div className="relative w-full max-w-4xl h-[60vh] flex items-center justify-center">
               {/* Center Shield/Poko */}
               <div className="absolute z-10 flex flex-col items-center pointer-events-none">
                  <div className="relative">
                    <div className="absolute inset-0 bg-cyan-500 rounded-full blur-xl opacity-30 animate-pulse"></div>
                    <PokoPolarBear state="shield" className="w-48 h-48 relative z-20" />
                    <svg className="absolute top-0 left-0 w-full h-full z-30 pointer-events-none overflow-visible">
                       <circle cx="50%" cy="50%" r="60" fill="none" stroke="#22d3ee" strokeWidth="4" strokeDasharray={`${shieldCharge} 100`} pathLength="100" className="transition-all duration-300 rotate-[-90deg] origin-center" />
                    </svg>
                  </div>
                  <div className="mt-4 font-bold text-cyan-400 font-display text-2xl">{shieldCharge}% CHARGED</div>
               </div>

               {/* Floating Items - Circular Layout */}
               {floatingItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleShieldItemClick(item)}
                    style={{ 
                        top: `${item.y}%`, 
                        left: `${item.x}%`,
                        transform: 'translate(-50%, -50%)' // Center element on coordinate
                    }}
                    className={`absolute w-40 h-40 md:w-52 md:h-52 flex items-center justify-center p-2 transition-all hover:scale-110 animate-float group z-30`}
                  >
                     {/* Shield SVG Shape - UNIFORM COLOR FOR ALL (Metallic Blue) */}
                     <svg viewBox="0 0 24 24" className="absolute inset-0 w-full h-full drop-shadow-lg text-slate-400 fill-slate-200 border-slate-500">
                        <defs>
                           <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" style={{stopColor:'#f1f5f9', stopOpacity:1}} />
                              <stop offset="100%" style={{stopColor:'#cbd5e1', stopOpacity:1}} />
                           </linearGradient>
                        </defs>
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="#64748b" strokeWidth="1" fill="url(#shieldGrad)" />
                     </svg>
                     
                     {/* Content */}
                     <div className="relative z-10 text-center font-bold text-xs md:text-sm leading-tight text-slate-800 px-4 drop-shadow-sm pointer-events-none select-none">
                        {item.text}
                     </div>
                  </button>
               ))}
            </div>
         </div>
      );
    }
    
    return null;
  };

  function renderNextButton() {
     if (answerState === 'idle') return null;
     return (
        <div className="mt-8 pt-6 border-t border-white/10 animate-fade-in">
           <div className="flex items-start gap-4 mb-6">
           <div className="text-3xl">💡</div>
           <div>
              <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-widest mb-1">Poko's Fact Check</h3>
              <p className="text-slate-200 leading-relaxed">{questions[currentQIndex].explanation}</p>
           </div>
           </div>
           <button onClick={handleNextQuestion} className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold rounded-xl shadow-lg font-display uppercase tracking-widest text-lg">
              {currentQIndex < questions.length - 1 ? "Next Question →" : "Finish Round"}
           </button>
        </div>
     );
  }

  // --- MAIN RENDER ---
  return (
    <div className="min-h-screen flex flex-col bg-slate-900 relative overflow-hidden select-none">
      {/* Background Decor */}
      <div className="absolute inset-0 pointer-events-none opacity-30">
        {currentRound === 4 && (
           /* City Map Pattern for Round 4 */
           <svg className="absolute inset-0 w-full h-full opacity-30" width="100%" height="100%">
             <defs>
               <pattern id="city-blocks" width="100" height="100" patternUnits="userSpaceOnUse">
                 <rect width="100" height="100" fill="#0f172a" />
                 <rect x="5" y="5" width="40" height="40" fill="#1e293b" />
                 <rect x="55" y="5" width="40" height="40" fill="#1e293b" />
                 <rect x="5" y="55" width="40" height="40" fill="#1e293b" />
                 <rect x="55" y="55" width="40" height="40" fill="#1e293b" />
               </pattern>
             </defs>
             <rect width="100%" height="100%" fill="url(#city-blocks)" />
           </svg>
        )}
        <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-cyan-900/50 to-transparent"></div>
        <div className="absolute bottom-[-50px] left-[-50px] w-96 h-96 bg-slate-800 rounded-full blur-3xl"></div>
      </div>

      {/* Top HUD - PERSISTENT NOW */}
      <div className="sticky top-0 z-50 bg-slate-900/90 backdrop-blur border-b border-slate-700 p-4 flex justify-between items-center shadow-lg">
        <div className="flex items-center gap-4">
           <button onClick={onExit} className="text-slate-400 hover:text-white font-bold text-sm bg-slate-800 px-3 py-1 rounded-lg">EXIT</button>
           <div className="flex flex-col">
             <span className="text-xs text-cyan-400 font-bold uppercase tracking-wider">{getRoundTitle(currentRound)}</span>
             <span className="font-bold text-white font-display text-sm md:text-base">{player.name}</span>
           </div>
        </div>
        
        <div className="flex gap-4 md:gap-8 font-display">
          <div className="text-center">
            <div className="text-[10px] uppercase tracking-wider text-cyan-400">Snowflakes</div>
            <div className="text-3xl font-bold text-white flex items-center justify-center gap-1">
              <span>❄️</span> {score}
            </div>
          </div>
          <div className="text-center">
            <div className="text-[10px] uppercase tracking-wider text-red-400">Health</div>
            <div className="flex gap-1 text-3xl">
              {[...Array(3)].map((_, i) => (
                <span key={i} className={i < health ? "text-red-500 drop-shadow-[0_0_5px_rgba(239,68,68,0.8)]" : "text-slate-800"}>♥</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* CONTENT AREA */}
      {renderContent()}

    </div>
  );
};