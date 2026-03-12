import React, { useState, useEffect } from 'react';
import { HelpCircle, Gift, UserPlus, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { Player, OwnedProperty } from '../types';
import { spaces } from '../constants';
import { sound } from '../utils/sound';

const getGridStyle = (index: number) => {
  if (index === 0) return { gridColumn: 11, gridRow: 11 };
  if (index < 10) return { gridColumn: 11 - index, gridRow: 11 };
  if (index === 10) return { gridColumn: 1, gridRow: 11 };
  if (index < 20) return { gridColumn: 1, gridRow: 11 - (index - 10) };
  if (index === 20) return { gridColumn: 1, gridRow: 1 };
  if (index < 30) return { gridColumn: 1 + (index - 20), gridRow: 1 };
  if (index === 30) return { gridColumn: 11, gridRow: 1 };
  if (index < 40) return { gridColumn: 11, gridRow: 1 + (index - 30) };
  return {};
};

const getRotationClass = (index: number) => {
  if (index === 0 || index === 10 || index === 20 || index === 30) return '';
  if (index < 10) return '';
  if (index < 20) return '-rotate-90';
  if (index < 30) return 'rotate-180';
  if (index < 40) return 'rotate-90';
  return '';
};

const getPropertyHeaderStyle = (index: number, color: string) => {
  if (index < 10) return `absolute top-0 left-0 right-0 h-[22%] border-b-2 border-black ${color}`;
  if (index < 20) return `absolute top-0 bottom-0 right-0 w-[22%] border-l-2 border-black ${color}`;
  if (index < 30) return `absolute bottom-0 left-0 right-0 h-[22%] border-t-2 border-black ${color}`;
  if (index < 40) return `absolute top-0 bottom-0 left-0 w-[22%] border-r-2 border-black ${color}`;
  return '';
};

const getContentContainerStyle = (index: number, isProperty: boolean) => {
  if (!isProperty) return 'absolute inset-0 flex items-center justify-center p-1';
  if (index < 10) return 'absolute top-[22%] bottom-0 left-0 right-0 flex items-center justify-center p-1';
  if (index < 20) return 'absolute top-0 bottom-0 left-0 right-[22%] flex items-center justify-center p-1';
  if (index < 30) return 'absolute top-0 bottom-[22%] left-0 right-0 flex items-center justify-center p-1';
  if (index < 40) return 'absolute top-0 bottom-0 left-[22%] right-0 flex items-center justify-center p-1';
  return 'absolute inset-0 flex items-center justify-center p-1';
};

interface GameBoardProps {
  players: Player[];
  ownedProperties: OwnedProperty[];
  onAddPlayer: () => void;
  onReset: () => void;
  onSaveGame?: () => void;
  onMovementComplete?: () => void;
}

const GameBoard: React.FC<GameBoardProps> = ({ players, ownedProperties, onAddPlayer, onReset, onSaveGame, onMovementComplete }) => {
  const [displayPositions, setDisplayPositions] = useState<Record<number, number>>({});
  const onMovementCompleteRef = React.useRef(onMovementComplete);

  useEffect(() => {
    onMovementCompleteRef.current = onMovementComplete;
  }, [onMovementComplete]);

  useEffect(() => {
    setDisplayPositions(prev => {
      const next = { ...prev };
      let changed = false;
      players.forEach(p => {
        if (next[p.id] === undefined) {
          next[p.id] = p.position;
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [players]);

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    
    const moveNext = () => {
      let moved = false;
      setDisplayPositions(prev => {
        const next = { ...prev };
        players.forEach(p => {
          if (next[p.id] !== undefined && next[p.id] !== p.position) {
            let diff = p.position - next[p.id];
            if (diff < 0) diff += 40;
            
            if (diff > 0) {
              if (diff > 20 && p.position < next[p.id]) {
                next[p.id] = (next[p.id] - 1 + 40) % 40;
              } else {
                next[p.id] = (next[p.id] + 1) % 40;
              }
              moved = true;
            }
          }
        });
        return next;
      });

      if (moved) {
        sound.playMove();
        timeout = setTimeout(moveNext, 250);
      }
    };

    const needsMove = players.some(p => displayPositions[p.id] !== undefined && displayPositions[p.id] !== p.position);
    if (needsMove) {
      timeout = setTimeout(moveNext, 250);
    } else {
      timeout = setTimeout(() => {
        if (onMovementCompleteRef.current) {
          onMovementCompleteRef.current();
        }
      }, 500);
    }

    return () => clearTimeout(timeout);
  }, [players, displayPositions]);

  return (
    <div className="w-full max-w-[1200px] aspect-square bg-[#a8f0c6] p-2 md:p-4 rounded-xl shadow-2xl border-4 border-zinc-800 flex items-center justify-center">
      <div 
        className="w-full h-full grid border-2 border-black bg-[#a8f0c6]"
        style={{
          gridTemplateColumns: '1.5fr repeat(9, 1fr) 1.5fr',
          gridTemplateRows: '1.5fr repeat(9, 1fr) 1.5fr',
        }}
      >
        {/* Center Area */}
        <div 
          className="col-start-2 col-end-11 row-start-2 row-end-11 bg-[#a8f0c6] relative flex flex-col items-center justify-center overflow-hidden"
        >
          {/* Chance Deck Placeholder */}
          <div className="absolute top-16 left-16 w-32 h-24 md:w-48 md:h-32 bg-orange-400 border-4 border-dashed border-orange-600 rounded-xl flex items-center justify-center rotate-45 shadow-lg opacity-80">
            <span className="text-4xl font-black text-orange-800 tracking-widest">?</span>
          </div>

          {/* Community Chest Deck Placeholder */}
          <div className="absolute bottom-16 right-16 w-32 h-24 md:w-48 md:h-32 bg-purple-500 border-4 border-dashed border-purple-700 rounded-xl flex items-center justify-center rotate-45 shadow-lg opacity-80">
            <Gift size={48} className="text-purple-900" />
          </div>

          {/* Center Buttons */}
          <div className="z-10 flex flex-col gap-6 bg-[#a8f0c6]/90 p-8 rounded-3xl backdrop-blur-md border-4 border-black/10 shadow-2xl">
            <button 
              onClick={onAddPlayer}
              className="px-8 py-4 bg-zinc-900 hover:bg-zinc-800 text-white rounded-2xl font-black text-2xl border-2 border-zinc-700 transition-all hover:scale-105 flex items-center justify-center gap-3 shadow-xl"
            >
              <UserPlus size={28} />
              Add Player
            </button>
            <button 
              onClick={onReset}
              className="px-8 py-4 bg-red-600 hover:bg-red-500 text-white rounded-2xl font-black text-2xl border-2 border-red-400 transition-all hover:scale-105 flex items-center justify-center gap-3 shadow-xl"
            >
              <RotateCcw size={28} />
              Reset Game
            </button>
            {onSaveGame && (
              <button 
                onClick={onSaveGame}
                className="px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-black text-2xl border-2 border-emerald-400 transition-all hover:scale-105 flex items-center justify-center gap-3 shadow-xl"
              >
                <span className="text-2xl">💾</span>
                Save Game
              </button>
            )}
          </div>
        </div>

        {/* Board Spaces */}
        {spaces.map((space, index) => {
          const isCorner = space.type === 'corner';
          const rotation = getRotationClass(index);
          const playersOnSpace = players.filter(p => {
            const pos = displayPositions[p.id] !== undefined ? displayPositions[p.id] : p.position;
            return pos === index;
          });
          const ownership = ownedProperties.find(op => op.space_index === index);
          const owner = ownership ? players.find(p => p.id === ownership.owner_id) : null;
          
          return (
            <div
              key={index}
              style={getGridStyle(index)}
              className={`border border-black bg-[#cceadd] flex flex-col relative ${isCorner ? 'p-2' : ''}`}
            >
              {/* Ownership Indicator */}
              {owner && (
                <div 
                  className="absolute inset-0 border-4 z-10 pointer-events-none opacity-50"
                  style={{ borderColor: owner.color }}
                />
              )}

              {/* Property Header */}
              {space.type === 'property' && space.color && (
                <div className={getPropertyHeaderStyle(index, space.color)} />
              )}

              {/* Player Tokens */}
              {playersOnSpace.length > 0 && (
                <div className="absolute inset-0 z-20 flex flex-wrap items-center justify-center gap-1 p-1 pointer-events-none">
                  {playersOnSpace.map(player => {
                    const avatar = player.avatar || (players.findIndex(p => p.id === player.id) % 2 === 0 ? '👨' : '👩');
                    return (
                      <motion.div 
                        layout
                        layoutId={`player-${player.id}`}
                        transition={{ type: "spring", stiffness: 300, damping: 25 }}
                        key={player.id}
                        className="w-8 h-8 md:w-12 md:h-12 rounded-full border-2 md:border-4 shadow-xl flex items-center justify-center text-xl md:text-2xl bg-white/90 backdrop-blur-sm pointer-events-auto overflow-hidden"
                        style={{ borderColor: player.color, boxShadow: `0 4px 10px ${player.color}80` }}
                        title={player.name}
                      >
                        {avatar !== '👨' && avatar !== '👩' ? (
                          <img src={avatar} alt={player.name} className="w-full h-full object-cover" />
                        ) : (
                          avatar
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              )}

              {/* Space Content */}
              <div className={getContentContainerStyle(index, space.type === 'property')}>
                <div className={`flex flex-col items-center justify-center text-center ${rotation} w-full h-full`}>
                  {space.icon && <div className="mb-1 text-black">{space.icon}</div>}
                  
                  <span className={`font-bold text-black leading-tight break-words whitespace-normal px-1 w-full ${isCorner ? 'text-xl md:text-3xl' : 'text-[10px] md:text-sm'}`}>
                    {space.name}
                  </span>
                  
                  {space.action && (
                    <span className="text-[9px] md:text-xs text-zinc-700 mt-1 font-semibold break-words whitespace-normal px-1 w-full">
                      {space.action}
                    </span>
                  )}
                  
                  {space.price && (
                    <span className="text-[10px] md:text-sm font-black text-black mt-1">
                      ${space.price}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default GameBoard;
