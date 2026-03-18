import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { UserState, Habit, Failure, Attributes, Quest, WeeklyGoal, WorkoutTemplate, WorkoutLog } from '../types';

interface EgoStore extends UserState {
  awardXp: (amount: number, targetCategory: keyof Attributes, options?: { timeContext?: string; isStreak?: boolean; isOverload?: boolean }) => number;
  completeHabit: (id: string) => number | undefined;
  addHabit: (habit: Omit<Habit, 'id' | 'completedToday' | 'streak' | 'lastCompleted'>) => void;
  addQuest: (quest: Omit<Quest, 'id' | 'createdAt' | 'isCompleted'>) => void;
  completeQuestStep: (questId: string, stepId: string) => { xp: number; isLast: boolean; questTitle: string } | undefined;
  abandonQuest: (questId: string) => void;
  addWeeklyGoal: (goal: Omit<WeeklyGoal, 'id' | 'isCompleted'>) => void;
  deleteWeeklyGoal: (id: string) => void;
  deleteHabit: (id: string) => void;
  deleteCategory: (id: string) => void;
  completeWeeklyGoal: (id: string) => { xp: number; category: string } | undefined;
  registerFailure: (failure: Omit<Failure, 'id' | 'transmuted' | 'timestamp'>) => void;
  transmuteFailure: (id: string) => void;
  addCategory: (label: string, iconName: string) => void;
  logActivity: (type: 'habit' | 'transmutation' | 'level_up' | 'quest' | 'weekly_goal', description: string, xpGained: number) => void;
  addWorkoutTemplate: (template: Omit<WorkoutTemplate, 'id'>) => void;
  deleteWorkoutTemplate: (id: string) => void;
  saveWorkoutLog: (log: Omit<WorkoutLog, 'id'>) => void;
  setCustomAttributeName: (name: string | null) => void;
  updateProfile: (name: string, picture: string | null) => void;
  checkDailyReset: () => void;
}

const INITIAL_STATE: UserState = {
  level: 1,
  xp: 0,
  totalXp: 0,
  attributeXp: {
    disciplina: 0,
    conhecimento: 0,
    saude: 0,
    fisica: 0,
    custom: 0,
  },
  attributeLevels: {
    disciplina: 1,
    conhecimento: 1,
    saude: 1,
    fisica: 1,
    custom: 1,
  },
  attributes: {
    disciplina: 1,
    conhecimento: 1,
    saude: 1,
    fisica: 1,
    custom: 1,
    potencial: 100,
    evolucao: 0,
  },
  categories: [
    { id: 'disciplina', label: 'Disciplina', iconName: 'Shield' },
    { id: 'conhecimento', label: 'Conhecimento', iconName: 'BookOpen' },
    { id: 'saude', label: 'Saúde', iconName: 'Heart' },
    { id: 'fisica', label: 'Física', iconName: 'Dumbbell' },
    { id: 'custom', label: 'Custom', iconName: 'Star' },
    { id: 'potencial', label: 'Potencial', iconName: 'Target' },
    { id: 'evolucao', label: 'Evolução', iconName: 'TrendingUp' },
  ],
  habits: [
    { id: '1', title: 'Treino de Calistenia', difficulty: 'hard', categories: ['fisica'], completedToday: false, streak: 0, lastCompleted: null, xpReward: 60 },
    { id: '2', title: 'Revisão de Conteúdo', difficulty: 'medium', categories: ['conhecimento'], completedToday: false, streak: 0, lastCompleted: null, xpReward: 40 },
    { id: '3', title: 'Beber 2L de Água', difficulty: 'easy', categories: ['saude'], completedToday: false, streak: 0, lastCompleted: null, xpReward: 20 },
  ],
  failures: [],
  activities: [],
  activeQuests: [],
  weeklyGoals: [],
  badges: [
    { id: 'b1', title: 'Ciclista de Elite', description: 'Completou a Quest de 50km de MTB.', iconName: 'Bike', isUnlocked: false, category: 'fisica' },
    { id: 'b2', title: 'Mestre da Calistenia', description: 'Atingiu Nível 20 no eixo Física.', iconName: 'Dumbbell', isUnlocked: false, category: 'fisica' },
    { id: 'b3', title: 'Alquimista Mental', description: 'Transmutou 10 derrotas no Shadow Log.', iconName: 'Gem', isUnlocked: false, category: 'evolucao' },
    { id: 'b4', title: 'Mestre da Disciplina', description: 'Manteve um streak de 30 dias.', iconName: 'Shield', isUnlocked: false, category: 'disciplina' },
  ],
  streak: 0,
  lastCheckIn: null,
  isDesaturated: false,
  workoutTemplates: [],
  workoutLogs: [],
  potentialXp: 0,
  evolutionXp: 0,
  customAttributeName: null,
  userName: 'OPERADOR_01',
  profilePicture: null,
  historicalLevels: [],
};

