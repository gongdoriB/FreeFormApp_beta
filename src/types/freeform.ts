export type ExerciseType = "squat";

export interface Session {
  sessionId: string;
  userId: string;
  exercise: ExerciseType;
  startedAt: string;
  durationSec: number;
  totalSets: number;
  totalReps: number;
}

export interface RepDetail {
  repIndex: number;
  leftAngleAvg: number;
  rightAngleAvg: number;
  leftRightDiff: number;
  stabilityScore: number;
}

export interface SetDetail {
  setIndex: number;
  repsDetected: number;
  setScore: number;
  repDetails: RepDetail[];
}

export interface DetectedIssue {
  type: "imbalance" | "rom_drop" | "tempo_unstable";
  severity: "low" | "medium" | "high";
  message: string;
  timestampSec?: number;
}

export interface AIAnalysis {
  summary: string;
  strengths: string[];
  improvements: string[];
}

export interface SquatReport {
  reportId: string;
  sessionId: string;
  overallScore: number;
  metricsSummary: {
    balance: number;
    stability: number;
    rom: number;
    tempoConsistency: number;
  };
  sets: SetDetail[];
  detectedIssues: DetectedIssue[];
  aiAnalysis: AIAnalysis;
}

export interface ProgressReport {
  overallScore: number;
  previousScore: number;
  grade: string;
  change: number;
  period: string;
  radarMetrics: {
    balance: number;
    rom: number;
    stability: number;
    tempo: number;
    consistency: number;
  };
  repAnalysis: Array<{ rep: number; score: number }>;
  history: Array<{ date: string; score: number }>;
  longTermHistory: {
    recentKPI: Array<{ date: string; balance: number; rom: number; tempo: number; stability: number; amplitude: number }>;
    allTimeKPI: Array<{ date: string; balance: number; rom: number; tempo: number; stability: number; amplitude: number }>;
  };
  balanceData: {
    current: { phaseDiff: number; syncRate: number; loadDistribution: { left: number; right: number } };
    trend: Array<{ date: string; symmetry: number; phaseDiff: number }>;
  };
  romData: {
    current: Record<string, { avg: number; min: number; max: number; target: number }>;
    trend: Array<{ date: string; knee: number; hip: number; ankle: number }>;
  };
  frequencyData: {
    current: { avgBPM: number; avgRepDuration: number; concentricTime: number; eccentricTime: number };
    optimalRange: { min: number; max: number };
    trend: Array<{ date: string; bpm: number; repDuration: number }>;
  };
  amplitudeData: {
    current: { left: { avg: number; min: number; max: number; std: number }; right: { avg: number; min: number; max: number; std: number } };
    trend: Array<{ date: string; left: number; right: number }>;
  };
  aiAnalysis: {
    summary: string;
    strengths: Array<{ title: string; description: string; icon: string; color: string }>;
    weaknesses: Array<{ title: string; description: string; icon: string; color: string }>;
  };
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  score: number;
   workouts: number;
  isMe: boolean;
  profileImage?: string;
  badge?: 'gold' | 'silver' | 'bronze';
}

export interface LiveSquatState {
  currentSet: number;
  currentReps: number;
  totalSets: number;
  lastRepScore: number;
  isCorrectPosture: boolean;
  warnings: string[];
}
