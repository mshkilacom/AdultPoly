import React, { useEffect, useState } from 'react';
import { GameCard } from '../constants';
import { HelpCircle, Gift, DollarSign, Music, EyeOff } from 'lucide-react';
import { motion } from 'motion/react';
import { sound } from '../utils/sound';

interface CardModalProps {
  type: 'chance' | 'chest' | 'tax';
  card: GameCard;
  onClose: () => void;
}

const CardModal: React.FC<CardModalProps> = ({ type, card, onClose }) => {
  const [interactionState, setInteractionState] = useState<'idle' | 'prompting' | 'completed'>('idle');

  const isChance = type === 'chance';
  const isChest = type === 'chest';
  const isTax = type === 'tax';

  let title = 'Chance';
  let bgColor = 'bg-orange-500';
  let Icon = HelpCircle;

  if (isChest) {
    title = 'Community Chest';
    bgColor = 'bg-blue-500';
    Icon = Gift;
  } else if (isTax) {
    title = 'Tax';
    bgColor = 'bg-zinc-800';
    Icon = DollarSign;
  }

  const isStriptease = card.text.toLowerCase().includes('striptease') || card.text.toLowerCase().includes('strip game');
  const isBlindfold = card.text.toLowerCase().includes('blindfold');
  const isMassage = card.text.toLowerCase().includes('massage');
  const isWhisper = card.text.toLowerCase().includes('whisper');
  const isSensual = card.action === 'sensual';

  useEffect(() => {
    if (isStriptease) {
      sound.playStriptease();
    }
    if (isBlindfold || isMassage || isWhisper) {
      setInteractionState('prompting');
    }
  }, [isStriptease, isBlindfold, isMassage, isWhisper]);

  const getPromptText = () => {
    if (isBlindfold) return "Please instruct your partner to close their eyes or use a blindfold, then confirm below.";
    if (isMassage) return "Get the massage oil ready and prepare your partner. Confirm when ready to begin.";
    if (isWhisper) return "Think of a secret fantasy or instruction. Confirm when you are ready to whisper it.";
    return "Please confirm when you are ready to proceed with this action.";
  };

  const getButtonText = () => {
    if (isBlindfold) return "Partner is Blindfolded";
    if (isMassage) return "Ready to Massage";
    if (isWhisper) return "Ready to Whisper";
    return "Ready";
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
        className="bg-white rounded-2xl shadow-2xl overflow-hidden max-w-sm w-full border-4 border-zinc-900"
      >
        <div className={`p-6 text-center border-b-4 border-zinc-900 flex flex-col items-center gap-2 ${isSensual ? 'bg-rose-600' : bgColor} text-white relative overflow-hidden`}>
          {isStriptease && (
            <motion.div 
              animate={{ opacity: [0.2, 0.8, 0.2], scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute inset-0 bg-pink-500/30 pointer-events-none"
            />
          )}
          <Icon size={48} className="relative z-10" />
          <h2 className="text-3xl font-black uppercase tracking-tighter leading-tight relative z-10">
            {isSensual ? 'Sensual Action' : title}
          </h2>
        </div>
        <div className="p-8 bg-[#f5f5dc] text-center flex flex-col gap-6 min-h-[200px] justify-center relative">
          <p className="text-xl font-bold text-zinc-800 leading-snug">
            {card.text}
          </p>

          {isStriptease && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex items-center justify-center gap-2 text-pink-600 font-bold bg-pink-100 p-3 rounded-xl border-2 border-pink-200"
            >
              <Music size={20} className="animate-bounce" />
              <span>Sensual music playing...</span>
            </motion.div>
          )}

          {interactionState === 'prompting' && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-4 flex flex-col gap-3"
            >
              <div className="flex items-center justify-center gap-2 text-indigo-600 font-bold bg-indigo-100 p-3 rounded-xl border-2 border-indigo-200">
                <EyeOff size={20} />
                <span>Action Required!</span>
              </div>
              <p className="text-sm font-medium text-zinc-600">
                {getPromptText()}
              </p>
              <button
                onClick={() => setInteractionState('completed')}
                className="py-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg transition-colors shadow-md"
              >
                {getButtonText()}
              </button>
            </motion.div>
          )}

          {interactionState === 'completed' && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-4 flex items-center justify-center gap-2 text-emerald-600 font-bold bg-emerald-100 p-3 rounded-xl border-2 border-emerald-200"
            >
              <span>Ready to proceed!</span>
            </motion.div>
          )}
        </div>
        <div className="p-4 bg-zinc-100 border-t-4 border-zinc-900">
          <button
            onClick={onClose}
            disabled={interactionState === 'prompting'}
            className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 disabled:bg-zinc-400 disabled:cursor-not-allowed text-white font-black text-xl rounded-xl shadow-md transition-colors"
          >
            Continue
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default CardModal;
