import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Shield, BookOpen, Heart, Dumbbell, Target, 
  TrendingUp, Wallet, Zap, Star, Brain, Coffee, 
  Camera, Music, Code, Globe, PenTool, Smile
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (label: string, iconName: string) => void;
}

const ICON_OPTIONS = [
  { name: 'Shield', icon: Shield },
  { name: 'BookOpen', icon: BookOpen },
  { name: 'Heart', icon: Heart },
  { name: 'Dumbbell', icon: Dumbbell },
  { name: 'Target', icon: Target },
  { name: 'TrendingUp', icon: TrendingUp },
  { name: 'Wallet', icon: Wallet },
  { name: 'Zap', icon: Zap },
  { name: 'Star', icon: Star },
  { name: 'Brain', icon: Brain },
  { name: 'Coffee', icon: Coffee },
  { name: 'Camera', icon: Camera },
  { name: 'Music', icon: Music },
  { name: 'Code', icon: Code },
  { name: 'Globe', icon: Globe },
  { name: 'PenTool', icon: PenTool },
  { name: 'Smile', icon: Smile },
];

export const AddCategoryModal: React.FC<Props> = ({ isOpen, onClose, onAdd }) => {
  const [label, setLabel] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('Star');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;
    onAdd(label, selectedIcon);
    setLabel('');
    setSelectedIcon('Star');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-md glass p-6 rounded-3xl border border-white/10 shadow-2xl"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-display italic">Nova Categoria</h2>
              <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-display text-white/40 uppercase tracking-widest">Nome da Categoria</label>
                <input
                  autoFocus
                  type="text"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="Ex: Criatividade, Liderança..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-secondary transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-display text-white/40 uppercase tracking-widest">Escolha um Ícone</label>
                <div className="grid grid-cols-6 gap-2 max-h-40 overflow-y-auto p-2 bg-white/5 rounded-xl border border-white/5">
                  {ICON_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.name}
                        type="button"
                        onClick={() => setSelectedIcon(opt.name)}
                        className={`p-3 rounded-lg border transition-all flex items-center justify-center ${
                          selectedIcon === opt.name 
                            ? 'bg-secondary/20 border-secondary text-secondary' 
                            : 'bg-white/5 border-white/5 text-white/40 hover:border-white/20'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={!label.trim()}
                className="w-full py-4 bg-secondary text-black font-display font-bold rounded-xl shadow-[0_0_20px_rgba(0,229,255,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:hover:scale-100"
              >
                CRIAR CATEGORIA
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
