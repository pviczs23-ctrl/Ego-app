import React from 'react';
import { motion } from 'motion/react';
import { Check, Lock, Play } from 'lucide-react';
import { QuestStep } from '../types';

interface Props {
  step: QuestStep;
  isLocked: boolean;
  onComplete: () => void;
}

export const QuestNode: React.FC<Props> = ({ step, isLocked, onComplete }) => {
  const status = step.isCompleted ? 'completed' : isLocked ? 'locked' : 'available';

  return (
    <div className="relative flex flex-col items-center gap-2">
      <motion.button
        whileHover={!isLocked && !step.isCompleted ? { scale: 1.1 } : {}}
        whileTap={!isLocked && !step.isCompleted ? { scale: 0.9 } : {}}
        onClick={onComplete}
        disabled={isLocked || step.isCompleted}
        className={`w-14 h-14 rounded-full flex items-center justify-center border-2 transition-all relative z-10 ${
          status === 'completed' 
            ? 'bg-secondary/20 border-secondary shadow-[0_0_15px_#00E5FF] text-secondary' 
            : status === 'available'
            ? 'bg-primary/20 border-primary shadow-[0_0_15px_#7F00FF] text-primary animate-pulse'
            : 'bg-white/5 border-white/10 text-white/20'
        }`}
      >
        {status === 'completed' && <Check className="w-6 h-6" />}
        {status === 'available' && <Play className="w-6 h-6 fill-current" />}
        {status === 'locked' && <Lock className="w-5 h-5" />}
      </motion.button>

      <div className="text-center max-w-[120px]">
        <p className={`text-[10px] font-display uppercase tracking-widest ${
          status === 'locked' ? 'text-white/20' : 'text-white/60'
        }`}>
          {step.title}
        </p>
        <p className={`text-[8px] font-display ${
          status === 'locked' ? 'text-white/10' : 'text-secondary/60'
        }`}>
          +{step.xpReward} XP
        </p>
      </div>
    </div>
  );
};
