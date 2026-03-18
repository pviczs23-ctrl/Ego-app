import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Flame, CheckCircle2, Trash2 } from 'lucide-react';
import { Habit } from '../types';

interface Props {
  habit: Habit;
  onComplete: (id: string) => number | undefined;
  onDelete?: (id: string) => void;
}

export const HabitCard: React.FC<Props> = ({ habit, onComplete, onDelete }) => {
  const [xpFeedback, setXpFeedback] = useState<number | null>(null);
  const [isBursting, setIsBursting] = useState(false);

  const handleComplete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (habit.completedToday) return;
    
    // Feedback sonoro
    const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3');
    audio.volume = 0.3;
    audio.play().catch(() => {});

    // Feedback háptico
    if (window.navigator.vibrate) {
      window.navigator.vibrate(40);
    }

    const xp = onComplete(habit.id);
    if (xp) {
      setXpFeedback(xp);
      setIsBursting(true);
      setTimeout(() => setXpFeedback(null), 2000);
      setTimeout(() => setIsBursting(false), 1000);
    }
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onDelete) onDelete(habit.id);
  };

  return (
    <div className="relative group/card">
      {/* XP Floating Feedback */}
      <AnimatePresence>
        {xpFeedback && (
          <motion.div
            initial={{ y: 0, opacity: 0, scale: 0.5 }}
            animate={{ y: -50, opacity: 1, scale: 1.2 }}
            exit={{ opacity: 0 }}
            className="absolute right-4 top-0 z-50 font-display text-secondary text-lg pointer-events-none"
          >
            +{xpFeedback} XP
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Button */}
      {onDelete && (
        <button
          onClick={handleDelete}
          className="absolute -top-2 -right-2 z-20 w-6 h-6 bg-background/80 border border-white/10 rounded-full flex items-center justify-center text-text-secondary/40 hover:text-accent hover:border-accent/50 transition-all opacity-0 group-hover/card:opacity-100 backdrop-blur-md"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      )}

      {/* Particle Burst Simulation */}
      <AnimatePresence>
        {isBursting && (
          <div className="absolute inset-0 pointer-events-none overflow-visible">
            {[...Array(12)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ x: "50%", y: "50%", scale: 1 }}
                animate={{ 
                  x: `${50 + (Math.cos(i * 30 * Math.PI / 180) * 100)}%`, 
                  y: `${50 + (Math.sin(i * 30 * Math.PI / 180) * 100)}%`,
                  scale: 0,
                  opacity: 0
                }}
                className="absolute w-1 h-1 bg-secondary rounded-full shadow-[0_0_8px_rgba(45,91,255,0.5)]"
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      <motion.button
        whileTap={!habit.completedToday ? { scale: 0.95, backgroundColor: "rgba(45,91,255,0.2)" } : {}}
        onClick={handleComplete}
        disabled={habit.completedToday}
        className={`w-full glass p-4 rounded-2xl flex items-center justify-between group transition-all duration-100 relative overflow-hidden ${
          habit.completedToday ? 'border-secondary/50' : 'hover:border-primary/30'
        }`}
      >
        {/* Glow Background for completed state */}
        {habit.completedToday && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.1 }}
            className="absolute inset-0 bg-secondary"
          />
        )}

        <div className="text-left relative z-10">
          <div className="flex items-center gap-2">
            <p className={`font-display text-sm ${habit.completedToday ? 'text-secondary line-through' : 'text-text-primary'}`}>
              {habit.title}
            </p>
            {habit.streak > 0 && (
              <div className="flex items-center gap-0.5">
                <Flame className={`w-3 h-3 ${habit.streak > 0 ? 'text-primary fill-primary animate-pulse' : 'text-text-secondary/20'}`} />
                <span className="text-[10px] font-display text-primary">{habit.streak}</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex gap-1">
              {habit.categories?.map(cat => (
                <span key={cat} className="text-[9px] text-text-secondary font-display uppercase tracking-widest">
                  {cat}
                </span>
              ))}
            </div>
            <span className={`text-[8px] font-display px-1.5 py-0.5 rounded border ${
              habit.difficulty === 'hard' ? 'border-accent/30 text-accent/60' : 
              habit.difficulty === 'medium' ? 'border-secondary/30 text-secondary/60' : 
              'border-primary/30 text-primary/60'
            }`}>
              {habit.difficulty.toUpperCase()}
            </span>
            {habit.xpReward && !isNaN(habit.xpReward) && (
              <span className="text-[8px] font-display text-primary/60">
                +{habit.xpReward} XP
              </span>
            )}
          </div>
        </div>

        <div className={`w-12 h-12 rounded-xl flex items-center justify-center border-2 transition-all relative z-10 ${
          habit.completedToday 
            ? 'bg-secondary/10 border-secondary shadow-[0_0_15px_rgba(45,91,255,0.3)] text-secondary' 
            : 'border-white/10 text-white/10 group-hover:border-primary/50 group-hover:text-primary/50'
        }`}>
          {habit.completedToday ? (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200 }}
            >
              <CheckCircle2 className="w-6 h-6" />
            </motion.div>
          ) : (
            <div className="w-2 h-2 rounded-full bg-white/10 group-hover:bg-primary/30" />
          )}
        </div>
      </motion.button>
    </div>
  );
};
