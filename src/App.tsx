import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as Icons from 'lucide-react';
import { useEgoStore } from './hooks/useEgoStore';
import { RadarChart } from './components/RadarChart';
import { HabitCard } from './components/HabitCard';
import { AddHabitModal } from './components/AddHabitModal';
import { AddCategoryModal } from './components/AddCategoryModal';
import { AddWeeklyGoalModal } from './components/AddWeeklyGoalModal';
import { ShadowLogScreen } from './screens/ShadowLogScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { QuestLogScreen } from './screens/QuestLogScreen';
import { CreateQuestScreen } from './screens/CreateQuestScreen';
import { QuestDetailScreen } from './screens/QuestDetailScreen';
import { WorkoutDashboardScreen } from './screens/WorkoutDashboardScreen';
import { WorkoutBuilderScreen } from './screens/WorkoutBuilderScreen';
import { ActiveWorkoutScreen } from './screens/ActiveWorkoutScreen';
import { WorkoutAnalyticsScreen } from './screens/WorkoutAnalyticsScreen';
import { DashboardScreen } from './screens/DashboardScreen';
import { Attributes, CategoryDefinition, Quest } from './types';

const AttributeIcon = ({ type, categories, className, style }: { type: string, categories: CategoryDefinition[], className?: string, style?: React.CSSProperties }) => {
  const cat = categories.find(c => c.id === type);
  const Icon = cat ? (Icons as any)[cat.iconName] : Icons.Star;
  
  const colors: Record<string, string> = {
    disciplina: 'text-primary',
    conhecimento: 'text-secondary',
    saude: 'text-primary',
    fisica: 'text-primary',
    potencial: 'text-accent',
    evolucao: 'text-primary',
    financas: 'text-secondary',
  };

  return <Icon className={`${className || 'w-4 h-4'} ${!className ? (colors[type] || 'text-text-secondary') : ''}`} style={style} />;
};

