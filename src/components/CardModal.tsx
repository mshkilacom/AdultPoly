import React from 'react';
import { GameCard } from '../constants';
import { HelpCircle, Gift, DollarSign } from 'lucide-react';

interface CardModalProps {
  type: 'chance' | 'chest' | 'tax';
  card: GameCard;
  onClose: () => void;
}

const CardModal: React.FC<CardModalProps> = ({ type, card, onClose }) => {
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl overflow-hidden max-w-sm w-full border-4 border-zinc-900 animate-in zoom-in duration-200">
        <div className={`p-6 text-center border-b-4 border-zinc-900 flex flex-col items-center gap-2 ${bgColor} text-white`}>
          <Icon size={48} />
          <h2 className="text-3xl font-black uppercase tracking-tighter leading-tight">
            {title}
          </h2>
        </div>
        <div className="p-8 bg-[#f5f5dc] text-center flex flex-col gap-6 min-h-[200px] justify-center">
          <p className="text-2xl font-bold text-zinc-800 leading-snug">
            {card.text}
          </p>
        </div>
        <div className="p-4 bg-zinc-100 border-t-4 border-zinc-900">
          <button
            onClick={onClose}
            className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-black text-xl rounded-xl shadow-md transition-colors"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
};

export default CardModal;
