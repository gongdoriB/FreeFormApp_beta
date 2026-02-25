import { 
  Session, 
  SquatReport, 
  ProgressReport, 
  LeaderboardEntry, 
  LiveSquatState 
} from '../types/freeform';
import { 
  getWorkoutRecords, 
  getUserStats, 
  getLeaderboard as getSupabaseLeaderboard,
  getUserProfile,
  WorkoutRecord,
  UserProfile
} from '../lib/supabase';
import { auth } from '../lib/firebase';

// Mock data imports for fallback/live simulation
import squatReportData from '../mocks/squatReport.json';
import liveSquatStateData from '../mocks/liveSquatState.json';

/**
 * FreeForm Squat MVP Service Layer
 * Transitioned from mocks to real Supabase integration
 */

export const freeformApi = {
  /**
   * 홈 화면 요약 데이터 조회
   */
  async getHomeSummary(): Promise<{ session: Session; progress: ProgressReport }> {
    const user = auth.currentUser;
    if (!user) throw new Error('User not authenticated');

    // API 호출 지연 시뮬레이션
    await new Promise(resolve => setTimeout(resolve, 500));

    const records = await getWorkoutRecords(user.uid, 10);
    const stats = await getUserStats(user.uid);
    const profile = await getUserProfile(user.uid);

    // 구색을 맞추기 위한 최신 세션 데이터 매핑
    const latestRecord = records[0];
    const session: Session = {
      sessionId: latestRecord?.id || 'new-session',
      userId: user.uid,
      exercise: 'squat',
      startedAt: latestRecord?.created_at || new Date().toISOString(),
      durationSec: latestRecord?.duration_seconds || 0,
      totalSets: latestRecord?.sets || 0,
      totalReps: latestRecord?.reps || 0
    };

    const progress: ProgressReport = {
      overallScore: stats?.averageSafetyScore || 0,
      previousScore: 0,
      grade: stats?.averageSafetyScore && stats.averageSafetyScore >= 90 ? 'A' : 'B',
      change: 0,
      period: '주간',
      radarMetrics: {
        balance: stats?.averageSafetyScore || 0,
        rom: stats?.averageSafetyScore || 0,
        stability: stats?.averageSafetyScore || 0,
        tempo: stats?.averageSafetyScore || 0,
        consistency: stats?.averageSafetyScore || 0
      },
      repAnalysis: [],
      history: (stats?.recentTrend || []).map(r => ({
        date: new Date(r.date).toLocaleDateString('ko-KR').slice(5, -1),
        score: r.score
      })).reverse(),
      longTermHistory: {
        recentKPI: [],
        allTimeKPI: []
      },
      balanceData: {
        current: { phaseDiff: 0, syncRate: 0, loadDistribution: { left: 50, right: 50 } },
        trend: []
      },
      romData: {
        current: {},
        trend: []
      },
      frequencyData: {
        current: { avgBPM: 0, avgRepDuration: 0, concentricTime: 0, eccentricTime: 0 },
        optimalRange: { min: 0, max: 0 },
        trend: []
      },
      amplitudeData: {
        current: { 
          left: { avg: 0, min: 0, max: 0, std: 0 }, 
          right: { avg: 0, min: 0, max: 0, std: 0 } 
        },
        trend: []
      },
      aiAnalysis: {
        summary: '전반적으로 양호합니다.',
        strengths: [],
        weaknesses: []
      }
    };

    return { session, progress };
  },

  /**
   * 실시간 스쿼트 상태 조회 (운동 중)
   * TODO: 실제 센서 소켓 연결 필요. 현재는 스키마 구조 유지를 위해 이전과 동일하게 시뮬레이션
   */
  async getLiveSquatState(): Promise<LiveSquatState> {
    return liveSquatStateData as LiveSquatState;
  },

  /**
   * 개별 스쿼트 세션 요약 리포트 조회
   */
  async getSquatSessionSummary(sessionId: string): Promise<SquatReport> {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // sessionId가 'latest'이면 최신 데이터 조회, 아니면 해당 ID로 조회 로직 (MVP는 mock fallback 포함)
    if (sessionId === 'latest') {
       const user = auth.currentUser;
       if (user) {
         const records = await getWorkoutRecords(user.uid, 1);
         if (records.length > 0) {
           const r = records[0];
           // WorkoutRecord를 SquatReport 형식이 맞게 변환 (간소화)
           return {
             ...squatReportData,
             overallScore: r.safety_score,
             metricsSummary: {
               balance: r.metrics.balance,
               stability: r.metrics.knee_stability,
               rom: r.metrics.range_of_motion,
               tempoConsistency: 90
             }
           } as SquatReport;
         }
       }
    }
    
    return squatReportData as SquatReport;
  },

  /**
   * 전체 운동 진행 리포트 조회
   */
  async getProgressReport(): Promise<ProgressReport> {
    const { progress } = await this.getHomeSummary();
    return progress;
  },

  /**
   * 리더보드 순위 조회
   */
  async getLeaderboard(): Promise<LeaderboardEntry[]> {
    const data = await getSupabaseLeaderboard('weekly', 10);
    const user = auth.currentUser;
    return data.map((item: any, index: number) => ({
      rank: index + 1,
      name: item.display_name || 'Unknown',
      score: item.total_score,
      workouts: item.workout_count || 0,
      isMe: item.firebase_uid === user?.uid,
      profileImage: item.photo_url || `https://ui-avatars.com/api/?name=${item.display_name || 'U'}&background=random`
    })) as LeaderboardEntry[];
  }
};
