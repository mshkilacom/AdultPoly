import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Save, Download, Trash2, X, Plus } from 'lucide-react';

export interface SaveSlot {
  id: number;
  name: string;
  created_at: string;
}

interface SaveGameModalProps {
  onClose: () => void;
  onLoad: () => void;
}

const SaveGameModal: React.FC<SaveGameModalProps> = ({ onClose, onLoad }) => {
  const [saves, setSaves] = useState<SaveSlot[]>([]);
  const [newSaveName, setNewSaveName] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchSaves();
  }, []);

  const fetchSaves = async () => {
    try {
      const res = await fetch('/api/saves');
      const data = await res.json();
      setSaves(data);
    } catch (error) {
      console.error("Failed to fetch saves:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSaveName.trim()) return;

    try {
      await fetch('/api/saves', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newSaveName.trim() })
      });
      setNewSaveName('');
      fetchSaves();
    } catch (error) {
      console.error("Failed to save game:", error);
    }
  };

  const handleLoad = async (id: number) => {
    if (!confirm("Are you sure you want to load this game? Your current progress will be lost.")) return;
    
    try {
      await fetch(`/api/saves/${id}/load`, { method: 'POST' });
      onLoad();
      onClose();
    } catch (error) {
      console.error("Failed to load game:", error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this save?")) return;
    
    try {
      await fetch(`/api/saves/${id}`, { method: 'DELETE' });
      fetchSaves();
    } catch (error) {
      console.error("Failed to delete save:", error);
    }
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
        className="bg-zinc-900 rounded-2xl shadow-2xl overflow-hidden max-w-md w-full border-4 border-zinc-700 flex flex-col max-h-[80vh]"
      >
        <div className="p-6 text-center border-b-4 border-zinc-800 bg-zinc-800 text-white relative">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-zinc-400 hover:text-white transition-colors"
          >
            <X size={24} />
          </button>
          <div className="flex justify-center mb-2">
            <Save size={40} className="text-emerald-500" />
          </div>
          <h2 className="text-2xl font-black uppercase tracking-tighter">
            Save / Load Game
          </h2>
        </div>
        
        <div className="p-6 bg-zinc-900 flex-1 overflow-y-auto flex flex-col gap-6">
          <form onSubmit={handleSave} className="flex gap-2">
            <input
              type="text"
              value={newSaveName}
              onChange={(e) => setNewSaveName(e.target.value)}
              placeholder="New save name..."
              className="flex-1 bg-zinc-800 border-2 border-zinc-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-emerald-500 transition-colors"
              maxLength={30}
            />
            <button
              type="submit"
              disabled={!newSaveName.trim()}
              className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-xl font-bold transition-colors flex items-center justify-center"
            >
              <Plus size={20} />
            </button>
          </form>

          <div className="flex flex-col gap-3">
            <h3 className="text-sm text-zinc-400 uppercase tracking-widest font-bold">Saved Games</h3>
            
            {isLoading ? (
              <div className="text-center text-zinc-500 py-4">Loading...</div>
            ) : saves.length === 0 ? (
              <div className="text-center text-zinc-500 py-8 border-2 border-dashed border-zinc-800 rounded-xl">
                No saved games yet
              </div>
            ) : (
              saves.map(save => (
                <div key={save.id} className="bg-zinc-800 border border-zinc-700 rounded-xl p-4 flex items-center justify-between group">
                  <div className="flex flex-col overflow-hidden">
                    <span className="text-white font-bold truncate">{save.name}</span>
                    <span className="text-xs text-zinc-500">
                      {new Date(save.created_at).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex gap-2 ml-4 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleLoad(save.id)}
                      className="p-2 bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 rounded-lg transition-colors"
                      title="Load Game"
                    >
                      <Download size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(save.id)}
                      className="p-2 bg-rose-600/20 hover:bg-rose-600/40 text-rose-400 rounded-lg transition-colors"
                      title="Delete Save"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default SaveGameModal;
