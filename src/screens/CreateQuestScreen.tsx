import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as Icons from 'lucide-react';
import { useEgoStore } from '../hooks/useEgoStore';
import { DeadlineUnit, QuestStep } from '../types';

interface Props {
  onBack: () => void;
  onSuccess: () => void;
}

export const CreateQuestScreen: React.FC<Props> = ({ onBack, onSuccess }) => {
  const { categories, addQuest } = useEgoStore();
  const [title, setTitle] = useState('');
  const [deadlineValue, setDeadlineValue] = useState(1);
  const [deadlineUnit, setDeadlineUnit] = useState<DeadlineUnit>(DeadlineUnit.MONTHS);
  const [category, setCategory] = useState(categories[0].id);
  const [finalBonusXP, setFinalBonusXP] = useState(500);
  const [error, setError] = useState<string | null>(null);
  const [steps, setSteps] = useState<Omit<QuestStep, 'id' | 'isCompleted'>[]>([
    { title: '', xpReward: 100 }
  ]);

  const handleAddStep = () => {
    setSteps([...steps, { title: '', xpReward: 100 }]);
  };

  const handleRemoveStep = (index: number) => {
    if (steps.length > 1) {
      setSteps(steps.filter((_, i) => i !== index));
    }
  };

  const handleUpdateStep = (index: number, updates: Partial<Omit<QuestStep, 'id' | 'isCompleted'>>) => {
    setSteps(steps.map((s, i) => i === index ? { ...s, ...updates } : s));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    try {
      if (!title.trim()) throw new Error('Dê um título à sua missão.');
      if (steps.some(s => !s.title.trim())) throw new Error('Todos os passos precisam de um título.');

      addQuest({
        title,
        deadlineValue,
        deadlineUnit,
        category,
        finalBonusXP,
        steps: steps.map(s => ({
          ...s,
          id: Math.random().toString(36).substr(2, 9),
          isCompleted: false
        }))
      });

      onSuccess();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const totalXp = steps.reduce((sum, s) => sum + s.xpReward, 0) + finalBonusXP;

  return (
    <div className="h-screen w-full bg-background text-text-primary flex flex-col relative select-none pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <header className="flex items-center gap-4 p-4 sm:p-6 border-b border-white/5 flex-shrink-0">
        <button onClick={onBack} className="p-2 glass rounded-full hover:bg-white/10 transition-colors text-text-secondary flex-shrink-0">
          <Icons.ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
        <h1 className="text-lg sm:text-xl font-display tracking-widest uppercase text-secondary truncate">Nova Missão Master</h1>
      </header>

      <main className="flex-1 overflow-y-auto p-4 sm:p-6 pb-32 scroll-smooth">
        <form onSubmit={handleSubmit} className="space-y-8 max-w-md mx-auto w-full">
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-accent/10 border border-accent/20 p-4 rounded-xl flex items-center gap-3 text-accent"
              >
                <Icons.AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                <p className="text-[10px] sm:text-xs font-display uppercase tracking-wider">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <section className="space-y-4">
            <div className="space-y-2">
              <label className="text-[9px] sm:text-[10px] font-display text-text-secondary/40 uppercase tracking-widest">Título da Missão</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Dominar Desenvolvimento Full-Stack"
                className="w-full glass border-white/5 rounded-2xl p-4 text-base sm:text-lg font-display focus:border-secondary/50 outline-none transition-all text-text-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-2">
                <label className="text-[9px] sm:text-[10px] font-display text-text-secondary/40 uppercase tracking-widest">Prazo</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    inputMode="numeric"
                    value={deadlineValue || ''}
                    onChange={(e) => setDeadlineValue(parseInt(e.target.value) || 0)}
                    className="w-16 sm:w-20 glass border-white/5 rounded-xl p-3 text-center font-mono focus:border-secondary/50 outline-none text-text-primary text-sm sm:text-base"
                  />
                  <select
                    value={deadlineUnit}
                    onChange={(e) => setDeadlineUnit(e.target.value as DeadlineUnit)}
                    className="flex-1 glass border-white/5 rounded-xl p-3 font-display text-[10px] sm:text-xs focus:border-secondary/50 outline-none appearance-none text-text-primary"
                  >
                    <option value={DeadlineUnit.DAYS}>Dias</option>
                    <option value={DeadlineUnit.WEEKS}>Semanas</option>
                    <option value={DeadlineUnit.MONTHS}>Meses</option>
                    <option value={DeadlineUnit.YEARS}>Anos</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[9px] sm:text-[10px] font-display text-text-secondary/40 uppercase tracking-widest">Eixo de Evolução</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full glass border-white/5 rounded-xl p-3 font-display text-[10px] sm:text-xs focus:border-secondary/50 outline-none appearance-none text-text-primary"
                >
                  {categories.filter(c => !['potencial', 'evolucao'].includes(c.id)).map(c => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-[9px] sm:text-[10px] font-display text-text-secondary/40 uppercase tracking-widest">Passos Granulares</label>
              <button
                type="button"
                onClick={handleAddStep}
                className="text-[9px] sm:text-[10px] font-display text-secondary uppercase tracking-widest flex items-center gap-1"
              >
                <Icons.Plus className="w-3 h-3" /> Adicionar Passo
              </button>
            </div>

            <div className="space-y-3">
              <AnimatePresence initial={false}>
                {steps.map((step, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex gap-3 items-start"
                  >
                    <div className="flex-1 glass border-white/5 rounded-xl p-3 space-y-2">
                      <input
                        placeholder={`Passo ${index + 1}`}
                        value={step.title}
                        onChange={(e) => handleUpdateStep(index, { title: e.target.value })}
                        className="w-full bg-transparent border-none p-0 text-xs sm:text-sm focus:ring-0 outline-none text-text-primary"
                      />
                      <div className="flex items-center gap-2">
                        <Icons.Zap className="w-3 h-3 text-secondary" />
                        <input
                          type="number"
                          inputMode="numeric"
                          value={step.xpReward || ''}
                          onChange={(e) => handleUpdateStep(index, { xpReward: parseInt(e.target.value) || 0 })}
                          className="bg-transparent border-none p-0 text-[10px] font-mono text-secondary focus:ring-0 outline-none w-16"
                        />
                        <span className="text-[8px] font-mono text-text-secondary/20 uppercase">XP</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveStep(index)}
                      className="p-3 text-text-secondary/20 hover:text-accent transition-colors flex-shrink-0"
                    >
                      <Icons.Trash2 className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </section>

          <section className="space-y-4">
            <div className="glass p-4 sm:p-5 rounded-2xl border-secondary/20 bg-secondary/5 space-y-4">
              <div className="flex justify-between items-center gap-4">
                <div className="flex items-center gap-2 min-w-0">
                  <Icons.Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-secondary flex-shrink-0" />
                  <label className="text-[10px] sm:text-xs font-display uppercase tracking-widest text-text-primary truncate">Bônus Final (Boss XP)</label>
                </div>
                <input
                  type="number"
                  inputMode="numeric"
                  value={finalBonusXP || ''}
                  onChange={(e) => setFinalBonusXP(parseInt(e.target.value) || 0)}
                  className="w-20 sm:w-24 glass border-white/10 rounded-xl p-2 text-center font-mono text-secondary focus:border-secondary/50 outline-none text-sm"
                />
              </div>
              
              <div className="pt-4 border-t border-white/5 flex justify-between items-end gap-4">
                <div className="min-w-0">
                  <p className="text-[7px] sm:text-[8px] font-mono text-text-secondary/30 uppercase truncate">Potencial Total da Missão</p>
                  <p className="text-xl sm:text-2xl font-display text-text-primary truncate">{totalXp} XP</p>
                </div>
                <button
                  type="submit"
                  className="px-6 sm:px-8 py-3 bg-secondary text-background font-display rounded-xl shadow-[0_0_20px_rgba(45,91,255,0.3)] hover:scale-105 active:scale-95 transition-all text-sm sm:text-base flex-shrink-0"
                >
                  Criar Missão
                </button>
              </div>
            </div>
          </section>
        </form>
      </main>
    </div>
  );
};
