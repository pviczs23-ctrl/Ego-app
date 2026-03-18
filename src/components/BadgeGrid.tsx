import React from 'react';
import { motion } from 'motion/react';
import * as Icons from 'lucide-react';
import { Badge } from '../types';

interface Props {
  badges: Badge[];
}

export const BadgeGrid: React.FC<Props> = ({ badges }) => {
  return (
    <div className="grid grid-cols-2 gap-4">
      {badges.map((badge) => {
        const Icon = (Icons as any)[badge.iconName] || Icons.Award;
        
        return (
          <motion.div
            key={badge.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className={`glass p-4 rounded-2xl border-2 transition-all duration-500 flex flex-col items-center text-center gap-2 ${
              badge.isUnlocked 
                ? 'border-secondary/30 bg-secondary/5 shadow-[0_0_15px_rgba(0,229,255,0.1)]' 
                : 'border-white/5 grayscale opacity-40'
            }`}
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-all duration-500 ${
              badge.isUnlocked ? 'border-secondary text-secondary shadow-[0_0_10px_#00E5FF]' : 'border-white/10 text-white/20'
            }`}>
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-[10px] font-display uppercase tracking-widest text-white/80">{badge.title}</h4>
              <p className="text-[8px] text-white/40 font-display mt-1 leading-tight">{badge.description}</p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
