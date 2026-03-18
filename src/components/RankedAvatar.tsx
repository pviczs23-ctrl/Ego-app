import React from 'react';
import { motion } from 'motion/react';

interface Props {
  level: number;
  imageUrl?: string;
}

export const RankedAvatar: React.FC<Props> = ({ level, imageUrl }) => {
  const getRankColor = () => {
    if (level <= 10) return '#CD7F32'; // Bronze
    if (level <= 30) return '#C0C0C0'; // Silver
    if (level <= 60) return '#FFD700'; // Gold
    return '#00E5FF'; // Platinum
  };

  const rankColor = getRankColor();

  return (
    <div className="relative w-32 h-32 flex items-center justify-center">
      {/* Aura Neon */}
      <motion.div
        animate={{
          rotate: 360,
          scale: [1, 1.05, 1],
        }}
        transition={{
          rotate: { duration: 10, repeat: Infinity, ease: "linear" },
          scale: { duration: 2, repeat: Infinity, ease: "easeInOut" },
        }}
        className="absolute inset-0 rounded-full border-2 border-dashed opacity-50"
        style={{ borderColor: rankColor, boxShadow: `0 0 20px ${rankColor}` }}
      />
      
      {/* Inner Aura */}
      <motion.div
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute inset-2 rounded-full blur-md"
        style={{ backgroundColor: rankColor }}
      />

      {/* Avatar Image */}
      <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-white/20 bg-black/40 flex items-center justify-center">
        {imageUrl ? (
          <img src={imageUrl} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
        ) : (
          <span className="text-4xl font-display italic text-white/20">P</span>
        )}
      </div>

      {/* Level Badge */}
      <div 
        className="absolute -bottom-2 right-2 px-3 py-1 rounded-full text-[10px] font-display border border-white/20 shadow-lg z-10"
        style={{ backgroundColor: rankColor, color: level > 30 ? 'black' : 'white' }}
      >
        LVL {level}
      </div>
    </div>
  );
};
