import React, { useState } from 'react';
import { Player } from '../types';
import { motion } from 'motion/react';
import { Lock, Heart, DollarSign } from 'lucide-react';

interface JailModalProps {
  player: Player;
  opponents: Player[];
  onPayFine: () => void;
  onSensualAsk: (opponentId: number) => void;
  onStayInJail: () => void;
}

const JailModal: React.FC<JailModalProps> = ({ player, opponents, onPayFine, onSensualAsk, onStayInJail }) => {
  const [askingOpponent, setAskingOpponent] = useState<number | null>(null);
  const [awaitingResponse, setAwaitingResponse] = useState(false);

  const handleAsk = (opponentId: number) => {
    setAskingOpponent(opponentId);
    setAwaitingResponse(true);
  };

  const handleOpponentDecision = (agreed: boolean) => {
    if (agreed && askingOpponent) {
      onSensualAsk(askingOpponent);
    } else {
      setAwaitingResponse(false);
      setAskingOpponent(null);
      alert("They said no! You must pay the fine or try again next turn.");
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="bg-zinc-900 rounded-2xl shadow-2xl overflow-hidden max-w-md w-full border-4 border-zinc-700"
      >
        <div className="p-6 text-center border-b-4 border-zinc-800 bg-zinc-800 text-white flex flex-col items-center gap-2">
          <Lock size={48} className="text-zinc-400" />
          <h2 className="text-3xl font-black uppercase tracking-tighter leading-tight">
            You are in Jail!
          </h2>
        </div>
        
        <div className="p-8 bg-zinc-900 text-center flex flex-col gap-6">
          {!awaitingResponse ? (
            <>
              <p className="text-lg font-medium text-zinc-300">
                How would you like to get out?
              </p>
              
              <button
                onClick={onPayFine}
                disabled={player.score < 50}
                className="w-full py-4 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-white rounded-xl font-bold text-xl transition-colors flex items-center justify-center gap-2 border-2 border-zinc-700"
              >
                <DollarSign size={24} className="text-emerald-500" />
                Pay $50 Fine
              </button>

              {opponents.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm text-zinc-400 uppercase tracking-widest font-bold mb-3">Or sensually ask an opponent:</p>
                  <div className="flex flex-col gap-2">
                    {opponents.map(opp => (
                      <button
                        key={opp.id}
                        onClick={() => handleAsk(opp.id)}
                        className="w-full py-3 bg-rose-600/20 hover:bg-rose-600/40 text-rose-400 border-2 border-rose-500/50 rounded-xl font-bold transition-colors flex items-center justify-center gap-2"
                      >
                        <Heart size={20} />
                        Ask {opp.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <button
                onClick={onStayInJail}
                className="w-full py-3 mt-2 bg-transparent hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 rounded-xl font-bold transition-colors"
              >
                Stay in Jail (End Turn)
              </button>
            </>
          ) : (
            <div className="flex flex-col gap-6 items-center">
              <Heart size={64} className="text-rose-500 animate-pulse" />
              <p className="text-xl font-bold text-white">
                {opponents.find(o => o.id === askingOpponent)?.name}, will you free {player.name}?
              </p>
              <p className="text-zinc-400 text-sm">
                They must perform a sensual favor of your choosing if you agree!
              </p>
              <div className="flex gap-4 w-full mt-4">
                <button
                  onClick={() => handleOpponentDecision(true)}
                  className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-colors"
                >
                  Yes, free them
                </button>
                <button
                  onClick={() => handleOpponentDecision(false)}
                  className="flex-1 py-3 bg-zinc-700 hover:bg-zinc-600 text-white rounded-xl font-bold transition-colors"
                >
                  No, let them rot
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default JailModal;
