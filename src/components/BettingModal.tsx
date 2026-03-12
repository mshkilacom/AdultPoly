import React, { useState } from 'react';
import { Player } from '../types';
import { motion } from 'motion/react';

interface BettingModalProps {
  player: Player;
  onBet: (type: string, amount: number) => void;
  onCancel: () => void;
}

const BettingModal: React.FC<BettingModalProps> = ({ player, onBet, onCancel }) => {
  const [betType, setBetType] = useState<string>('over7');
  const [amount, setAmount] = useState<number>(100);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount > 0 && amount <= player.score) {
      onBet(betType, amount);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="bg-zinc-900 border-4 border-zinc-800 p-8 rounded-3xl shadow-2xl w-full max-w-md"
      >
        <h2 className="text-3xl font-black text-white mb-6 text-center">Place Bet</h2>
        <p className="text-zinc-400 text-center mb-6">Bet on the next dice roll!</p>
        
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div>
            <label className="block text-zinc-400 font-bold mb-2 uppercase tracking-wider text-sm">Bet Type</label>
            <select 
              value={betType}
              onChange={(e) => setBetType(e.target.value)}
              className="w-full bg-zinc-950 border-2 border-zinc-800 rounded-xl px-4 py-3 text-white font-bold text-xl focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="over7">Over 7 (Pays 1:1)</option>
              <option value="under7">Under 7 (Pays 1:1)</option>
              <option value="exactly7">Exactly 7 (Pays 4:1)</option>
              <option value="doubles">Doubles (Pays 5:1)</option>
            </select>
          </div>

          <div>
            <label className="block text-zinc-400 font-bold mb-2 uppercase tracking-wider text-sm">Amount</label>
            <input 
              type="number" 
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              min={1}
              max={player.score}
              className="w-full bg-zinc-950 border-2 border-zinc-800 rounded-xl px-4 py-3 text-white font-bold text-xl focus:outline-none focus:border-indigo-500 transition-colors"
              required
            />
            <p className="text-sm text-zinc-500 mt-2">Max: ${player.score}</p>
          </div>

          <div className="flex gap-4 mt-4">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 py-3 rounded-xl font-bold text-lg bg-zinc-800 text-white hover:bg-zinc-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={amount <= 0 || amount > player.score}
              className="flex-1 py-3 rounded-xl font-bold text-lg bg-indigo-600 text-white hover:bg-indigo-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Place Bet
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default BettingModal;
