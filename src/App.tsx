/**
 * Neon Dice Roller
 * Developed by Lwando Tsomi
 * 
 * A high-performance dice game with 3D animations and 2-player battle mode.
 * Built with React 19, Framer Motion, and Tailwind CSS 4.
 */

import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Dices, RotateCcw, History, Settings, Info, Volume2, VolumeX } from 'lucide-react';

type DiceValue = 1 | 2 | 3 | 4 | 5 | 6;

interface RollResult {
  id: string;
  values: DiceValue[];
  timestamp: number;
}

const DiceFace = ({ value }: { value: DiceValue }) => {
  const renderDots = () => {
    const dots = Array.from({ length: value });
    return (
      <div className={`dots-${value} w-full h-full p-4`}>
        {dots.map((_, i) => (
          <div key={i} className="dot" />
        ))}
      </div>
    );
  };

  return <div className={`dice-face face-${value}`}>{renderDots()}</div>;
};

interface DiceProps {
  value: DiceValue;
  rolling: boolean;
}

const Dice: React.FC<DiceProps> = ({ value, rolling }) => {
  const getRotation = (val: DiceValue) => {
    switch (val) {
      case 1: return { rotateX: 0, rotateY: 0 };
      case 2: return { rotateX: 0, rotateY: 180 };
      case 3: return { rotateX: 0, rotateY: -90 };
      case 4: return { rotateX: 0, rotateY: 90 };
      case 5: return { rotateX: -90, rotateY: 0 };
      case 6: return { rotateX: 90, rotateY: 0 };
      default: return { rotateX: 0, rotateY: 0 };
    }
  };

  return (
    <div className="dice-container w-32 h-32 flex items-center justify-center">
      <motion.div
        className="dice"
        animate={rolling ? {
          rotateX: [0, 360, 720, 1080],
          rotateY: [0, 720, 360, 1440],
          scale: [1, 1.2, 0.8, 1],
        } : getRotation(value)}
        transition={rolling ? {
          duration: 0.6,
          ease: "easeInOut",
          repeat: Infinity,
        } : {
          type: "spring",
          stiffness: 260,
          damping: 20
        }}
      >
        <DiceFace value={1} />
        <DiceFace value={2} />
        <DiceFace value={3} />
        <DiceFace value={4} />
        <DiceFace value={5} />
        <DiceFace value={6} />
      </motion.div>
    </div>
  );
};

