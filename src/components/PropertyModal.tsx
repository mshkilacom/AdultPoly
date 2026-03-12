import React from 'react';
import { Player } from '../types';
import { BoardSpace } from '../constants';
import { motion } from 'motion/react';

interface PropertyModalProps {
  space: BoardSpace;
  player: Player;
  owner?: Player;
  onBuy: () => void;
  onDrawCard: () => void;
  onClose: () => void;
}

const PropertyModal: React.FC<PropertyModalProps> = ({
  space,
  player,
  owner,
  onBuy,
  onDrawCard,
  onClose
}) => {
  const isOwned = !!owner;
  const isOwner = owner?.id === player.id;
  const rent = space.price ? Math.floor(space.price * 0.2) : 0;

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
        
        {/* Card Header */}
        <div className={`p-6 text-center border-b-4 border-zinc-900 ${space.color || 'bg-zinc-200'}`}>
          <h2 className="text-3xl font-black text-black uppercase tracking-tighter leading-tight">
            {space.name}
          </h2>
        </div>

        {/* Card Body */}
        <div className="p-6 bg-[#f5f5dc] text-center flex flex-col gap-4">
          {space.price && (
            <div className="text-xl font-bold text-zinc-800">
              Price: <span className="text-black">${space.price}</span>
            </div>
          )}
          
          {space.price && (
            <div className="text-lg font-semibold text-zinc-600">
              Rent: <span className="text-black">${rent}</span>
            </div>
          )}

          {space.action && (
            <div className="text-lg font-bold text-red-600 mt-2">
              {space.action}
            </div>
          )}

          <div className="mt-4 pt-4 border-t-2 border-zinc-300">
            {isOwned ? (
              isOwner ? (
                <p className="text-lg font-bold text-emerald-600">You own this property!</p>
              ) : (
                <div className="flex flex-col gap-2">
                  <p className="text-lg font-bold text-rose-600">
                    Owned by {owner.name}
                  </p>
                  <p className="text-md font-semibold text-zinc-700">
                    You paid ${rent} rent.
                  </p>
                  <p className="text-sm font-bold text-purple-600 mt-2 uppercase tracking-wide">
                    Or draw a card to do something sexual!
                  </p>
                </div>
              )
            ) : (
              space.price ? (
                <p className="text-lg font-bold text-indigo-600">
                  This property is unowned.
                </p>
              ) : (
                <p className="text-lg font-bold text-zinc-600">
                  Action Space
                </p>
              )
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="p-4 bg-zinc-100 border-t-4 border-zinc-900 flex flex-col gap-3">
          {!isOwned && space.price && player.score >= space.price && (
            <button
              onClick={onBuy}
              className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-white font-black text-xl rounded-xl shadow-md transition-colors"
            >
              Buy for ${space.price}
            </button>
          )}

          {isOwned && !isOwner && (
            <button
              onClick={onDrawCard}
              className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-black text-xl rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
            >
              Draw a Card 🃏
            </button>
          )}

          {(!space.price || isOwner || isOwned || (!isOwned && player.score < space.price)) && (
            <button
              onClick={onClose}
              className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-black text-xl rounded-xl shadow-md transition-colors"
            >
              Continue
            </button>
          )}
          
          {!isOwned && space.price && player.score >= space.price && (
             <button
             onClick={onClose}
             className="w-full py-2 bg-transparent hover:bg-zinc-200 text-zinc-600 font-bold text-lg rounded-xl transition-colors"
           >
             Skip
           </button>
          )}
        </div>

      </motion.div>
    </motion.div>
  );
};

export default PropertyModal;
