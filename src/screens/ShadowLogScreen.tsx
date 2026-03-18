import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Ghost, ArrowLeft, Skull, Gem, X } from 'lucide-react';
import { useEgoStore } from '../hooks/useEgoStore';
import { ShadowCard } from '../components/ShadowCard';
import { Attributes } from '../types';

interface Props {
  onBack: () => void;
}

export const ShadowLogScreen: React.FC<Props> = ({ onBack }) => {
  const { failures, registerFailure, transmuteFailure } = useEgoStore();
  const [isAdding, setIsAdding] = useState(false);
  
  const [newFailure, setNewFailure] = useState({
    title: '',
    description: '',
    category: 'disciplina' as keyof Attributes,
  });

  const activeShadows = failures.filter(f => !f.transmuted);
  const transmutedWisdom = failures.filter(f => f.transmuted);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFailure.title || !newFailure.description) return;
    
    registerFailure({
      ...newFailure,
      reflection: '',
      actionPlan: '',
    });
    setIsAdding(false);
    setNewFailure({ title: '', description: '', category: 'disciplina' });
  };

  return (
    <div className="h-screen w-full bg-background text-white flex flex-col relative select-none pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      {/* Header Minimalista */}
      <header className="p-6 pb-4 flex-shrink-0">
        <div className="max-w-md mx-auto w-full flex justify-between items-end">
          <div className="space-y-1">
            <button onClick={onBack} className="text-[10px] font-sans text-text-secondary/40 uppercase tracking-[0.4em] font-medium flex items-center gap-2 mb-2">
              <ArrowLeft className="w-3 h-3" /> Voltar
            </button>
            <h1 className="text-2xl font-sans font-bold text-white tracking-tight">Shadow Lab</h1>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-sans text-accent uppercase tracking-widest block mb-1 font-bold">Sombras</span>
            <span className="text-5xl font-numeric font-bold text-accent leading-none tracking-tighter shadow-[0_0_20px_rgba(255,0,85,0.2)]">{activeShadows.length}</span>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto max-w-md mx-auto w-full p-6 space-y-12 pb-32 scroll-smooth">
        {/* Active Shadows Section (Binary: Grayscale/Dark) */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[10px] font-sans tracking-[0.3em] text-text-secondary/30 uppercase font-bold">Alvos Pendentes</h2>
            <button 
              onClick={() => setIsAdding(true)}
              className="text-[10px] font-sans text-accent uppercase tracking-widest font-bold"
            >
              + Registrar
            </button>
          </div>
          
          <div className="space-y-4">
            {activeShadows.length > 0 ? (
              activeShadows.map(failure => (
                <ShadowCard 
                  key={failure.id} 
                  failure={failure} 
                  onTransmute={transmuteFailure} 
                />
              ))
            ) : (
              <div className="py-12 text-center space-y-4 border border-dashed border-white/5 rounded-3xl">
                <Ghost className="w-8 h-8 text-text-secondary/10 mx-auto" />
                <p className="text-[10px] font-sans text-text-secondary/20 uppercase tracking-[0.4em]">Nenhuma Sombra Detectada.</p>
              </div>
            )}
          </div>
        </section>

        {/* Transmuted Wisdom Section (Binary: Neon Glow) */}
        {transmutedWisdom.length > 0 && (
          <section className="space-y-6 pt-6 border-t border-white/5">
            <h2 className="text-[10px] font-sans tracking-[0.3em] text-primary/40 uppercase font-bold">Sabedoria Extraída</h2>
            <div className="space-y-4">
              {transmutedWisdom.map(failure => (
                <ShadowCard 
                  key={failure.id} 
                  failure={failure} 
                  onTransmute={transmuteFailure} 
                />
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Add Failure Modal */}
      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-background/90 backdrop-blur-xl"
          >
            <div className="absolute inset-0" onClick={() => setIsAdding(false)} />
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="relative glass p-8 rounded-[40px] border-accent/20 w-full max-w-sm space-y-8"
            >
              <div className="text-center space-y-2">
                <h2 className="text-2xl font-sans font-bold text-accent tracking-tight uppercase">Registrar Falha</h2>
                <p className="text-[10px] font-sans text-text-secondary/40 uppercase tracking-widest">Seja brutalmente honesto.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[9px] font-sans text-text-secondary/40 uppercase tracking-widest ml-1">O que aconteceu?</label>
                  <input
                    type="text"
                    required
                    value={newFailure.title}
                    onChange={e => setNewFailure({ ...newFailure, title: e.target.value })}
                    placeholder="Título da Sombra"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-xs focus:outline-none focus:border-accent/30 transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-sans text-text-secondary/40 uppercase tracking-widest ml-1">Relato Cru</label>
                  <textarea
                    required
                    value={newFailure.description}
                    onChange={e => setNewFailure({ ...newFailure, description: e.target.value })}
                    placeholder="Descreva a derrota sem desculpas..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-xs focus:outline-none focus:border-accent/30 transition-all min-h-[120px]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-5 bg-accent text-white font-sans font-bold text-xs tracking-[0.3em] rounded-2xl shadow-[0_0_30px_rgba(255,0,85,0.3)] hover:scale-[1.02] transition-all uppercase"
                >
                  Confirmar Registro
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
