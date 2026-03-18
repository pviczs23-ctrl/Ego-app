import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as Icons from 'lucide-react';
import { useEgoStore } from '../hooks/useEgoStore';
import { RadarChart } from '../components/RadarChart';
import { HabitCard } from '../components/HabitCard';
import { CategoryDefinition } from '../types';

interface Props {
  onNavigate: (screen: any) => void;
  onAddHabit: () => void;
  onAddCategory: () => void;
  onAddWeeklyGoal: () => void;
}

const AttributeIcon = ({ type, categories, className, style }: { type: string, categories: CategoryDefinition[], className?: string, style?: React.CSSProperties }) => {
  const cat = categories.find(c => c.id === type);
  const Icon = cat ? (Icons as any)[cat.iconName] : Icons.Star;
  
  const colors: Record<string, string> = {
    disciplina: 'text-primary',
    conhecimento: 'text-secondary',
    saude: 'text-primary',
    fisica: 'text-primary',
    potencial: 'text-accent',
    evolucao: 'text-primary',
    financas: 'text-secondary',
  };

  return <Icon className={`${className || 'w-4 h-4'} ${!className ? (colors[type] || 'text-text-secondary') : ''}`} style={style} />;
};

export const DashboardScreen: React.FC<Props> = ({ onNavigate, onAddHabit, onAddCategory, onAddWeeklyGoal }) => {
  const state = useEgoStore();
  
  const getXpRequiredForLevel = (level: number) => Math.floor(100 * Math.pow(level, 1.5));
  const xpNeeded = getXpRequiredForLevel(state.level);
  const xpProgress = (state.xp / xpNeeded) * 100;

  const filteredCategories = state.categories.filter(c => {
    if (c.id === 'custom') return !!state.customAttributeName;
    return true;
  });

  return (
    <div className={`h-screen w-full flex flex-col relative select-none pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] transition-all duration-1000 bg-background ${state.isDesaturated ? 'grayscale contrast-125' : ''}`}>
      {/* Header Dinâmico com Aura Neon */}
      <header className="glass p-4 sm:p-6 pb-6 border-b border-white/5 flex-shrink-0">
        <div className="max-w-md mx-auto w-full">
          <div className="flex justify-between items-center mb-4">
            <button 
              onClick={() => onNavigate('profile')}
              className="relative group transition-transform hover:scale-105"
            >
              <div className="absolute inset-0 bg-primary blur-xl opacity-20 group-hover:opacity-40 animate-pulse" />
              <div className="relative flex items-baseline gap-2">
                <span className="text-[8.1px] sm:text-[9px] font-display text-primary tracking-widest">NÍVEL</span>
                <span className="text-3xl sm:text-4xl font-display italic neon-text-primary text-primary">{state.level}</span>
              </div>
            </button>
            <div className="flex items-center gap-2 glass px-3 py-1 rounded-full border-primary/30 flex-shrink-0">
              <Icons.Flame className="w-3 h-3 sm:w-4 sm:h-4 text-primary fill-current" />
              <span className="font-display text-xs sm:text-sm text-primary">{state.streak} DIAS</span>
            </div>
          </div>
          
          {/* Barra de Nível Neon */}
          <div className="relative h-2.5 sm:h-3 w-full bg-white/5 rounded-full overflow-hidden border border-white/10">
            <motion.div 
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary to-secondary shadow-[0_0_15px_rgba(215,255,0,0.3)]"
              initial={{ width: 0 }}
              animate={{ width: `${xpProgress}%` }}
              transition={{ type: 'spring', bounce: 0, duration: 1.5 }}
            />
          </div>
          <div className="flex justify-between mt-2 gap-4">
            <span className="text-[7.2px] sm:text-[8.1px] font-display text-text-secondary/30 tracking-[0.2em] uppercase truncate">Sincronização de Consciência</span>
            <span className="text-[8.1px] sm:text-[9px] font-display text-text-secondary/60 flex-shrink-0">{Math.round(state.xp || 0)} / {xpNeeded || 0} XP</span>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-10 scroll-smooth pb-32">
        <div className="max-w-md mx-auto w-full space-y-10">
          {/* Área do Gráfico Radar (Heptágono) */}
          <section className="relative py-6">
            <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-full" />
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <RadarChart attributes={state.attributes} categories={filteredCategories} customAttributeName={state.customAttributeName} />
            </motion.div>
          </section>

          {/* MISSÕES SEMANAIS */}
          <section className="space-y-4">
            <div className="flex justify-between items-center gap-4">
              <div className="flex items-center gap-2 min-w-0">
                <h2 className="text-xs sm:text-sm font-display tracking-[0.3em] text-text-secondary/30 uppercase truncate">Missões Semanais</h2>
                <span className="text-[8.1px] sm:text-[9px] font-display text-primary/60 bg-primary/5 px-2 py-0.5 rounded-full border border-primary/10 flex-shrink-0">
                  {state.weeklyGoals.length}/2
                </span>
              </div>
              <button 
                onClick={onAddWeeklyGoal}
                className="text-[9px] sm:text-[10px] font-display text-primary hover:text-primary/80 transition-colors flex-shrink-0"
              >
                + RECRUTAR
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {[0, 1].map((index) => {
                const goal = state.weeklyGoals[index];
                if (!goal) {
                  return (
                    <motion.button
                      key={`empty-${index}`}
                      whileHover={{ scale: 1.01, borderColor: "rgba(215,255,0,0.3)" }}
                      whileTap={{ scale: 0.98 }}
                      onClick={onAddWeeklyGoal}
                      className="glass h-20 sm:h-24 rounded-2xl border-2 border-dashed border-white/5 flex flex-col items-center justify-center gap-2 group transition-all"
                    >
                      <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-white/5 flex items-center justify-center text-text-secondary/20 group-hover:text-primary/40 transition-colors">
                        <Icons.Plus className="w-4 h-4 sm:w-5 sm:h-5" />
                      </div>
                      <span className="text-[7.2px] sm:text-[8.1px] font-display text-text-secondary/20 tracking-widest uppercase group-hover:text-primary/40 transition-colors">Slot de Missão Vazio</span>
                    </motion.button>
                  );
                }

                const isPhysical = goal.category === 'fisica' || goal.category === 'saude';
                const isMental = goal.category === 'conhecimento' || goal.category === 'disciplina';
                const accentColor = isPhysical ? '#D7FF00' : isMental ? '#2D5BFF' : '#FFFFFF';

                return (
                  <motion.div
                    key={goal.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="relative group"
                  >
                    <div 
                      className="absolute -inset-0.5 blur-md opacity-20 group-hover:opacity-40 transition-opacity rounded-2xl animate-pulse"
                      style={{ backgroundColor: accentColor }}
                    />
                    
                    <div className="relative glass p-4 rounded-2xl border border-white/10 flex items-center justify-between gap-4 overflow-hidden">
                      <div className="flex items-center gap-4 min-w-0">
                        <div 
                          className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0"
                          style={{ backgroundColor: `${accentColor}20`, border: `1px solid ${accentColor}40` }}
                        >
                          <AttributeIcon type={goal.category} categories={state.categories} className="w-5 h-5" style={{ color: accentColor }} />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-text-primary uppercase tracking-tight truncate">{goal.title}</h3>
                          <p className="text-[8px] sm:text-[9px] font-display text-text-secondary/40 uppercase tracking-widest truncate">
                            Recompensa: +{goal.xpValue} XP {goal.category}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          onClick={() => state.deleteWeeklyGoal(goal.id)}
                          className="w-8 h-8 rounded-full border border-white/5 flex items-center justify-center text-text-secondary/20 hover:text-accent hover:border-accent/30 transition-all"
                        >
                          <Icons.Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9, backgroundColor: accentColor, color: '#000' }}
                          onClick={() => {
                            const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3');
                            audio.volume = 0.3;
                            audio.play().catch(() => {});
                            
                            const result = state.completeWeeklyGoal(goal.id);
                            if (result) {
                              const toast = document.createElement('div');
                              toast.className = 'fixed bottom-24 left-1/2 -translate-x-1/2 glass px-6 py-3 rounded-full border border-primary/30 text-primary font-display text-[9px] tracking-widest z-[100] animate-bounce';
                              toast.innerText = `MISSÃO CUMPRIDA! +${result.xp} XP em ${result.category}`;
                              document.body.appendChild(toast);
                              setTimeout(() => toast.remove(), 3000);
                            }
                          }}
                          className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border flex items-center justify-center transition-all"
                          style={{ borderColor: `${accentColor}40`, color: accentColor }}
                        >
                          <Icons.Check className="w-4 h-4 sm:w-5 sm:h-5" />
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </section>

          {/* Cards de Atributos (Grid Glassmorphism) */}
          <section className="space-y-4">
            <div className="flex justify-between items-center gap-4">
              <h2 className="text-xs sm:text-sm font-display tracking-[0.3em] text-text-secondary/30 uppercase truncate">Matriz de Atributos</h2>
              <button 
                onClick={onAddCategory}
                className="text-[9px] sm:text-[10px] font-display text-primary hover:text-primary/80 transition-colors flex-shrink-0"
              >
                + NOVA CATEGORIA
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {filteredCategories.filter(c => c.id !== 'potencial' && c.id !== 'evolucao').map((cat) => {
                const level = state.attributeLevels[cat.id] || 1;
                const currentXp = state.attributeXp[cat.id] || 0;
                const reqXp = Math.floor(100 * Math.pow(level, 1.5));
                const progress = (currentXp / reqXp) * 100;
                const isBase = ['disciplina', 'conhecimento', 'saude', 'fisica', 'custom'].includes(cat.id);

                return (
                  <motion.div
                    key={cat.id}
                    whileHover={{ y: -2 }}
                    className="glass p-4 rounded-2xl border-white/5 flex flex-col gap-3 relative group/cat"
                  >
                    {!isBase && (
                      <button
                        onClick={() => state.deleteCategory(cat.id)}
                        className="absolute top-2 right-2 w-5 h-5 bg-background/50 rounded-full flex items-center justify-center text-text-secondary/20 hover:text-accent opacity-0 group-hover/cat:opacity-100 transition-all"
                      >
                        <Icons.Trash2 className="w-3 h-3" />
                      </button>
                    )}
                    <div className="flex justify-between items-center">
                      <AttributeIcon type={cat.id} categories={state.categories} />
                      <span className="text-[8.1px] sm:text-[9px] font-display text-primary italic">LVL {level}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[7.2px] sm:text-[8.1px] font-display text-text-secondary/40 uppercase tracking-widest truncate">{cat.label}</p>
                      <div className="mt-2 h-1 w-full bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full bg-primary/40 shadow-[0_0_8px_rgba(215,255,0,0.2)]"
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </section>

          {/* Habits Section */}
          <section className="space-y-4">
            <div className="flex justify-between items-center gap-4">
              <h2 className="text-xs sm:text-sm font-display tracking-[0.3em] text-text-secondary/30 uppercase truncate">Hábitos Diários</h2>
              <button 
                onClick={onAddHabit}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full glass flex items-center justify-center text-primary border-primary/30 hover:bg-primary/10 transition-all flex-shrink-0"
              >
                +
              </button>
            </div>
            <div className="grid gap-3">
              <AnimatePresence mode="popLayout">
                {state.habits.filter(h => !h.completedToday).map(habit => (
                  <motion.div
                    key={habit.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20, scale: 0.95 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                  >
                    <HabitCard 
                      habit={habit} 
                      onComplete={state.completeHabit} 
                      onDelete={state.deleteHabit}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </section>

          {/* Shadow Lab Preview */}
          <section className="space-y-4">
            <div className="flex justify-between items-center gap-4">
              <h2 className="text-xs sm:text-sm font-display tracking-[0.3em] text-text-secondary/30 uppercase truncate">Shadow Lab</h2>
              <button 
                onClick={() => onNavigate('shadows')}
                className="text-[8.1px] sm:text-[9px] font-display text-accent hover:text-accent/80 transition-colors flex-shrink-0"
              >
                VER TODAS →
              </button>
            </div>
            <div className="glass p-5 sm:p-6 rounded-3xl border-accent/10 relative overflow-hidden group cursor-pointer" onClick={() => onNavigate('shadows')}>
              <div className="absolute inset-0 bg-accent/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex items-center gap-4 relative z-10 min-w-0">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-accent/20 flex items-center justify-center border border-accent/30 shadow-[0_0_15px_rgba(255,49,49,0.2)] flex-shrink-0">
                  <Icons.Ghost className="w-5 h-5 sm:w-6 sm:h-6 text-accent" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-display italic truncate">Enfrente suas Sombras</p>
                  <p className="text-[9px] sm:text-[10px] text-text-secondary/40 font-display uppercase tracking-widest truncate">
                    {state.failures.filter(f => !f.transmuted).length} Sombras Pendentes
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Workout Preview */}
          <section className="space-y-4">
            <div className="flex justify-between items-center gap-4">
              <h2 className="text-xs sm:text-sm font-display tracking-[0.3em] text-text-secondary/30 uppercase truncate">Arsenal de Treino</h2>
              <button 
                onClick={() => onNavigate('workout_dashboard')}
                className="text-[9px] sm:text-[10px] font-display text-primary hover:text-primary/80 transition-colors flex-shrink-0"
              >
                ACESSAR →
              </button>
            </div>
            <div className="glass p-5 sm:p-6 rounded-3xl border-primary/10 relative overflow-hidden group cursor-pointer" onClick={() => onNavigate('workout_dashboard')}>
              <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex items-center gap-4 relative z-10 min-w-0">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-primary/20 flex items-center justify-center border border-primary/30 shadow-[0_0_15px_rgba(215,255,0,0.2)] flex-shrink-0">
                  <Icons.Dumbbell className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-display italic truncate">Mantenha a Disciplina</p>
                  <p className="text-[9px] sm:text-[10px] text-text-secondary/40 font-display uppercase tracking-widest truncate">
                    {state.workoutTemplates.length} Templates • {state.workoutLogs.length} Treinos
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="glass border-t border-white/10 p-4 flex justify-around items-center z-50 flex-shrink-0">
        <button 
          onClick={() => onNavigate('dashboard')}
          className="flex flex-col items-center gap-1 text-primary"
        >
          <Icons.LayoutDashboard className="w-5 h-5 sm:w-6 sm:h-6" />
          <span className="text-[6.3px] sm:text-[7.2px] font-display">DASHBOARD</span>
        </button>
        <button 
          onClick={() => onNavigate('quests')}
          className="flex flex-col items-center gap-1 text-text-secondary/30"
        >
          <Icons.Trophy className="w-5 h-5 sm:w-6 sm:h-6" />
          <span className="text-[6.3px] sm:text-[7.2px] font-display">QUESTS</span>
        </button>
        <button 
          onClick={() => onNavigate('shadows')}
          className="flex flex-col items-center gap-1 text-text-secondary/30"
        >
          <Icons.Ghost className="w-5 h-5 sm:w-6 sm:h-6" />
          <span className="text-[6.3px] sm:text-[7.2px] font-display">SOMBRAS</span>
        </button>
        <button 
          onClick={() => onNavigate('workout_dashboard')}
          className="flex flex-col items-center gap-1 text-text-secondary/30"
        >
          <Icons.Dumbbell className="w-5 h-5 sm:w-6 sm:h-6" />
          <span className="text-[6.3px] sm:text-[7.2px] font-display">TREINO</span>
        </button>
        <button 
          onClick={() => onNavigate('profile')}
          className="flex flex-col items-center gap-1 text-text-secondary/30"
        >
          <Icons.User className="w-5 h-5 sm:w-6 sm:h-6" />
          <span className="text-[6.3px] sm:text-[7.2px] font-display">PERFIL</span>
        </button>
      </nav>
    </div>
  );
};
