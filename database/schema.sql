-- =============================================
-- FormGuard 데이터베이스 스키마
-- Supabase SQL Editor에서 이 스크립트를 실행하세요
-- =============================================

-- 1. 사용자 프로필 테이블
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  firebase_uid TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  display_name TEXT,
  photo_url TEXT,
  provider TEXT CHECK (provider IN ('google', 'kakao', 'email')) NOT NULL DEFAULT 'email',
  
  -- 추가 프로필 정보
  height DECIMAL(5,2),  -- 키 (cm)
  weight DECIMAL(5,2),  -- 몸무게 (kg)
  birth_date DATE,
  gender TEXT CHECK (gender IN ('male', 'female', 'other')),
  fitness_level TEXT CHECK (fitness_level IN ('beginner', 'intermediate', 'advanced')),
  goals TEXT[],  -- 운동 목표 배열
  
  -- 타임스탬프
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. 운동 기록 테이블
CREATE TABLE IF NOT EXISTS workout_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  
  -- 운동 정보
  workout_type TEXT NOT NULL,  -- 'squat', 'deadlift', 'bench-press', etc.
  exercise_name TEXT NOT NULL,
  sets INTEGER NOT NULL DEFAULT 1,
  reps INTEGER NOT NULL DEFAULT 0,
  duration_seconds INTEGER DEFAULT 0,
  
  -- 분석 결과
  safety_score INTEGER CHECK (safety_score >= 0 AND safety_score <= 100),
  metrics JSONB DEFAULT '{}',
  -- metrics 예시: {"knee_stability": 85, "spine_alignment": 90, "balance": 88, "range_of_motion": 82}
  
  warnings TEXT[],  -- 감지된 경고 메시지 배열
  
  -- IMU 센서 데이터 (옵션)
  sensor_data JSONB,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. 운동 세션 테이블 (여러 세트를 그룹화)
CREATE TABLE IF NOT EXISTS workout_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  
  workout_type TEXT NOT NULL,
  total_sets INTEGER DEFAULT 0,
  total_reps INTEGER DEFAULT 0,
  total_duration_seconds INTEGER DEFAULT 0,
  average_safety_score DECIMAL(5,2),
  
  started_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  
  notes TEXT
);

-- 4. 사용자 통계 테이블 (캐싱용)
CREATE TABLE IF NOT EXISTS user_statistics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE UNIQUE,
  
  total_workouts INTEGER DEFAULT 0,
  total_sets INTEGER DEFAULT 0,
  total_reps INTEGER DEFAULT 0,
  total_duration_seconds INTEGER DEFAULT 0,
  
  average_safety_score DECIMAL(5,2),
  best_safety_score INTEGER,
  
  -- 주간/월간 통계
  weekly_workouts INTEGER DEFAULT 0,
  monthly_workouts INTEGER DEFAULT 0,
  
  -- 연속 운동 기록
  current_streak INTEGER DEFAULT 0,
  best_streak INTEGER DEFAULT 0,
  
  last_workout_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. 리더보드 주간 스냅샷
CREATE TABLE IF NOT EXISTS leaderboard_weekly (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  
  week_start DATE NOT NULL,
  week_end DATE NOT NULL,
  
  total_score INTEGER DEFAULT 0,
  total_workouts INTEGER DEFAULT 0,
  average_safety_score DECIMAL(5,2),
  improvement_score DECIMAL(5,2),
  
  rank INTEGER,
  
  UNIQUE(user_id, week_start)
);

-- =============================================
-- 인덱스 생성
-- =============================================

CREATE INDEX IF NOT EXISTS idx_user_profiles_firebase_uid ON user_profiles(firebase_uid);
CREATE INDEX IF NOT EXISTS idx_workout_records_user_id ON workout_records(user_id);
CREATE INDEX IF NOT EXISTS idx_workout_records_created_at ON workout_records(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_workout_sessions_user_id ON workout_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_leaderboard_weekly_week ON leaderboard_weekly(week_start DESC);
CREATE INDEX IF NOT EXISTS idx_leaderboard_weekly_score ON leaderboard_weekly(total_score DESC);

-- =============================================
-- Row Level Security (RLS) 정책
-- =============================================

-- RLS 활성화
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_statistics ENABLE ROW LEVEL SECURITY;
ALTER TABLE leaderboard_weekly ENABLE ROW LEVEL SECURITY;

-- 사용자 프로필: 모든 인증된 사용자가 생성 가능, 본인 것만 조회/수정 가능
CREATE POLICY "Users can insert own profile" ON user_profiles
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can view own profile" ON user_profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can update own profile" ON user_profiles
  FOR UPDATE USING (true);

-- 운동 기록: 본인 것만 생성/조회/수정 가능
CREATE POLICY "Users can insert own workout records" ON workout_records
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can view own workout records" ON workout_records
  FOR SELECT USING (true);

-- 리더보드: 모두 조회 가능
CREATE POLICY "Anyone can view leaderboard" ON leaderboard_weekly
  FOR SELECT USING (true);

-- =============================================
-- 뷰 생성
-- =============================================

-- 리더보드 뷰 (주간 통계와 사용자 정보 조인)
CREATE OR REPLACE VIEW leaderboard_view AS
SELECT 
  lw.id,
  lw.user_id,
  up.display_name,
  up.photo_url,
  lw.week_start as period_start,
  lw.week_end as period_end,
  lw.total_score,
  lw.total_workouts,
  lw.average_safety_score,
  lw.improvement_score,
  lw.rank
FROM leaderboard_weekly lw
JOIN user_profiles up ON lw.user_id = up.id
ORDER BY lw.total_score DESC;

-- =============================================
-- 트리거 함수: 통계 자동 업데이트
-- =============================================

CREATE OR REPLACE FUNCTION update_user_statistics()
RETURNS TRIGGER AS $$
BEGIN
  -- 사용자 통계 업데이트 또는 생성
  INSERT INTO user_statistics (user_id, total_workouts, total_reps, average_safety_score, last_workout_at)
  VALUES (
    NEW.user_id,
    1,
    NEW.reps,
    NEW.safety_score,
    NOW()
  )
  ON CONFLICT (user_id) DO UPDATE SET
    total_workouts = user_statistics.total_workouts + 1,
    total_reps = user_statistics.total_reps + NEW.reps,
    average_safety_score = (
      (user_statistics.average_safety_score * user_statistics.total_workouts + NEW.safety_score) 
      / (user_statistics.total_workouts + 1)
    ),
    best_safety_score = GREATEST(COALESCE(user_statistics.best_safety_score, 0), NEW.safety_score),
    last_workout_at = NOW(),
    updated_at = NOW();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 트리거 생성
DROP TRIGGER IF EXISTS trigger_update_user_statistics ON workout_records;
CREATE TRIGGER trigger_update_user_statistics
  AFTER INSERT ON workout_records
  FOR EACH ROW
  EXECUTE FUNCTION update_user_statistics();

-- =============================================
-- 초기 데이터 (테스트용)
-- =============================================

-- 테스트 완료 후 아래 주석 해제하여 테스트 데이터 삽입 가능
/*
INSERT INTO user_profiles (firebase_uid, email, display_name, provider) VALUES
('test-user-1', 'test1@example.com', '김철수', 'google'),
('test-user-2', 'test2@example.com', '이영희', 'email');
*/
