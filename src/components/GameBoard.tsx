import React from 'react';
import { HelpCircle, Gift } from 'lucide-react';
import { Player, OwnedProperty } from '../types';
import { spaces } from '../constants';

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
}

const GameBoard: React.FC<GameBoardProps> = ({ players, ownedProperties }) => {
  return (
    <div className="w-full max-w-[1400px] aspect-square bg-[#a8f0c6] p-2 md:p-4 rounded-xl shadow-2xl border-4 border-zinc-800 flex items-center justify-center">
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
          <div className="absolute top-16 left-16 w-48 h-32 bg-orange-400 border-4 border-dashed border-orange-600 rounded-xl flex items-center justify-center rotate-45 shadow-lg opacity-80">
            <span className="text-4xl font-black text-orange-800 tracking-widest">?</span>
          </div>

          {/* Community Chest Deck Placeholder */}
          <div className="absolute bottom-16 right-16 w-48 h-32 bg-purple-500 border-4 border-dashed border-purple-700 rounded-xl flex items-center justify-center rotate-45 shadow-lg opacity-80">
            <Gift size={48} className="text-purple-900" />
          </div>

          {/* Logo */}
          <div className="text-center z-10 bg-[#a8f0c6]/80 p-8 rounded-3xl backdrop-blur-sm border-4 border-black/10">
            <h2 className="text-4xl md:text-6xl font-black text-black tracking-widest uppercase mb-2">
              Couple
            </h2>
            <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase">
              <span className="text-red-600">Adult</span>
              <span className="text-black">opoly</span>
            </h1>
          </div>
        </div>

        {/* Board Spaces */}
        {spaces.map((space, index) => {
          const isCorner = space.type === 'corner';
          const rotation = getRotationClass(index);
          const playersOnSpace = players.filter(p => p.position === index);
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
                  {playersOnSpace.map(player => (
                    <div 
                      key={player.id}
                      className="w-4 h-4 md:w-6 md:h-6 rounded-full border-2 border-white shadow-md transform transition-transform"
                      style={{ backgroundColor: player.color }}
                      title={player.name}
                    />
                  ))}
                </div>
              )}

              {/* Space Content */}
              <div className={getContentContainerStyle(index, space.type === 'property')}>
                <div className={`flex flex-col items-center justify-center text-center ${rotation} min-w-max`}>
                  {space.icon && <div className="mb-1 text-black">{space.icon}</div>}
                  
                  <span className={`font-bold text-black leading-tight ${isCorner ? 'text-xl md:text-3xl' : 'text-[10px] md:text-sm'}`}>
                    {space.name}
                  </span>
                  
                  {space.action && (
                    <span className="text-[9px] md:text-xs text-zinc-700 mt-1 font-semibold">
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
