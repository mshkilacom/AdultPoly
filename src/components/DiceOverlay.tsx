import React, { useState, useEffect } from 'react';
import { sound } from '../utils/sound';

const DiceFace = ({ value }: { value: number }) => {
  const dots = Array(9).fill(false);
  
  // Grid indices:
  // 0 1 2
  // 3 4 5
  // 6 7 8
  if (value === 1) {
    dots[4] = true;
  } else if (value === 2) {
    dots[0] = true;
    dots[8] = true;
  } else if (value === 3) {
    dots[0] = true;
    dots[4] = true;
    dots[8] = true;
  } else if (value === 4) {
    dots[0] = true;
    dots[2] = true;
    dots[6] = true;
    dots[8] = true;
  } else if (value === 5) {
    dots[0] = true;
    dots[2] = true;
    dots[4] = true;
    dots[6] = true;
    dots[8] = true;
  } else if (value === 6) {
    dots[0] = true;
    dots[3] = true;
    dots[6] = true;
    dots[2] = true;
    dots[5] = true;
    dots[8] = true;
  }

  return (
    <div className="w-24 h-24 md:w-32 md:h-32 bg-white rounded-2xl shadow-2xl border-b-8 border-zinc-300 grid grid-cols-3 grid-rows-3 p-3 md:p-4 gap-1">
      {dots.map((isDot, i) => (
        <div key={i} className="flex items-center justify-center">
          {isDot && <div className="w-4 h-4 md:w-6 md:h-6 bg-zinc-900 rounded-full shadow-inner" />}
        </div>
      ))}
    </div>
  );
};

interface DiceOverlayProps {
  finalValues: [number, number];
  playerName: string;
  onComplete: () => void;
}

const DiceOverlay: React.FC<DiceOverlayProps> = ({ finalValues, playerName, onComplete }) => {
  const [currentValues, setCurrentValues] = useState<[number, number]>([1, 1]);
  const [isRolling, setIsRolling] = useState(true);
  const [rotation, setRotation] = useState([0, 0]);

  useEffect(() => {
    let rollInterval: NodeJS.Timeout;
    
    if (isRolling) {
      // Rapidly change dice faces and rotation to simulate tumbling
      rollInterval = setInterval(() => {
        sound.playBlip();
        setCurrentValues([
          Math.floor(Math.random() * 6) + 1,
          Math.floor(Math.random() * 6) + 1,
        ]);
        setRotation([
          Math.floor(Math.random() * 360),
          Math.floor(Math.random() * 360),
        ]);
      }, 100);

      // Stop rolling after 1.5 seconds
      setTimeout(() => {
        clearInterval(rollInterval);
        sound.playRollComplete();
        setCurrentValues(finalValues);
        setRotation([0, 0]); // Reset rotation so they land straight
        setIsRolling(false);
        
        // Wait 2 seconds to show final result before dismissing
        setTimeout(() => {
          onComplete();
        }, 2000);
      }, 1500);
    }

    return () => clearInterval(rollInterval);
  }, [finalValues, isRolling, onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm transition-opacity duration-300">
      <div className="flex flex-col items-center gap-12">
        <h2 className="text-4xl md:text-6xl font-black text-white drop-shadow-2xl text-center tracking-tight">
          {isRolling ? `${playerName} is rolling...` : `${playerName} rolled a ${finalValues[0] + finalValues[1]}!`}
        </h2>
        <div className="flex gap-8 md:gap-16">
          <div 
            className={`transition-all duration-100 ${isRolling ? 'scale-110' : 'scale-100'}`}
            style={{ transform: isRolling ? `rotate(${rotation[0]}deg)` : 'rotate(0deg)' }}
          >
             <DiceFace value={currentValues[0]} />
          </div>
          <div 
            className={`transition-all duration-100 ${isRolling ? 'scale-110' : 'scale-100'}`}
            style={{ transform: isRolling ? `rotate(${rotation[1]}deg)` : 'rotate(0deg)' }}
          >
             <DiceFace value={currentValues[1]} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DiceOverlay;
