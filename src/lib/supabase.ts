import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('Supabase 환경 변수가 설정되지 않았습니다. .env 파일을 확인해주세요.');
}

export const supabase = createClient(
    supabaseUrl || 'https://placeholder.supabase.co',
    supabaseAnonKey || 'placeholder-key'
);

// 사용자 프로필 타입 정의
export interface UserProfile {
    id: string;
    firebase_uid: string;
    email: string;
    display_name: string | null;
    photo_url: string | null;
    provider: 'google' | 'kakao' | 'email';
    created_at: string;
    updated_at: string;
    // 추가 프로필 정보
    height?: number;
    weight?: number;
    birth_date?: string;
    gender?: 'male' | 'female' | 'other';
    fitness_level?: 'beginner' | 'intermediate' | 'advanced';
    goals?: string[];
}

// 운동 기록 타입 정의
export interface WorkoutRecord {
    id: string;
    user_id: string;
    workout_type: string;
    exercise_name: string;
    sets: number;
    reps: number;
    duration_seconds: number;
    safety_score: number;
    metrics: {
        knee_stability: number;
        spine_alignment: number;
        balance: number;
        range_of_motion: number;
    };
    warnings: string[];
    created_at: string;
}

// 사용자 프로필 조회
export async function getUserProfile(firebaseUid: string): Promise<UserProfile | null> {
    const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('firebase_uid', firebaseUid)
        .single();

    if (error) {
        console.error('프로필 조회 오류:', error);
        return null;
    }

    return data;
}

// 사용자 프로필 생성 또는 업데이트
export async function upsertUserProfile(profile: Partial<UserProfile> & { firebase_uid: string }): Promise<UserProfile | null> {
    const { data, error } = await supabase
        .from('user_profiles')
        .upsert(
            {
                ...profile,
                updated_at: new Date().toISOString(),
            },
            {
                onConflict: 'firebase_uid',
            }
        )
        .select()
        .single();

    if (error) {
        console.error('프로필 저장 오류:', error);
        return null;
    }

    return data;
}

// 사용자 프로필 업데이트
export async function updateUserProfile(
    firebaseUid: string,
    updates: Partial<Omit<UserProfile, 'id' | 'firebase_uid' | 'created_at'>>
): Promise<UserProfile | null> {
    const { data, error } = await supabase
        .from('user_profiles')
        .update({
            ...updates,
            updated_at: new Date().toISOString(),
        })
        .eq('firebase_uid', firebaseUid)
        .select()
        .single();

    if (error) {
        console.error('프로필 업데이트 오류:', error);
        return null;
    }

    return data;
}

// 운동 기록 저장
export async function saveWorkoutRecord(record: Omit<WorkoutRecord, 'id' | 'created_at'>): Promise<WorkoutRecord | null> {
    const { data, error } = await supabase
        .from('workout_records')
        .insert({
            ...record,
            created_at: new Date().toISOString(),
        })
        .select()
        .single();

    if (error) {
        console.error('운동 기록 저장 오류:', error);
        return null;
    }

    return data;
}

// 사용자의 운동 기록 조회
export async function getWorkoutRecords(
    userId: string,
    limit: number = 10,
    offset: number = 0
): Promise<WorkoutRecord[]> {
    const { data, error } = await supabase
        .from('workout_records')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

    if (error) {
        console.error('운동 기록 조회 오류:', error);
        return [];
    }

    return data || [];
}

// 사용자 통계 조회
export async function getUserStats(userId: string) {
    const { data, error } = await supabase
        .from('workout_records')
        .select('safety_score, workout_type, created_at')
        .eq('user_id', userId);

    if (error) {
        console.error('통계 조회 오류:', error);
        return null;
    }

    if (!data || data.length === 0) {
        return {
            totalWorkouts: 0,
            averageSafetyScore: 0,
            workoutsByType: {},
            recentTrend: [],
        };
    }

    const totalWorkouts = data.length;
    const averageSafetyScore = Math.round(
        data.reduce((sum, record) => sum + record.safety_score, 0) / totalWorkouts
    );

    const workoutsByType = data.reduce((acc, record) => {
        acc[record.workout_type] = (acc[record.workout_type] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    // 최근 7일 추이
    const recentTrend = data
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 7)
        .map((record) => ({
            date: record.created_at,
            score: record.safety_score,
        }));

    return {
        totalWorkouts,
        averageSafetyScore,
        workoutsByType,
        recentTrend,
    };
}

// 리더보드 데이터 조회
export async function getLeaderboard(period: 'weekly' | 'monthly' | 'allTime' = 'weekly', limit: number = 20) {
    let fromDate = new Date();

    if (period === 'weekly') {
        fromDate.setDate(fromDate.getDate() - 7);
    } else if (period === 'monthly') {
        fromDate.setMonth(fromDate.getMonth() - 1);
    } else {
        fromDate = new Date(0); // All time
    }

    const { data, error } = await supabase
        .from('leaderboard_view')
        .select('*')
        .gte('period_start', fromDate.toISOString())
        .order('total_score', { ascending: false })
        .limit(limit);

    if (error) {
        console.error('리더보드 조회 오류:', error);
        return [];
    }

    return data || [];
}