export default function App() {
  const [diceCount, setDiceCount] = useState<1 | 2>(2);
  const [values, setValues] = useState<DiceValue[]>([1, 1]);
  const [rolling, setRolling] = useState(false);
  const [history, setHistory] = useState<RollResult[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showHistory, setShowHistory] = useState(false);
  const [showRules, setShowRules] = useState(false);

  // 2-Player Battle Mode State
  const [isBattleMode, setIsBattleMode] = useState(false);
  const [scores, setScores] = useState<[number, number]>([0, 0]);
  const [currentPlayer, setCurrentPlayer] = useState<0 | 1>(0);
  const [winner, setWinner] = useState<0 | 1 | null>(null);

  const WINNING_SCORE = 50;

  // Main roll logic - handles both single and battle mode
  const rollDice = useCallback(() => {
    if (rolling || winner !== null) return;
    
    setRolling(true);
    
    // Simulate rolling time for visual effect
    setTimeout(() => {
      const newValues = Array.from({ length: diceCount }, () => 
        (Math.floor(Math.random() * 6) + 1) as DiceValue
      );
      setValues(newValues);
      setRolling(false);
      
      const turnTotal = newValues.reduce((a, b) => a + b, 0);

      // Update Battle Mode Logic
      if (isBattleMode) {
        setScores(prev => {
          const newScores = [...prev] as [number, number];
          newScores[currentPlayer] += turnTotal;
          
          if (newScores[currentPlayer] >= WINNING_SCORE) {
            setWinner(currentPlayer);
          }
          return newScores;
        });
        
        if (winner === null) {
          setCurrentPlayer(prev => (prev === 0 ? 1 : 0));
        }
      }
      
      const result: RollResult = {
        id: Math.random().toString(36).substr(2, 9),
        values: newValues,
        timestamp: Date.now(),
      };
      setHistory(prev => [result, ...prev].slice(0, 20));
    }, 800);
  }, [diceCount, rolling, isBattleMode, currentPlayer, winner]);

  // Reset game state to initial values
  const resetGame = () => {
    setValues(Array(diceCount).fill(1));
    setHistory([]);
    setScores([0, 0]);
    setCurrentPlayer(0);
    setWinner(null);
  };

  // Toggle between single play and 2-player battle
  const toggleBattleMode = () => {
    setIsBattleMode(!isBattleMode);
    resetGame();
  };

  const total = values.reduce((a, b) => a + b, 0);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-8">
      {/* Winner Overlay */}
      <AnimatePresence>
        {winner !== null && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl p-6"
          >
            <motion.div 
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-hardware-card border border-neon-green/30 p-12 rounded-[40px] text-center max-w-sm w-full shadow-[0_0_50px_rgba(0,255,0,0.1)]"
            >
              <div className="w-20 h-20 bg-neon-green/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Dices className="text-neon-green w-10 h-10" />
              </div>
              <h2 className="font-display text-4xl uppercase tracking-tighter mb-2">Victory!</h2>
              <p className="text-white/60 font-mono text-sm uppercase tracking-widest mb-8">
                Player {winner + 1} has conquered the board
              </p>
              <div className="bg-hardware-bg border border-hardware-border rounded-2xl p-6 mb-8">
                <span className="text-[10px] uppercase tracking-widest text-white/30 block mb-1">Final Score</span>
                <span className="text-5xl font-display text-neon-green">{scores[winner]}</span>
              </div>
              <button 
                onClick={resetGame}
                className="w-full py-4 bg-neon-green text-black font-display uppercase tracking-widest rounded-xl hover:bg-neon-green/90 transition-colors"
              >
                Play Again
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="w-full max-w-md flex justify-between items-center mb-8">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-neon-green/10 border border-neon-green/30 rounded-lg flex items-center justify-center">
            <Dices className="text-neon-green w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl tracking-wider uppercase text-white/90">
            Neon Dice
          </h1>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowRules(!showRules)}
            className={`p-2 rounded-lg border border-hardware-border transition-colors ${showRules ? 'bg-white/10 border-white/30' : 'bg-hardware-card hover:border-white/20'}`}
          >
            <Info size={20} />
          </button>
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className={`p-2 rounded-lg border border-hardware-border transition-colors ${showHistory ? 'bg-neon-green/20 border-neon-green/50' : 'bg-hardware-card hover:border-white/20'}`}
          >
            <History size={20} />
          </button>
        </div>
      </header>

      <main className="w-full max-w-md flex flex-col items-center gap-8">
        {/* Battle Mode Scoreboard */}
        <AnimatePresence>
          {isBattleMode && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full grid grid-cols-2 gap-4"
            >
              {[0, 1].map((p) => (
                <div 
                  key={p}
                  className={`relative p-4 rounded-2xl border transition-all duration-500 ${currentPlayer === p ? 'bg-neon-green/5 border-neon-green/40 shadow-[0_0_20px_rgba(0,255,0,0.05)]' : 'bg-hardware-card border-hardware-border opacity-60'}`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] uppercase tracking-widest font-mono text-white/40">Player {p + 1}</span>
                    {currentPlayer === p && (
                      <motion.div 
                        layoutId="active-indicator"
                        className="w-2 h-2 bg-neon-green rounded-full shadow-[0_0_8px_#00FF00]" 
                      />
                    )}
                  </div>
                  <div className="text-3xl font-display">{scores[p]}</div>
                  <div className="w-full h-1 bg-white/5 rounded-full mt-3 overflow-hidden">
                    <motion.div 
                      className="h-full bg-neon-green"
                      animate={{ width: `${Math.min((scores[p] / WINNING_SCORE) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Rules Panel */}
        <AnimatePresence>
          {showRules && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="w-full bg-hardware-card border border-hardware-border rounded-2xl p-6 mb-4"
            >
              <h3 className="font-display text-lg uppercase tracking-widest mb-4 flex items-center gap-2">
                <Info size={16} className="text-neon-green" /> Game Rules
              </h3>
              <ul className="space-y-3 text-sm text-white/60 font-mono">
                <li className="flex gap-3">
                  <span className="text-neon-green">01</span>
                  <span>Race to {WINNING_SCORE} points to win the battle.</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-neon-green">02</span>
                  <span>Players take turns rolling 2 dice.</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-neon-green">03</span>
                  <span>The sum of your roll is added to your total score.</span>
                </li>
              </ul>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dice Display Area */}
        <div className="relative w-full aspect-square bg-hardware-card/50 border border-hardware-border rounded-3xl flex items-center justify-center gap-8 overflow-hidden">
          <div className="absolute inset-0 opacity-5 pointer-events-none" 
               style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
          
          {values.slice(0, diceCount).map((val: DiceValue, idx: number) => (
            <Dice key={idx} value={val} rolling={rolling} />
          ))}

          <AnimatePresence>
            {!rolling && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute bottom-6 px-6 py-2 bg-hardware-bg/80 backdrop-blur-md border border-hardware-border rounded-full"
              >
                <span className="text-xs uppercase tracking-widest text-white/40 font-mono mr-3">Roll Total</span>
                <span className="text-2xl font-display text-neon-green">{total}</span>
              </motion.div>
            )}
          </AnimatePresence>
          
          {isBattleMode && !rolling && (
            <div className="absolute top-6 px-4 py-1 bg-neon-green/10 border border-neon-green/20 rounded-full">
              <span className="text-[10px] uppercase tracking-widest text-neon-green font-mono">Player {currentPlayer + 1}'s Turn</span>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="w-full grid grid-cols-1 gap-4">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={rollDice}
            disabled={rolling || winner !== null}
            className={`w-full py-6 rounded-2xl font-display text-2xl tracking-widest uppercase transition-all shadow-lg
              ${rolling || winner !== null
                ? 'bg-hardware-border text-white/20 cursor-not-allowed' 
                : 'bg-neon-green text-black hover:bg-neon-green/90 shadow-neon-green/20'}`}
          >
            {rolling ? 'Rolling...' : winner !== null ? 'Game Over' : 'Roll Dice'}
          </motion.button>

          <div className="flex gap-4">
            <button
              onClick={toggleBattleMode}
              className={`flex-1 py-4 rounded-2xl border font-mono text-[10px] uppercase tracking-widest transition-all ${isBattleMode ? 'bg-neon-green/20 border-neon-green/50 text-neon-green' : 'bg-hardware-card border-hardware-border text-white/40 hover:text-white'}`}
            >
              {isBattleMode ? 'Battle Mode: ON' : 'Enable Battle Mode'}
            </button>
            
            <button
              onClick={resetGame}
              className="p-4 bg-hardware-card border border-hardware-border rounded-2xl hover:border-neon-red/50 transition-all group"
            >
              <RotateCcw className="text-white/40 group-hover:text-neon-red transition-colors" />
            </button>
          </div>
        </div>

        {/* History Panel */}
        <AnimatePresence>
          {showHistory && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="w-full bg-hardware-card border border-hardware-border rounded-2xl overflow-hidden"
            >
              <div className="p-4 border-bottom border-hardware-border flex justify-between items-center bg-white/5">
                <span className="text-xs uppercase tracking-widest text-white/60 font-mono">Roll History</span>
                <button onClick={() => setHistory([])} className="text-[10px] uppercase tracking-tighter text-white/30 hover:text-neon-red">Clear</button>
              </div>
              <div className="max-h-48 overflow-y-auto p-2 space-y-1">
                {history.length === 0 ? (
                  <div className="py-8 text-center text-white/20 text-xs uppercase tracking-widest font-mono">No rolls yet</div>
                ) : (
                  history.map((roll) => (
                    <div key={roll.id} className="flex items-center justify-between p-3 rounded-lg bg-hardware-bg/50 border border-white/5">
                      <div className="flex gap-2">
                        {roll.values.map((v, i) => (
                          <span key={i} className="w-6 h-6 rounded bg-white/10 flex items-center justify-center text-xs font-mono">{v}</span>
                        ))}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-display text-neon-green">{roll.values.reduce((a, b) => a + b, 0)}</span>
                        <span className="text-[10px] font-mono text-white/20">
                          {new Date(roll.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-12 text-center">
        <p className="text-[10px] uppercase tracking-[0.3em] text-white/20 font-mono">
          Precision Hardware Interface v1.1.0
        </p>
      </footer>
    </div>
  );
}
