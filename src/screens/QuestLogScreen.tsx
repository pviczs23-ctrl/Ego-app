import React from 'react';
import { motion } from 'motion/react';
import * as Icons from 'lucide-react';
import { useEgoStore } from '../hooks/useEgoStore';
import { Quest, DeadlineUnit } from '../types';

interface Props {
  onAddQuest: () => void;
  onViewQuest: (quest: Quest) => void;
}

export const QuestLogScreen: React.FC<Props> = ({ onAddQuest, onViewQuest }) => {
  const store = useEgoStore();
  const slots = [0, 1, 2];

  const getRemainingTime = (quest: Quest) => {
    const created = new Date(quest.createdAt);
    const deadline = new Date(created);
    
    switch (quest.deadlineUnit) {
      case DeadlineUnit.DAYS: deadline.setDate(deadline.getDate() + quest.deadlineValue); break;
      case DeadlineUnit.WEEKS: deadline.setDate(deadline.getDate() + quest.deadlineValue * 7); break;
      case DeadlineUnit.MONTHS: deadline.setMonth(deadline.getMonth() + quest.deadlineValue); break;
      case DeadlineUnit.YEARS: deadline.setFullYear(deadline.getFullYear() + quest.deadlineValue); break;
    }

    const diff = deadline.getTime() - Date.now();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

    if (days < 0) return 'Prazo Excedido';
    if (days === 0) return 'Último Dia';
    if (days < 30) return `Faltam ${days} dias`;
    if (days < 365) return `Faltam ${Math.floor(days / 30)} meses`;
    return `Faltam ${Math.floor(days / 365)} anos`;
  };

  const getProgress = (quest: Quest) => {
    const completed = quest.steps.filter(s => s.isCompleted).length;
    return Math.round((completed / quest.steps.length) * 100);
  };

  return (
    <div className="h-full w-full flex flex-col overflow-hidden pt-[env(safe-area-inset-top)]">
      <header className="flex justify-between items-center px-4 py-4 flex-shrink-0">
        <div>
          <h1 className="text-xl sm:text-2xl font-display tracking-widest uppercase neon-text-primary truncate">Quest Log</h1>
          <p className="text-[7.2px] sm:text-[9px] font-mono text-text-secondary/40 uppercase tracking-widest">Slots de Foco Ativo: {store.activeQuests.length}/3</p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 space-y-8 pb-10">
        <div className="grid grid-cols-1 gap-4">
          {slots.map(index => {
            const quest = store.activeQuests[index];
            
            if (!quest) {
              return (
                <button
                  key={`empty-${index}`}
                  onClick={onAddQuest}
                  className="h-28 sm:h-32 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center gap-2 hover:border-primary/50 transition-all group"
                >
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-primary/20 transition-all">
                    <Icons.Plus className="w-5 h-5 sm:w-6 sm:h-6 text-text-secondary/20 group-hover:text-primary" />
                  </div>
                  <span className="text-[7.2px] sm:text-[9px] font-display text-text-secondary/20 uppercase tracking-widest group-hover:text-primary/60">Slot Livre</span>
                </button>
              );
            }

            const progress = getProgress(quest);

            return (
              <motion.div
                key={quest.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => onViewQuest(quest)}
                className="glass p-4 sm:p-5 rounded-2xl border-white/5 relative overflow-hidden group cursor-pointer"
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    store.abandonQuest(quest.id);
                  }}
                  className="absolute top-2 right-2 w-6 h-6 bg-background/50 rounded-full flex items-center justify-center text-text-secondary/20 hover:text-accent opacity-0 group-hover:opacity-100 transition-all z-20"
                >
                  <Icons.Trash2 className="w-3.5 h-3.5" />
                </button>
                <div className="flex justify-between items-center relative z-10 gap-4">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[6.3px] sm:text-[7.2px] font-display px-2 py-0.5 rounded-full bg-secondary/10 text-secondary border border-secondary/20 uppercase truncate max-w-[80px]">
                        {quest.category}
                      </span>
                      <span className="text-[6.3px] sm:text-[7.2px] font-mono text-text-secondary/30 uppercase truncate">
                        {getRemainingTime(quest)}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-display uppercase tracking-tight group-hover:text-secondary transition-colors text-text-primary truncate">{quest.title}</h3>
                  </div>

                  <div className="relative w-10 h-10 sm:w-12 sm:h-12 flex-shrink-0">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="20"
                        cy="20"
                        r="18"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        fill="transparent"
                        className="text-white/5 sm:hidden"
                      />
                      <circle
                        cx="24"
                        cy="24"
                        r="20"
                        stroke="currentColor"
                        strokeWidth="3"
                        fill="transparent"
                        className="text-white/5 hidden sm:block"
                      />
                      {/* Mobile Circle */}
                      <circle
                        cx="20"
                        cy="20"
                        r="18"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        fill="transparent"
                        strokeDasharray={113.1}
                        strokeDashoffset={113.1 - (113.1 * progress) / 100}
                        className="text-secondary shadow-[0_0_10px_rgba(45,91,255,0.5)] sm:hidden"
                      />
                      {/* Desktop Circle */}
                      <circle
                        cx="24"
                        cy="24"
                        r="20"
                        stroke="currentColor"
                        strokeWidth="3"
                        fill="transparent"
                        strokeDasharray={125.6}
                        strokeDashoffset={125.6 - (125.6 * progress) / 100}
                        className="text-secondary shadow-[0_0_10px_rgba(45,91,255,0.5)] hidden sm:block"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-[7.2px] sm:text-[9px] font-mono font-bold text-text-primary">{progress}%</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex gap-1">
                  {quest.steps.map((step, i) => (
                    <div 
                      key={step.id} 
                      className={`h-1 flex-1 rounded-full ${step.isCompleted ? 'bg-secondary' : 'bg-white/10'}`}
                    />
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>

        <section className="space-y-4">
          <h2 className="text-[9px] font-display text-text-secondary/30 uppercase tracking-[0.4em]">Arquitetura de Recompensa</h2>
          <div className="glass p-4 rounded-2xl border-white/5 bg-primary/5">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 rounded-xl bg-primary/20">
                <Icons.Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs font-display uppercase text-text-primary">Gangorra de Potencial</p>
                <p className="text-[9px] text-text-secondary/40">Transforme intenção em evolução real.</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[7.2px] font-mono text-text-secondary/30 uppercase mb-1">Potencial Acumulado</p>
                <p className="text-xl font-display text-primary">{store.potentialXp} XP</p>
              </div>
              <div>
                <p className="text-[7.2px] font-mono text-text-secondary/30 uppercase mb-1">Evolução Realizada</p>
                <p className="text-xl font-display text-secondary">{store.evolutionXp} XP</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