export default function App() {
  const state = useEgoStore();
  const checkDailyReset = useEgoStore(s => s.checkDailyReset);

  useEffect(() => {
    checkDailyReset();
  }, [checkDailyReset]);
  const completeHabit = useEgoStore(s => s.completeHabit);
  const addHabit = useEgoStore(s => s.addHabit);
  const registerFailure = useEgoStore(s => s.registerFailure);
  const transmuteFailure = useEgoStore(s => s.transmuteFailure);
  const addCategory = useEgoStore(s => s.addCategory);
  
  const [currentScreen, setCurrentScreen] = useState<'dashboard' | 'quests' | 'create_quest' | 'quest_detail' | 'shadows' | 'profile' | 'workout_dashboard' | 'workout_builder' | 'workout_active' | 'workout_analytics'>('dashboard');
  const [selectedQuestId, setSelectedQuestId] = useState<string | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [selectedDay, setSelectedDay] = useState<any>(null);
  const [showQuestComplete, setShowQuestComplete] = useState<{ title: string; xp: number } | null>(null);
  const [isAddHabitOpen, setIsAddHabitOpen] = useState(false);
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [isAddWeeklyGoalOpen, setIsAddWeeklyGoalOpen] = useState(false);

  // Calculate XP progress locally for now or add to store
  const getXpRequiredForLevel = (level: number) => Math.floor(100 * Math.pow(level, 1.5));
  const xpNeeded = getXpRequiredForLevel(state.level);
  const xpProgress = (state.xp / xpNeeded) * 100;

  const renderScreen = () => {
    switch (currentScreen) {
      case 'quests':
        return (
          <div className="h-screen w-full bg-background text-text-primary flex flex-col relative select-none pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
            <QuestLogScreen 
              onAddQuest={() => setCurrentScreen('create_quest')} 
              onViewQuest={(q) => {
                setSelectedQuestId(q.id);
                setCurrentScreen('quest_detail');
              }}
            />
            <nav className="glass border-t border-white/10 p-4 flex justify-around items-center z-50 flex-shrink-0">
              <button onClick={() => setCurrentScreen('dashboard')} className="flex flex-col items-center gap-1 text-text-secondary/30">
                <Icons.LayoutDashboard className="w-5 h-5 sm:w-6 sm:h-6" />
                <span className="text-[6.3px] sm:text-[7.2px] font-display">DASHBOARD</span>
              </button>
              <button onClick={() => setCurrentScreen('quests')} className="flex flex-col items-center gap-1 text-primary">
                <Icons.Trophy className="w-5 h-5 sm:w-6 sm:h-6" />
                <span className="text-[6.3px] sm:text-[7.2px] font-display">QUESTS</span>
              </button>
              <button onClick={() => setCurrentScreen('shadows')} className="flex flex-col items-center gap-1 text-text-secondary/30">
                <Icons.Ghost className="w-5 h-5 sm:w-6 sm:h-6" />
                <span className="text-[6.3px] sm:text-[7.2px] font-display">SOMBRAS</span>
              </button>
              <button onClick={() => setCurrentScreen('workout_dashboard')} className="flex flex-col items-center gap-1 text-text-secondary/30">
                <Icons.Dumbbell className="w-5 h-5 sm:w-6 sm:h-6" />
                <span className="text-[6.3px] sm:text-[7.2px] font-display">TREINO</span>
              </button>
              <button onClick={() => setCurrentScreen('profile')} className="flex flex-col items-center gap-1 text-text-secondary/30">
                <Icons.User className="w-5 h-5 sm:w-6 sm:h-6" />
                <span className="text-[6.3px] sm:text-[7.2px] font-display">PERFIL</span>
              </button>
            </nav>
          </div>
        );
      case 'create_quest':
        return (
          <CreateQuestScreen 
            onBack={() => setCurrentScreen('quests')} 
            onSuccess={() => setCurrentScreen('quests')}
          />
        );
      case 'quest_detail':
        return selectedQuestId ? (
          <QuestDetailScreen 
            questId={selectedQuestId}
            onBack={() => {
              setSelectedQuestId(null);
              setCurrentScreen('quests');
            }}
            onComplete={(title, xp) => {
              setShowQuestComplete({ title, xp });
              setSelectedQuestId(null);
              setCurrentScreen('quests');
            }}
          />
        ) : null;
      case 'shadows':
        return <ShadowLogScreen onBack={() => setCurrentScreen('dashboard')} />;
      case 'profile':
        return <ProfileScreen onBack={() => setCurrentScreen('dashboard')} />;
      case 'workout_dashboard':
        return (
          <WorkoutDashboardScreen 
            templates={state.workoutTemplates}
            logs={state.workoutLogs}
            onStartWorkout={(template, day) => {
              setSelectedTemplate(template);
              setSelectedDay(day);
              setCurrentScreen('workout_active');
            }}
            onCreateTemplate={() => setCurrentScreen('workout_builder')}
            onViewAnalytics={() => setCurrentScreen('workout_analytics')}
            onDeleteTemplate={state.deleteWorkoutTemplate}
            onBack={() => setCurrentScreen('dashboard')}
          />
        );
      case 'workout_builder':
        return (
          <WorkoutBuilderScreen 
            onSave={(template) => {
              state.addWorkoutTemplate(template);
              setCurrentScreen('workout_dashboard');
            }}
            onBack={() => setCurrentScreen('workout_dashboard')}
          />
        );
      case 'workout_active':
        return selectedTemplate && selectedDay ? (
          <ActiveWorkoutScreen 
            template={selectedTemplate}
            day={selectedDay}
            lastLogs={state.workoutLogs}
            onFinish={(log) => {
              state.saveWorkoutLog(log);
              setCurrentScreen('workout_dashboard');
            }}
            onCancel={() => setCurrentScreen('workout_dashboard')}
          />
        ) : null;
      case 'workout_analytics':
        return (
          <WorkoutAnalyticsScreen 
            logs={state.workoutLogs}
            templates={state.workoutTemplates}
            onBack={() => setCurrentScreen('workout_dashboard')}
          />
        );
      default:
        return (
          <DashboardScreen 
            onNavigate={setCurrentScreen}
            onAddHabit={() => setIsAddHabitOpen(true)}
            onAddCategory={() => setIsAddCategoryOpen(true)}
            onAddWeeklyGoal={() => {
              if (state.weeklyGoals.length >= 2) {
                const toast = document.createElement('div');
                toast.className = 'fixed top-24 left-1/2 -translate-x-1/2 glass px-6 py-3 rounded-full border border-accent/30 text-accent font-display text-[9px] tracking-widest z-[100] animate-bounce';
                toast.innerText = "Slots de Missão ocupados. Conclua uma meta antes de iniciar outra.";
                document.body.appendChild(toast);
                setTimeout(() => toast.remove(), 3000);
                return;
              }
              setIsAddWeeklyGoalOpen(true);
            }}
          />
        );
    }
  };

  return (
    <>
      {renderScreen()}

      <AddHabitModal 
        isOpen={isAddHabitOpen} 
        onClose={() => setIsAddHabitOpen(false)} 
        onAdd={addHabit} 
        availableCategories={state.categories}
      />

      <AddCategoryModal
        isOpen={isAddCategoryOpen}
        onClose={() => setIsAddCategoryOpen(false)}
        onAdd={addCategory}
      />

      <AddWeeklyGoalModal
        isOpen={isAddWeeklyGoalOpen}
        onClose={() => setIsAddWeeklyGoalOpen(false)}
        onAdd={state.addWeeklyGoal}
        availableCategories={state.categories}
      />

      <AnimatePresence>
        {showQuestComplete && currentScreen !== 'dashboard' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-background/40 backdrop-blur-2xl"
          >
            {/* Partículas subindo */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {[...Array(20)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ y: "110%", x: `${Math.random() * 100}%`, opacity: 0 }}
                  animate={{ 
                    y: "-10%", 
                    opacity: [0, 1, 0],
                    scale: [0.5, 1, 0.5]
                  }}
                  transition={{ 
                    duration: 2 + Math.random() * 3, 
                    repeat: Infinity,
                    delay: Math.random() * 2
                  }}
                  className="absolute w-1 h-1 bg-primary rounded-full shadow-[0_0_10px_rgba(215,255,0,0.8)]"
                />
              ))}
            </div>

            <motion.div
              initial={{ scale: 0.8, y: 40, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              className="glass p-10 rounded-[40px] border-primary/30 text-center space-y-8 max-w-sm w-full relative overflow-hidden shadow-[0_0_50px_rgba(215,255,0,0.15)]"
            >
              <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-full -z-10" />
              
              <motion.div 
                animate={{ 
                  scale: [1, 1.1, 1],
                  rotate: [0, 5, -5, 0]
                }}
                transition={{ duration: 4, repeat: Infinity }}
                className="w-24 h-24 bg-primary/20 rounded-3xl flex items-center justify-center mx-auto shadow-[0_0_40px_rgba(215,255,0,0.4)] border border-primary/30"
              >
                <Icons.Trophy className="w-12 h-12 text-primary" />
              </motion.div>

              <div className="space-y-3">
                <motion.h2 
                  animate={{ textShadow: ["0 0 10px rgba(215,255,0,0)", "0 0 20px rgba(215,255,0,0.5)", "0 0 10px rgba(215,255,0,0)"] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="text-4xl font-display text-primary uppercase tracking-tighter italic"
                >
                  Quest Completed
                </motion.h2>
                <p className="text-text-primary/80 font-display uppercase tracking-[0.2em] text-xs">{showQuestComplete.title}</p>
              </div>

              <div className="py-6 border-y border-white/10">
                <p className="text-[9px] font-mono text-text-secondary/40 uppercase mb-2 tracking-widest">Recompensa de Jornada</p>
                <motion.p 
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  className="text-5xl font-display text-text-primary tracking-tighter"
                >
                  +{showQuestComplete.xp} <span className="text-primary text-2xl">XP</span>
                </motion.p>
              </div>

              <button
                onClick={() => {
                  setShowQuestComplete(null);
                  if (currentScreen === 'quest_detail') {
                    setCurrentScreen('quests');
                    setSelectedQuestId(null);
                  }
                }}
                className="w-full py-5 bg-primary text-background font-display text-sm tracking-[0.2em] rounded-2xl shadow-[0_0_30px_rgba(215,255,0,0.5)] hover:brightness-110 active:scale-95 transition-all uppercase font-bold"
              >
                Receber Recompensa
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
