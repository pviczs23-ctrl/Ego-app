import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as Icons from 'lucide-react';
import { WorkoutTemplate, WorkoutLog, WorkoutDay } from '../types';

interface Props {
  templates: WorkoutTemplate[];
  logs: WorkoutLog[];
  onStartWorkout: (template: WorkoutTemplate, day: WorkoutDay) => void;
  onCreateTemplate: () => void;
  onViewAnalytics: () => void;
  onDeleteTemplate: (id: string) => void;
  onBack: () => void;
}

export const WorkoutDashboardScreen: React.FC<Props> = ({ 
  templates, 
  logs, 
  onStartWorkout, 
  onCreateTemplate, 
  onViewAnalytics,
  onDeleteTemplate,
  onBack 
}) => {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);

  const getStreak = () => {
    if (logs.length === 0) return 0;
    // Simple streak: consecutive weeks with at least one workout
    const weeks = new Set();
    logs.forEach(log => {
      const date = new Date(log.timestamp);
      const week = `${date.getFullYear()}-W${Math.floor(date.getDate() / 7)}`;
      weeks.add(week);
    });
    return weeks.size;
  };

  return (
    <div className="h-screen w-full bg-[#0F1115] text-text-primary flex flex-col relative select-none pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <header className="flex justify-between items-center p-4 sm:p-6 border-b border-white/5 flex-shrink-0">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <button onClick={onBack} className="p-2 glass rounded-full text-text-secondary flex-shrink-0">
            <Icons.ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <h1 className="text-lg sm:text-xl font-display tracking-widest uppercase text-primary italic truncate">Arsenal de Treino</h1>
        </div>
        <button 
          onClick={onViewAnalytics}
          className="p-2 glass rounded-xl text-primary hover:bg-primary/10 transition-colors flex-shrink-0"
        >
          <Icons.BarChart2 className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      </header>

      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-8 pb-32 scroll-smooth">
        {/* Stats Overview */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <div className="glass p-4 sm:p-6 rounded-2xl sm:rounded-3xl border-white/5 relative overflow-hidden">
            <div className="absolute inset-0 bg-primary/5 blur-2xl rounded-full -z-10" />
            <p className="text-[7px] sm:text-[8px] font-display text-text-secondary/40 uppercase tracking-widest mb-1">Semanas Ativas</p>
            <div className="flex items-end gap-2">
              <p className="text-2xl sm:text-3xl font-display text-primary">{getStreak()}</p>
              <Icons.Flame className="w-4 h-4 sm:w-5 sm:h-5 text-primary mb-1 animate-pulse" />
            </div>
          </div>
          <div className="glass p-4 sm:p-6 rounded-2xl sm:rounded-3xl border-white/5 relative overflow-hidden">
            <div className="absolute inset-0 bg-secondary/5 blur-2xl rounded-full -z-10" />
            <p className="text-[7px] sm:text-[8px] font-display text-text-secondary/40 uppercase tracking-widest mb-1">Total de Treinos</p>
            <div className="flex items-end gap-2">
              <p className="text-2xl sm:text-3xl font-display text-secondary">{logs.length}</p>
              <Icons.Dumbbell className="w-4 h-4 sm:w-5 sm:h-5 text-secondary mb-1" />
            </div>
          </div>
        </div>

        {/* Templates List */}
        <div className="space-y-4">
          <div className="flex justify-between items-center px-1">
            <h2 className="text-[9px] sm:text-[10px] font-display text-text-secondary/40 uppercase tracking-widest">Meus Templates</h2>
            <button 
              onClick={onCreateTemplate}
              className="text-[9px] sm:text-[10px] font-display text-primary uppercase tracking-widest hover:text-primary/80 transition-colors"
            >
              + NOVO TEMPLATE
            </button>
          </div>

          <div className="space-y-4">
            {templates.length === 0 ? (
              <button 
                onClick={onCreateTemplate}
                className="w-full py-10 sm:py-12 border-2 border-dashed border-white/5 rounded-[30px] sm:rounded-[40px] flex flex-col items-center justify-center gap-4 text-text-secondary/20 hover:text-primary/40 hover:border-primary/20 transition-all group"
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-primary/10 transition-all">
                  <Icons.Plus className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <p className="text-[9px] sm:text-[10px] font-display uppercase tracking-widest">Criar Primeiro Template</p>
              </button>
            ) : (
              templates.map(template => (
                <div key={template.id} className="space-y-2">
                  <div className="glass p-4 sm:p-6 rounded-[30px] sm:rounded-[40px] border-white/5 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity blur-3xl rounded-full -z-10" />
                    
                    <div className="flex justify-between items-start mb-4 sm:mb-6">
                      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-primary/20 flex items-center justify-center border border-primary/30 flex-shrink-0">
                          <Icons.Dumbbell className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-base sm:text-lg font-display uppercase tracking-tight italic truncate">{template.name}</h3>
                          <p className="text-[7px] sm:text-[8px] text-text-secondary/40 font-display uppercase tracking-widest truncate">{template.frequency} DIAS / SEMANA</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => onDeleteTemplate(template.id)}
                        className="p-2 text-text-secondary/20 hover:text-accent transition-colors flex-shrink-0"
                      >
                        <Icons.Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-2">
                      {template.days.map(day => (
                        <button
                          key={day.id}
                          onClick={() => onStartWorkout(template, day)}
                          className="w-full p-3 sm:p-4 glass border-white/5 rounded-xl sm:rounded-2xl hover:border-primary/30 hover:bg-primary/5 transition-all text-left flex justify-between items-center group/day gap-4"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] sm:text-xs font-display uppercase tracking-widest text-text-secondary/60 group-hover/day:text-primary transition-colors truncate">{day.name}</p>
                            <p className="text-[7px] sm:text-[8px] text-text-secondary/20 uppercase tracking-widest mt-1 truncate">
                              {day.exercises.length} EXERCÍCIOS • {day.exercises.map(e => e.muscleGroup).filter((v, i, a) => a.indexOf(v) === i).join(', ')}
                            </p>
                          </div>
                          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/5 flex items-center justify-center group-hover/day:bg-primary group-hover/day:text-background transition-all flex-shrink-0">
                            <Icons.Play className="w-3 h-3 sm:w-4 sm:h-4 fill-current" />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="space-y-4">
          <h2 className="text-[9px] sm:text-[10px] font-display text-text-secondary/40 uppercase tracking-widest ml-1">Atividade Recente</h2>
          <div className="space-y-3">
            {logs.slice(0, 5).map(log => (
              <div key={log.id} className="glass p-3 sm:p-4 rounded-xl sm:rounded-2xl border-white/5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-secondary/10 flex items-center justify-center border border-secondary/20 flex-shrink-0">
                    <Icons.History className="w-4 h-4 sm:w-5 sm:h-5 text-secondary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] sm:text-xs font-display uppercase tracking-tight truncate">
                      {templates.find(t => t.id === log.templateId)?.name || 'Treino'}
                    </p>
                    <p className="text-[7px] sm:text-[8px] text-text-secondary/40 uppercase tracking-widest truncate">
                      {new Date(log.timestamp).toLocaleDateString()} • {Math.floor(log.duration / 60)} MIN
                    </p>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-[10px] sm:text-xs font-display text-primary">{log.totalVolume} KG</p>
                  <p className="text-[7px] sm:text-[8px] text-text-secondary/40 uppercase tracking-widest">VOLUME TOTAL</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};
