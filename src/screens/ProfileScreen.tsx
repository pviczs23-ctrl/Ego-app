import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as Icons from 'lucide-react';
import { useEgoStore } from '../hooks/useEgoStore';
import { RadarChart } from '../components/RadarChart';

interface Props {
  onBack: () => void;
}

export const ProfileScreen: React.FC<Props> = ({ onBack }) => {
  const store = useEgoStore();
  const [chartScale, setChartScale] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setChartScale(1), 100);
    return () => clearTimeout(timer);
  }, []);

  const calculateMonthlyEvolution = () => {
    if (store.historicalLevels.length < 2) return "4.2";
    const currentAvg = Object.values(store.attributeLevels).reduce((a, b) => a + b, 0) / 4;
    const historicalAvg = Object.values(store.historicalLevels[0].attributeLevels).reduce((a, b) => a + b, 0) / 4;
    return historicalAvg === 0 ? "0.0" : (((currentAvg - historicalAvg) / historicalAvg) * 100).toFixed(1);
  };

  const xpNeeded = Math.floor(100 * Math.pow(store.level, 1.5));
  const xpProgress = (store.xp / xpNeeded) * 100;
  const totalShadows = store.failures.length;

  return (
    <div className="h-screen w-full bg-background text-text-primary overflow-hidden flex flex-col relative select-none pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] max-w-md mx-auto">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.15] mix-blend-overlay pointer-events-none z-0" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none z-0" />
      
      {/* Background Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1/2 bg-primary/5 blur-[120px] rounded-full pointer-events-none z-0" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-1/3 bg-secondary/5 blur-[100px] rounded-full pointer-events-none z-0" />

      {/* Header: Level + XP Bar (flex-2) */}
      <header className="flex-[1.8] flex flex-col justify-end px-8 pb-4 relative z-10">
        <div className="flex justify-between items-start mb-6">
          <div className="space-y-1">
            <button onClick={onBack} className="text-text-secondary/40 hover:text-accent transition-all mb-3 active:scale-90 p-1 -ml-1">
              <Icons.ArrowLeft className="w-6 h-6" />
            </button>
            <h2 className="text-[8px] font-display text-text-secondary/30 uppercase tracking-[0.5em] font-bold">Operador_ID</h2>
            <h1 className="text-xl font-display font-bold text-white tracking-tight uppercase italic">{store.userName}</h1>
          </div>
          <div className="text-right">
            <div className="relative inline-block">
              <div className="absolute inset-0 bg-primary blur-2xl opacity-20 animate-pulse" />
              <span className="relative text-6xl font-display font-bold neon-text-primary leading-none italic">
                {store.level.toString().padStart(2, '0')}
              </span>
              <span className="absolute -top-4 -right-2 text-[8px] font-display text-primary uppercase tracking-widest font-bold">LVL</span>
            </div>
          </div>
        </div>
        
        <div className="space-y-2.5">
          <div className="flex justify-between items-end text-[7px] font-display text-text-secondary/40 uppercase tracking-[0.2em] font-bold">
            <span>Sincronização de Consciência</span>
            <span className="text-white/60">{Math.round(store.xp)} / {xpNeeded} <span className="text-primary/60">XP</span></span>
          </div>
          <div className="h-[3px] w-full bg-white/5 rounded-full overflow-hidden relative">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${xpProgress}%` }}
              transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
              className="h-full bg-gradient-to-r from-primary via-secondary to-accent shadow-[0_0_10px_rgba(191,0,255,0.6)]"
            />
          </div>
          <div className="flex justify-between text-[6px] font-mono text-text-secondary/20 uppercase tracking-widest">
            <span>Progressão de Atributos</span>
            <span>Total: {Math.round(store.totalXp || 0)} XP</span>
          </div>
        </div>
      </header>

      {/* Main: Radar Chart (flex-5) */}
      <main className="flex-[4.5] flex items-center justify-center relative z-10 px-6">
        <div className="relative w-full aspect-square max-w-[340px] flex items-center justify-center">
          {/* Decorative Rings */}
          <div className="absolute inset-0 border border-white/5 rounded-full scale-110 animate-[spin_20s_linear_infinite] opacity-20" />
          <div className="absolute inset-0 border border-dashed border-primary/10 rounded-full scale-125 animate-[spin_30s_linear_infinite_reverse] opacity-10" />
          
          <motion.div
            initial={{ scale: 0.5, opacity: 0, rotate: -15 }}
            animate={{ scale: chartScale, opacity: 1, rotate: 0 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-full h-full"
          >
            <RadarChart 
              attributes={store.attributes} 
              categories={store.categories}
              customAttributeName={store.customAttributeName}
            />
          </motion.div>
        </div>
      </main>

      {/* Stats: Streak + Shadows (flex-2.2) */}
      <section className="flex-[2.2] flex items-center justify-center px-8 gap-4 relative z-10">
        <div className="grid grid-cols-2 gap-4 w-full h-full max-h-24">
          <motion.div 
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="glass-primary p-4 rounded-3xl flex flex-col items-center justify-center text-center space-y-1 group hover:border-primary/40 transition-all"
          >
            <Icons.Flame className="w-5 h-5 text-primary drop-shadow-[0_0_8px_rgba(191,0,255,0.5)] group-hover:scale-110 transition-transform" />
            <span className="text-2xl font-display font-bold text-white tracking-tighter">{store.streak}</span>
            <span className="text-[7px] font-display text-text-secondary/40 uppercase tracking-[0.3em] font-bold">STREAK</span>
          </motion.div>
          
          <motion.div 
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="glass-accent p-4 rounded-3xl flex flex-col items-center justify-center text-center space-y-1 group hover:border-accent/40 transition-all"
          >
            <Icons.Ghost className="w-5 h-5 text-accent drop-shadow-[0_0_8px_rgba(0,255,255,0.5)] group-hover:scale-110 transition-transform" />
            <span className="text-2xl font-display font-bold text-white tracking-tighter">{totalShadows}</span>
            <span className="text-[7px] font-display text-text-secondary/40 uppercase tracking-[0.3em] font-bold">SOMBRAS</span>
          </motion.div>
        </div>
      </section>

      {/* Footer: Evolution (flex-1.5) */}
      <footer className="flex-[1.5] flex flex-col items-center justify-center pb-8 relative z-10">
        <div className="glass px-6 py-3 rounded-full border-white/5 flex items-center gap-3">
          <div className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse shadow-[0_0_8px_rgba(0,255,255,0.8)]" />
          <div className="flex flex-col">
            <p className="text-[8px] font-display text-accent uppercase tracking-[0.4em] font-bold">
              +{calculateMonthlyEvolution()}% Evolução
            </p>
            <p className="text-[5.5px] font-display text-text-secondary/30 uppercase tracking-[0.2em] font-medium">
              Ciclo de 30 Dias Ativo
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
