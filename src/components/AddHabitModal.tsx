import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Plus, Shield, BookOpen, Heart, Dumbbell, Target, TrendingUp, Wallet } from 'lucide-react';
import { Attributes, Habit, CategoryDefinition } from '../types';
import * as Icons from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (habit: Omit<Habit, 'id' | 'completedToday' | 'streak' | 'lastCompleted'>) => void;
  availableCategories: CategoryDefinition[];
}

export const AddHabitModal: React.FC<Props> = ({ isOpen, onClose, onAdd, availableCategories }) => {
  const [title, setTitle] = useState('');
  const [categories, setCategories] = useState<string[]>(['disciplina']);
  const [difficulty, setDifficulty] = useState<Habit['difficulty']>('medium');
  const [xpReward, setXpReward] = useState(60);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || categories.length === 0) return;

    onAdd({
      title,
      categories,
      difficulty,
      xpReward,
    });
    
    // Reset and close
    setTitle('');
    setCategories(['disciplina']);
    setDifficulty('medium');
    setXpReward(60);
    onClose();
  };

  const toggleCategory = (catId: string) => {
    setCategories(prev => {
      if (prev.includes(catId)) {
        if (prev.length === 1) return prev; // Manter pelo menos uma
        return prev.filter(id => id !== catId);
      }
      if (prev.length >= 2) {
        return [prev[0], catId];
      }
      return [...prev, catId];
    });
  };

  const handleDifficultyChange = (diff: Habit['difficulty']) => {
    setDifficulty(diff);
    const xpValues = { easy: 20, medium: 60, hard: 150 };
    setXpReward(xpValues[diff]);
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
              <h2 className="text-xl font-display italic">Novo Hábito</h2>
              <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full">
                <Icons.X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-display text-white/40 uppercase tracking-widest">Título do Hábito</label>
                <input
                  autoFocus
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Meditação Matinal"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-secondary transition-colors"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-display text-white/40 uppercase tracking-widest">Categorias (Máx 2)</label>
                  <span className="text-[8px] font-display text-secondary/60 uppercase">{categories.length}/2 selecionadas</span>
                </div>
                <div className="grid grid-cols-4 gap-2 max-h-40 overflow-y-auto p-1">
                  {availableCategories.map((cat) => {
                    const Icon = (Icons as any)[cat.iconName] || Icons.Star;
                    const isSelected = categories.includes(cat.id);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => toggleCategory(cat.id)}
                        className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                          isSelected 
                            ? 'bg-secondary/20 border-secondary text-secondary' 
                            : 'bg-white/5 border-white/5 text-white/40 hover:border-white/20'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-[8px] font-display uppercase truncate w-full text-center">{cat.label.slice(0, 5)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-display text-white/40 uppercase tracking-widest">Dificuldade</label>
                  <div className="flex gap-2">
                    {(['easy', 'medium', 'hard'] as const).map((diff) => (
                      <button
                        key={diff}
                        type="button"
                        onClick={() => handleDifficultyChange(diff)}
                        className={`flex-1 py-2 rounded-xl border text-[10px] font-display uppercase transition-all ${
                          difficulty === diff 
                            ? 'bg-white/10 border-white/40 text-white' 
                            : 'bg-white/5 border-white/5 text-white/20'
                        }`}
                      >
                        {diff === 'easy' ? 'Fácil' : diff === 'medium' ? 'Médio' : 'Difícil'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-display text-white/40 uppercase tracking-widest">XP Reward</label>
                  <input
                    type="number"
                    value={xpReward || ''}
                    onChange={(e) => setXpReward(parseInt(e.target.value) || 0)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-secondary transition-colors text-secondary font-display"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-gradient-to-r from-primary to-secondary text-black font-display text-xs tracking-[0.3em] rounded-xl shadow-[0_0_20px_rgba(0,229,255,0.3)] hover:brightness-110 transition-all uppercase flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Adicionar Hábito
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
