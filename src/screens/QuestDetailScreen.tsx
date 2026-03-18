import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as Icons from 'lucide-react';
import { useEgoStore } from '../hooks/useEgoStore';
import { Quest, DeadlineUnit } from '../types';

interface Props {
  questId: string;
  onBack: () => void;
  onComplete: (title: string, xp: number) => void;
}

export const QuestDetailScreen: React.FC<Props> = ({ questId, onBack, onComplete }) => {
  const quest = useEgoStore(state => state.activeQuests.find(q => q.id === questId));
  const { completeQuestStep, abandonQuest } = useEgoStore();
  const [showAbandonConfirm, setShowAbandonConfirm] = React.useState(false);

  // Se a quest não for encontrada (ex: acabou de ser completada e removida da lista ativa)
  // mas ainda estamos na tela, precisamos lidar com isso graciosamente ou apenas retornar null
  // já que o onComplete será chamado.
  if (!quest) return null;

  const handleStepComplete = (stepId: string) => {
    // Feedback sonoro suave
    const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3');
    audio.volume = 0.3;
    audio.play().catch(() => {});

    // Feedback háptico (vibração leve)
    if (window.navigator.vibrate) {
      window.navigator.vibrate(50);
    }
    
    // Mudança imediata no estado da quest (otimista)
    const result = completeQuestStep(quest.id, stepId);
    
    if (result?.isLast) {
      // Som de conclusão de quest triunfante
      const successAudio = new Audio('https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3');
      successAudio.volume = 0.5;
      successAudio.play().catch(() => {});
      
      // Chama onComplete imediatamente para mostrar o overlay
      onComplete(quest.title, quest.finalBonusXP);
    }
  };

  const handleAbandon = () => {
    abandonQuest(quest.id);
    onBack();
  };

  const progress = Math.round((quest.steps.filter(s => s.isCompleted).length / quest.steps.length) * 100);

  return (
    <div className="h-screen w-full bg-background text-text-primary flex flex-col relative select-none pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <header className="flex justify-between items-center p-4 sm:p-6 border-b border-white/5 flex-shrink-0">
        <div className="flex items-center gap-4 min-w-0">
          <button onClick={onBack} className="p-2 glass rounded-full hover:bg-white/10 transition-colors text-text-secondary flex-shrink-0">
            <Icons.ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <h1 className="text-lg sm:text-xl font-display tracking-widest uppercase text-secondary truncate">Detalhes da Missão</h1>
        </div>
        <button onClick={() => setShowAbandonConfirm(true)} className="p-2 text-text-secondary/20 hover:text-accent transition-colors flex-shrink-0">
          <Icons.Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      </header>

      <main className="flex-1 overflow-y-auto p-4 sm:p-6 pb-32 scroll-smooth">
        <div className="max-w-md mx-auto w-full space-y-8">
          <AnimatePresence>
            {showAbandonConfirm && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-background/90 backdrop-blur-xl"
              >
                <div className="glass p-6 sm:p-8 rounded-3xl border-accent/30 text-center space-y-6 max-w-sm w-full">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 bg-accent/20 rounded-2xl flex items-center justify-center mx-auto">
                    <Icons.AlertTriangle className="w-6 h-6 sm:w-8 sm:h-8 text-accent" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-lg sm:text-xl font-display text-text-primary uppercase">Abandonar Missão?</h2>
                    <p className="text-text-secondary/60 text-[10px] sm:text-xs">Todo o potencial de XP acumulado nesta jornada será perdido permanentemente.</p>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowAbandonConfirm(false)}
                      className="flex-1 py-3 glass rounded-xl text-text-primary font-display text-[10px] sm:text-xs uppercase"
                    >
                      Continuar
                    </button>
                    <button
                      onClick={handleAbandon}
                      className="flex-1 py-3 bg-accent text-white rounded-xl font-display text-[10px] sm:text-xs uppercase shadow-[0_0_15px_rgba(255,77,0,0.3)]"
                    >
                      Abandonar
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <section className="space-y-6">
            <div className="glass p-5 sm:p-6 rounded-3xl border-white/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-6 opacity-5">
                <Icons.Trophy className="w-24 h-24 sm:w-32 sm:h-32 text-secondary" />
              </div>
              
              <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="text-[8px] sm:text-[10px] font-display px-3 py-1 rounded-full bg-secondary/10 text-secondary border border-secondary/20 uppercase">
                    {quest.category}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-display uppercase leading-tight text-text-primary">{quest.title}</h2>
                
                <div className="flex gap-6">
                  <div>
                    <p className="text-[7px] sm:text-[8px] font-mono text-text-secondary/30 uppercase mb-1">Progresso</p>
                    <p className="text-lg sm:text-xl font-display text-secondary">{progress}%</p>
                  </div>
                  <div>
                    <p className="text-[7px] sm:text-[8px] font-mono text-text-secondary/30 uppercase mb-1">Bônus Final</p>
                    <p className="text-lg sm:text-xl font-display text-text-primary">{quest.finalBonusXP} XP</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 sm:mt-8 h-1.5 sm:h-2 w-full bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-secondary shadow-[0_0_15px_rgba(45,91,255,0.5)]"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-[9px] sm:text-[10px] font-display text-text-secondary/30 uppercase tracking-[0.4em]">Passos da Jornada</h3>
            <div className="space-y-3">
              {quest.steps.map((step, index) => (
                <motion.div 
                  key={step.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  whileTap={!step.isCompleted ? { scale: 0.98 } : {}}
                  className={`glass p-3 sm:p-4 rounded-2xl border-white/5 flex items-center gap-4 transition-all relative overflow-hidden ${
                    step.isCompleted ? 'border-secondary/30 shadow-[0_0_15px_rgba(45,91,255,0.2)]' : 'hover:border-white/10'
                  }`}
                >
                  {step.isCompleted && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.05 }}
                      className="absolute inset-0 bg-secondary"
                    />
                  )}
                  
                  <motion.button
                    whileTap={!step.isCompleted ? { scale: 0.85, backgroundColor: "rgba(45,91,255,0.8)" } : {}}
                    animate={!step.isCompleted ? { 
                      boxShadow: [
                        "0 0 0px rgba(45,91,255,0)", 
                        "0 0 10px rgba(45,91,255,0.2)", 
                        "0 0 0px rgba(45,91,255,0)"
                      ] 
                    } : {}}
                    transition={!step.isCompleted ? { duration: 2, repeat: Infinity } : {}}
                    onClick={() => handleStepComplete(step.id)}
                    disabled={step.isCompleted}
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center transition-all duration-100 relative z-10 flex-shrink-0 ${
                      step.isCompleted 
                        ? 'bg-secondary text-background shadow-[0_0_20px_rgba(45,91,255,0.6)]' 
                        : 'border-2 border-white/10 text-text-secondary/10 hover:border-secondary/50 hover:text-secondary'
                    }`}
                  >
                    {step.isCompleted ? (
                      <motion.div
                        initial={{ scale: 0, rotate: -45 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: 'spring', stiffness: 200 }}
                      >
                        <Icons.Check className="w-4 h-4 sm:w-5 sm:h-5" />
                      </motion.div>
                    ) : (
                      <Icons.Circle className="w-4 h-4 sm:w-5 sm:h-5" />
                    )}
                  </motion.button>
                  
                  <div className="flex-1 relative z-10 min-w-0">
                    <p className={`text-xs sm:text-sm font-display uppercase tracking-tight text-text-primary truncate ${step.isCompleted ? 'line-through opacity-50' : ''}`}>
                      {step.title}
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                      <Icons.Zap className={`w-3 h-3 flex-shrink-0 ${step.isCompleted ? 'text-secondary' : 'text-text-secondary/30'}`} />
                      <span className={`text-[9px] sm:text-[10px] font-mono ${step.isCompleted ? 'text-secondary' : 'text-text-secondary/30'}`}>{step.xpReward} XP</span>
                    </div>
                  </div>

                  <div className="text-[9px] sm:text-[10px] font-mono text-text-secondary/10 relative z-10 flex-shrink-0">
                    0{index + 1}
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
