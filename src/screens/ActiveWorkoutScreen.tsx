import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as Icons from 'lucide-react';
import { WorkoutTemplate, WorkoutDay, ExerciseConfig, WorkoutLog, ExerciseLog, SetLog } from '../types';

interface Props {
  template: WorkoutTemplate;
  day: WorkoutDay;
  lastLogs: WorkoutLog[];
  onFinish: (log: Omit<WorkoutLog, 'id'>) => void;
  onCancel: () => void;
}

export const ActiveWorkoutScreen: React.FC<Props> = ({ template, day, lastLogs, onFinish, onCancel }) => {
  const [startTime] = useState(Date.now());
  const [elapsedTime, setElapsedTime] = useState(0);
  const [activeExerciseIdx, setActiveExerciseIdx] = useState(0);
  const [restTime, setRestTime] = useState(0);
  const [isResting, setIsResting] = useState(false);
  
  const [exerciseLogs, setExerciseLogs] = useState<ExerciseLog[]>(
    day.exercises.map(ex => {
      const lastExLog = lastLogs
        .flatMap(log => log.exercises)
        .find(e => e.exerciseId === ex.id);

      let suggestedKg = ex.currentKg;
      let suggestedReps = ex.targetReps;

      if (lastExLog && lastExLog.sets.length > 0) {
        const avgRpe = lastExLog.sets.reduce((sum, s) => sum + s.rpe, 0) / lastExLog.sets.length;
        const lastKg = lastExLog.sets[0].kg;
        const lastReps = lastExLog.sets[0].reps;

        if (avgRpe < 8) {
          suggestedKg = lastKg * 1.025;
          suggestedReps = lastReps + 1;
        } else {
          suggestedKg = lastKg;
          suggestedReps = lastReps;
        }
      }

      return {
        exerciseId: ex.id,
        exerciseName: ex.name,
        sets: Array.from({ length: ex.targetSets }, () => ({
          reps: Math.round(suggestedReps),
          kg: Number(suggestedKg.toFixed(1)),
          rpe: 8,
          volume: 0
        })),
        notes: ''
      };
    })
  );

  const [completedSets, setCompletedSets] = useState<Record<string, boolean[]>>(
    Object.fromEntries(day.exercises.map(ex => [ex.id, Array(ex.targetSets).fill(false)]))
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
      if (isResting && restTime > 0) {
        setRestTime(prev => prev - 1);
      } else if (isResting && restTime === 0) {
        setIsResting(false);
        if ('vibrate' in navigator) navigator.vibrate([200, 100, 200]);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [startTime, isResting, restTime]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const toggleSet = (exIdx: number, setIdx: number) => {
    const ex = day.exercises[exIdx];
    const newCompleted = { ...completedSets };
    const isNowCompleted = !newCompleted[ex.id][setIdx];
    newCompleted[ex.id][setIdx] = isNowCompleted;
    setCompletedSets(newCompleted);

    if (isNowCompleted) {
      setRestTime(ex.restSeconds);
      setIsResting(true);
      
      // Auto-advance if all sets done
      if (newCompleted[ex.id].every(s => s) && activeExerciseIdx < day.exercises.length - 1) {
        setTimeout(() => setActiveExerciseIdx(prev => prev + 1), 1500);
      }
    }
  };

  const updateSet = (exIdx: number, setIdx: number, updates: Partial<SetLog>) => {
    const newLogs = [...exerciseLogs];
    newLogs[exIdx].sets[setIdx] = { ...newLogs[exIdx].sets[setIdx], ...updates };
    newLogs[exIdx].sets[setIdx].volume = newLogs[exIdx].sets[setIdx].reps * newLogs[exIdx].sets[setIdx].kg;
    setExerciseLogs(newLogs);
  };

  const handleFinish = () => {
    const totalVolume = exerciseLogs.reduce((sum, ex) => 
      sum + ex.sets.reduce((sSum, s) => sSum + s.volume, 0), 0
    );

    onFinish({
      templateId: template.id,
      dayId: day.id,
      timestamp: Date.now(),
      duration: elapsedTime,
      exercises: exerciseLogs,
      totalVolume
    });
  };

  const activeEx = day.exercises[activeExerciseIdx];
  const activeExLog = exerciseLogs[activeExerciseIdx];
  const currentSetIdx = completedSets[activeEx.id].findIndex(s => !s);
  const displaySetIdx = currentSetIdx === -1 ? activeEx.targetSets - 1 : currentSetIdx;

  return (
    <div className="h-screen w-full bg-background text-text-primary flex flex-col relative select-none pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] overflow-hidden">
      
      {/* BATTLE FOCUS HEADER */}
      <header className="p-6 flex justify-between items-center z-10">
        <button onClick={onCancel} className="text-text-secondary/20 hover:text-white transition-colors">
          <Icons.X className="w-6 h-6" />
        </button>
        <div className="flex flex-col items-center">
          <span className="text-[10px] font-numeric font-bold text-primary tracking-[0.3em]">{formatTime(elapsedTime)}</span>
          <div className="flex gap-1 mt-1">
            {day.exercises.map((_, idx) => (
              <div 
                key={idx} 
                className={`h-1 rounded-full transition-all ${
                  idx === activeExerciseIdx ? 'w-4 bg-primary' : 'w-1 bg-white/10'
                }`} 
              />
            ))}
          </div>
        </div>
        <button onClick={handleFinish} className="text-[10px] font-sans font-bold text-primary uppercase tracking-widest">Finalizar</button>
      </header>

      <main className="flex-1 flex flex-col justify-center px-8 relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeEx.id}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="space-y-12"
          >
            {/* EXERCISE INFO */}
            <div className="text-center space-y-2">
              <span className="text-[10px] font-sans text-text-secondary/40 uppercase tracking-[0.5em]">{activeEx.muscleGroup}</span>
              <h1 className="text-4xl font-sans font-black text-white uppercase tracking-tighter leading-none">{activeEx.name}</h1>
              <p className="text-[10px] font-numeric text-primary/60 uppercase tracking-widest">Série {displaySetIdx + 1} de {activeEx.targetSets}</p>
            </div>

            {/* MAIN INPUT AREA (Focus Mode) */}
            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-8">
                {/* KG INPUT */}
                <div className="space-y-4 text-center">
                  <span className="text-[8px] font-sans text-text-secondary/30 uppercase tracking-widest">Carga (KG)</span>
                  <div className="text-6xl font-numeric font-bold text-white leading-none">{activeExLog.sets[displaySetIdx].kg}</div>
                  <div className="flex justify-center gap-2">
                    {[-5, -1, 1, 5].map(val => (
                      <button 
                        key={val}
                        onClick={() => updateSet(activeExerciseIdx, displaySetIdx, { kg: Math.max(0, activeExLog.sets[displaySetIdx].kg + val) })}
                        className="w-10 h-10 glass rounded-xl text-[10px] font-numeric text-text-secondary/60 hover:text-primary hover:border-primary/40 transition-all"
                      >
                        {val > 0 ? `+${val}` : val}
                      </button>
                    ))}
                  </div>
                </div>

                {/* REPS INPUT */}
                <div className="space-y-4 text-center">
                  <span className="text-[8px] font-sans text-text-secondary/30 uppercase tracking-widest">Reps</span>
                  <div className="text-6xl font-numeric font-bold text-white leading-none">{activeExLog.sets[displaySetIdx].reps}</div>
                  <div className="flex justify-center gap-2">
                    {[-2, -1, 1, 2].map(val => (
                      <button 
                        key={val}
                        onClick={() => updateSet(activeExerciseIdx, displaySetIdx, { reps: Math.max(0, activeExLog.sets[displaySetIdx].reps + val) })}
                        className="w-10 h-10 glass rounded-xl text-[10px] font-numeric text-text-secondary/60 hover:text-primary hover:border-primary/40 transition-all"
                      >
                        {val > 0 ? `+${val}` : val}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* ACTION BUTTON */}
              <button 
                onClick={() => toggleSet(activeExerciseIdx, displaySetIdx)}
                className={`w-full py-8 rounded-[32px] font-sans font-black text-xl uppercase tracking-[0.2em] transition-all ${
                  completedSets[activeEx.id][displaySetIdx] 
                    ? 'bg-white/5 text-text-secondary/20 border border-white/5' 
                    : 'bg-primary text-black shadow-[0_0_40px_rgba(191,0,255,0.4)]'
                }`}
              >
                {completedSets[activeEx.id][displaySetIdx] ? 'Série Concluída' : 'Finalizar Série'}
              </button>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* REST OVERLAY */}
        <AnimatePresence>
          {isResting && (
            <motion.div
              initial={{ opacity: 0, scale: 1.1 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-background/90 backdrop-blur-xl"
            >
              <span className="text-[10px] font-sans text-primary uppercase tracking-[0.5em] mb-4">Descanso Ativo</span>
              <div className="text-8xl font-numeric font-bold neon-text-primary">{formatTime(restTime)}</div>
              <button 
                onClick={() => setIsResting(false)}
                className="mt-12 px-8 py-3 glass rounded-full text-[10px] font-sans font-bold text-text-secondary uppercase tracking-widest border-white/10"
              >
                Pular Descanso
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* FOOTER NAVIGATION (Exercises) */}
      <footer className="p-8 flex justify-between items-center">
        <button 
          disabled={activeExerciseIdx === 0}
          onClick={() => setActiveExerciseIdx(prev => prev - 1)}
          className="p-4 glass rounded-2xl disabled:opacity-0 transition-all"
        >
          <Icons.ChevronLeft className="w-6 h-6 text-text-secondary" />
        </button>
        
        <div className="flex-1 px-8 text-center">
          <p className="text-[8px] font-sans text-text-secondary/20 uppercase tracking-widest mb-1">Próximo Alvo</p>
          <p className="text-xs font-sans font-bold text-white/40 uppercase truncate">
            {activeExerciseIdx < day.exercises.length - 1 ? day.exercises[activeExerciseIdx + 1].name : 'Fim do Treino'}
          </p>
        </div>

        <button 
          disabled={activeExerciseIdx === day.exercises.length - 1}
          onClick={() => setActiveExerciseIdx(prev => prev + 1)}
          className="p-4 glass rounded-2xl disabled:opacity-0 transition-all"
        >
          <Icons.ChevronRight className="w-6 h-6 text-text-secondary" />
        </button>
      </footer>
    </div>
  );
};
