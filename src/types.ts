
export interface Attributes {
  disciplina: number;
  conhecimento: number;
  saude: number;
  fisica: number;
  custom: number;
  potencial: number;
  evolucao: number;
  [key: string]: number;
}

export interface CategoryDefinition {
  id: string;
  label: string;
  iconName: string;
}

export interface Habit {
  id: string;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  categories: string[];
  completedToday: boolean;
  streak: number;
  lastCompleted: number | null;
  xpReward?: number;
}

export interface Failure {
  id: string;
  title: string;
  description: string;
  reflection: string;
  actionPlan: string;
  transmuted: boolean;
  category: string;
  timestamp: number;
}

export enum DeadlineUnit {
  DAYS = 'DAYS',
  WEEKS = 'WEEKS',
  MONTHS = 'MONTHS',
  YEARS = 'YEARS',
}

export interface QuestStep {
  id: string;
  title: string;
  xpReward: number;
  isCompleted: boolean;
}

export interface Quest {
  id: string;
  title: string;
  deadlineValue: number;
  deadlineUnit: DeadlineUnit;
  createdAt: string;
  steps: QuestStep[];
  finalBonusXP: number;
  category: string;
  isCompleted: boolean;
}

export interface Activity {
  id: string;
  type: 'habit' | 'transmutation' | 'level_up' | 'quest' | 'weekly_goal';
  description: string;
  xpGained: number;
  timestamp: number;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  iconName: string;
  isUnlocked: boolean;
  category: string | 'special';
}

export interface SetLog {
  reps: number;
  kg: number;
  rpe: number;
  volume: number;
}

export interface ExerciseLog {
  exerciseId: string;
  exerciseName: string;
  sets: SetLog[];
  notes: string;
}

export interface WorkoutLog {
  id: string;
  templateId: string;
  dayId: string;
  timestamp: number;
  duration: number; // in seconds
  exercises: ExerciseLog[];
  totalVolume: number;
}

export interface ExerciseConfig {
  id: string;
  name: string;
  muscleGroup: string;
  targetSets: number;
  targetReps: number;
  currentKg: number;
  restSeconds: number;
  notes: string;
}

export interface WorkoutDay {
  id: string;
  name: string;
  index: number; // 1-7
  exercises: ExerciseConfig[];
}

export interface WorkoutTemplate {
  id: string;
  name: string;
  frequency: number;
  icon: string;
  days: WorkoutDay[];
}

export interface WeeklyGoal {
  id: string;
  title: string;
  category: string;
  isCompleted: boolean;
  xpValue: number;
}

export interface UserState {
  level: number;
  xp: number;
  totalXp: number;
  attributeXp: Record<string, number>;
  attributeLevels: Record<string, number>;
  attributes: Attributes;
  categories: CategoryDefinition[];
  habits: Habit[];
  failures: Failure[];
  activities: Activity[];
  activeQuests: Quest[];
  weeklyGoals: WeeklyGoal[];
  badges: Badge[];
  streak: number;
  lastCheckIn: string | null;
  isDesaturated: boolean;
  workoutTemplates: WorkoutTemplate[];
  workoutLogs: WorkoutLog[];
  potentialXp: number;
  evolutionXp: number;
  customAttributeName: string | null;
  userName: string;
  profilePicture: string | null;
  historicalLevels: { date: string; level: number; attributeLevels: Record<string, number> }[];
}
