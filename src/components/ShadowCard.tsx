import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Skull, Gem, Eye, ChevronDown, ChevronUp } from 'lucide-react';
import { Failure } from '../types';

interface Props {
  failure: Failure;
  onTransmute: (id: string) => void;
}

export const ShadowCard: React.FC<Props> = ({ failure, onTransmute }) => {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const [reflection, setReflection] = React.useState(failure.reflection || '');
  const [actionPlan, setActionPlan] = React.useState(failure.actionPlan || '');

  const canTransmute = reflection.length >= 20 && actionPlan.length >= 20;

  return (
    <motion.div
      layout
      initial={false}
      animate={{
        borderColor: failure.transmuted ? 'rgba(215, 255, 0, 0.4)' : 'rgba(255, 255, 255, 0.05)',
        backgroundColor: failure.transmuted ? 'rgba(215, 255, 0, 0.03)' : 'rgba(255, 255, 255, 0.02)',
      }}
      className={`rounded-3xl border p-5 transition-all duration-700 overflow-hidden ${
        failure.transmuted ? 'shadow-[0_0_25px_rgba(215,255,0,0.1)]' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border transition-all duration-700 ${
            failure.transmuted 
              ? 'border-primary/40 bg-primary/10 text-primary shadow-[0_0_15px_rgba(215,255,0,0.2)]' 
              : 'border-white/10 bg-white/5 text-text-secondary/40'
          }`}>
            {failure.transmuted ? <Gem className="w-6 h-6" /> : <Skull className="w-6 h-6" />}
          </div>
          <div>
            <h3 className={`font-sans font-bold text-sm tracking-tight transition-colors duration-700 ${
              failure.transmuted ? 'text-white' : 'text-text-secondary/60'
            }`}>
              {failure.title}
            </h3>
            <p className="text-[10px] font-numeric text-text-secondary/30 uppercase tracking-widest mt-0.5">
              {failure.category} • {new Date(failure.timestamp).toLocaleDateString()}
            </p>
          </div>
        </div>
        <button 
          onClick={() => setIsExpanded(!isExpanded)}
          className={`p-2 rounded-full transition-colors ${
            isExpanded ? 'bg-white/10 text-white' : 'text-text-secondary/20 hover:text-text-secondary/40'
          }`}
        >
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mt-6 space-y-6"
          >
            <div className="space-y-2">
              <span className="text-[9px] font-sans text-text-secondary/40 uppercase tracking-[0.2em] font-bold">Relato da Sombra</span>
              <p className="text-xs text-text-secondary/80 leading-relaxed font-sans">{failure.description}</p>
            </div>

            {!failure.transmuted ? (
              <div className="space-y-6 pt-4 border-t border-white/5">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-sans text-accent uppercase tracking-widest font-bold">Reflexão</span>
                    <span className={`text-[8px] font-numeric ${reflection.length >= 20 ? 'text-primary' : 'text-accent/40'}`}>
                      {reflection.length}/20
                    </span>
                  </div>
                  <textarea
                    value={reflection}
                    onChange={(e) => setReflection(e.target.value)}
                    placeholder="Por que isso aconteceu? O que o seu 'Eu do Futuro' faria diferente?"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-xs text-white placeholder:text-white/10 focus:border-accent/30 focus:outline-none transition-all min-h-[100px] font-sans"
                  />
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-sans text-accent uppercase tracking-widest font-bold">Plano de Alquimia</span>
                    <span className={`text-[8px] font-numeric ${actionPlan.length >= 20 ? 'text-primary' : 'text-accent/40'}`}>
                      {actionPlan.length}/20
                    </span>
                  </div>
                  <textarea
                    value={actionPlan}
                    onChange={(e) => setActionPlan(e.target.value)}
                    placeholder="Passos práticos para evitar a repetição..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-xs text-white placeholder:text-white/10 focus:border-accent/30 focus:outline-none transition-all min-h-[100px] font-sans"
                  />
                </div>

                <button
                  onClick={() => onTransmute(failure.id)}
                  disabled={!canTransmute}
                  className={`w-full py-4 rounded-2xl font-sans font-bold text-[10px] tracking-[0.3em] transition-all uppercase ${
                    canTransmute 
                      ? 'bg-accent text-white shadow-[0_0_25px_rgba(255,0,85,0.3)] hover:scale-[1.02]' 
                      : 'bg-white/5 text-white/10 cursor-not-allowed border border-white/5'
                  }`}
                >
                  Transmutar em Sabedoria
                </button>
              </div>
            ) : (
              <div className="space-y-6 pt-6 border-t border-white/5">
                <div className="space-y-2">
                  <span className="text-[9px] font-sans text-primary uppercase tracking-widest font-bold">Sabedoria Extraída</span>
                  <p className="text-xs text-white/90 italic font-sans leading-relaxed">"{failure.reflection}"</p>
                </div>
                <div className="space-y-2">
                  <span className="text-[9px] font-sans text-primary uppercase tracking-widest font-bold">Diretriz de Conduta</span>
                  <p className="text-xs text-white/90 font-sans leading-relaxed">→ {failure.actionPlan}</p>
                </div>
                <div className="flex items-center gap-2 text-primary/60 pt-2">
                  <Eye className="w-3 h-3" />
                  <span className="text-[9px] font-numeric uppercase tracking-widest font-bold">Sombra Transmutada (+25 XP)</span>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
