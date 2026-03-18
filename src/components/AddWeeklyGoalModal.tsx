import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Plus, Shield, BookOpen, Heart, Dumbbell, Star, Target, TrendingUp } from 'lucide-react';
import { CategoryDefinition, WeeklyGoal } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (goal: Omit<WeeklyGoal, 'id' | 'isCompleted'>) => void;
  availableCategories: CategoryDefinition[];
}

const CATEGORY_ICONS: Record<string, any> = {
  disciplina: Shield,
  conhecimento: BookOpen,
  saude: Heart,
  fisica: Dumbbell,
  custom: Star,
  potencial: Target,
  evolucao: TrendingUp,
};

export const AddWeeklyGoalModal: React.FC<Props> = ({ isOpen, onClose, onAdd, availableCategories }) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(availableCategories[0]?.id || 'disciplina');
  const [xpValue, setXpValue] = useState(100);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({ title, category, xpValue });
    setTitle('');
    setXpValue(100);
    onClose();
  };

  const filteredCategories = availableCategories.filter(c => !['potencial', 'evolucao', 'custom'].includes(c.id));

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />
          
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-md glass p-8 rounded-[40px] border border-white/10 shadow-2xl overflow-hidden"
          >
            <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-full -z-10" />
            
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-2xl font-display italic text-primary uppercase tracking-tighter">Recrutar Missão</h2>
                <p className="text-[10px] font-display text-text-secondary/40 uppercase tracking-[0.2em] mt-1">Objetivo de Médio Prazo</p>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                <X className="w-5 h-5 text-text-secondary/40" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="space-y-3">
                <label className="text-[10px] font-display text-text-secondary/60 uppercase tracking-widest ml-1">O que deve ser conquistado?</label>
                <input
                  autoFocus
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Correr 15km sem parar..."
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-sm focus:outline-none focus:border-primary/50 transition-all placeholder:text-text-secondary/20"
                />
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-display text-text-secondary/60 uppercase tracking-widest ml-1">Atributo de Foco</label>
                <div className="grid grid-cols-3 gap-2">
                  {filteredCategories.map((cat) => {
                    const Icon = CATEGORY_ICONS[cat.id] || Star;
                    const isSelected = category === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategory(cat.id)}
                        className={`p-4 rounded-2xl border transition-all flex flex-col items-center gap-2 ${
                          isSelected 
                            ? 'bg-primary/20 border-primary text-primary shadow-[0_0_15px_rgba(215,255,0,0.2)]' 
                            : 'bg-white/5 border-white/5 text-text-secondary/40 hover:border-white/20'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="text-[8px] font-display uppercase tracking-widest">{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-end px-1">
                  <label className="text-[10px] font-display text-text-secondary/60 uppercase tracking-widest">Recompensa de Esforço</label>
                  <div className="text-right">
                    <span className="text-2xl font-display text-primary">{xpValue}</span>
                    <span className="text-[10px] font-display text-primary/60 ml-1">XP</span>
                  </div>
                </div>
                <input
                  type="range"
                  min="80"
                  max="150"
                  step="10"
                  value={xpValue}
                  onChange={(e) => setXpValue(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-white/5 rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <div className="flex justify-between text-[8px] font-display text-text-secondary/30 uppercase tracking-widest">
                  <span>Esforço Médio</span>
                  <span>Esforço Elevado</span>
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={!title.trim()}
                  className="w-full py-5 bg-primary text-background font-display font-bold rounded-2xl shadow-[0_0_30px_rgba(215,255,0,0.4)] hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:hover:scale-100 uppercase tracking-widest text-sm"
                >
                  Iniciar Missão
                </button>
                <p className="text-center text-[8px] font-display text-text-secondary/30 uppercase tracking-[0.2em] mt-4">
                  +50 XP BÔNUS EM DISCIPLINA AO CONCLUIR
                </p>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
