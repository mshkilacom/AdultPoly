import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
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

  useEffect(() => {
    let rollInterval: NodeJS.Timeout;
    
    if (isRolling) {
      // Rapidly change dice faces to simulate tumbling
      rollInterval = setInterval(() => {
        sound.playBlip();
        setCurrentValues([
          Math.floor(Math.random() * 6) + 1,
          Math.floor(Math.random() * 6) + 1,
        ]);
      }, 100);

      // Stop rolling after 1.5 seconds
      setTimeout(() => {
        clearInterval(rollInterval);
        sound.playRollComplete();
        setCurrentValues(finalValues);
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm transition-opacity duration-300" style={{ perspective: '1000px' }}>
      <div className="flex flex-col items-center gap-12">
        <h2 className="text-4xl md:text-6xl font-black text-white drop-shadow-2xl text-center tracking-tight">
          {isRolling ? `${playerName} is rolling...` : `${playerName} rolled a ${finalValues[0] + finalValues[1]}!`}
        </h2>
        <div className="flex gap-8 md:gap-16">
          <motion.div 
            animate={isRolling ? {
              rotateX: [0, 360, 720],
              rotateY: [0, 360, 720],
              rotateZ: [0, 180, 360],
              y: [0, -120, 0],
              scale: [1, 1.2, 1],
            } : {
              rotateX: [-45, 20, -10, 5, 0],
              rotateY: [45, -20, 10, -5, 0],
              rotateZ: [-20, 10, -5, 2, 0],
              y: [-80, 0, -30, 0, -10, 0],
              scale: [1.1, 1, 1.05, 1, 1.02, 1],
              boxShadow: ["0 0 0px rgba(255,255,255,0)", "0 0 60px rgba(255,255,255,0.8)", "0 0 20px rgba(255,255,255,0.4)"]
            }}
            transition={isRolling ? {
              duration: 0.6,
              repeat: Infinity,
              ease: "linear"
            } : {
              duration: 0.8,
              times: [0, 0.3, 0.5, 0.7, 0.85, 1],
              ease: "easeOut"
            }}
            style={{ transformStyle: 'preserve-3d', borderRadius: '1rem' }}
          >
             <DiceFace value={currentValues[0]} />
          </motion.div>
          
          <motion.div 
            animate={isRolling ? {
              rotateX: [720, 360, 0],
              rotateY: [0, 360, 720],
              rotateZ: [360, 180, 0],
              y: [0, -140, 0],
              scale: [1, 1.25, 1],
            } : {
              rotateX: [45, -25, 12, -6, 0],
              rotateY: [-45, 25, -12, 6, 0],
              rotateZ: [25, -12, 6, -3, 0],
              y: [-100, 0, -40, 0, -15, 0],
              scale: [1.15, 1, 1.08, 1, 1.03, 1],
              boxShadow: ["0 0 0px rgba(255,255,255,0)", "0 0 60px rgba(255,255,255,0.8)", "0 0 20px rgba(255,255,255,0.4)"]
            }}
            transition={isRolling ? {
              duration: 0.7,
              repeat: Infinity,
              ease: "linear"
            } : {
              duration: 0.9,
              times: [0, 0.3, 0.5, 0.7, 0.85, 1],
              ease: "easeOut"
            }}
            style={{ transformStyle: 'preserve-3d', borderRadius: '1rem' }}
          >
             <DiceFace value={currentValues[1]} />
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default DiceOverlay;
