import React from 'react';
import { motion } from 'motion/react';
import { Attributes, CategoryDefinition } from '../types';
import { useEgoStore } from '../hooks/useEgoStore';

interface Props {
  attributes: Attributes;
  categories: CategoryDefinition[];
  customAttributeName?: string | null;
}

export const RadarChart: React.FC<Props> = ({ attributes, categories, customAttributeName }) => {
  const store = useEgoStore();
  const size = 300;
  const center = size / 2;
  const radius = size * 0.4;
  
  // Filter categories: always show 6, show 7th only if customAttributeName exists
  const activeCategories = categories.filter(cat => {
    if (cat.id === 'custom') return !!customAttributeName;
    return true;
  });

  const angleStep = (Math.PI * 2) / activeCategories.length;

  const getPoint = (index: number, value: number, maxRadius: number) => {
    const angle = index * angleStep - Math.PI / 2;
    const r = (Math.max(5, value) / 100) * maxRadius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  };

  // Helper to get normalized value (0-100) for display
  const getNormalizedValue = (catId: string) => {
    if (catId === 'potencial' || catId === 'evolucao') {
      return attributes[catId] || 0;
    }
    // For base pillars, show progress % towards next level
    const currentXp = store.attributeXp[catId] || 0;
    const level = store.attributeLevels[catId] || 1;
    const reqXp = Math.floor(100 * Math.pow(level, 1.5));
    return Math.min(100, (currentXp / reqXp) * 100);
  };

  // Desenhar as linhas de grade
  const gridLevels = [0.2, 0.4, 0.6, 0.8, 1];
  const gridPaths = gridLevels.map(level => {
    return activeCategories.map((_, i) => {
      const p = getPoint(i, 100, radius * level);
      return `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`;
    }).join(' ') + ' Z';
  });

  // Pontos do polígono do usuário
  const userPoints = activeCategories.map((cat, i) => {
    const val = getNormalizedValue(cat.id);
    const p = getPoint(i, val, radius);
    return `${p.x},${p.y}`;
  }).join(' ');

  return (
    <div className="relative w-full h-full flex justify-center items-center">
      <svg 
        viewBox={`0 0 ${size} ${size}`} 
        className="w-full h-full overflow-visible"
      >
        {/* Grids */}
        {gridPaths.map((path, i) => (
          <path 
            key={i} 
            d={path} 
            fill="none" 
            stroke="rgba(255, 255, 255, 0.03)" 
            strokeWidth="0.5"
            strokeDasharray={i === 4 ? "0" : "2 2"} 
          />
        ))}
        
        {/* Eixos */}
        {activeCategories.map((cat, i) => {
          const p = getPoint(i, 100, radius);
          return (
            <line 
              key={i} 
              x1={center} y1={center} x2={p.x} y2={p.y} 
              stroke="rgba(255, 255, 255, 0.02)"
              strokeWidth="0.5"
            />
          );
        })}

        {/* Polígono de Atributos */}
        <motion.polygon
          points={userPoints}
          fill="url(#radarGradient)"
          stroke="#BF00FF"
          strokeWidth="1.5"
          initial={false}
          animate={{ points: userPoints }}
          transition={{ type: 'spring', stiffness: 40, damping: 15 }}
          style={{ filter: 'drop-shadow(0 0 10px rgba(191, 0, 255, 0.4))' }}
        />

        <defs>
          <radialGradient id="radarGradient" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
            <stop offset="0%" stopColor="#BF00FF" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#007FFF" stopOpacity="0.3" />
          </radialGradient>
        </defs>

        {/* Labels */}
        {activeCategories.map((cat, i) => {
          const p = getPoint(i, 118, radius);
          const level = store.attributeLevels[cat.id] || 1;
          const isSpecial = cat.id === 'potencial' || cat.id === 'evolucao';
          
          return (
            <motion.g key={cat.id}>
              <text
                x={p.x}
                y={p.y - 6}
                textAnchor="middle"
                className="text-[6px] font-display uppercase tracking-[0.3em] fill-text-secondary/30 font-bold"
              >
                {cat.id === 'custom' && customAttributeName ? customAttributeName : cat.label}
              </text>
              <text
                x={p.x}
                y={p.y + 6}
                textAnchor="middle"
                className={`text-[8px] font-display font-bold ${isSpecial ? 'fill-accent' : 'fill-white'} italic`}
              >
                {isSpecial ? `${Math.round(attributes[cat.id])}%` : `Lvl ${level}`}
              </text>
            </motion.g>
          );
        })}
      </svg>
    </div>
  );
};
