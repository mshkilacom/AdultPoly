import React, { useState, useRef, useEffect } from 'react';
import { Player } from '../types';
import { motion } from 'motion/react';
import { Ticket, PenTool, X, Check } from 'lucide-react';

interface GoldenTicketModalProps {
  player: Player;
  opponents: Player[];
  onComplete: (buyerId: number | null) => void;
  onCancel: () => void;
}

const GoldenTicketModal: React.FC<GoldenTicketModalProps> = ({ player, opponents, onComplete, onCancel }) => {
  const [step, setStep] = useState<'select' | 'sign' | 'offer'>('select');
  const [selectedOpponent, setSelectedOpponent] = useState<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);

  useEffect(() => {
    if (step === 'sign' && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#18181b'; // zinc-900
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
  }, [step]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.beginPath();
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let x, y;
    if ('touches' in e) {
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }

    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#eab308'; // yellow-500

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
    setHasSignature(true);
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#18181b';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        setHasSignature(false);
      }
    }
  };

  const handleSignComplete = () => {
    if (hasSignature) {
      setStep('offer');
    }
  };

  const handleAccept = () => {
    onComplete(selectedOpponent);
  };

  const handleReject = () => {
    alert("They rejected your Golden Ticket!");
    onComplete(null);
  };

  const targetOpponent = opponents.find(o => o.id === selectedOpponent);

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
        className="bg-zinc-900 rounded-2xl shadow-2xl overflow-hidden max-w-md w-full border-4 border-yellow-600"
      >
        <div className="p-6 text-center border-b-4 border-yellow-600/30 bg-gradient-to-b from-yellow-900/40 to-zinc-900 text-white relative">
          <button 
            onClick={onCancel}
            className="absolute top-4 right-4 text-zinc-400 hover:text-white transition-colors"
          >
            <X size={24} />
          </button>
          <div className="flex justify-center mb-2">
            <Ticket size={48} className="text-yellow-500" />
          </div>
          <h2 className="text-3xl font-black uppercase tracking-tighter text-yellow-500">
            Golden Ticket
          </h2>
          <p className="text-yellow-200/70 text-sm mt-1 font-medium">
            Ultimate Surrender Note
          </p>
        </div>
        
        <div className="p-6 bg-zinc-900 text-center flex flex-col gap-6">
          {step === 'select' && (
            <>
              <p className="text-zinc-300 font-medium">
                You are broke! Sell a Golden Ticket for <span className="text-emerald-400 font-bold">$500</span>.
                <br/><br/>
                <span className="text-sm text-zinc-400">
                  This grants the buyer the right to do whatever they want in bed after the game, without limitation.
                </span>
              </p>
              
              <div className="flex flex-col gap-3 mt-2">
                <p className="text-xs text-zinc-500 uppercase tracking-widest font-bold">Offer to:</p>
                {opponents.map(opp => (
                  <button
                    key={opp.id}
                    onClick={() => {
                      setSelectedOpponent(opp.id);
                      setStep('sign');
                    }}
                    disabled={opp.score < 500}
                    className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed text-white border border-zinc-700 rounded-xl font-bold transition-colors flex items-center justify-between px-4"
                  >
                    <span>{opp.name}</span>
                    <span className={opp.score >= 500 ? "text-emerald-400" : "text-rose-400"}>
                      ${opp.score}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 'sign' && (
            <>
              <p className="text-zinc-300 font-medium">
                Sign the Golden Ticket to make it official.
              </p>
              <div className="relative rounded-xl overflow-hidden border-2 border-zinc-700 bg-zinc-900">
                <canvas
                  ref={canvasRef}
                  width={350}
                  height={150}
                  onMouseDown={startDrawing}
                  onMouseUp={stopDrawing}
                  onMouseOut={stopDrawing}
                  onMouseMove={draw}
                  onTouchStart={startDrawing}
                  onTouchEnd={stopDrawing}
                  onTouchMove={draw}
                  className="w-full cursor-crosshair touch-none"
                />
                <div className="absolute bottom-2 left-4 text-zinc-600 font-mono text-xs pointer-events-none">
                  X_______________________
                </div>
                {hasSignature && (
                  <button 
                    onClick={clearSignature}
                    className="absolute top-2 right-2 p-1 bg-zinc-800 rounded-md text-zinc-400 hover:text-white"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
              
              <button
                onClick={handleSignComplete}
                disabled={!hasSignature}
                className="w-full py-4 bg-yellow-600 hover:bg-yellow-500 disabled:opacity-50 text-white rounded-xl font-bold text-xl transition-colors flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(202,138,4,0.3)]"
              >
                <PenTool size={20} />
                Sign & Offer
              </button>
            </>
          )}

          {step === 'offer' && targetOpponent && (
            <div className="flex flex-col gap-4 items-center">
              <div className="w-20 h-20 rounded-full bg-yellow-500/20 flex items-center justify-center mb-2">
                <Ticket size={40} className="text-yellow-500 animate-pulse" />
              </div>
              <h3 className="text-2xl font-bold text-white">
                {targetOpponent.name}, do you accept?
              </h3>
              <p className="text-zinc-300">
                {player.name} is offering you a Golden Ticket for <span className="text-emerald-400 font-bold">$500</span>.
              </p>
              <div className="bg-zinc-800 p-4 rounded-xl border border-yellow-600/30 w-full text-left">
                <p className="text-sm text-yellow-200/80 italic">
                  "I, {player.name}, hereby grant {targetOpponent.name} the right to do whatever they want in bed after the game, without limitation."
                </p>
              </div>
              
              <div className="flex gap-3 w-full mt-4">
                <button
                  onClick={handleAccept}
                  className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-colors flex items-center justify-center gap-2"
                >
                  <Check size={20} />
                  Accept ($500)
                </button>
                <button
                  onClick={handleReject}
                  className="flex-1 py-3 bg-zinc-700 hover:bg-zinc-600 text-white rounded-xl font-bold transition-colors flex items-center justify-center gap-2"
                >
                  <X size={20} />
                  Decline
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default GoldenTicketModal;
