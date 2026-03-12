import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';

interface AddPlayerModalProps {
  onAdd: (name: string, avatar: string) => void;
  onCancel: () => void;
}

const AddPlayerModal: React.FC<AddPlayerModalProps> = ({ onAdd, onCancel }) => {
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState<string>('👨');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onAdd(name.trim(), avatar);
    }
  };

  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      const formData = new FormData();
      formData.append('avatar', file);

      try {
        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        if (response.ok) {
          const data = await response.json();
          setAvatar(data.url);
        } else {
          console.error('Failed to upload image');
        }
      } catch (error) {
        console.error('Error uploading image:', error);
      } finally {
        setIsUploading(false);
      }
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
        <h2 className="text-3xl font-black text-white mb-6 text-center">Add New Player</h2>
        
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div>
            <label className="block text-zinc-400 font-bold mb-2 uppercase tracking-wider text-sm">Player Name</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-zinc-950 border-2 border-zinc-800 rounded-xl px-4 py-3 text-white font-bold text-xl focus:outline-none focus:border-indigo-500 transition-colors"
              placeholder="Enter name..."
              autoFocus
              required
            />
          </div>

          <div>
            <label className="block text-zinc-400 font-bold mb-2 uppercase tracking-wider text-sm">Select Token</label>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setAvatar('👨')}
                className={`flex-1 py-4 text-5xl rounded-xl border-4 transition-all flex items-center justify-center ${
                  avatar === '👨' ? 'border-indigo-500 bg-indigo-500/20 scale-105' : 'border-zinc-800 bg-zinc-950 opacity-50 hover:opacity-100'
                }`}
              >
                👨
              </button>
              <button
                type="button"
                onClick={() => setAvatar('👩')}
                className={`flex-1 py-4 text-5xl rounded-xl border-4 transition-all flex items-center justify-center ${
                  avatar === '👩' ? 'border-pink-500 bg-pink-500/20 scale-105' : 'border-zinc-800 bg-zinc-950 opacity-50 hover:opacity-100'
                }`}
              >
                👩
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className={`flex-1 py-4 rounded-xl border-4 transition-all flex items-center justify-center overflow-hidden ${
                  avatar !== '👨' && avatar !== '👩' ? 'border-emerald-500 bg-emerald-500/20 scale-105' : 'border-zinc-800 bg-zinc-950 opacity-50 hover:opacity-100'
                } ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {isUploading ? (
                  <span className="text-xl font-bold animate-pulse">...</span>
                ) : avatar !== '👨' && avatar !== '👩' ? (
                  <img src={avatar} alt="Custom avatar" className="w-12 h-12 object-cover rounded-full" />
                ) : (
                  <span className="text-3xl">📷</span>
                )}
              </button>
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleFileChange}
              />
            </div>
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
              disabled={!name.trim()}
              className="flex-1 py-3 rounded-xl font-bold text-lg bg-indigo-600 text-white hover:bg-indigo-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add Player
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default AddPlayerModal;
