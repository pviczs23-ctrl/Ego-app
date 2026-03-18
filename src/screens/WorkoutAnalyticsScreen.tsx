import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import * as Icons from 'lucide-react';
import { WorkoutLog, WorkoutTemplate, ExerciseConfig } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

interface Props {
  logs: WorkoutLog[];
  templates: WorkoutTemplate[];
  onBack: () => void;
}

export const WorkoutAnalyticsScreen: React.FC<Props> = ({ logs, templates, onBack }) => {
  // 1RM Epley Formula: 1RM = W * (1 + r/30)
  const calculate1RM = (weight: number, reps: number) => {
    if (reps === 1) return weight;
    return weight * (1 + reps / 30);
  };

  const volumeByMuscleGroup = useMemo(() => {
    const data: Record<string, { date: string; volume: number }[]> = {};
    
    logs.forEach(log => {
      const date = new Date(log.timestamp).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
      const muscleVolumes: Record<string, number> = {};

      log.exercises.forEach(exLog => {
        // Find exercise config to get muscle group
        const template = templates.find(t => t.id === log.templateId);
        const day = template?.days.find(d => d.id === log.dayId);
        const config = day?.exercises.find(e => e.id === exLog.exerciseId);
        const muscleGroup = config?.muscleGroup || 'Outros';

        const volume = exLog.sets.reduce((sum, s) => sum + s.volume, 0);
        muscleVolumes[muscleGroup] = (muscleVolumes[muscleGroup] || 0) + volume;
      });

      Object.entries(muscleVolumes).forEach(([mg, vol]) => {
        if (!data[mg]) data[mg] = [];
        data[mg].push({ date, volume: vol });
      });
    });

    return data;
  }, [logs, templates]);

  const exerciseStats = useMemo(() => {
    const stats: Record<string, { 
      name: string; 
      history: { date: string; load: number; oneRM: number; volume: number }[];
      isPlateau: boolean;
    }> = {};

    logs.forEach(log => {
      const date = new Date(log.timestamp).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
      
      log.exercises.forEach(exLog => {
        if (!stats[exLog.exerciseId]) {
          stats[exLog.exerciseId] = { name: exLog.exerciseName, history: [], isPlateau: false };
        }

        const maxLoad = Math.max(...exLog.sets.map(s => s.kg));
        const bestSet = exLog.sets.reduce((prev, curr) => (calculate1RM(curr.kg, curr.reps) > calculate1RM(prev.kg, prev.reps)) ? curr : prev);
        const oneRM = calculate1RM(bestSet.kg, bestSet.reps);
        const volume = exLog.sets.reduce((sum, s) => sum + s.volume, 0);

        stats[exLog.exerciseId].history.push({ date, load: maxLoad, oneRM, volume });
      });
    });

    // Plateau Detection: If volume doesn't increase for 3 consecutive sessions
    Object.keys(stats).forEach(id => {
      const history = stats[id].history;
      if (history.length >= 3) {
        const last3 = history.slice(-3);
        if (last3[2].volume <= last3[1].volume && last3[1].volume <= last3[0].volume) {
          stats[id].isPlateau = true;
        }
      }
    });

    return stats;
  }, [logs]);

  const exportData = () => {
    const csvRows = [
      ['Data', 'Template', 'Dia', 'Exercício', 'Séries', 'Volume Total'],
      ...logs.flatMap(log => 
        log.exercises.map(ex => [
          new Date(log.timestamp).toLocaleDateString(),
          templates.find(t => t.id === log.templateId)?.name || 'N/A',
          templates.find(t => t.id === log.templateId)?.days.find(d => d.id === log.dayId)?.name || 'N/A',
          ex.exerciseName,
          ex.sets.length,
          ex.sets.reduce((sum, s) => sum + s.volume, 0)
        ])
      )
    ];

    const csvContent = "data:text/csv;charset=utf-8," + csvRows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "ego_workout_history.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="h-screen w-full bg-[#0F1115] text-text-primary flex flex-col relative select-none pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <header className="flex justify-between items-center p-4 sm:p-6 border-b border-white/5 flex-shrink-0">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <button onClick={onBack} className="p-2 glass rounded-full text-text-secondary flex-shrink-0">
            <Icons.ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <h1 className="text-lg sm:text-xl font-display tracking-widest uppercase text-primary truncate">Analytics de Treino</h1>
        </div>
        <button 
          onClick={exportData}
          className="p-2 glass rounded-xl text-primary hover:bg-primary/10 transition-colors flex-shrink-0"
        >
          <Icons.Download className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      </header>

      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-8 pb-32 scroll-smooth">
        {/* Volume por Grupo Muscular */}
        <div className="space-y-4">
          <h2 className="text-[9px] sm:text-[10px] font-display text-text-secondary/40 uppercase tracking-widest ml-1">Volume por Grupo Muscular</h2>
          <div className="grid grid-cols-1 gap-4">
            {Object.entries(volumeByMuscleGroup).map(([mg, data]) => (
              <div key={mg} className="glass p-4 sm:p-6 rounded-2xl sm:rounded-3xl border-white/5 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs sm:text-sm font-display uppercase tracking-tight text-primary truncate">{mg}</h3>
                  <span className="text-[7px] sm:text-[8px] font-display text-text-secondary/20 uppercase">VOLUME TOTAL (KG)</span>
                </div>
                <div className="h-32 sm:h-40 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data as any[]}>
                      <defs>
                        <linearGradient id={`color${mg}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#D7FF00" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#D7FF00" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                      <XAxis dataKey="date" hide />
                      <YAxis hide domain={['auto', 'auto']} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1A1D23', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                        itemStyle={{ color: '#D7FF00', fontSize: '10px', textTransform: 'uppercase' }}
                      />
                      <Area type="monotone" dataKey="volume" stroke="#D7FF00" fillOpacity={1} fill={`url(#color${mg})`} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Estatísticas por Exercício */}
        <div className="space-y-4">
          <h2 className="text-[9px] sm:text-[10px] font-display text-text-secondary/40 uppercase tracking-widest ml-1">Evolução por Exercício</h2>
          <div className="grid grid-cols-1 gap-4">
            {Object.entries(exerciseStats).map(([id, stats]) => {
              const s = stats as any;
              return (
                <div 
                  key={id} 
                  className={`glass p-4 sm:p-6 rounded-2xl sm:rounded-3xl border transition-all ${
                    s.isPlateau ? 'border-[#FF4E00]/50 bg-[#FF4E00]/5' : 'border-white/5'
                  }`}
                >
                  <div className="flex justify-between items-start mb-4 sm:mb-6 gap-4">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-xs sm:text-sm font-display uppercase tracking-tight truncate">{s.name}</h3>
                      {s.isPlateau && (
                        <div className="flex items-center gap-1 mt-1">
                          <Icons.AlertTriangle className="w-3 h-3 text-[#FF4E00] flex-shrink-0" />
                          <span className="text-[7px] sm:text-[8px] font-display text-[#FF4E00] uppercase tracking-widest truncate">Platô Detectado</span>
                        </div>
                      )}
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-base sm:text-lg font-display text-primary">{s.history[s.history.length - 1]?.oneRM.toFixed(1)}</p>
                      <p className="text-[7px] sm:text-[8px] text-text-secondary/40 uppercase tracking-widest">EST. 1RM (KG)</p>
                    </div>
                  </div>

                  <div className="h-28 sm:h-32 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={s.history}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                        <XAxis dataKey="date" hide />
                        <YAxis hide domain={['auto', 'auto']} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#1A1D23', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                          itemStyle={{ color: '#2D5BFF', fontSize: '10px', textTransform: 'uppercase' }}
                        />
                        <Line type="monotone" dataKey="load" stroke="#2D5BFF" strokeWidth={2} dot={{ fill: '#2D5BFF', r: 3 }} />
                        <Line type="monotone" dataKey="oneRM" stroke="#D7FF00" strokeWidth={1} strokeDasharray="5 5" dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-white/5">
                    <div>
                      <p className="text-[7px] sm:text-[8px] text-text-secondary/40 uppercase tracking-widest">Volume Atual</p>
                      <p className="text-[10px] sm:text-xs font-display truncate">{s.history[s.history.length - 1]?.volume} KG</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[7px] sm:text-[8px] text-text-secondary/40 uppercase tracking-widest">Carga Máxima</p>
                      <p className="text-[10px] sm:text-xs font-display truncate">{s.history[s.history.length - 1]?.load} KG</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
};
