import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as Icons from 'lucide-react';
import { WorkoutTemplate, WorkoutDay, ExerciseConfig } from '../types';

interface Props {
  onSave: (template: Omit<WorkoutTemplate, 'id'>) => void;
  onBack: () => void;
}

const MUSCLE_GROUPS = ['Peito', 'Costas', 'Pernas', 'Ombro', 'Braços', 'Core'];

export const WorkoutBuilderScreen: React.FC<Props> = ({ onSave, onBack }) => {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [frequency, setFrequency] = useState(3);
  const [icon, setIcon] = useState('Dumbbell');
  const [days, setDays] = useState<WorkoutDay[]>([]);

  const handleInitialSubmit = () => {
    if (!name.trim()) return;
    const initialDays = Array.from({ length: frequency }, (_, i) => ({
      id: Math.random().toString(36).substr(2, 9),
      name: `Dia ${i + 1}`,
      index: i + 1,
      exercises: []
    }));
    setDays(initialDays);
    setStep(2);
  };

  const addExercise = (dayId: string) => {
    setDays(prev => prev.map(day => {
      if (day.id !== dayId) return day;
      return {
        ...day,
        exercises: [
          ...day.exercises,
          {
            id: Math.random().toString(36).substr(2, 9),
            name: '',
            muscleGroup: MUSCLE_GROUPS[0],
            targetSets: 3,
            targetReps: 10,
            currentKg: 0,
            restSeconds: 60,
            notes: ''
          }
        ]
      };
    }));
  };

  const updateExercise = (dayId: string, exId: string, updates: Partial<ExerciseConfig>) => {
    setDays(prev => prev.map(day => {
      if (day.id !== dayId) return day;
      return {
        ...day,
        exercises: day.exercises.map(ex => ex.id === exId ? { ...ex, ...updates } : ex)
      };
    }));
  };

  const removeExercise = (dayId: string, exId: string) => {
    setDays(prev => prev.map(day => {
      if (day.id !== dayId) return day;
      return {
        ...day,
        exercises: day.exercises.filter(ex => ex.id !== exId)
      };
    }));
  };

  return (
    <div className="h-screen w-full bg-[#0F1115] text-text-primary flex flex-col relative select-none pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <header className="flex items-center gap-4 p-4 sm:p-6 border-b border-white/5 flex-shrink-0">
        <button onClick={onBack} className="p-2 glass rounded-full text-text-secondary flex-shrink-0">
          <Icons.ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
        <h1 className="text-lg sm:text-xl font-display tracking-widest uppercase text-primary truncate">Builder de Treino</h1>
      </header>

      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-8 pb-32 scroll-smooth">
        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8 max-w-md mx-auto w-full"
            >
              <div className="space-y-4">
                <label className="text-[9px] sm:text-[10px] font-display text-text-secondary/40 uppercase tracking-widest">Nome do Template</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Full Body, ABC, Push/Pull..."
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 sm:px-6 py-3 sm:py-4 text-base sm:text-lg focus:outline-none focus:border-primary/50 transition-all"
                />
              </div>

              <div className="space-y-4">
                <label className="text-[9px] sm:text-[10px] font-display text-text-secondary/40 uppercase tracking-widest">Frequência Semanal</label>
                <div className="grid grid-cols-4 gap-2 sm:gap-3">
                  {[1, 2, 3, 4, 5, 6, 7].map(n => (
                    <button
                      key={n}
                      onClick={() => setFrequency(n)}
                      className={`p-3 sm:p-4 rounded-xl sm:rounded-2xl font-display transition-all text-sm sm:text-base ${
                        frequency === n ? 'bg-primary text-background shadow-[0_0_15px_rgba(215,255,0,0.4)]' : 'glass border-white/5 text-text-secondary'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleInitialSubmit}
                disabled={!name.trim()}
                className="w-full py-4 sm:py-5 bg-primary text-background font-display font-bold rounded-xl sm:rounded-2xl shadow-[0_0_30px_rgba(215,255,0,0.4)] hover:brightness-110 active:scale-95 transition-all uppercase tracking-widest disabled:opacity-50 text-sm sm:text-base"
              >
                Próximo Passo
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8 max-w-md mx-auto w-full"
            >
              {days.map((day, dayIdx) => (
                <div key={day.id} className="space-y-4">
                  <div className="flex justify-between items-center px-1">
                    <input
                      value={day.name}
                      onChange={(e) => {
                        const newDays = [...days];
                        newDays[dayIdx].name = e.target.value;
                        setDays(newDays);
                      }}
                      className="bg-transparent border-none text-primary font-display uppercase tracking-widest focus:ring-0 p-0 text-sm sm:text-base w-2/3"
                    />
                    <span className="text-[8px] sm:text-[10px] font-display text-text-secondary/20">DIA {day.index}</span>
                  </div>

                  <div className="space-y-4">
                    {day.exercises.map((ex) => (
                      <div key={ex.id} className="glass p-4 sm:p-6 rounded-2xl sm:rounded-3xl border-white/5 space-y-4 relative group">
                        <button 
                          onClick={() => removeExercise(day.id, ex.id)}
                          className="absolute top-4 right-4 p-2 text-text-secondary/20 hover:text-accent transition-colors"
                        >
                          <Icons.Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                        </button>

                        <div className="grid grid-cols-2 gap-3 sm:gap-4">
                          <div className="space-y-2">
                            <label className="text-[7px] sm:text-[8px] font-display text-text-secondary/40 uppercase tracking-widest">Exercício</label>
                            <input
                              value={ex.name}
                              onChange={(e) => updateExercise(day.id, ex.id, { name: e.target.value })}
                              placeholder="Nome"
                              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-[10px] sm:text-xs focus:outline-none focus:border-primary/30"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[7px] sm:text-[8px] font-display text-text-secondary/40 uppercase tracking-widest">Grupo</label>
                            <select
                              value={ex.muscleGroup}
                              onChange={(e) => updateExercise(day.id, ex.id, { muscleGroup: e.target.value })}
                              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-[10px] sm:text-xs focus:outline-none focus:border-primary/30 text-text-primary"
                            >
                              {MUSCLE_GROUPS.map(mg => <option key={mg} value={mg}>{mg}</option>)}
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-4 gap-2 sm:gap-3">
                          <div className="space-y-2">
                            <label className="text-[7px] sm:text-[8px] font-display text-text-secondary/40 uppercase tracking-widest">Sets</label>
                            <input
                              type="number"
                              inputMode="numeric"
                              value={ex.targetSets}
                              onChange={(e) => updateExercise(day.id, ex.id, { targetSets: parseInt(e.target.value) || 0 })}
                              className="w-full bg-white/5 border border-white/10 rounded-xl px-2 py-2 text-[10px] sm:text-xs text-center"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[7px] sm:text-[8px] font-display text-text-secondary/40 uppercase tracking-widest">Reps</label>
                            <input
                              type="number"
                              inputMode="numeric"
                              value={ex.targetReps}
                              onChange={(e) => updateExercise(day.id, ex.id, { targetReps: parseInt(e.target.value) || 0 })}
                              className="w-full bg-white/5 border border-white/10 rounded-xl px-2 py-2 text-[10px] sm:text-xs text-center"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[7px] sm:text-[8px] font-display text-text-secondary/40 uppercase tracking-widest">Kg</label>
                            <input
                              type="number"
                              inputMode="decimal"
                              value={ex.currentKg}
                              onChange={(e) => updateExercise(day.id, ex.id, { currentKg: parseFloat(e.target.value) || 0 })}
                              className="w-full bg-white/5 border border-white/10 rounded-xl px-2 py-2 text-[10px] sm:text-xs text-center"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[7px] sm:text-[8px] font-display text-text-secondary/40 uppercase tracking-widest">Descanso</label>
                            <input
                              type="number"
                              inputMode="numeric"
                              value={ex.restSeconds}
                              onChange={(e) => updateExercise(day.id, ex.id, { restSeconds: parseInt(e.target.value) || 0 })}
                              className="w-full bg-white/5 border border-white/10 rounded-xl px-2 py-2 text-[10px] sm:text-xs text-center"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                    <button
                      onClick={() => addExercise(day.id)}
                      className="w-full py-4 border-2 border-dashed border-white/5 rounded-2xl sm:rounded-3xl text-text-secondary/20 hover:text-primary/40 hover:border-primary/20 transition-all flex items-center justify-center gap-2"
                    >
                      <Icons.Plus className="w-4 h-4" />
                      <span className="text-[9px] sm:text-[10px] font-display uppercase tracking-widest">Adicionar Exercício</span>
                    </button>
                  </div>
                </div>
              ))}

              <button
                onClick={() => onSave({ name, frequency, icon, days })}
                className="w-full py-4 sm:py-5 bg-primary text-background font-display font-bold rounded-xl sm:rounded-2xl shadow-[0_0_30px_rgba(215,255,0,0.4)] hover:brightness-110 active:scale-95 transition-all uppercase tracking-widest text-sm sm:text-base"
              >
                Salvar Template
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};