const getXpRequiredForLevel = (level: number) => Math.floor(100 * Math.pow(level, 1.5));

export const useEgoStore = create<EgoStore>()(
  persist(
    (set, get) => ({
      ...INITIAL_STATE,

      checkDailyReset: () => {
        const today = new Date().toDateString();
        const state = get();
        if (state.lastCheckIn !== today) {
          const newHistorical = [
            ...state.historicalLevels, 
            { 
              date: today, 
              level: state.level,
              attributeLevels: { ...state.attributeLevels }
            }
          ];
          // Keep only last 60 days
          if (newHistorical.length > 60) newHistorical.shift();
          
          set({ 
            lastCheckIn: today,
            historicalLevels: newHistorical,
            habits: state.habits.map(h => ({ ...h, completedToday: false }))
          });
        }
      },

      logActivity: (type, description, xpGained) => {
        set(state => ({
          activities: [
            {
              id: Math.random().toString(36).substr(2, 9),
              type,
              description,
              xpGained,
              timestamp: Date.now(),
            },
            ...(state.activities || []).slice(0, 9),
          ]
        }));
      },

      awardXp: (amount, targetCategory, options = {}) => {
        if (isNaN(amount) || amount <= 0) return 0;

        const hour = options.timeContext === 'night' ? 22 : (options.timeContext === 'day' ? 10 : new Date().getHours());
        let finalAmount = amount;
        if (hour >= 22) finalAmount *= 0.8;
        finalAmount = Math.round(finalAmount);

        set(state => {
          const newAttributeXp = { ...state.attributeXp };
          const newAttributeLevels = { ...state.attributeLevels };
          const basePillars = ['disciplina', 'conhecimento', 'saude', 'fisica'];
          if (state.customAttributeName) basePillars.push('custom');

          // Distribute XP to target
          newAttributeXp[targetCategory] = (newAttributeXp[targetCategory] || 0) + finalAmount;

          // Habit Bonus: 10% to Disciplina
          if (options.isStreak) {
            newAttributeXp['disciplina'] = (newAttributeXp['disciplina'] || 0) + (finalAmount * 0.1);
          }

          // Overload Bonus: +50 XP to Fisica
          if (options.isOverload) {
            newAttributeXp['fisica'] = (newAttributeXp['fisica'] || 0) + 50;
          }

          // Level Up Logic for all attributes
          Object.keys(newAttributeXp).forEach(attr => {
            let req = getXpRequiredForLevel(newAttributeLevels[attr] || 1);
            while (newAttributeXp[attr] >= req) {
              newAttributeXp[attr] -= req;
              newAttributeLevels[attr] = (newAttributeLevels[attr] || 1) + 1;
              req = getXpRequiredForLevel(newAttributeLevels[attr]);
            }
          });

          // Bottleneck Rule: Account Level is the MIN of base attributes
          const currentLevels = basePillars.map(p => newAttributeLevels[p] || 1);
          const newAccountLevel = Math.min(...currentLevels);
          const levelUpOccurred = newAccountLevel > state.level;

          // Potencial vs Evolução calculation
          // Progress % = currentXP / XP_Needed
          const progressSum = basePillars.reduce((sum, p) => {
            const req = getXpRequiredForLevel(newAttributeLevels[p] || 1);
            return sum + (newAttributeXp[p] / req);
          }, 0);
          const avgProgress = progressSum / basePillars.length;
          
          const potencial = levelUpOccurred ? 100 : Math.max(0, 100 - (avgProgress * 100));
          const evolucao = 100 - potencial;

          // Create normalized attributes object with all categories
          const normalizedAttributes: Attributes = {
            disciplina: newAttributeLevels.disciplina || 1,
            conhecimento: newAttributeLevels.conhecimento || 1,
            saude: newAttributeLevels.saude || 1,
            fisica: newAttributeLevels.fisica || 1,
            custom: newAttributeLevels.custom || 1,
            potencial,
            evolucao,
          };

          // Add any other dynamic categories
          Object.keys(newAttributeLevels).forEach(key => {
            if (!(key in normalizedAttributes)) {
              normalizedAttributes[key] = newAttributeLevels[key];
            }
          });

          return {
            level: newAccountLevel,
            attributeXp: newAttributeXp,
            attributeLevels: newAttributeLevels,
            attributes: normalizedAttributes,
            totalXp: (state.totalXp || 0) + finalAmount,
          };
        });

        return finalAmount;
      },

      completeHabit: (id) => {
        const habit = get().habits.find(h => h.id === id);
        if (!habit || habit.completedToday) return;

        const xpMap = { easy: 20, medium: 40, hard: 60 };
        const baseAmount = xpMap[habit.difficulty];
        
        const now = new Date();
        const isNight = now.getHours() >= 22;

        const actualXp = get().awardXp(baseAmount, habit.categories[0] as any, { 
          isStreak: habit.streak > 0,
          timeContext: isNight ? 'night' : 'day'
        });

        get().logActivity('habit', `Hábito: ${habit.title}`, actualXp);

        set(state => ({
          habits: state.habits.map(h => 
            h.id === id ? { 
              ...h, 
              completedToday: true, 
              streak: h.streak + 1,
              lastCompleted: Date.now()
            } : h
          ),
          streak: Math.max(state.streak, habit.streak + 1)
        }));

        return actualXp;
      },

      addHabit: (habit) => {
        const newHabit: Habit = {
          ...habit,
          id: Math.random().toString(36).substr(2, 9),
          completedToday: false,
          streak: 0,
          lastCompleted: null,
        };
        set(state => ({ habits: [...state.habits, newHabit] }));
      },

      deleteHabit: (id) => {
        set(state => ({
          habits: state.habits.filter(h => h.id !== id)
        }));
      },

      addQuest: (quest) => {
        if (get().activeQuests.length >= 3) {
          throw new Error('Limite de 3 missões ativas atingido.');
        }

        const newQuest: Quest = {
          ...quest,
          id: Math.random().toString(36).substr(2, 9),
          createdAt: new Date().toISOString(),
          isCompleted: false,
        };

        set(state => ({
          activeQuests: [...state.activeQuests, newQuest],
        }));
      },

      completeQuestStep: (questId, stepId) => {
        const quest = get().activeQuests.find(q => q.id === questId);
        if (!quest) return;

        const step = quest.steps.find(s => s.id === stepId);
        if (!step || step.isCompleted) return;

        const xp = step.xpReward;
        const isLastStep = quest.steps.filter(s => !s.isCompleted).length === 1;

        get().awardXp(xp, quest.category as any);
        get().logActivity('quest', `Checkpoint: ${step.title}`, xp);

        if (isLastStep) {
          get().awardXp(quest.finalBonusXP, quest.category as any);
          get().logActivity('quest', `QUEST COMPLETE: ${quest.title}`, quest.finalBonusXP);
        }

        set(state => {
          const newQuests = state.activeQuests.map(q => {
            if (q.id === questId) {
              const newSteps = q.steps.map(s => 
                s.id === stepId ? { ...s, isCompleted: true } : s
              );
              return { ...q, steps: newSteps, isCompleted: isLastStep };
            }
            return q;
          });

          const activeOnly = newQuests.filter(q => !q.isCompleted);

          return { 
            activeQuests: activeOnly,
          };
        });

        return { xp, isLast: isLastStep, questTitle: quest.title };
      },

      abandonQuest: (questId) => {
        set(state => ({
          activeQuests: state.activeQuests.filter(q => q.id !== questId),
        }));
      },

      addWeeklyGoal: (goal) => {
        const { weeklyGoals } = get();
        if (weeklyGoals.length >= 2) return; // Max 2 slots

        const newGoal: WeeklyGoal = {
          ...goal,
          id: Math.random().toString(36).substring(2, 9),
          isCompleted: false,
        };

        set((state) => ({
          weeklyGoals: [...state.weeklyGoals, newGoal],
        }));
      },

      deleteWeeklyGoal: (id) => {
        set(state => ({
          weeklyGoals: state.weeklyGoals.filter(g => g.id !== id)
        }));
      },

      completeWeeklyGoal: (id) => {
        const { weeklyGoals, awardXp, logActivity } = get();
        const goal = weeklyGoals.find((g) => g.id === id);

        if (!goal) return undefined;

        // Award XP to category + 50 to Disciplina
        awardXp(goal.xpValue, goal.category as keyof Attributes);
        awardXp(50, 'disciplina');

        logActivity('weekly_goal', `Meta Semanal: ${goal.title}`, goal.xpValue + 50);

        set((state) => ({
          weeklyGoals: state.weeklyGoals.filter((g) => g.id !== id),
        }));

        return { xp: goal.xpValue, category: goal.category };
      },

      registerFailure: (failure) => {
        const newFailure: Failure = {
          ...failure,
          id: Math.random().toString(36).substr(2, 9),
          transmuted: false,
          timestamp: Date.now(),
        };
        set(state => ({
          failures: [newFailure, ...state.failures],
          isDesaturated: true,
        }));
      },

      transmuteFailure: (id) => {
        const failure = get().failures.find(f => f.id === id);
        if (!failure || failure.transmuted) return;

        // Alquimia Mental: 200 XP
        get().awardXp(200, failure.category as any);
        get().logActivity('transmutation', `Alquimia Mental: ${failure.title}`, 200);

        set(state => {
          const newFailures = state.failures.map(f => f.id === id ? { ...f, transmuted: true } : f);
          return {
            failures: newFailures,
            isDesaturated: newFailures.some(f => !f.transmuted),
          };
        });
      },

      addCategory: (label, iconName) => {
        const id = label.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, '_');
        if (get().attributes[id] !== undefined) return;

        set(state => ({
          attributes: { ...state.attributes, [id]: 1 },
          attributeLevels: { ...state.attributeLevels, [id]: 1 },
          attributeXp: { ...state.attributeXp, [id]: 0 },
          categories: [...state.categories, { id, label, iconName }]
        }));
      },

      deleteCategory: (id) => {
        const basePillars = ['disciplina', 'conhecimento', 'saude', 'fisica', 'custom', 'potencial', 'evolucao'];
        if (basePillars.includes(id)) return;

        set(state => {
          const { [id]: _, ...newAttributes } = state.attributes;
          const { [id]: __, ...newAttributeLevels } = state.attributeLevels;
          const { [id]: ___, ...newAttributeXp } = state.attributeXp;
          
          return {
            categories: state.categories.filter(c => c.id !== id),
            attributes: newAttributes as Attributes,
            attributeLevels: newAttributeLevels as Record<string, number>,
            attributeXp: newAttributeXp as Record<string, number>,
          };
        });
      },

      addWorkoutTemplate: (template) => {
        const newTemplate: WorkoutTemplate = {
          ...template,
          id: Math.random().toString(36).substr(2, 9),
        };
        set(state => ({
          workoutTemplates: [...state.workoutTemplates, newTemplate]
        }));
      },

      deleteWorkoutTemplate: (id) => {
        set(state => ({
          workoutTemplates: state.workoutTemplates.filter(t => t.id !== id)
        }));
      },

      saveWorkoutLog: (log) => {
        const state = get();
        const lastLog = state.workoutLogs.find(l => l.templateId === log.templateId);
        const isOverload = lastLog ? log.totalVolume > lastLog.totalVolume : false;

        const newLog: WorkoutLog = {
          ...log,
          id: Math.random().toString(36).substr(2, 9),
        };
        
        // Award XP to Fisica: 100 base + 50 overload
        get().awardXp(100, 'fisica', { isOverload });
        get().logActivity('habit', `Treino Concluído: ${log.totalVolume}kg volume`, 100 + (isOverload ? 50 : 0));

        set(state => ({
          workoutLogs: [newLog, ...state.workoutLogs]
        }));
      },

      setCustomAttributeName: (name) => set({ customAttributeName: name }),
      
      updateProfile: (name, picture) => set({ userName: name, profilePicture: picture }),
    }),
    {
      name: 'ego_rpg_state',
    }
  )
);
